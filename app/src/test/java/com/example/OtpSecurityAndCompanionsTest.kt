package com.example

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.example.core.OtpFailureOutcome
import com.example.core.OtpSecurityGuard
import com.example.core.OtpSendEligibility
import com.example.core.OtpSmsExtractor
import com.example.core.OtpVerifyEligibility
import com.example.data.model.CompanionProfile
import com.example.data.model.CompanionVerificationBadge
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class OtpSecurityAndCompanionsTest {

    private lateinit var context: Context

    @Before
    fun setUp() {
        context = ApplicationProvider.getApplicationContext()
        context.getSharedPreferences(OtpSecurityGuard.PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .clear()
            .commit()
    }

    private fun createGuard(nowProvider: () -> Long): OtpSecurityGuard {
        val prefs = context.getSharedPreferences(OtpSecurityGuard.PREFS_NAME, Context.MODE_PRIVATE)
        return OtpSecurityGuard(prefs = prefs, clock = nowProvider)
    }

    @Test
    fun `strict 3-attempt lockout triggers 15-min cooldown, persists across restarts, and clears after expiry`() {
        var nowMs = 1_700_000_000_000L
        val guard = createGuard { nowMs }
        guard.recordSmsSent()

        val first = guard.recordFailedVerificationAttempt()
        assertTrue(first is OtpFailureOutcome.AttemptsRemaining)
        assertEquals(2, (first as OtpFailureOutcome.AttemptsRemaining).remainingAttempts)

        val second = guard.recordFailedVerificationAttempt()
        assertTrue(second is OtpFailureOutcome.AttemptsRemaining)
        assertEquals(1, (second as OtpFailureOutcome.AttemptsRemaining).remainingAttempts)

        val third = guard.recordFailedVerificationAttempt()
        assertTrue(third is OtpFailureOutcome.LockedOut)
        assertEquals(900, (third as OtpFailureOutcome.LockedOut).lockoutSecondsRemaining)

        // Simulate app restart with a fresh OtpSecurityGuard backed by same SharedPreferences
        nowMs += 60_000L
        val restartedGuard = createGuard { nowMs }
        val sendCheck = restartedGuard.evaluateSendEligibility()
        assertTrue(sendCheck is OtpSendEligibility.Blocked)
        assertTrue((sendCheck as OtpSendEligibility.Blocked).isLockout)
        assertEquals(840, sendCheck.retryAfterSeconds)

        val verifyCheck = restartedGuard.evaluateVerifyEligibility()
        assertTrue(verifyCheck is OtpVerifyEligibility.Blocked)
        assertTrue((verifyCheck as OtpVerifyEligibility.Blocked).isLockout)

        // Advance past full 15-minute lockout
        nowMs += OtpSecurityGuard.LOCKOUT_DURATION_MS
        val snapshotAfterExpiry = restartedGuard.snapshot()
        assertFalse(snapshotAfterExpiry.isLockedOut)
        assertEquals(0, snapshotAfterExpiry.failedAttempts)
        assertEquals(OtpSecurityGuard.MAX_OTP_ATTEMPTS, snapshotAfterExpiry.attemptsRemaining)
        assertTrue(restartedGuard.evaluateSendEligibility() is OtpSendEligibility.Allowed)
    }

    @Test
    fun `sliding window rate limiter blocks 4th SMS in 15 min and unblocks once oldest expires`() {
        var nowMs = 1_700_000_000_000L
        val guard = createGuard { nowMs }

        assertEquals(
            3,
            (guard.evaluateSendEligibility() as OtpSendEligibility.Allowed).remainingSendsInWindow
        )
        guard.recordSmsSent()

        nowMs += 65_000L
        guard.recordSmsSent()

        nowMs += 65_000L
        guard.recordSmsSent()

        val fourthAttempt = guard.evaluateSendEligibility()
        assertTrue(fourthAttempt is OtpSendEligibility.Blocked)
        val blocked = fourthAttempt as OtpSendEligibility.Blocked
        assertFalse(blocked.isLockout)
        assertTrue(blocked.retryAfterSeconds > 0)

        // Advance past 15 minutes from the 1st send (130s already elapsed, need +771s)
        nowMs += (OtpSecurityGuard.SMS_WINDOW_DURATION_MS - 130_000L) + 1_000L
        val afterWindow = guard.evaluateSendEligibility()
        assertTrue(afterWindow is OtpSendEligibility.Allowed)
        assertEquals(1, (afterWindow as OtpSendEligibility.Allowed).remainingSendsInWindow)
    }

    @Test
    fun `otp session expires after 2 minutes and blocks stale verification`() {
        var nowMs = 1_700_000_000_000L
        val guard = createGuard { nowMs }
        guard.recordSmsSent()

        assertTrue(guard.evaluateVerifyEligibility() is OtpVerifyEligibility.Allowed)
        assertEquals(120, guard.snapshot().activeOtpSecondsRemaining)

        nowMs += OtpSecurityGuard.OTP_VALIDITY_DURATION_MS
        val expired = guard.evaluateVerifyEligibility()
        assertTrue(expired is OtpVerifyEligibility.Blocked)
        assertTrue((expired as OtpVerifyEligibility.Blocked).isExpired)
        assertFalse(expired.isLockout)
    }

    @Test
    fun `verification success resets failure count and clears active otp session`() {
        var nowMs = 1_700_000_000_000L
        val guard = createGuard { nowMs }
        guard.recordSmsSent()
        guard.recordFailedVerificationAttempt()
        assertEquals(1, guard.snapshot().failedAttempts)

        guard.recordVerificationSuccess()
        val snap = guard.snapshot()
        assertEquals(0, snap.failedAttempts)
        assertEquals(OtpSecurityGuard.MAX_OTP_ATTEMPTS, snap.attemptsRemaining)
        assertFalse(snap.hasActiveOtpSession)
    }

    @Test
    fun `masks Indian +91 phone numbers and formats countdowns`() {
        assertEquals("+91 •••••• 3210", OtpSecurityGuard.maskPhoneNumber("+919876543210"))
        assertEquals("+91 •••••• 8765", OtpSecurityGuard.maskPhoneNumber("+918899008765"))
        assertEquals("14:59", OtpSecurityGuard.formatMinutesSeconds(899))
        assertEquals("45s", OtpSecurityGuard.formatMinutesSeconds(45))
    }

    @Test
    fun `extracts standalone 6-digit OTP from Firebase and carrier SMS messages safely`() {
        assertEquals(
            "482910",
            OtpSmsExtractor.extractSixDigitOtp("482910 is your verification code for SafeHer Travel.")
        )
        assertEquals(
            "903157",
            OtpSmsExtractor.extractSixDigitOtp("<#> SafeHer OTP: 903157. Valid for 2 minutes. Ref: +919876543210")
        )
        // Must not match substrings inside 8-digit/10-digit numbers or 4-digit PINs
        assertNull(OtpSmsExtractor.extractSixDigitOtp("Call support at 180012345678 or PIN 1234."))
        assertNull(OtpSmsExtractor.extractSixDigitOtp("   "))
        assertNull(OtpSmsExtractor.extractSixDigitOtp(null))
    }

    @Test
    fun `companion profile resolves multi-tier verification badges accurately`() {
        val fullVerified = CompanionProfile(
            id = "comp_meera",
            displayName = "Meera Rathore",
            verificationStatus = "verified",
            vouchCount = 34L
        )
        assertEquals(
            listOf(
                CompanionVerificationBadge.ID_VERIFIED,
                CompanionVerificationBadge.BACKGROUND_CHECKED,
                CompanionVerificationBadge.VOUCHED_SISTER,
                CompanionVerificationBadge.PHONE_VERIFIED
            ),
            fullVerified.resolveVerificationBadges()
        )

        val partialOverride = CompanionProfile(
            id = "comp_new",
            displayName = "Nadia Karim",
            verificationStatus = "verified",
            vouchCount = 4L,
            idVerified = true,
            backgroundChecked = false,
            phoneVerified = true
        )
        assertEquals(
            listOf(
                CompanionVerificationBadge.ID_VERIFIED,
                CompanionVerificationBadge.PHONE_VERIFIED
            ),
            partialOverride.resolveVerificationBadges()
        )

        val pendingCompanion = CompanionProfile(
            id = "comp_pending",
            displayName = "Riya Sen",
            verificationStatus = "pending",
            vouchCount = 2L
        )
        assertTrue(pendingCompanion.resolveVerificationBadges().isEmpty())
    }
}
