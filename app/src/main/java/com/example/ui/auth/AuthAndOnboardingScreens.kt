package com.example.ui.auth

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.util.Log
import com.example.INDIA_COUNTRY_CODE
import com.example.NormalizedPhoneResult
import com.example.PhoneNumberNormalizer
import com.example.ui.components.FloatingRoseBlobsCanvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.LocationCity
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.Credential
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException
import androidx.credentials.exceptions.GetCredentialUnsupportedException
import androidx.credentials.exceptions.NoCredentialException
import com.example.LoginActivity
import com.example.R
import com.example.data.model.SafeHerConstants
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential.Companion.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.Firebase
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.auth.FirebaseAuthException
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.auth
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext

internal tailrec fun Context.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}

object GoogleAuthHelper {
    private const val TAG = "Auth"

    private fun resolveWebClientId(context: Context): String? =
        runCatching { context.getString(R.string.default_web_client_id).trim() }
            .getOrNull()
            ?.takeIf { it.isNotBlank() }

    private suspend fun signInFirebaseWithGoogleCredential(credential: Credential): Boolean {
        if (credential !is CustomCredential || credential.type != TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
            return false
        }
        val idToken = GoogleIdTokenCredential.createFrom(credential.data).idToken
        val firebaseCred = GoogleAuthProvider.getCredential(idToken, null)
        Firebase.auth.signInWithCredential(firebaseCred).await()
        // Ensure fresh token & profile metadata are ready before Firestore streams mount
        runCatching { Firebase.auth.currentUser?.getIdToken(false)?.await() }
        return true
    }

    fun attemptAutoSignIn(
        context: Context,
        credentialManager: CredentialManager,
        onAuthSuccess: () -> Unit,
        onUnauthenticated: () -> Unit,
        scope: CoroutineScope
    ): Job? {
        if (Firebase.auth.currentUser != null) {
            onAuthSuccess()
            return null
        }
        val activityContext = context.findActivity()
        val clientId = resolveWebClientId(context)
        if (activityContext == null || clientId == null) {
            onUnauthenticated()
            return null
        }
        val googleIdOption = GetGoogleIdOption.Builder()
            .setFilterByAuthorizedAccounts(true)
            .setServerClientId(clientId)
            .setAutoSelectEnabled(true)
            .build()
        val request = GetCredentialRequest.Builder()
            .addCredentialOption(googleIdOption)
            .build()
        return scope.launch {
            try {
                val cred = credentialManager.getCredential(activityContext, request).credential
                if (signInFirebaseWithGoogleCredential(cred)) {
                    onAuthSuccess()
                } else {
                    onUnauthenticated()
                }
            } catch (e: CancellationException) {
                // Propagate coroutine cancellation (e.g., user tapped manual Sign In button)
                throw e
            } catch (e: GetCredentialCancellationException) {
                Log.w(TAG, "Silent Google auto sign-in cancelled: ${e.message}")
                onUnauthenticated()
            } catch (_: Exception) {
                onUnauthenticated()
            }
        }
    }

