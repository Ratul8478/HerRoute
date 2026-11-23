package com.example

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.view.WindowManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Sms
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.core.OtpFailureOutcome
import com.example.core.OtpSecurityGuard
import com.example.core.OtpSecuritySnapshot
import com.example.core.OtpSendEligibility
import com.example.core.OtpSmsExtractor
import com.example.core.OtpVerifyEligibility
import com.example.core.SmsOtpAutoReadHelper
import com.example.core.configureAppCheck
import com.example.core.getActiveAppCheckProviderLabel
import com.example.core.verifyAppCheckAttestation
import com.example.ui.auth.GoogleAuthHelper
import com.example.ui.auth.HardenedOtpDigitCells
import com.example.ui.auth.OtpLockoutBanner
import com.example.ui.auth.OtpSecurityShieldCard
import com.example.ui.auth.OtpSessionStatusPills
import com.example.ui.components.FloatingRoseBlobsCanvas
import com.example.ui.theme.DeepPlum
import com.example.ui.theme.DeepPlumDark
import com.example.ui.theme.SafeEmerald
import com.example.ui.theme.SafeEmeraldContainer
import com.example.ui.theme.SafeHerTheme
import com.example.ui.theme.TerracottaCoral
import com.google.android.gms.auth.api.phone.SmsRetriever
import com.google.firebase.Firebase
import com.google.firebase.FirebaseException
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.FirebaseTooManyRequestsException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.FirebaseAuthMissingActivityForRecaptchaException
import com.google.firebase.auth.FirebaseAuthRecentLoginRequiredException
import com.google.firebase.auth.FirebaseAuthUserCollisionException
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import com.google.firebase.auth.auth
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import java.util.concurrent.TimeUnit

internal const val INDIA_COUNTRY_CODE = "+91"

internal sealed interface NormalizedPhoneResult {
    data class Valid(val e164: String, val cleanedLocalDigits: String) : NormalizedPhoneResult
    data class Invalid(val reason: String) : NormalizedPhoneResult
}

internal object PhoneNumberNormalizer {
    private const val INDIA_ONLY_ERROR =
        "SafeHer Travel is currently available only in India. Only mobile numbers starting with +91 are supported."

    /**
     * Normalizes user-entered or pasted Indian mobile numbers into strict E.164 format (+91XXXXXXXXXX).
     * Rejects non-Indian country codes, handles domestic leading '0' and duplicated '+91'/'91' prefixes,
     * and validates standard 10-digit Indian mobile numbers starting with 6–9.
     */
    fun normalize(countryCode: String, rawLocalInput: String): NormalizedPhoneResult {
        if (countryCode.trim() != INDIA_COUNTRY_CODE) {
            return NormalizedPhoneResult.Invalid(INDIA_ONLY_ERROR)
        }

        val trimmed = rawLocalInput.trim()
        if (trimmed.startsWith("+") && !trimmed.startsWith(INDIA_COUNTRY_CODE)) {
            return NormalizedPhoneResult.Invalid(INDIA_ONLY_ERROR)
        }

        var digits = trimmed.filter { it.isDigit() }
        if (digits.startsWith("91") && digits.length >= 12) {
            val stripped = digits.removePrefix("91").trimStart('0')
            if (stripped.length == 10) {
                digits = stripped
            }
        }

        // Strip domestic leading trunk zero (e.g. 09876543210 -> 9876543210)
        digits = digits.trimStart('0')

        if (digits.isEmpty()) {
            return NormalizedPhoneResult.Invalid("Please enter your 10-digit Indian mobile number.")
        }

        if (digits.length != 10 || digits.first() !in '6'..'9') {
            return NormalizedPhoneResult.Invalid(
                "Please enter a valid 10-digit Indian mobile number starting with 6–9 (e.g., +91 98765 43210)."
            )
        }

        return NormalizedPhoneResult.Valid("$INDIA_COUNTRY_CODE$digits", digits)
    }

    /**
     * Parses pasted or typed phone input strictly for India (+91).
     * Returns whether a foreign country code prefix (starting with '+' other than '+91') was rejected.
     */
    fun extractCountryCodeAndLocal(
        raw: String,
        currentCountryCode: String = INDIA_COUNTRY_CODE
    ): Pair<String, String> {
        val trimmed = raw.trim()
        if (trimmed.startsWith("+")) {
            if (trimmed.startsWith(INDIA_COUNTRY_CODE)) {
                val remainder = trimmed.removePrefix(INDIA_COUNTRY_CODE)
                    .filter { it.isDigit() }
                    .trimStart('0')
                    .take(10)
                return INDIA_COUNTRY_CODE to remainder
            }
            // Reject foreign '+' prefixes while preserving India +91 country lock
            return INDIA_COUNTRY_CODE to ""
        }
        val digits = trimmed.filter { it.isDigit() }
        val cleaned = when {
            digits.startsWith("91") && digits.length == 12 -> digits.removePrefix("91")
            digits.startsWith("0") && digits.length == 11 -> digits.removePrefix("0")
            else -> digits.take(12)
        }
        return INDIA_COUNTRY_CODE to cleaned
    }

    fun hasForeignCountryPrefix(raw: String): Boolean {
        val trimmed = raw.trim()
        if (!trimmed.startsWith("+") || trimmed.length < 2) return false
        return !(trimmed == "+9" || trimmed.startsWith(INDIA_COUNTRY_CODE))
    }
}

sealed interface PhoneAuthStep {
    data object EnterPhone : PhoneAuthStep
    data class EnterOtp(
        val formattedPhone: String,
        val maskedPhone: String,
        val verificationId: String
    ) : PhoneAuthStep
}

