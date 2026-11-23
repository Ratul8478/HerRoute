package com.example.ui

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.core.UiState
import com.example.data.device.DeviceSafetyHelpers
import com.example.ui.auth.AuthScreen
import com.example.ui.auth.GoogleAuthHelper
import com.example.ui.auth.OnboardingScreen
import com.example.ui.components.SosConfirmationOverlay
import com.example.ui.screens.DashboardScreen
import com.example.viewmodel.SafeHerViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.launch

internal fun FirebaseAuth.authStateFlow(): Flow<FirebaseUser?> = callbackFlow {
    trySend(currentUser)
    val authListener = FirebaseAuth.AuthStateListener { auth ->
        trySend(auth.currentUser)
    }
    val idTokenListener = FirebaseAuth.IdTokenListener { auth ->
        trySend(auth.currentUser)
    }
    addAuthStateListener(authListener)
    addIdTokenListener(idTokenListener)
    awaitClose {
        removeAuthStateListener(authListener)
        removeIdTokenListener(idTokenListener)
    }
}

@Composable
fun SafeHerRootNavigation(auth: FirebaseAuth = Firebase.auth) {
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)
    val user = currentUser

    if (user == null) {
        AuthScreen(
            onAuthSuccess = {
                // AuthStateListener + IdTokenListener drive the transition automatically
            }
        )
    } else {
        key(user.uid) {
            AuthenticatedSafeHerShell(
                currentUserId = user.uid,
                defaultDisplayName = user.displayName.orEmpty()
            )
        }
    }
}

@Composable
private fun AuthenticatedSafeHerShell(
    currentUserId: String,
    defaultDisplayName: String
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val scope = rememberCoroutineScope()
    val viewModel: SafeHerViewModel = viewModel(
        key = currentUserId,
        factory = SafeHerViewModel.provideFactory(currentUserId)
    )

    DisposableEffect(lifecycleOwner, viewModel) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                viewModel.refreshAuthVerificationState()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val statusBanner by viewModel.statusBanner.collectAsStateWithLifecycle()
    val activeSosOverlay by viewModel.activeSosOverlay.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()
    val selectedCity by viewModel.selectedCity.collectAsStateWithLifecycle()

    val snackbarHostState = remember { SnackbarHostState() }

    val handleSignOut: () -> Unit = {
        GoogleAuthHelper.signOut(context = context, scope = scope)
    }

    LaunchedEffect(statusBanner) {
        statusBanner?.let { msg ->
            snackbarHostState.showSnackbar(msg)
            viewModel.clearBanner()
        }
    }

    val sosLocationLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) {
        scope.launch {
            val captured = DeviceSafetyHelpers.captureBestLocation(context, selectedCity)
            viewModel.triggerSos(captured.latitude, captured.longitude, captured.label)
        }
    }

    val triggerSosFlow: () -> Unit = {
        if (DeviceSafetyHelpers.hasLocationPermission(context)) {
            scope.launch {
                val captured = DeviceSafetyHelpers.captureBestLocation(context, selectedCity)
                viewModel.triggerSos(captured.latitude, captured.longitude, captured.label)
            }
        } else {
            sosLocationLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_COARSE_LOCATION,
                    Manifest.permission.ACCESS_FINE_LOCATION
                )
            )
        }
    }

    when (val state = profileState) {
        is UiState.Loading -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator(color = MaterialTheme.colorScheme.primary)
                    Spacer(Modifier.height(12.dp))
                    Text("Opening your encrypted SafeHer vault...", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }

        is UiState.Error -> {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background)
                    .padding(24.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Unable to load profile", style = MaterialTheme.typography.headlineMedium)
                    Spacer(Modifier.height(8.dp))
                    Text(state.message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    Spacer(Modifier.height(16.dp))
                    Button(onClick = handleSignOut) { Text("Sign Out & Retry") }
                }
            }
        }

        is UiState.Success -> {
            val profile = state.data
            if (profile == null || profile.consentVersion.isBlank()) {
                OnboardingScreen(
                    defaultDisplayName = defaultDisplayName,
                    isBusy = actionBusy,
                    bannerMessage = statusBanner,
                    onComplete = { name, city, phone, emName, emPhone, consents ->
                        viewModel.completeOnboarding(name, city, phone, emName, emPhone, consents)
                    },
                    onSignOut = handleSignOut
                )
            } else {
                LaunchedEffect(profile.city) {
                    if (profile.city.isNotBlank()) {
                        viewModel.selectCity(profile.city)
                    }
                }

                Box(modifier = Modifier.fillMaxSize()) {
                    DashboardScreen(
                        viewModel = viewModel,
                        profile = profile,
                        snackbarHostState = snackbarHostState,
                        onTriggerSos = triggerSosFlow,
                        onSignOut = handleSignOut
                    )

                    // Full-screen SOS Confirmation & 10-Second Cancel Overlay
                    activeSosOverlay?.let { sosState ->
                        SosConfirmationOverlay(
                            state = sosState,
                            onCancelWithinWindow = { viewModel.cancelActiveSos() },
                            onDispatchedAndClose = { note -> viewModel.dismissSosOverlay(note) }
                        )
                    }
                }
            }
        }
    }
}