    fun onGoogleSignInClicked(
        context: Context,
        credentialManager: CredentialManager,
        onAuthSuccess: () -> Unit,
        onAuthError: (String) -> Unit,
        scope: CoroutineScope,
        onAuthCancelled: () -> Unit = {}
    ): Job? {
        val activityContext = context.findActivity()
        if (activityContext == null) {
            onAuthError("Unable to open Google Sign-In dialog from this screen context.")
            return null
        }
        val clientId = resolveWebClientId(activityContext)
        if (clientId == null) {
            onAuthError("Google Sign-In configuration is missing (default_web_client_id). Please rebuild the app.")
            return null
        }

        // Strict single-option request for explicit interactive Sign-In button click
        val signInOption = GetSignInWithGoogleOption.Builder(serverClientId = clientId).build()
        val primaryRequest = GetCredentialRequest.Builder()
            .addCredentialOption(signInOption)
            .build()

        return scope.launch {
            try {
                val credential = try {
                    credentialManager.getCredential(activityContext, primaryRequest).credential
                } catch (noCred: NoCredentialException) {
                    Log.w(TAG, "GetSignInWithGoogleOption returned NoCredentialException; retrying with GetGoogleIdOption(filterByAuthorizedAccounts=false)", noCred)
                    // Secondary single-option request for devices where Sign-In button option finds no cached profile
                    val fallbackOption = GetGoogleIdOption.Builder()
                        .setFilterByAuthorizedAccounts(false)
                        .setServerClientId(clientId)
                        .build()
                    val fallbackRequest = GetCredentialRequest.Builder()
                        .addCredentialOption(fallbackOption)
                        .build()
                    credentialManager.getCredential(activityContext, fallbackRequest).credential
                }

                if (signInFirebaseWithGoogleCredential(credential)) {
                    onAuthSuccess()
                } else {
                    onAuthError("Unexpected credential returned by Google Play Services. Please try again.")
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: GetCredentialCancellationException) {
                // Separate cancellation handling: user dismissed the Google sheet or system cancelled
                Log.w(TAG, "Google Sign-In cancelled or dismissed: ${e.message}", e)
                onAuthCancelled()
            } catch (e: NoCredentialException) {
                Log.w(TAG, "No Google account credentials available on device", e)
                onAuthError(
                    "No Google account is signed in on this device. Add a Google account in Android Settings → Passwords & accounts, then tap Sign in with Google again."
                )
            } catch (e: GetCredentialProviderConfigurationException) {
                Log.e(TAG, "Google Credential Manager provider configuration error", e)
                onAuthError(
                    "Google Play Services is unavailable or needs an update on this device. Please update Google Play Services or use Phone OTP."
                )
            } catch (e: GetCredentialUnsupportedException) {
                Log.e(TAG, "Credential Manager unsupported on device", e)
                onAuthError(
                    "Google Credential Manager is not supported on this device profile. Try Phone OTP sign-in below."
                )
            } catch (e: GoogleIdTokenParsingException) {
                Log.e(TAG, "Failed to parse Google ID token", e)
                onAuthError("Could not read Google sign-in token. Please try again.")
            } catch (e: FirebaseNetworkException) {
                Log.w(TAG, "Network unavailable during Google Sign-In", e)
                onAuthError("No internet connection. Check your network and try again.")
            } catch (e: FirebaseAuthException) {
                Log.e(TAG, "Firebase Auth rejected Google credential (${e.errorCode})", e)
                val friendly = when (e.errorCode) {
                    "ERROR_ACCOUNT_EXISTS_WITH_DIFFERENT_CREDENTIAL" ->
                        "An account already exists with this email using another sign-in method. Sign in with Phone OTP instead."
                    "ERROR_USER_DISABLED" ->
                        "This SafeHer account has been disabled. Contact support for help."
                    else -> e.localizedMessage ?: "Firebase authentication failed (${e.errorCode}). Please try again."
                }
                onAuthError(friendly)
            } catch (e: GetCredentialException) {
                Log.e(TAG, "Google Credential Manager failed: ${e.type}", e)
                onAuthError(
                    e.errorMessage?.toString()?.takeIf { it.isNotBlank() }
                        ?: "Google Sign-In could not complete. Verify a Google account is signed in on this device and try again."
                )
            } catch (e: Exception) {
                Log.e(TAG, "Google Sign-In failed unexpectedly", e)
                onAuthError(e.localizedMessage ?: "Sign in failed. Please try again.")
            }
        }
    }

    fun signOut(
        context: Context,
        scope: CoroutineScope,
        onSignOutComplete: () -> Unit = {}
    ) {
        val credentialManager = CredentialManager.create(context.applicationContext)
        scope.launch {
            withContext(NonCancellable) {
                try {
                    credentialManager.clearCredentialState(ClearCredentialStateRequest())
                } catch (e: Exception) {
                    Log.w(TAG, "Failed to clear credential state: ${e.message}")
                } finally {
                    Firebase.auth.signOut()
                    onSignOutComplete()
                }
            }
        }
    }
}

@Composable
fun AuthScreen(
    onAuthSuccess: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }
    var isLoading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var infoMessage by remember { mutableStateOf<String?>(null) }
    var autoSignInJob by remember { mutableStateOf<Job?>(null) }
    val dismissedText = stringResource(R.string.login_google_dismissed)

