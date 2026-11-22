package com.example.core

import android.content.Context
import android.content.SharedPreferences
import androidx.core.content.edit
import kotlin.math.ceil

sealed interface OtpSendEligibility {
    data class Allowed(val remainingSendsInWindow: Int) : OtpSendEligibility
    data class Blocked(
        val reason: String,
        val retryAfterSeconds: Int,
        val isLockout: Boolean
    ) : OtpSendEligibility
}

sealed interface OtpVerifyEligibility {
    data object Allowed : OtpVerifyEligibility
    data class Blocked(
        val reason: String,
        val isExpired: Boolean,
        val isLockout: Boolean,
        val retryAfterSeconds: Int
    ) : OtpVerifyEligibility
}

sealed interface OtpFailureOutcome {
    data class AttemptsRemaining(val remainingAttempts: Int) : OtpFailureOutcome
    data class LockedOut(val lockoutSecondsRemaining: Int) : OtpFailureOutcome
}

data class OtpSecuritySnapshot(
    val isLockedOut: Boolean = false,
    val lockoutSecondsRemaining: Int = 0,
    val failedAttempts: Int = 0,
    val attemptsRemaining: Int = OtpSecurityGuard.MAX_OTP_ATTEMPTS,
    val remainingSmsSendsInWindow: Int = OtpSecurityGuard.MAX_SMS_SENDS_PER_WINDOW,
    val rateLimitRetryAfterSeconds: Int = 0,
    val activeOtpSecondsRemaining: Int = 0,
    val hasActiveOtpSession: Boolean = false
)

/**
 * Persistent client-side security guard for mobile SMS OTP authentication:
 * - Strict 3-attempt verification lockout (15-minute cooldown persisted across app restarts).
 * - Sliding-window device SMS rate-limiter (max 3 OTP SMS requests per 15-minute window).
 * - Strict 2-minute OTP validity timer per issued verification session.
 * - Zero raw OTP logging or plaintext OTP persistence.
 */