data class PhoneLoginUiState(
    val step: PhoneAuthStep = PhoneAuthStep.EnterPhone,
    val countryCode: String = "+91",
    val localPhoneNumber: String = "",
    val otpCode: String = "",
    val isLoading: Boolean = false,
    val resendSecondsRemaining: Int = 0,
    val securitySnapshot: OtpSecuritySnapshot = OtpSecuritySnapshot(),
    val appCheckProviderLabel: String = "Play Integrity",
    val appCheckTokenVerified: Boolean = false,
    val appCheckDetailMessage: String = "Checking device attestation…",
    val smsAutoReadListening: Boolean = false,
    val statusMessage: String? = null,
    val errorMessage: String? = null,
    val isPhoneProviderConfigError: Boolean = false,
    val isAuthenticated: Boolean = false,
    val isLinkingExistingAccount: Boolean = false,
    val linkedAccountLabel: String? = null,
    val existingVerifiedPhone: String? = null
) {
    val previewE164: String?
        get() = (PhoneNumberNormalizer.normalize(countryCode, localPhoneNumber) as? NormalizedPhoneResult.Valid)?.e164
}

class PhoneLoginViewModel(
    private val securityGuard: OtpSecurityGuard,
    private val auth: FirebaseAuth = Firebase.auth
) : ViewModel() {

    private val _uiState = MutableStateFlow(buildInitialState())
    val uiState: StateFlow<PhoneLoginUiState> = _uiState.asStateFlow()

    private var resendToken: PhoneAuthProvider.ForceResendingToken? = null
    private var tickerJob: Job? = null

    init {
        startSecurityTicker()
    }

    private fun buildInitialState(): PhoneLoginUiState {
        val user = auth.currentUser
        return PhoneLoginUiState(
            securitySnapshot = securityGuard.snapshot(),
            appCheckProviderLabel = getActiveAppCheckProviderLabel(),
            isLinkingExistingAccount = user != null,
            linkedAccountLabel = user?.email ?: user?.displayName,
            existingVerifiedPhone = user?.phoneNumber?.takeIf { it.isNotBlank() }
        )
    }

    fun refreshAccountAndSecurity(activity: Activity) {
        val user = auth.currentUser
        val snapshot = securityGuard.snapshot()
        _uiState.update {
            it.copy(
                securitySnapshot = snapshot,
                isLinkingExistingAccount = user != null,
                linkedAccountLabel = user?.email ?: user?.displayName,
                existingVerifiedPhone = user?.phoneNumber?.takeIf { p -> p.isNotBlank() }
            )
        }
        viewModelScope.launch {
            val status = verifyAppCheckAttestation(activity.applicationContext)
            _uiState.update {
                it.copy(
                    appCheckProviderLabel = status.providerLabel,
                    appCheckTokenVerified = status.tokenVerified,
                    appCheckDetailMessage = status.detailMessage
                )
            }
        }
    }

    fun updatePhoneNumber(raw: String) {
        if (PhoneNumberNormalizer.hasForeignCountryPrefix(raw)) {
            _uiState.update {
                it.copy(
                    countryCode = INDIA_COUNTRY_CODE,
                    errorMessage = "Only Indian mobile numbers starting with +91 are supported.",
                    isPhoneProviderConfigError = false
                )
            }
            return
        }
        val (detectedCode, localDigits) = PhoneNumberNormalizer.extractCountryCodeAndLocal(raw, INDIA_COUNTRY_CODE)
        _uiState.update {
            it.copy(
                countryCode = detectedCode,
                localPhoneNumber = localDigits,
                errorMessage = null,
                isPhoneProviderConfigError = false
            )
        }
    }

    fun updateOtpCode(raw: String) {
        val digitsOnly = raw.filter { it.isDigit() }.take(6)
        _uiState.update { it.copy(otpCode = digitsOnly, errorMessage = null) }
    }

    fun onSmsAutoReadReceived(smsBody: String?, autoReadLabel: String) {
        val extracted = OtpSmsExtractor.extractSixDigitOtp(smsBody)
        if (extracted == null) {
            _uiState.update {
                it.copy(
                    smsAutoReadListening = false,
                    statusMessage = "SMS received — please enter the 6-digit OTP manually."
                )
            }
            return
        }
        _uiState.update {
            it.copy(
                otpCode = extracted,
                smsAutoReadListening = false,
                statusMessage = autoReadLabel,
                errorMessage = null
            )
        }
        verifyOtpCode()
    }

    fun onSmsAutoReadTimeout() {
        _uiState.update { it.copy(smsAutoReadListening = false) }
    }

    fun returnToPhoneEntry() {
        securityGuard.invalidateActiveOtpSession()
        _uiState.update {
            it.copy(
                step = PhoneAuthStep.EnterPhone,
                otpCode = "",
                isLoading = false,
                resendSecondsRemaining = 0,
                smsAutoReadListening = false,
                securitySnapshot = securityGuard.snapshot(),
                statusMessage = null,
                errorMessage = null,
                isPhoneProviderConfigError = false
            )
        }
    }

    fun sendVerificationCode(activity: Activity, isResend: Boolean = false) {
        val state = _uiState.value
        val normalized = PhoneNumberNormalizer.normalize(state.countryCode, state.localPhoneNumber)
        if (normalized is NormalizedPhoneResult.Invalid) {
            _uiState.update {
                it.copy(
                    errorMessage = normalized.reason,
                    isPhoneProviderConfigError = false
                )
            }
            return
        }

        // Security Gate 1: Persistent 3-Attempt Lockout & 15-Minute Sliding-Window Device SMS Rate Limit
        when (val eligibility = securityGuard.evaluateSendEligibility()) {
            is OtpSendEligibility.Blocked -> {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        securitySnapshot = securityGuard.snapshot(),
                        errorMessage = eligibility.reason,
                        statusMessage = null
                    )
                }
                return
            }
            is OtpSendEligibility.Allowed -> Unit
        }

        val validPhone = normalized as NormalizedPhoneResult.Valid
        val e164Phone = validPhone.e164
        val maskedPhone = OtpSecurityGuard.maskPhoneNumber(e164Phone)

        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    localPhoneNumber = validPhone.cleanedLocalDigits,
                    isLoading = true,
                    errorMessage = null,
                    isPhoneProviderConfigError = false,
                    statusMessage = "Verifying Play Integrity & App Check before SMS dispatch…"
                )
            }

            // Security Gate 2: Mandatory Pre-Flight App Check Attestation Verification
            val appCheckStatus = verifyAppCheckAttestation(activity.applicationContext)
            _uiState.update {
                it.copy(
                    appCheckProviderLabel = appCheckStatus.providerLabel,
                    appCheckTokenVerified = appCheckStatus.tokenVerified,
                    appCheckDetailMessage = appCheckStatus.detailMessage
                )
            }
            if (!appCheckStatus.isReady) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        statusMessage = null,
                        errorMessage = appCheckStatus.detailMessage
                    )
                }
                return@launch
            }

            // Security Gate 3: Start Zero-Permission Google Play SMS User Consent Auto-Read Listener
            SmsOtpAutoReadHelper.startListening(
                context = activity,
                onListeningStarted = {
                    _uiState.update { it.copy(smsAutoReadListening = true) }
                },
                onUnavailable = {
                    _uiState.update { it.copy(smsAutoReadListening = false) }
                }
            )

            _uiState.update {
                it.copy(
                    statusMessage = if (isResend) {
                        "Resending real-time SMS OTP to $maskedPhone…"
                    } else {
                        "Requesting real-time SMS OTP for $maskedPhone…"
                    }
                )
            }

            val callbacks = object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
                override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                    Log.d(TAG, "Phone verification auto-completed")
                    _uiState.update {
                        it.copy(
                            isLoading = true,
                            smsAutoReadListening = false,
                            isPhoneProviderConfigError = false,
                            statusMessage = "Number verified automatically. Completing secure sign-in…"
                        )
                    }
                    signInWithPhoneCredential(credential)
                }

                override fun onVerificationFailed(e: FirebaseException) {
                    Log.e(TAG, "Phone verification failed: ${e.javaClass.simpleName}")
                    val rawMsg = e.message.orEmpty().lowercase()
                    val isConfigOrRecaptcha = rawMsg.contains("recaptcha") ||
                        rawMsg.contains("sitekey") ||
                        rawMsg.contains("configuration_not_found") ||
                        rawMsg.contains("operation_not_allowed") ||
                        rawMsg.contains("missing_client_identifier") ||
                        rawMsg.contains("app_not_authorized") ||
                        rawMsg.contains("17499") ||
                        rawMsg.contains("17006") ||
                        e is FirebaseAuthMissingActivityForRecaptchaException

                    val friendlyError = when {
                        isConfigOrRecaptcha ->
                            "Firebase Phone SMS needs setup in Firebase Console (enable Phone provider, add SHA-1/SHA-256, and link Play Integrity)."
                        e is FirebaseAuthInvalidCredentialsException ->
                            "Invalid mobile number format ($maskedPhone). Double-check your country code and digits."
                        e is FirebaseTooManyRequestsException ->
                            "Too many SMS OTP requests detected by Firebase for this device. Please wait before retrying."
                        e is FirebaseNetworkException ->
                            "No internet connection. Check your connection and try again."
                        else ->
                            e.localizedMessage
                                ?: "Could not send real-time SMS OTP right now. Please retry."
                    }
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            smsAutoReadListening = false,
                            statusMessage = null,
                            errorMessage = friendlyError,
                            isPhoneProviderConfigError = isConfigOrRecaptcha
                        )
                    }
                }

                override fun onCodeSent(
                    verificationId: String,
                    token: PhoneAuthProvider.ForceResendingToken
                ) {
                    Log.d(TAG, "Real-time OTP SMS dispatched")
                    resendToken = token
                    securityGuard.recordSmsSent()
                    _uiState.update {
                        it.copy(
                            step = PhoneAuthStep.EnterOtp(
                                formattedPhone = e164Phone,
                                maskedPhone = maskedPhone,
                                verificationId = verificationId
                            ),
                            otpCode = "",
                            isLoading = false,
                            resendSecondsRemaining = RESEND_COOLDOWN_SECONDS,
                            securitySnapshot = securityGuard.snapshot(),
                            isPhoneProviderConfigError = false,
                            statusMessage = "6-digit real-time OTP sent to $maskedPhone",
                            errorMessage = null
                        )
                    }
                }

                override fun onCodeAutoRetrievalTimeOut(verificationId: String) {
                    Log.d(TAG, "Firebase instant auto-retrieval window ended; SMS User Consent / manual input active")
                    _uiState.update { current ->
                        val updatedStep = when (val s = current.step) {
                            is PhoneAuthStep.EnterOtp -> s.copy(verificationId = verificationId)
                            else -> current.step
                        }
                        current.copy(
                            step = updatedStep,
                            isLoading = false,
                            statusMessage = "Enter the 6-digit SMS code or approve the auto-fill prompt when the SMS arrives."
                        )
                    }
                }
            }

            try {
                val builder = PhoneAuthOptions.newBuilder(auth)
                    .setPhoneNumber(e164Phone)
                    .setTimeout(60L, TimeUnit.SECONDS)
                    .setActivity(activity)
                    .setCallbacks(callbacks)

                if (isResend && resendToken != null) {
                    builder.setForceResendingToken(resendToken!!)
                }

                PhoneAuthProvider.verifyPhoneNumber(builder.build())
            } catch (e: Exception) {
                Log.e(TAG, "Failed to initiate PhoneAuthProvider", e)
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        smsAutoReadListening = false,
                        statusMessage = null,
                        errorMessage = "Phone SMS verification is unavailable right now. Please retry or continue with Google.",
                        isPhoneProviderConfigError = true
                    )
                }
            }
        }
    }

    fun verifyOtpCode() {
        val state = _uiState.value
        val otpStep = state.step as? PhoneAuthStep.EnterOtp ?: return

        // Security Gate 4: Persistent 3-Attempt Lockout & 2-Minute Session Expiry Check
        when (val verifyEligibility = securityGuard.evaluateVerifyEligibility()) {
            is OtpVerifyEligibility.Blocked -> {
                val updatedSnapshot = securityGuard.snapshot()
                _uiState.update {
                    it.copy(
                        step = if (verifyEligibility.isLockout) PhoneAuthStep.EnterPhone else it.step,
                        otpCode = if (verifyEligibility.isLockout || verifyEligibility.isExpired) "" else it.otpCode,
                        isLoading = false,
                        smsAutoReadListening = false,
                        securitySnapshot = updatedSnapshot,
                        statusMessage = null,
                        errorMessage = verifyEligibility.reason
                    )
                }
                return
            }
            is OtpVerifyEligibility.Allowed -> Unit
        }

        val code = state.otpCode.trim()
        if (code.length != 6) {
            _uiState.update { it.copy(errorMessage = "Please enter the full 6-digit OTP code.") }
            return
        }
        val credential = PhoneAuthProvider.getCredential(otpStep.verificationId, code)
        signInWithPhoneCredential(credential)
    }

    private fun signInWithPhoneCredential(credential: PhoneAuthCredential) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, errorMessage = null) }
            try {
                val existingUser = auth.currentUser
                val isLinkingNow = existingUser != null
                if (isLinkingNow) {
                    val alreadyHasPhone = !existingUser.phoneNumber.isNullOrBlank()
                    if (alreadyHasPhone) {
                        existingUser.updatePhoneNumber(credential).await()
                    } else {
                        existingUser.linkWithCredential(credential).await()
                    }
                    runCatching {
                        existingUser.reload().await()
                        existingUser.getIdToken(true).await()
                    }
                } else {
                    val result = auth.signInWithCredential(credential).await()
                    runCatching {
                        result.user?.getIdToken(false)?.await()
                    }
                }
                securityGuard.recordVerificationSuccess()
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        smsAutoReadListening = false,
                        securitySnapshot = securityGuard.snapshot(),
                        isPhoneProviderConfigError = false,
                        statusMessage = if (isLinkingNow) "Phone verified & linked!" else "Signed in securely!",
                        isAuthenticated = true
                    )
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: FirebaseAuthUserCollisionException) {
                Log.w(TAG, "Phone number already linked to another account")
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        statusMessage = null,
                        errorMessage = "This mobile number is already linked to another SafeHer account. Sign out and sign in directly with this number, or use a different mobile number."
                    )
                }
            } catch (e: FirebaseAuthRecentLoginRequiredException) {
                Log.w(TAG, "Recent login required before updating phone")
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        statusMessage = null,
                        errorMessage = "For security, please sign out and sign in again before changing your verified mobile number."
                    )
                }
            } catch (e: FirebaseAuthInvalidCredentialsException) {
                // Security Gate 5: Strict 3-Attempt Persistent Lockout
                Log.w(TAG, "Invalid OTP entered; incrementing security guard failure counter")
                when (val outcome = securityGuard.recordFailedVerificationAttempt()) {
                    is OtpFailureOutcome.LockedOut -> {
                        val lockedMsg = "3 incorrect OTP attempts detected. Verification session invalidated and locked for ${OtpSecurityGuard.formatMinutesSeconds(outcome.lockoutSecondsRemaining)}."
                        _uiState.update {
                            it.copy(
                                step = PhoneAuthStep.EnterPhone,
                                otpCode = "",
                                isLoading = false,
                                resendSecondsRemaining = 0,
                                smsAutoReadListening = false,
                                securitySnapshot = securityGuard.snapshot(),
                                statusMessage = null,
                                errorMessage = lockedMsg
                            )
                        }
                    }
                    is OtpFailureOutcome.AttemptsRemaining -> {
                        _uiState.update {
                            it.copy(
                                otpCode = "",
                                isLoading = false,
                                securitySnapshot = securityGuard.snapshot(),
                                statusMessage = null,
                                errorMessage = "Incorrect OTP code. ${outcome.remainingAttempts} attempt(s) remaining before 15-minute security lockout."
                            )
                        }
                    }
                }
            } catch (e: FirebaseNetworkException) {
                Log.w(TAG, "Network unavailable while verifying OTP")
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        statusMessage = null,
                        errorMessage = "Network connection lost while verifying your code. Please try again."
                    )
                }
            } catch (e: Exception) {
                Log.e(TAG, "Phone sign-in failed", e)
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        statusMessage = null,
                        errorMessage = e.localizedMessage ?: "Verification failed. Please retry or continue with Google."
                    )
                }
            }
        }
    }

    fun onExternalAuthSuccess() {
        _uiState.update {
            it.copy(
                isLoading = false,
                errorMessage = null,
                isPhoneProviderConfigError = false,
                isAuthenticated = true
            )
        }
    }

    fun setError(message: String?) {
        _uiState.update { it.copy(isLoading = false, errorMessage = message) }
    }

    fun setStatus(message: String?) {
        _uiState.update { it.copy(isLoading = false, statusMessage = message) }
    }

    private fun startSecurityTicker() {
        tickerJob?.cancel()
        tickerJob = viewModelScope.launch {
            while (isActive) {
                delay(1000L)
                val snap = securityGuard.snapshot()
                _uiState.update { current ->
                    val nextResend = (current.resendSecondsRemaining - 1).coerceAtLeast(0)
                    val expiredInOtpStep = current.step is PhoneAuthStep.EnterOtp &&
                        !snap.hasActiveOtpSession &&
                        !snap.isLockedOut &&
                        !current.isLoading &&
                        current.errorMessage == null
                    current.copy(
                        resendSecondsRemaining = nextResend,
                        securitySnapshot = snap,
                        errorMessage = if (expiredInOtpStep) {
                            "OTP expired after 2 minutes. Tap Resend Code to receive a new real-time SMS."
                        } else {
                            current.errorMessage
                        }
                    )
                }
            }
        }
    }

    companion object {
        private const val TAG = "PhoneLoginVM"
        private const val RESEND_COOLDOWN_SECONDS = 60

        val Factory: ViewModelProvider.Factory = viewModelFactory {
            initializer {
                val app = this[APPLICATION_KEY]
                    ?: error("Application context unavailable for PhoneLoginViewModel")
                PhoneLoginViewModel(securityGuard = OtpSecurityGuard(app))
            }
        }
    }
}

class LoginActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Configure Firebase App Check (Play Integrity in release / Debug in debug) before Phone Auth
        configureAppCheck(this, intent)
        enableEdgeToEdge()

        setContent {
            SafeHerTheme {
                val viewModel: PhoneLoginViewModel = viewModel(factory = PhoneLoginViewModel.Factory)
                val uiState by viewModel.uiState.collectAsStateWithLifecycle()
                val autoReadFilledMsg = stringResource(R.string.otp_security_auto_read_filled)

                LaunchedEffect(Unit) {
                    viewModel.refreshAccountAndSecurity(this@LoginActivity)
                }

                // Dynamic FLAG_SECURE: block screenshots & screen recordings while OTP step is visible
                val isOtpStep = uiState.step is PhoneAuthStep.EnterOtp
                DisposableEffect(isOtpStep) {
                    if (isOtpStep) {
                        window.addFlags(WindowManager.LayoutParams.FLAG_SECURE)
                    } else {
                        window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                    }
                    onDispose {
                        window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                    }
                }

                // Zero-Permission Google Play SMS User Consent API Launcher & BroadcastReceiver
                val smsConsentLauncher = rememberLauncherForActivityResult(
                    contract = ActivityResultContracts.StartActivityForResult()
                ) { result ->
                    if (result.resultCode == Activity.RESULT_OK && result.data != null) {
                        val smsMessage = result.data?.getStringExtra(SmsRetriever.EXTRA_SMS_MESSAGE)
                        viewModel.onSmsAutoReadReceived(smsMessage, autoReadFilledMsg)
                    } else {
                        viewModel.onSmsAutoReadTimeout()
                    }
                }

                DisposableEffect(this@LoginActivity) {
                    val receiver = SmsOtpAutoReadHelper.registerConsentReceiver(
                        context = this@LoginActivity,
                        onConsentIntentReady = { consentIntent ->
                            runCatching { smsConsentLauncher.launch(consentIntent) }
                                .onFailure { viewModel.onSmsAutoReadTimeout() }
                        },
                        onTimeout = { viewModel.onSmsAutoReadTimeout() }
                    )
                    onDispose {
                        runCatching { unregisterReceiver(receiver) }
                    }
                }

                LaunchedEffect(uiState.isAuthenticated) {
                    if (uiState.isAuthenticated) {
                        navigateToMain()
                    }
                }

                LoginScreen(
                    uiState = uiState,
                    activity = this,
                    onBack = { finish() },
                    onPhoneChange = viewModel::updatePhoneNumber,
                    onSendOtp = { viewModel.sendVerificationCode(this, isResend = false) },
                    onOtpChange = viewModel::updateOtpCode,
                    onVerifyOtp = viewModel::verifyOtpCode,
                    onResendOtp = { viewModel.sendVerificationCode(this, isResend = true) },
                    onChangeNumber = viewModel::returnToPhoneEntry,
                    onGoogleAuthSuccess = viewModel::onExternalAuthSuccess,
                    onAuthError = viewModel::setError,
                    onAuthStatus = viewModel::setStatus
                )
            }
        }
    }

    private fun navigateToMain() {
        setResult(Activity.RESULT_OK)
        val intent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        startActivity(intent)
        finish()
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LoginScreen(
    uiState: PhoneLoginUiState,
    activity: Activity,
    onBack: () -> Unit,
    onPhoneChange: (String) -> Unit,
    onSendOtp: () -> Unit,
    onOtpChange: (String) -> Unit,
    onVerifyOtp: () -> Unit,
    onResendOtp: () -> Unit,
    onChangeNumber: () -> Unit,
    onGoogleAuthSuccess: () -> Unit,
    onAuthError: (String?) -> Unit,
    onAuthStatus: (String?) -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val keyboard = LocalSoftwareKeyboardController.current
    val credentialManager = remember(context) { CredentialManager.create(context) }
    var googleBusy by remember { mutableStateOf(false) }
    val dismissedText = stringResource(R.string.login_google_dismissed)

    val triggerGoogleSignIn: () -> Unit = {
        onAuthError(null)
        onAuthStatus(null)
        googleBusy = true
        GoogleAuthHelper.onGoogleSignInClicked(
            context = activity,
            credentialManager = credentialManager,
            onAuthSuccess = {
                googleBusy = false
                onGoogleAuthSuccess()
            },
            onAuthError = { msg ->
                googleBusy = false
                onAuthError(msg)
            },
            scope = scope,
            onAuthCancelled = {
                googleBusy = false
                onAuthStatus(dismissedText)
            }
        )
    }

    val isOtpStep = uiState.step is PhoneAuthStep.EnterOtp
    val security = uiState.securitySnapshot
    val isSendBlockedBySecurity = security.isLockedOut || security.remainingSmsSendsInWindow <= 0

    BackHandler(enabled = isOtpStep) {
        onChangeNumber()
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets.safeDrawing,
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = stringResource(R.string.app_name),
                        style = MaterialTheme.typography.titleLarge,
                        color = MaterialTheme.colorScheme.primary
                    )
                },
                navigationIcon = {
                    IconButton(
                        onClick = { if (isOtpStep) onChangeNumber() else onBack() },
                        modifier = Modifier.testTag("login_back_button")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = stringResource(R.string.login_back_desc),
                            tint = MaterialTheme.colorScheme.primary
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background
                )
            )
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .imePadding(),
            contentAlignment = Alignment.TopCenter
        ) {
            Column(
                modifier = Modifier
                    .widthIn(max = 560.dp)
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Warm Trust Editorial Banner Card
                WarmTrustLoginHeader(isOtpStep = isOtpStep)

                // Live Real-Time OTP Security Shield (Play Integrity App Check + SMS Quota + Auto-Read)
                OtpSecurityShieldCard(
                    providerLabel = uiState.appCheckProviderLabel,
                    appCheckVerified = uiState.appCheckTokenVerified,
                    appCheckDetail = uiState.appCheckDetailMessage,
                    securitySnapshot = security,
                    smsAutoReadListening = uiState.smsAutoReadListening,
                    isOtpStep = isOtpStep
                )

                // Persistent Lockout or Rate-Limit Banner
                if (security.isLockedOut) {
                    OtpLockoutBanner(
                        isLockout = true,
                        retryAfterSeconds = security.lockoutSecondsRemaining
                    )
                } else if (security.remainingSmsSendsInWindow <= 0 && security.rateLimitRetryAfterSeconds > 0 && !isOtpStep) {
                    OtpLockoutBanner(
                        isLockout = false,
                        retryAfterSeconds = security.rateLimitRetryAfterSeconds
                    )
                }

                // Already Phone-Verified Banner
                if (!uiState.existingVerifiedPhone.isNullOrBlank()) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SafeEmeraldContainer),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Filled.VerifiedUser,
                                    contentDescription = null,
                                    tint = SafeEmerald,
                                    modifier = Modifier.size(22.dp)
                                )
                                Spacer(Modifier.width(10.dp))
                                Text(
                                    text = stringResource(R.string.login_already_verified_title),
                                    style = MaterialTheme.typography.titleMedium,
                                    color = SafeEmerald
                                )
                            }
                            Text(
                                text = stringResource(
                                    R.string.login_already_verified_body,
                                    OtpSecurityGuard.maskPhoneNumber(uiState.existingVerifiedPhone)
                                ),
                                style = MaterialTheme.typography.bodySmall,
                                color = SafeEmerald
                            )
                            Button(
                                onClick = onBack,
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(containerColor = SafeEmerald),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("login_return_verified_button")
                            ) {
                                Text(stringResource(R.string.login_return_to_app))
                            }
                        }
                    }
                }

                // Status / Feedback Banner
                if (!uiState.statusMessage.isNullOrBlank()) {
                    Surface(
                        color = SafeEmeraldContainer,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = SafeEmerald,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(Modifier.width(10.dp))
                            Text(
                                text = uiState.statusMessage,
                                style = MaterialTheme.typography.bodySmall,
                                color = SafeEmerald
                            )
                        }
                    }
                }

                // Error Banner
                if (!uiState.errorMessage.isNullOrBlank()) {
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("login_error_banner")
                    ) {
                        Text(
                            text = uiState.errorMessage,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(14.dp)
                        )
                    }
                }

                // Firebase Console Setup Guidance Card when Phone Auth Provider isn't enabled yet
                if (uiState.isPhoneProviderConfigError) {
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.secondaryContainer
                        ),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("phone_config_help_card")
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Filled.Info,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.onSecondaryContainer,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = stringResource(R.string.login_config_help_title),
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onSecondaryContainer
                                )
                            }
                            Text(
                                text = stringResource(R.string.login_config_help_body),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSecondaryContainer
                            )
                            if (!uiState.isLinkingExistingAccount) {
                                Button(
                                    onClick = triggerGoogleSignIn,
                                    enabled = !uiState.isLoading && !googleBusy,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(48.dp)
                                        .testTag("config_help_google_button")
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Shield,
                                        contentDescription = null,
                                        modifier = Modifier.size(18.dp)
                                    )
                                    Spacer(Modifier.width(8.dp))
                                    Text(stringResource(R.string.login_google_instant_cta))
                                }
                            } else {
                                OutlinedButton(
                                    onClick = onBack,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(48.dp)
                                        .testTag("config_help_return_button")
                                ) {
                                    Text(stringResource(R.string.login_return_to_app))
                                }
                            }
                        }
                    }
                }

                // Main Interactive Auth Card (Phone Entry <-> Hardened 6-Cell OTP Verification)
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(22.dp),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    AnimatedContent(
                        targetState = uiState.step,
                        transitionSpec = { fadeIn() togetherWith fadeOut() },
                        label = "PhoneOtpTransition"
                    ) { step ->
                        when (step) {
                            is PhoneAuthStep.EnterPhone -> {
                                Column(
                                    modifier = Modifier.padding(20.dp),
                                    verticalArrangement = Arrangement.spacedBy(16.dp)
                                ) {
                                    Text(
                                        text = if (uiState.isLinkingExistingAccount) {
                                            stringResource(R.string.login_link_phone_title)
                                        } else {
                                            stringResource(R.string.login_phone_title)
                                        },
                                        style = MaterialTheme.typography.headlineLarge,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = if (uiState.isLinkingExistingAccount && !uiState.linkedAccountLabel.isNullOrBlank()) {
                                            stringResource(R.string.login_link_phone_subtitle, uiState.linkedAccountLabel)
                                        } else {
                                            stringResource(R.string.login_phone_subtitle)
                                        },
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )

                                    // India (+91) Exclusive Region Badge
                                    Surface(
                                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.65f),
                                        shape = RoundedCornerShape(12.dp),
                                        modifier = Modifier.testTag("phone_country_code_91")
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.VerifiedUser,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.primary,
                                                modifier = Modifier.size(16.dp)
                                            )
                                            Text(
                                                text = stringResource(R.string.login_india_only_badge),
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = FontWeight.SemiBold,
                                                color = MaterialTheme.colorScheme.onPrimaryContainer
                                            )
                                        }
                                    }

                                    // Indian Mobile Number Input (+91 only)
                                    OutlinedTextField(
                                        value = uiState.localPhoneNumber,
                                        onValueChange = onPhoneChange,
                                        enabled = !uiState.isLoading && !security.isLockedOut,
                                        label = { Text(stringResource(R.string.login_phone_label)) },
                                        placeholder = {
                                            Text(stringResource(R.string.login_phone_placeholder))
                                        },
                                        prefix = {
                                            Text(
                                                text = "$INDIA_COUNTRY_CODE ",
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                        },
                                        leadingIcon = {
                                            Icon(
                                                imageVector = Icons.Filled.Phone,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.secondary
                                            )
                                        },
                                        supportingText = uiState.previewE164?.let { formatted ->
                                            {
                                                Text(
                                                    text = stringResource(R.string.login_e164_preview, formatted),
                                                    color = SafeEmerald
                                                )
                                            }
                                        },
                                        singleLine = true,
                                        keyboardOptions = KeyboardOptions(
                                            keyboardType = KeyboardType.Phone,
                                            imeAction = ImeAction.Done
                                        ),
                                        keyboardActions = KeyboardActions(
                                            onDone = {
                                                keyboard?.hide()
                                                if (!isSendBlockedBySecurity) onSendOtp()
                                            }
                                        ),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = MaterialTheme.colorScheme.primary
                                        ),
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .testTag("phone_number_input")
                                    )

                                    Button(
                                        onClick = {
                                            keyboard?.hide()
                                            onSendOtp()
                                        },
                                        enabled = !uiState.isLoading && !isSendBlockedBySecurity && uiState.localPhoneNumber.isNotBlank(),
                                        shape = RoundedCornerShape(16.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(54.dp)
                                            .testTag("send_otp_button")
                                    ) {
                                        if (uiState.isLoading) {
                                            CircularProgressIndicator(
                                                modifier = Modifier.size(20.dp),
                                                color = MaterialTheme.colorScheme.onPrimary,
                                                strokeWidth = 2.dp
                                            )
                                            Spacer(Modifier.width(10.dp))
                                            Text(stringResource(R.string.login_sending_otp))
                                        } else {
                                            Icon(
                                                imageVector = Icons.Filled.Sms,
                                                contentDescription = null,
                                                modifier = Modifier.size(18.dp)
                                            )
                                            Spacer(Modifier.width(8.dp))
                                            Text(
                                                text = stringResource(R.string.login_send_realtime_otp),
                                                style = MaterialTheme.typography.labelLarge
                                            )
                                        }
                                    }
                                }
                            }

                            is PhoneAuthStep.EnterOtp -> {
                                Column(
                                    modifier = Modifier.padding(20.dp),
                                    verticalArrangement = Arrangement.spacedBy(16.dp)
                                ) {
                                    Text(
                                        text = stringResource(R.string.login_otp_title),
                                        style = MaterialTheme.typography.headlineLarge,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = stringResource(R.string.login_otp_subtitle, step.maskedPhone),
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )

                                    // Live Attempts Remaining (3/3) & 2-Minute Expiry Countdown Pills
                                    OtpSessionStatusPills(
                                        attemptsRemaining = security.attemptsRemaining,
                                        otpSecondsRemaining = security.activeOtpSecondsRemaining
                                    )

                                    // 6-Cell Segmented Monospace OTP Display
                                    HardenedOtpDigitCells(code = uiState.otpCode)

                                    // Accessible 6-Digit OTP Input Field
                                    OutlinedTextField(
                                        value = uiState.otpCode,
                                        onValueChange = onOtpChange,
                                        enabled = !uiState.isLoading && !security.isLockedOut && security.activeOtpSecondsRemaining > 0,
                                        label = { Text(stringResource(R.string.login_otp_label)) },
                                        leadingIcon = {
                                            Icon(
                                                imageVector = Icons.Filled.Lock,
                                                contentDescription = null,
                                                tint = MaterialTheme.colorScheme.secondary
                                            )
                                        },
                                        singleLine = true,
                                        keyboardOptions = KeyboardOptions(
                                            keyboardType = KeyboardType.NumberPassword,
                                            imeAction = ImeAction.Done
                                        ),
                                        keyboardActions = KeyboardActions(
                                            onDone = {
                                                keyboard?.hide()
                                                onVerifyOtp()
                                            }
                                        ),
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .testTag("otp_code_input")
                                    )

                                    Button(
                                        onClick = {
                                            keyboard?.hide()
                                            onVerifyOtp()
                                        },
                                        enabled = !uiState.isLoading &&
                                            !security.isLockedOut &&
                                            security.activeOtpSecondsRemaining > 0 &&
                                            uiState.otpCode.length == 6,
                                        shape = RoundedCornerShape(16.dp),
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = MaterialTheme.colorScheme.secondary,
                                            contentColor = MaterialTheme.colorScheme.onSecondary
                                        ),
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(54.dp)
                                            .testTag("verify_otp_button")
                                    ) {
                                        if (uiState.isLoading) {
                                            CircularProgressIndicator(
                                                modifier = Modifier.size(20.dp),
                                                color = MaterialTheme.colorScheme.onSecondary,
                                                strokeWidth = 2.dp
                                            )
                                            Spacer(Modifier.width(10.dp))
                                            Text(stringResource(R.string.login_verifying_otp))
                                        } else {
                                            Icon(
                                                imageVector = Icons.Filled.CheckCircle,
                                                contentDescription = null,
                                                modifier = Modifier.size(18.dp)
                                            )
                                            Spacer(Modifier.width(8.dp))
                                            Text(
                                                text = stringResource(R.string.login_verify_otp),
                                                style = MaterialTheme.typography.labelLarge
                                            )
                                        }
                                    }

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        TextButton(
                                            onClick = onChangeNumber,
                                            enabled = !uiState.isLoading,
                                            modifier = Modifier.testTag("change_phone_button")
                                        ) {
                                            Text(stringResource(R.string.login_change_number))
                                        }

                                        TextButton(
                                            onClick = onResendOtp,
                                            enabled = !uiState.isLoading &&
                                                uiState.resendSecondsRemaining == 0 &&
                                                !isSendBlockedBySecurity,
                                            modifier = Modifier.testTag("resend_otp_button")
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.Refresh,
                                                contentDescription = null,
                                                modifier = Modifier.size(16.dp)
                                            )
                                            Spacer(Modifier.width(4.dp))
                                            Text(
                                                if (uiState.resendSecondsRemaining > 0) {
                                                    stringResource(
                                                        R.string.login_resend_countdown,
                                                        uiState.resendSecondsRemaining
                                                    )
                                                } else {
                                                    stringResource(R.string.login_resend_otp)
                                                }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Zero-Friction Google Sign-In Alternative
                if (!uiState.isLinkingExistingAccount) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HorizontalDivider(modifier = Modifier.weight(1f))
                        Text(
                            text = stringResource(R.string.login_or_divider),
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 12.dp)
                        )
                        HorizontalDivider(modifier = Modifier.weight(1f))
                    }

                    OutlinedButton(
                        onClick = triggerGoogleSignIn,
                        enabled = !uiState.isLoading && !googleBusy,
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("login_google_fallback_button")
                    ) {
                        if (googleBusy) {
                            CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text(stringResource(R.string.login_google_signing_in))
                        } else {
                            Icon(
                                imageVector = Icons.Filled.Shield,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                text = stringResource(R.string.login_google_alt),
                                style = MaterialTheme.typography.labelLarge
                            )
                        }
                    }
                }

                // DPDP Privacy Footer
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 4.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    Icon(
                        imageVector = Icons.Filled.Lock,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.secondary,
                        modifier = Modifier
                            .padding(top = 2.dp)
                            .size(15.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = stringResource(R.string.login_privacy_footer),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }
    }
}

