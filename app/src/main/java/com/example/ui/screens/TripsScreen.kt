package com.example.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.core.UiState
import com.example.data.ai.TripCardResolution
import com.example.data.device.DeviceSafetyHelpers
import com.example.data.model.SafeHerConstants
import com.example.data.model.Trip
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.CautionAmberContainer
import com.example.ui.theme.DeepPlum
import com.example.ui.theme.DeepPlumDark
import com.example.ui.theme.SafeEmerald
import com.example.ui.theme.SafeEmeraldContainer
import com.example.ui.theme.SosCrimson
import com.example.ui.theme.SosCrimsonContainer
import com.example.viewmodel.AiTaskState
import com.example.viewmodel.SafeHerViewModel
import kotlinx.coroutines.delay

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TripsScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues
) {
    val context = LocalContext.current
    val tripsState by viewModel.tripsState.collectAsStateWithLifecycle()
    val bookingsState by viewModel.bookingsState.collectAsStateWithLifecycle()
    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val sharedLookupState by viewModel.sharedTripLookupState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()

    var showNewTripDialog by remember { mutableStateOf(false) }
    var selectedTripForDetail by remember { mutableStateOf<Trip?>(null) }
    var lookupToken by remember { mutableStateOf("") }

    // Ticker for live check-in countdown
    var nowMillis by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(30_000L)
            nowMillis = System.currentTimeMillis()
        }
    }

    val trips = (tripsState as? UiState.Success)?.data.orEmpty()
    val bookings = (bookingsState as? UiState.Success)?.data.orEmpty()
    val activeTrip = remember(trips) { trips.firstOrNull { it.status == "active" } }
    val profile = (profileState as? UiState.Success)?.data

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            top = contentPadding.calculateTopPadding() + 12.dp,
            bottom = contentPadding.calculateBottomPadding() + 100.dp,
            start = 16.dp,
            end = 16.dp
        ),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "TRIP PLANNER & LIVE CHECK-IN",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.secondary
                    )
                    Text("Your Journeys", style = MaterialTheme.typography.displayMedium)
                }
                Button(
                    onClick = { showNewTripDialog = true },
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.testTag("new_trip_button")
                ) {
                    Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("New Trip")
                }
            }
        }

        // Active Trip Live Check-In Monitor
        if (activeTrip != null) {
            item {
                val lastMs = activeTrip.lastCheckInAt?.toDate()?.time ?: nowMillis
                val intervalMs = activeTrip.checkinIntervalHours * 3600_000L
                val remainingMs = (lastMs + intervalMs) - nowMillis
                val isOverdue = remainingMs <= 0L
                val remainingMins = (remainingMs / 60_000L).coerceAtLeast(0L)
                val emergencyPhone = viewModel.decryptForCurrentUser(activeTrip.emergencyContactEnc)

                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.Transparent)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.linearGradient(
                                    if (isOverdue) listOf(SosCrimson, Color(0xFF7A1113))
                                    else listOf(DeepPlum, DeepPlumDark)
                                )
                            )
                            .padding(18.dp)
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Surface(
                                    color = if (isOverdue) Color.White else SafeEmerald,
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        text = if (isOverdue) "CHECK-IN OVERDUE" else "LIVE CHECK-IN ACTIVE",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isOverdue) SosCrimson else Color.White,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                    )
                                }
                                Text(
                                    text = "Every ${activeTrip.checkinIntervalHours}h",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = Color.White.copy(alpha = 0.85f)
                                )
                            }

                            Text(
                                text = activeTrip.title,
                                style = MaterialTheme.typography.headlineMedium,
                                color = Color.White
                            )
                            Text(
                                text = if (isOverdue) {
                                    "Your scheduled check-in passed! Tap 'I'm Safe' now or alert ${activeTrip.emergencyContactName}."
                                } else {
                                    "Next check-in due in ${remainingMins / 60}h ${remainingMins % 60}m • Guarding ${activeTrip.city}"
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = Color.White.copy(alpha = 0.9f)
                            )

                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(
                                    onClick = { viewModel.checkInSafe(activeTrip) },
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = SafeEmerald,
                                        contentColor = Color.White
                                    ),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("trip_im_safe_button")
                                ) {
                                    Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("I'm Safe", fontWeight = FontWeight.Bold)
                                }

                                OutlinedButton(
                                    onClick = { viewModel.completeTrip(activeTrip) },
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.testTag("trip_complete_button")
                                ) {
                                    Text("End Trip")
                                }
                            }

                            if (isOverdue) {
                                Button(
                                    onClick = {
                                        val msg = "SafeHer Check-In Reminder: ${profile?.displayName ?: "Traveler"} missed a check-in on trip '${activeTrip.title}' in ${activeTrip.city}."
                                        DeviceSafetyHelpers.launchSmsFallback(context, emergencyPhone, msg)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = SosCrimson),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Icon(Icons.Filled.Warning, contentDescription = null)
                                    Spacer(Modifier.width(6.dp))
                                    Text("Escalate Overdue Alert to ${activeTrip.emergencyContactName}")
                                }
                            }
                        }
                    }
                }
            }
        }

        // Trip List
        when (tripsState) {
            is UiState.Loading -> {
                item {
                    Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }
            }
            is UiState.Error -> {
                item {
                    Text(
                        (tripsState as UiState.Error).message,
                        color = MaterialTheme.colorScheme.error
                    )
                }
            }
            is UiState.Success -> {
                if (trips.isEmpty()) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(20.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(22.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Icon(
                                    Icons.Filled.Shield,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(40.dp)
                                )
                                Text("No trips planned yet", style = MaterialTheme.typography.titleMedium)
                                Text(
                                    "Create a trip with automated check-in timers, a Deep Thinking Gemini safety audit, and a custom 1K/2K/4K trip postcard.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Button(
                                    onClick = { showNewTripDialog = true },
                                    modifier = Modifier.testTag("empty_plan_trip_cta")
                                ) {
                                    Text("Plan Your First Trip")
                                }
                            }
                        }
                    }
                } else {
                    items(trips, key = { it.id }) { trip ->
                        val tripBookingsCount = bookings.count { it.tripId == trip.id }
                        TripListCard(
                            trip = trip,
                            bookedCompanionsCount = tripBookingsCount,
                            onStart = { viewModel.startTrip(trip) },
                            onShare = {
                                viewModel.publishShareLink(trip) { token ->
                                    val shareBody = "Track my SafeHer Travel trip '${trip.title}' (${trip.city}, ${trip.startDate} to ${trip.endDate}) using read-only Share Token: $token"
                                    DeviceSafetyHelpers.launchShareText(context, "Share SafeHer Trip", shareBody)
                                }
                            },
                            onOpenDetails = {
                                viewModel.resetTripAiStates()
                                selectedTripForDetail = trip
                            }
                        )
                    }
                }
            }
        }

        // Public Read-Only Shared Trip Token Viewer
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                shape = RoundedCornerShape(20.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("Track a Shared Trip Token", style = MaterialTheme.typography.titleMedium)
                    Text(
                        "Enter a friend's SafeHer share token (sh_...) to view her read-only trip status without exposing private emergency contacts.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedTextField(
                            value = lookupToken,
                            onValueChange = { lookupToken = it },
                            label = { Text("Share Token (e.g. sh_...)") },
                            singleLine = true,
                            modifier = Modifier
                                .weight(1f)
                                .testTag("shared_trip_token_input")
                        )
                        Button(
                            onClick = { viewModel.lookupSharedTrip(lookupToken) },
                            modifier = Modifier
                                .height(54.dp)
                                .testTag("lookup_shared_trip_button")
                        ) {
                            Icon(Icons.Filled.Search, contentDescription = "Lookup token")
                        }
                    }

                    when (val lookup = sharedLookupState) {
                        is AiTaskState.Loading -> CircularProgressIndicator(Modifier.size(20.dp), strokeWidth = 2.dp)
                        is AiTaskState.Error -> Text(lookup.message, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                        is AiTaskState.Success -> {
                            val shared = lookup.data
                            if (shared == null) {
                                Text("No shared trip found for that token.", style = MaterialTheme.typography.bodySmall)
                            } else {
                                Surface(
                                    color = SafeEmeraldContainer,
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text("${shared.title} (${shared.status.uppercase()})", style = MaterialTheme.typography.titleSmall, color = SafeEmerald)
                                        Text("Traveler: ${shared.travelerName} • ${shared.city}", style = MaterialTheme.typography.bodySmall)
                                        Text("Dates: ${shared.startDate} → ${shared.endDate}", style = MaterialTheme.typography.labelSmall)
                                    }
                                }
                            }
                        }
                        else -> Unit
                    }
                }
            }
        }
    }

    if (showNewTripDialog) {
        NewTripDialog(
            defaultCity = profile?.city ?: "Jaipur",
            emergencyContactName = profile?.emergencyContactName ?: "Trusted Contact",
            isBusy = actionBusy,
            onDismiss = { showNewTripDialog = false },
            onCreate = { title, city, start, end, interval ->
                viewModel.createTrip(title, city, start, end, interval) {
                    showNewTripDialog = false
                }
            }
        )
    }

    selectedTripForDetail?.let { initialTrip ->
        val latestTrip = trips.firstOrNull { it.id == initialTrip.id } ?: initialTrip
        TripAiDetailDialog(
            trip = latestTrip,
            viewModel = viewModel,
            onDismiss = { selectedTripForDetail = null }
        )
    }
}