class OtpSecurityGuard(
    private val prefs: SharedPreferences,
    private val clock: () -> Long = { System.currentTimeMillis() }
) {
    constructor(context: Context) : this(
        prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    )

    fun evaluateSendEligibility(): OtpSendEligibility {
        val now = clock()
        val lockoutRemainingSec = getLockoutSecondsRemaining(now)
        if (lockoutRemainingSec > 0) {
            return OtpSendEligibility.Blocked(
                reason = "Too many failed OTP attempts. Security lockout active for ${formatMinutesSeconds(lockoutRemainingSec)}.",
                retryAfterSeconds = lockoutRemainingSec,
                isLockout = true
            )
        }

        val recentSends = pruneAndReadSendTimestamps(now)
        if (recentSends.size >= MAX_SMS_SENDS_PER_WINDOW) {
            val oldestActive = recentSends.minOrNull() ?: now
            val retryMs = (oldestActive + SMS_WINDOW_DURATION_MS - now).coerceAtLeast(1000L)
            val retrySec = ceil(retryMs / 1000.0).toInt()
            return OtpSendEligibility.Blocked(
                reason = "SMS rate limit reached ($MAX_SMS_SENDS_PER_WINDOW codes / 15 min). Try again in ${formatMinutesSeconds(retrySec)}.",
                retryAfterSeconds = retrySec,
                isLockout = false
            )
        }

        return OtpSendEligibility.Allowed(
            remainingSendsInWindow = (MAX_SMS_SENDS_PER_WINDOW - recentSends.size).coerceAtLeast(0)
        )
    }

    /**
     * Records a dispatched OTP SMS, resets the 2-minute session validity timer, and resets per-session
     * failed attempt count (never clears an active lockout).
     */
    fun recordSmsSent() {
        val now = clock()
        if (getLockoutSecondsRemaining(now) > 0) return
        val recentSends = pruneAndReadSendTimestamps(now).toMutableList()
        recentSends.add(now)
        prefs.edit(commit = true) {
            putString(KEY_SMS_TIMESTAMPS, recentSends.joinToString(","))
            putLong(KEY_ACTIVE_OTP_ISSUED_AT, now)
            putInt(KEY_FAILED_ATTEMPTS, 0)
        }
    }

    fun evaluateVerifyEligibility(): OtpVerifyEligibility {
        val now = clock()
        val lockoutRemainingSec = getLockoutSecondsRemaining(now)
        if (lockoutRemainingSec > 0) {
            return OtpVerifyEligibility.Blocked(
                reason = "Verification locked after $MAX_OTP_ATTEMPTS wrong codes. Retry in ${formatMinutesSeconds(lockoutRemainingSec)}.",
                isExpired = false,
                isLockout = true,
                retryAfterSeconds = lockoutRemainingSec
            )
        }

        val issuedAt = prefs.getLong(KEY_ACTIVE_OTP_ISSUED_AT, 0L)
        if (issuedAt > 0L && (now - issuedAt) >= OTP_VALIDITY_DURATION_MS) {
            invalidateActiveOtpSession()
            return OtpVerifyEligibility.Blocked(
                reason = "This OTP has expired after 2 minutes. Please request a fresh verification code.",
                isExpired = true,
                isLockout = false,
                retryAfterSeconds = 0
            )
        }

        return OtpVerifyEligibility.Allowed
    }

    fun recordFailedVerificationAttempt(): OtpFailureOutcome {
        val now = clock()
        val existingLockout = getLockoutSecondsRemaining(now)
        if (existingLockout > 0) {
            return OtpFailureOutcome.LockedOut(existingLockout)
        }

        val nextAttempts = (prefs.getInt(KEY_FAILED_ATTEMPTS, 0) + 1).coerceAtMost(MAX_OTP_ATTEMPTS)
        return if (nextAttempts >= MAX_OTP_ATTEMPTS) {
            val lockoutUntil = now + LOCKOUT_DURATION_MS
            prefs.edit(commit = true) {
                putInt(KEY_FAILED_ATTEMPTS, MAX_OTP_ATTEMPTS)
                putLong(KEY_LOCKOUT_UNTIL_MS, lockoutUntil)
                remove(KEY_ACTIVE_OTP_ISSUED_AT)
            }
            OtpFailureOutcome.LockedOut((LOCKOUT_DURATION_MS / 1000L).toInt())
        } else {
            prefs.edit(commit = true) {
                putInt(KEY_FAILED_ATTEMPTS, nextAttempts)
            }
            OtpFailureOutcome.AttemptsRemaining(MAX_OTP_ATTEMPTS - nextAttempts)
        }
    }

    fun recordVerificationSuccess() {
        prefs.edit(commit = true) {
            putInt(KEY_FAILED_ATTEMPTS, 0)
            remove(KEY_LOCKOUT_UNTIL_MS)
            remove(KEY_ACTIVE_OTP_ISSUED_AT)
        }
    }

    fun invalidateActiveOtpSession() {
        prefs.edit(commit = true) {
            remove(KEY_ACTIVE_OTP_ISSUED_AT)
        }
    }

    fun snapshot(): OtpSecuritySnapshot {
        val now = clock()
        val lockoutSec = getLockoutSecondsRemaining(now)
        val isLockedOut = lockoutSec > 0

        // Auto-clear expired lockout counters once the 15-minute cooldown elapses
        if (!isLockedOut && prefs.getLong(KEY_LOCKOUT_UNTIL_MS, 0L) > 0L) {
            prefs.edit(commit = true) {
                remove(KEY_LOCKOUT_UNTIL_MS)
                putInt(KEY_FAILED_ATTEMPTS, 0)
            }
        }

        val failed = if (isLockedOut) MAX_OTP_ATTEMPTS else prefs.getInt(KEY_FAILED_ATTEMPTS, 0).coerceIn(0, MAX_OTP_ATTEMPTS)
        val recentSends = pruneAndReadSendTimestamps(now)
        val remainingSends = (MAX_SMS_SENDS_PER_WINDOW - recentSends.size).coerceAtLeast(0)
        val rateLimitRetrySec = if (remainingSends == 0 && recentSends.isNotEmpty()) {
            val oldest = recentSends.minOrNull() ?: now
            ceil(((oldest + SMS_WINDOW_DURATION_MS - now).coerceAtLeast(0L)) / 1000.0).toInt()
        } else {
            0
        }

        val issuedAt = prefs.getLong(KEY_ACTIVE_OTP_ISSUED_AT, 0L)
        val otpRemainingSec = if (issuedAt > 0L && !isLockedOut) {
            val leftMs = (issuedAt + OTP_VALIDITY_DURATION_MS - now).coerceAtLeast(0L)
            ceil(leftMs / 1000.0).toInt()
        } else {
            0
        }

        return OtpSecuritySnapshot(
            isLockedOut = isLockedOut,
            lockoutSecondsRemaining = lockoutSec,
            failedAttempts = failed,
            attemptsRemaining = (MAX_OTP_ATTEMPTS - failed).coerceAtLeast(0),
            remainingSmsSendsInWindow = remainingSends,
            rateLimitRetryAfterSeconds = rateLimitRetrySec,
            activeOtpSecondsRemaining = otpRemainingSec,
            hasActiveOtpSession = issuedAt > 0L && otpRemainingSec > 0
        )
    }

    private fun getLockoutSecondsRemaining(now: Long): Int {
        val lockoutUntil = prefs.getLong(KEY_LOCKOUT_UNTIL_MS, 0L)
        if (lockoutUntil <= now) return 0
        return ceil((lockoutUntil - now) / 1000.0).toInt()
    }

    private fun pruneAndReadSendTimestamps(now: Long): List<Long> {
        val raw = prefs.getString(KEY_SMS_TIMESTAMPS, "").orEmpty()
        if (raw.isBlank()) return emptyList()
        val cutoff = now - SMS_WINDOW_DURATION_MS
        val valid = raw.split(",")
            .mapNotNull { it.trim().toLongOrNull() }
            .filter { it in cutoff..now }
        if (valid.size != raw.split(",").count { it.isNotBlank() }) {
            prefs.edit { putString(KEY_SMS_TIMESTAMPS, valid.joinToString(",")) }
        }
        return valid
    }

    companion object {
        const val PREFS_NAME = "safeher_otp_security_guard_prefs"
        const val MAX_OTP_ATTEMPTS = 3
        const val LOCKOUT_DURATION_MS = 15L * 60L * 1000L
        const val SMS_WINDOW_DURATION_MS = 15L * 60L * 1000L
        const val MAX_SMS_SENDS_PER_WINDOW = 3
        const val OTP_VALIDITY_DURATION_MS = 2L * 60L * 1000L

        private const val KEY_FAILED_ATTEMPTS = "failed_otp_attempts"
        private const val KEY_LOCKOUT_UNTIL_MS = "lockout_until_epoch_ms"
        private const val KEY_SMS_TIMESTAMPS = "sms_send_timestamps_csv"
        private const val KEY_ACTIVE_OTP_ISSUED_AT = "active_otp_issued_at_ms"

        fun formatMinutesSeconds(totalSeconds: Int): String {
            val safe = totalSeconds.coerceAtLeast(0)
            val mins = safe / 60
            val secs = safe % 60
            return if (mins > 0) "%d:%02d".format(mins, secs) else "${secs}s"
        }

        /**
         * Masks an Indian E.164 phone number for privacy on OTP screens (e.g. +91 •••••• 3210).
         */
        fun maskPhoneNumber(e164: String): String {
            val trimmed = e164.trim()
            if (trimmed.length <= 6) return trimmed
            val last4 = trimmed.takeLast(4)
            val prefix = if (trimmed.startsWith("+91")) "+91" else trimmed.take(3)
            return "$prefix •••••• $last4"
        }
    }
}
