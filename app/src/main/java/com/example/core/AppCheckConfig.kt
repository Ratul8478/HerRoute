package com.example.core

import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.content.edit
import com.example.BuildConfig
import com.example.R
import com.google.firebase.FirebaseApp
import com.google.firebase.appcheck.FirebaseAppCheck
import com.google.firebase.appcheck.debug.DebugAppCheckProviderFactory
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory
import com.google.firebase.appcheck.recaptcha.RecaptchaAppCheckProviderFactory
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.tasks.await
import java.util.concurrent.atomic.AtomicBoolean

private const val TAG = "AppCheckInit"

private const val DEBUG_TOKEN_EXTRA = "FIREBASE_APPCHECK_DEBUG_TOKEN"
private const val DEBUG_STORE_PREFIX = "com.google.firebase.appcheck.debug.store."
private const val DEBUG_SECRET_KEY = "com.google.firebase.appcheck.debug.DEBUG_SECRET"

private val appCheckConfigured = AtomicBoolean(false)

@Volatile
private var activeAppCheckProviderName: String = "Uninitialized"

data class AppCheckVerificationStatus(
    val isReady: Boolean,
    val providerLabel: String,
    val tokenVerified: Boolean,
    val detailMessage: String
)

fun getActiveAppCheckProviderLabel(): String = activeAppCheckProviderName

fun configureAppCheck(context: Context, intent: Intent?) {
    try {
        if (FirebaseApp.getApps(context).isEmpty()) {
            FirebaseApp.initializeApp(context)
        }

        val debugToken = intent?.getStringExtra(DEBUG_TOKEN_EXTRA)
        // Skip redundant re-installation on secondary activities unless a fresh debug token was passed
        if (appCheckConfigured.get() && debugToken.isNullOrEmpty()) {
            return
        }

        if (BuildConfig.DEBUG) {
            if (!debugToken.isNullOrEmpty()) {
                val persistenceKey = FirebaseApp.getInstance().persistenceKey
                val prefs = context.getSharedPreferences(
                    "$DEBUG_STORE_PREFIX$persistenceKey",
                    Context.MODE_PRIVATE
                )
                // Synchronous commit ensures the secret is written before DebugAppCheckProviderFactory reads it.
                prefs.edit(commit = true) {
                    putString(DEBUG_SECRET_KEY, debugToken)
                }
                Log.d(TAG, "App Check debug secret configured successfully.")
            } else {
                Log.w(TAG, "No debug token found in Intent extra.")
            }

            FirebaseAppCheck.getInstance().installAppCheckProviderFactory(
                DebugAppCheckProviderFactory.getInstance()
            )
            activeAppCheckProviderName = "Debug App Check"
            appCheckConfigured.set(true)
            Log.d(TAG, "DebugAppCheckProviderFactory installed.")
        } else {
            // Release builds enforce Google Play Integrity attestation with reCAPTCHA Enterprise fallback.
            val installedPlayIntegrity = runCatching {
                FirebaseAppCheck.getInstance().installAppCheckProviderFactory(
                    PlayIntegrityAppCheckProviderFactory.getInstance()
                )
                activeAppCheckProviderName = "Play Integrity"
                appCheckConfigured.set(true)
                Log.d(TAG, "PlayIntegrityAppCheckProviderFactory installed.")
                true
            }.getOrElse { err ->
                Log.w(TAG, "Play Integrity App Check provider unavailable, falling back to reCAPTCHA", err)
                false
            }

            if (!installedPlayIntegrity) {
                val siteKey = context.getString(R.string.recaptcha_site_key)
                if (siteKey.isNotBlank()) {
                    FirebaseAppCheck.getInstance().installAppCheckProviderFactory(
                        RecaptchaAppCheckProviderFactory.getInstance(siteKey)
                    )
                    activeAppCheckProviderName = "reCAPTCHA Enterprise"
                    appCheckConfigured.set(true)
                    Log.d(TAG, "RecaptchaAppCheckProviderFactory installed as fallback.")
                } else {
                    activeAppCheckProviderName = "Not Configured"
                    Log.e(TAG, "recaptcha_site_key resource string is blank.")
                }
            }
        }
    } catch (e: Exception) {
        Log.e(TAG, "Failed to initialize Firebase App Check", e)
    }
}

/**
 * Performs a pre-flight App Check attestation verification prior to dispatching SMS OTP requests.
 * Returns structured status so the UI can display active hardware/Play Integrity protection or
 * block tampered/unattested release environments cleanly.
 */
suspend fun verifyAppCheckAttestation(context: Context): AppCheckVerificationStatus {
    if (!appCheckConfigured.get()) {
        configureAppCheck(context.applicationContext, null)
    }
    if (!appCheckConfigured.get()) {
        return AppCheckVerificationStatus(
            isReady = false,
            providerLabel = activeAppCheckProviderName,
            tokenVerified = false,
            detailMessage = "Firebase App Check could not be initialized on this device."
        )
    }

    return try {
        val tokenResult = FirebaseAppCheck.getInstance().getAppCheckToken(false).await()
        val hasToken = tokenResult.token.isNotBlank()
        AppCheckVerificationStatus(
            isReady = true,
            providerLabel = activeAppCheckProviderName,
            tokenVerified = hasToken,
            detailMessage = if (hasToken) {
                "$activeAppCheckProviderName attestation verified"
            } else {
                "$activeAppCheckProviderName active (awaiting attestation token)"
            }
        )
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.w(TAG, "App Check token pre-flight returned warning: ${e.message}")
        // In DEBUG builds without a registered debug secret, Phone Auth still uses Firebase's built-in
        // Play Integrity / reCAPTCHA fallback; in RELEASE builds, flag attestation failure explicitly.
        val allowFallback = BuildConfig.DEBUG
        AppCheckVerificationStatus(
            isReady = allowFallback,
            providerLabel = activeAppCheckProviderName,
            tokenVerified = false,
            detailMessage = if (allowFallback) {
                "Debug App Check active • Play Integrity enforces on release devices"
            } else {
                "Device integrity check could not be verified. Update Google Play Services and retry."
            }
        )
    }
}