    LaunchedEffect(Unit) {
        autoSignInJob = GoogleAuthHelper.attemptAutoSignIn(
            context = context,
            credentialManager = credentialManager,
            onAuthSuccess = onAuthSuccess,
            onUnauthenticated = {},
            scope = scope
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .safeDrawingPadding(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 560.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp)
        ) {
            // Editorial Hero Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(230.dp)
                    .clip(RoundedCornerShape(24.dp))
            ) {
                Image(
                    painter = painterResource(id = R.drawable.safeher_welcome_hero_1795162185450),
                    contentDescription = "SafeHer Travel editorial illustration of a solo woman traveler in Jaipur",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(Color(0x227A0E3D), Color(0xD8520828))
                            )
                        )
                )
                FloatingRoseBlobsCanvas(
                    modifier = Modifier.fillMaxSize(),
                    showSilkWaves = true
                )
                Column(
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(20.dp)
                ) {
                    Surface(
                        color = MaterialTheme.colorScheme.secondary,
                        shape = RoundedCornerShape(50)
                    ) {
                        Text(
                            text = "INDIA WOMEN'S TRAVEL SAFETY",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                    Spacer(Modifier.height(8.dp))
                    Text(
                        text = "SafeHer Travel",
                        style = MaterialTheme.typography.displayMedium,
                        color = Color.White
                    )
                    Text(
                        text = "Explore India freely with live safety intel, vetted companions, and 3-second SOS.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.9f)
                    )
                }
            }

            // Trust Pillars
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(20.dp)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    TrustPillarRow(
                        icon = Icons.Filled.Shield,
                        title = "Live Grounded Safety Intel",
                        subtitle = "Neighborhood scores, encrypted community reports & Gemini Maps/Search briefs."
                    )
                    TrustPillarRow(
                        icon = Icons.Filled.VerifiedUser,
                        title = "Verified Women Companions",
                        subtitle = "Book local women guides across Indian cities with transparent INR pricing."
                    )
                    TrustPillarRow(
                        icon = Icons.Filled.Lock,
                        title = "DPDP Act Privacy-First",
                        subtitle = "AES-256-GCM encrypted emergency contacts, granular consents & instant data export."
                    )
                }
            }

            if (errorMessage != null) {
                Surface(
                    color = MaterialTheme.colorScheme.errorContainer,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("auth_error_banner")
                ) {
                    Text(
                        text = errorMessage!!,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onErrorContainer,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            } else if (infoMessage != null) {
                Surface(
                    color = MaterialTheme.colorScheme.secondaryContainer,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("auth_info_banner")
                ) {
                    Text(
                        text = infoMessage!!,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSecondaryContainer,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            }

            Button(
                onClick = {
                    // Cancel any in-flight silent auto sign-in before launching interactive sign-in
                    autoSignInJob?.cancel()
                    autoSignInJob = null
                    errorMessage = null
                    infoMessage = null
                    isLoading = true
                    GoogleAuthHelper.onGoogleSignInClicked(
                        context = context,
                        credentialManager = credentialManager,
                        onAuthSuccess = {
                            isLoading = false
                            onAuthSuccess()
                        },
                        onAuthError = { msg ->
                            isLoading = false
                            errorMessage = msg
                        },
                        scope = scope,
                        onAuthCancelled = {
                            isLoading = false
                            infoMessage = dismissedText
                        }
                    )
                },
                enabled = !isLoading,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .testTag("google_sign_in_button"),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary)
            ) {
                if (isLoading) {
                    CircularProgressIndicator(
                        modifier = Modifier.size(22.dp),
                        color = MaterialTheme.colorScheme.onPrimary,
                        strokeWidth = 2.dp
                    )
                    Spacer(Modifier.width(12.dp))
                    Text(stringResource(R.string.login_google_signing_in))
                } else {
                    Icon(Icons.Filled.Shield, contentDescription = null)
                    Spacer(Modifier.width(10.dp))
                    Text(stringResource(R.string.login_google_alt), style = MaterialTheme.typography.labelLarge)
                }
            }

            OutlinedButton(
                onClick = {
                    autoSignInJob?.cancel()
                    autoSignInJob = null
                    val intent = Intent(context, LoginActivity::class.java)
                    context.startActivity(intent)
                },
                enabled = !isLoading,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp)
                    .testTag("open_phone_otp_login_button"),
                shape = RoundedCornerShape(16.dp)
            ) {
                Icon(Icons.Filled.Phone, contentDescription = null)
                Spacer(Modifier.width(10.dp))
                Text(stringResource(R.string.login_phone_entry_cta), style = MaterialTheme.typography.labelLarge)
            }

            Text(
                text = "Zero anonymous tracking. Sign in to establish your zero-trust encrypted SafeHer vault.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 4.dp)
            )
        }
    }
}