@Composable
private fun TripListCard(
    trip: Trip,
    bookedCompanionsCount: Int,
    onStart: () -> Unit,
    onShare: () -> Unit,
    onOpenDetails: () -> Unit
) {
    val (statusBg, statusColor) = when (trip.status) {
        "active" -> SafeEmeraldContainer to SafeEmerald
        "completed" -> MaterialTheme.colorScheme.primaryContainer to MaterialTheme.colorScheme.primary
        else -> CautionAmberContainer to CautionAmber
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(20.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(trip.title, style = MaterialTheme.typography.titleLarge, modifier = Modifier.weight(1f))
                Surface(color = statusBg, shape = RoundedCornerShape(50)) {
                    Text(
                        text = trip.status.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = statusColor,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }

            Text(
                text = "${trip.city} • ${trip.startDate} to ${trip.endDate} • Check-in every ${trip.checkinIntervalHours}h",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Text(
                text = "Emergency contact: ${trip.emergencyContactName} • Share token: ${trip.shareToken} • Booked companions: $bookedCompanionsCount",
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (trip.status == "planned") {
                    Button(
                        onClick = onStart,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.testTag("start_trip_${trip.id}")
                    ) {
                        Icon(Icons.Filled.PlayArrow, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Start")
                    }
                }
                Button(
                    onClick = onOpenDetails,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.secondary
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .testTag("open_trip_ai_${trip.id}")
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("AI Audit & Visual Card")
                }
                OutlinedButton(
                    onClick = onShare,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.testTag("share_trip_${trip.id}")
                ) {
                    Icon(Icons.Filled.Share, contentDescription = "Share trip", modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun NewTripDialog(
    defaultCity: String,
    emergencyContactName: String,
    isBusy: Boolean,
    onDismiss: () -> Unit,
    onCreate: (String, String, String, String, Int) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var city by remember { mutableStateOf(defaultCity) }
    var startDate by remember { mutableStateOf("2026-12-01") }
    var endDate by remember { mutableStateOf("2026-12-04") }
    var intervalHours by remember { mutableIntStateOf(4) }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Plan Safe Trip", style = MaterialTheme.typography.headlineMedium) },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Trip Title") },
                    placeholder = { Text("e.g. Solo Jaipur Heritage Weekend") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("new_trip_title_input")
                )
                Text("Destination City", style = MaterialTheme.typography.titleSmall)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    SafeHerConstants.INDIAN_CITIES.forEach { c ->
                        FilterChip(selected = city == c, onClick = { city = c }, label = { Text(c) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = startDate,
                        onValueChange = { startDate = it },
                        label = { Text("Start Date") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = endDate,
                        onValueChange = { endDate = it },
                        label = { Text("End Date") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                Text("Check-In Interval", style = MaterialTheme.typography.titleSmall)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(1, 2, 4, 6, 8).forEach { hrs ->
                        FilterChip(
                            selected = intervalHours == hrs,
                            onClick = { intervalHours = hrs },
                            label = { Text("Every ${hrs}h") }
                        )
                    }
                }
                Text(
                    "Emergency contact snapshot: $emergencyContactName (AES encrypted)",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (error != null) {
                    Text(error!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (title.trim().length < 2) error = "Enter a trip title (at least 2 characters)."
                    else onCreate(title.trim(), city, startDate.trim(), endDate.trim(), intervalHours)
                },
                enabled = !isBusy,
                modifier = Modifier.testTag("confirm_create_trip_button")
            ) {
                Text(if (isBusy) "Saving..." else "Create Trip")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun TripAiDetailDialog(
    trip: Trip,
    viewModel: SafeHerViewModel,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val auditState by viewModel.tripAuditState.collectAsStateWithLifecycle()
    val cardState by viewModel.tripCardState.collectAsStateWithLifecycle()
    val selectedResolution by viewModel.selectedCardResolution.collectAsStateWithLifecycle()

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Column {
                Text(trip.title, style = MaterialTheme.typography.headlineMedium)
                Text(
                    "${trip.city} • Share token: ${trip.shareToken}",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.secondary
                )
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // 1. Deep Thinking Trip Safety Audit (free gemini-3.8-flash + ThinkingLevel.HIGH)
                Text("1. Deep Safety Plan Audit (Free Gemini Flash)", style = MaterialTheme.typography.titleSmall)
                Button(
                    onClick = { viewModel.runDeepTripSafetyAudit(trip) },
                    enabled = auditState !is AiTaskState.Loading && auditState !is AiTaskState.Streaming,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("run_deep_thinking_audit_button")
                ) {
                    Icon(Icons.Filled.Psychology, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Run Free High-Thinking Audit")
                }

                when (val s = auditState) {
                    is AiTaskState.Idle -> {
                        if (!trip.aiAuditSummary.isNullOrBlank()) {
                            Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, shape = RoundedCornerShape(12.dp)) {
                                Text(trip.aiAuditSummary, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(12.dp))
                            }
                        }
                    }
                    is AiTaskState.Loading -> {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            CircularProgressIndicator(Modifier.size(18.dp), strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text("Gemini is deeply reasoning through transit & neighborhood safety...", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                    is AiTaskState.Streaming -> {
                        Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, shape = RoundedCornerShape(12.dp)) {
                            Text(s.partialText, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(12.dp))
                        }
                    }
                    is AiTaskState.Success -> {
                        Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, shape = RoundedCornerShape(12.dp)) {
                            Text(s.data, style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(12.dp))
                        }
                    }
                    is AiTaskState.Error -> {
                        Text(s.message, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                }

                HorizontalDivider()

                // 2. Free Editorial Trip Visual Postcard Generator (Gemini Flash + Local 1K/2K/4K Canvas)
                Text("2. Free AI Editorial Trip Card (1K / 2K / 4K)", style = MaterialTheme.typography.titleSmall)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TripCardResolution.entries.forEach { res ->
                        FilterChip(
                            selected = selectedResolution == res,
                            onClick = { viewModel.setTripCardResolution(res) },
                            label = { Text(res.label) },
                            modifier = Modifier.testTag("image_size_${res.label.lowercase()}")
                        )
                    }
                }

                Button(
                    onClick = { viewModel.generateTripVisualCard(trip) },
                    enabled = cardState !is AiTaskState.Loading,
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.secondary),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("generate_trip_card_button")
                ) {
                    Icon(Icons.Filled.Image, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Create Free ${selectedResolution.label} Postcard")
                }

                when (val img = cardState) {
                    is AiTaskState.Loading -> {
                        Column(
                            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            CircularProgressIndicator()
                            Text(
                                "Composing ${selectedResolution.label} Warm Trust postcard with free Gemini Flash...",
                                style = MaterialTheme.typography.bodySmall
                            )
                        }
                    }
                    is AiTaskState.Success -> {
                        Image(
                            bitmap = img.data.asImageBitmap(),
                            contentDescription = "Free AI editorial ${selectedResolution.label} postcard for ${trip.title}",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .fillMaxWidth()
                                .aspectRatio(16f / 9f)
                                .clip(RoundedCornerShape(16.dp))
                        )
                        OutlinedButton(
                            onClick = {
                                DeviceSafetyHelpers.shareBitmapPostcard(context, img.data, trip.title)
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("share_postcard_image_button")
                        ) {
                            Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Share ${selectedResolution.label} Postcard PNG")
                        }
                    }
                    is AiTaskState.Error -> {
                        Text(img.message, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                    else -> Unit
                }

                if (trip.escalationLog.isNotEmpty()) {
                    HorizontalDivider()
                    Text("Check-In & Escalation Trail", style = MaterialTheme.typography.titleSmall)
                    trip.escalationLog.takeLast(5).forEach { log ->
                        Text("• $log", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Done") }
        }
    )
}