@Composable
private fun WarmTrustLoginHeader(isOtpStep: Boolean) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(24.dp))
            .background(Brush.linearGradient(listOf(DeepPlum, DeepPlumDark)))
    ) {
        FloatingRoseBlobsCanvas(
            modifier = Modifier.matchParentSize(),
            showSilkWaves = true
        )
        Column(
            modifier = Modifier.padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    color = TerracottaCoral,
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        text = stringResource(R.string.login_header_eyebrow),
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.14f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Filled.Shield,
                        contentDescription = null,
                        tint = Color(0xFFFFD3C4),
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                StepPill(
                    number = "1",
                    label = "Phone",
                    active = !isOtpStep,
                    completed = isOtpStep
                )
                Box(
                    modifier = Modifier
                        .width(20.dp)
                        .height(2.dp)
                        .background(Color.White.copy(alpha = 0.35f))
                )
                StepPill(
                    number = "2",
                    label = "OTP Code",
                    active = isOtpStep,
                    completed = false
                )
            }
        }
    }
}

@Composable
private fun StepPill(
    number: String,
    label: String,
    active: Boolean,
    completed: Boolean
) {
    val bg = when {
        completed -> SafeEmerald
        active -> Color.White
        else -> Color.White.copy(alpha = 0.16f)
    }
    val fg = when {
        completed -> Color.White
        active -> DeepPlum
        else -> Color.White.copy(alpha = 0.78f)
    }
    Surface(color = bg, shape = RoundedCornerShape(50)) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = if (completed) "✓" else number,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.Bold,
                color = fg
            )
            Spacer(Modifier.width(6.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = FontWeight.SemiBold,
                color = fg
            )
        }
    }
}