@Composable
private fun TrustPillarRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    title: String,
    subtitle: String
) {
    Row(verticalAlignment = Alignment.Top) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(CircleShape)
                .background(MaterialTheme.colorScheme.primaryContainer),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(20.dp)
            )
        }
        Spacer(Modifier.width(12.dp))
        Column {
            Text(title, style = MaterialTheme.typography.titleSmall)
            Text(
                subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun OnboardingScreen(
    defaultDisplayName: String,
    isBusy: Boolean,
    bannerMessage: String?,
    onComplete: (
        displayName: String,
        city: String,
        phone: String,
        emergencyName: String,
        emergencyPhone: String,
        consents: Set<String>
    ) -> Unit,
    onSignOut: () -> Unit
) {
    var step by remember { mutableIntStateOf(1) }
    var displayName by remember { mutableStateOf(defaultDisplayName) }
    var selectedCity by remember { mutableStateOf("Jaipur") }
    var userPhone by remember { mutableStateOf("") }
    var emergencyName by remember { mutableStateOf("") }
    var emergencyPhone by remember { mutableStateOf("") }
    var consentedPurposes by remember {
        mutableStateOf(setOf("trip_planning", "safety_alerts", "companion_matching"))
    }
    var validationError by remember { mutableStateOf<String?>(null) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .safeDrawingPadding(),
        contentAlignment = Alignment.TopCenter
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 580.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Step $step of 3",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.secondary
                    )
                    Text(
                        text = when (step) {
                            1 -> "Your Travel Profile"
                            2 -> "Emergency Safety Circle"
                            else -> "DPDP Act Consent"
                        },
                        style = MaterialTheme.typography.headlineLarge
                    )
                }
                OutlinedButton(
                    onClick = onSignOut,
                    modifier = Modifier.testTag("onboarding_sign_out_button")
                ) {
                    Text("Sign Out")
                }
            }

            LinearProgressIndicator(
                progress = { step / 3f },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .clip(RoundedCornerShape(50)),
                color = MaterialTheme.colorScheme.secondary
            )

            if (bannerMessage != null || validationError != null) {
                Surface(
                    color = MaterialTheme.colorScheme.errorContainer,
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text(
                        text = validationError ?: bannerMessage.orEmpty(),
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onErrorContainer,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            }

            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(20.dp)
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    when (step) {
                        1 -> {
                            OutlinedTextField(
                                value = displayName,
                                onValueChange = { displayName = it },
                                label = { Text("Display Name") },
                                leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null) },
                                singleLine = true,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("onboarding_name_input")
                            )
                            OutlinedTextField(
                                value = userPhone,
                                onValueChange = { raw ->
                                    userPhone = if (PhoneNumberNormalizer.hasForeignCountryPrefix(raw)) {
                                        validationError = "Only Indian mobile numbers starting with +91 are supported."
                                        userPhone
                                    } else {
                                        validationError = null
                                        PhoneNumberNormalizer.extractCountryCodeAndLocal(raw).second
                                    }
                                },
                                label = { Text("Your Indian Mobile Number (Optional, SHA-256 hashed)") },
                                placeholder = { Text("98765 43210") },
                                prefix = {
                                    Text(
                                        text = "$INDIA_COUNTRY_CODE ",
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                },
                                leadingIcon = { Icon(Icons.Filled.Phone, contentDescription = null) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                                singleLine = true,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("onboarding_phone_input")
                            )
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    Icons.Filled.LocationCity,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text("Primary City in India", style = MaterialTheme.typography.titleSmall)
                            }
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                SafeHerConstants.INDIAN_CITIES.forEach { city ->
                                    FilterChip(
                                        selected = selectedCity == city,
                                        onClick = { selectedCity = city },
                                        label = { Text(city) },
                                        modifier = Modifier.testTag("city_chip_${city.lowercase().replace(" ", "_")}")
                                    )
                                }
                            }
                        }

                        2 -> {
                            Text(
                                text = "Your emergency contact is encrypted with AES-256-GCM before leaving your device. Used strictly for SOS and overdue check-ins.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            OutlinedTextField(
                                value = emergencyName,
                                onValueChange = { emergencyName = it },
                                label = { Text("Emergency Contact Name") },
                                leadingIcon = { Icon(Icons.Filled.Person, contentDescription = null) },
                                singleLine = true,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("onboarding_emergency_name_input")
                            )
                            OutlinedTextField(
                                value = emergencyPhone,
                                onValueChange = { raw ->
                                    emergencyPhone = if (PhoneNumberNormalizer.hasForeignCountryPrefix(raw)) {
                                        validationError = "Only Indian mobile numbers starting with +91 are supported."
                                        emergencyPhone
                                    } else {
                                        validationError = null
                                        PhoneNumberNormalizer.extractCountryCodeAndLocal(raw).second
                                    }
                                },
                                label = { Text("Emergency Indian Mobile (+91)") },
                                placeholder = { Text("98765 43210") },
                                prefix = {
                                    Text(
                                        text = "$INDIA_COUNTRY_CODE ",
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                },
                                leadingIcon = { Icon(Icons.Filled.Phone, contentDescription = null) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                                singleLine = true,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("onboarding_emergency_phone_input")
                            )
                        }

                        3 -> {
                            Text(
                                text = "Under India's Digital Personal Data Protection (DPDP) Act, SafeHer records explicit per-purpose consent (notice v1). You can export or withdraw consent anytime in Privacy Center.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            SafeHerConstants.DPDP_PURPOSES.forEach { (code, description) ->
                                val checked = code in consentedPurposes
                                Surface(
                                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Row(
                                        modifier = Modifier.padding(12.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Checkbox(
                                            checked = checked,
                                            onCheckedChange = { isChecked ->
                                                consentedPurposes = if (isChecked) consentedPurposes + code
                                                else consentedPurposes - code
                                            },
                                            modifier = Modifier.testTag("consent_checkbox_$code")
                                        )
                                        Spacer(Modifier.width(8.dp))
                                        Column {
                                            Text(
                                                text = code.replace("_", " ").uppercase(),
                                                style = MaterialTheme.typography.labelMedium,
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                            Text(
                                                text = description,
                                                style = MaterialTheme.typography.bodySmall
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (step > 1) {
                    OutlinedButton(
                        onClick = {
                            validationError = null
                            step -= 1
                        },
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                            .testTag("onboarding_back_button")
                    ) {
                        Text("Back")
                    }
                }
                Button(
                    onClick = {
                        validationError = null
                        when (step) {
                            1 -> {
                                val normalizedUserPhone = if (userPhone.isNotBlank()) {
                                    PhoneNumberNormalizer.normalize(INDIA_COUNTRY_CODE, userPhone)
                                } else {
                                    null
                                }
                                if (displayName.trim().length < 2) {
                                    validationError = "Please enter your display name (at least 2 characters)."
                                } else if (normalizedUserPhone is NormalizedPhoneResult.Invalid) {
                                    validationError = normalizedUserPhone.reason
                                } else {
                                    step = 2
                                }
                            }
                            2 -> {
                                val normalizedEmergency = PhoneNumberNormalizer.normalize(
                                    INDIA_COUNTRY_CODE,
                                    emergencyPhone
                                )
                                if (emergencyName.trim().isEmpty()) {
                                    validationError = "Please enter an emergency contact name."
                                } else if (normalizedEmergency is NormalizedPhoneResult.Invalid) {
                                    validationError = normalizedEmergency.reason
                                } else {
                                    step = 3
                                }
                            }
                            3 -> {
                                if (consentedPurposes.size < 3) {
                                    validationError = "Please accept all 3 DPDP purpose consents to activate safety features."
                                } else {
                                    val finalUserPhone = (PhoneNumberNormalizer.normalize(
                                        INDIA_COUNTRY_CODE,
                                        userPhone
                                    ) as? NormalizedPhoneResult.Valid)?.e164.orEmpty()
                                    val finalEmergencyPhone = (PhoneNumberNormalizer.normalize(
                                        INDIA_COUNTRY_CODE,
                                        emergencyPhone
                                    ) as? NormalizedPhoneResult.Valid)?.e164 ?: emergencyPhone.trim()
                                    onComplete(
                                        displayName.trim(),
                                        selectedCity,
                                        finalUserPhone,
                                        emergencyName.trim(),
                                        finalEmergencyPhone,
                                        consentedPurposes
                                    )
                                }
                            }
                        }
                    },
                    enabled = !isBusy,
                    modifier = Modifier
                        .weight(1f)
                        .height(52.dp)
                        .testTag("onboarding_continue_button"),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    if (isBusy) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(20.dp),
                            color = MaterialTheme.colorScheme.onPrimary,
                            strokeWidth = 2.dp
                        )
                    } else {
                        Icon(
                            if (step == 3) Icons.Filled.CheckCircle else Icons.Filled.Shield,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(if (step == 3) "Activate SafeHer" else "Continue")
                    }
                }
            }
        }
    }
}
