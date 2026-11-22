package com.example.core

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.util.Log
import androidx.core.content.ContextCompat
import com.google.android.gms.auth.api.phone.SmsRetriever
import com.google.android.gms.common.api.CommonStatusCodes
import com.google.android.gms.common.api.Status

/**
 * Pure, testable extractor for 6-digit SMS OTP codes delivered through Google Play Services'
 * zero-permission SMS User Consent API.
 */
object OtpSmsExtractor {
    private val SIX_DIGIT_OTP_REGEX = Regex("(?<!\\d)(\\d{6})(?!\\d)")

    /**
     * Extracts the first standalone 6-digit verification code from an SMS body.
     * Avoids matching substrings inside longer numeric sequences (e.g., phone numbers or 8+ digit IDs).
     */
    fun extractSixDigitOtp(smsMessage: String?): String? {
        if (smsMessage.isNullOrBlank()) return null
        return SIX_DIGIT_OTP_REGEX.find(smsMessage)?.groupValues?.getOrNull(1)
    }
}

/**
 * Google Play Policy compliant real-time SMS OTP auto-read helper using the SMS User Consent API.
 * Requires ZERO dangerous SMS permissions (no READ_SMS / RECEIVE_SMS).
 */
object SmsOtpAutoReadHelper {
    private const val TAG = "SmsOtpAutoRead"

    fun startListening(
        context: Context,
        onListeningStarted: () -> Unit = {},
        onUnavailable: () -> Unit = {}
    ) {
        try {
            SmsRetriever.getClient(context)
                .startSmsUserConsent(null)
                .addOnSuccessListener {
                    Log.d(TAG, "SMS User Consent listener active (zero-permission real-time auto-read)")
                    onListeningStarted()
                }
                .addOnFailureListener { err ->
                    Log.w(TAG, "SMS User Consent unavailable on this device: ${err.message}")
                    onUnavailable()
                }
        } catch (e: Exception) {
            Log.w(TAG, "Could not start SMS User Consent client: ${e.message}")
            onUnavailable()
        }
    }

    fun registerConsentReceiver(
        context: Context,
        onConsentIntentReady: (Intent) -> Unit,
        onTimeout: () -> Unit = {}
    ): BroadcastReceiver {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                if (intent?.action != SmsRetriever.SMS_RETRIEVED_ACTION) return
                val extras = intent.extras ?: return
                val status = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    extras.getParcelable(SmsRetriever.EXTRA_STATUS, Status::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    extras.getParcelable(SmsRetriever.EXTRA_STATUS)
                } ?: return

                when (status.statusCode) {
                    CommonStatusCodes.SUCCESS -> {
                        val consentIntent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                            extras.getParcelable(SmsRetriever.EXTRA_CONSENT_INTENT, Intent::class.java)
                        } else {
                            @Suppress("DEPRECATION")
                            extras.getParcelable(SmsRetriever.EXTRA_CONSENT_INTENT)
                        }
                        if (consentIntent != null) {
                            onConsentIntentReady(consentIntent)
                        }
                    }
                    CommonStatusCodes.TIMEOUT -> {
                        Log.d(TAG, "SMS User Consent timed out; manual OTP entry remains active")
                        onTimeout()
                    }
                }
            }
        }

        val filter = IntentFilter(SmsRetriever.SMS_RETRIEVED_ACTION)
        // Google Play Services enforces SmsRetriever.SEND_PERMISSION so only Play Services can invoke this receiver.
        ContextCompat.registerReceiver(
            context,
            receiver,
            filter,
            SmsRetriever.SEND_PERMISSION,
            null,
            ContextCompat.RECEIVER_EXPORTED
        )
        return receiver
    }
}
