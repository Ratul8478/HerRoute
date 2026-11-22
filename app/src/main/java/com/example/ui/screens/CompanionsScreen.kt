package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ConnectWithoutContact
import androidx.compose.material.icons.filled.HourglassTop
import androidx.compose.material.icons.filled.Payment
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.core.UiState
import com.example.data.device.DeviceSafetyHelpers
import com.example.data.model.Booking
import com.example.data.model.CompanionConnection
import com.example.data.model.CompanionProfile
import com.example.data.model.CompanionVerificationBadge
import com.example.data.model.SafeHerConstants
import com.example.data.model.Trip
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.CautionAmberContainer
import com.example.ui.theme.SafeEmerald
import com.example.ui.theme.SafeEmeraldContainer
import com.example.ui.theme.SafeHerThemeTokens
import com.example.viewmodel.SafeHerViewModel

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CompanionsScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues
) {
    val context = LocalContext.current
    val companionsState by viewModel.companionsState.collectAsStateWithLifecycle()
    val connectionsState by viewModel.companionConnectionsState.collectAsStateWithLifecycle()
    val bookingsState by viewModel.bookingsState.collectAsStateWithLifecycle()
    val tripsState by viewModel.tripsState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()
    val currentUid = viewModel.currentUserId

    var searchQuery by remember { mutableStateOf("") }
    var cityFilter by remember { mutableStateOf("All Cities") }
    var connectTarget by remember { mutableStateOf<CompanionProfile?>(null) }
    var bookingTarget by remember { mutableStateOf<CompanionProfile?>(null) }
    var createdBooking by remember { mutableStateOf<Booking?>(null) }
    var showApplyDialog by remember { mutableStateOf(false) }

    val allCompanions = (companionsState as? UiState.Success)?.data.orEmpty()
    val verifiedCompanions = remember(allCompanions, searchQuery, cityFilter) {
        allCompanions.filter { c ->
            c.verificationStatus == "verified" &&
                (cityFilter == "All Cities" || c.city.equals(cityFilter, ignoreCase = true)) &&
                (searchQuery.isBlank() ||
                    c.displayName.contains(searchQuery, ignoreCase = true) ||
                    c.city.contains(searchQuery, ignoreCase = true) ||
                    c.bio.contains(searchQuery, ignoreCase = true) ||
                    c.specialties.any { it.contains(searchQuery, ignoreCase = true) } ||
                    c.languages.any { it.contains(searchQuery, ignoreCase = true) })
        }
    }

    val allConnections = (connectionsState as? UiState.Success)?.data.orEmpty()
    val outgoingByCompanionId = remember(allConnections, currentUid) {
        allConnections
            .filter { it.requesterUid == currentUid }
            .associateBy { it.companionId }
    }
    val incomingPendingRequests = remember(allConnections, currentUid) {
        allConnections.filter { it.companionUserId == currentUid && it.status == "pending" }
    }

    val bookings = (bookingsState as? UiState.Success)?.data.orEmpty()
    val trips = (tripsState as? UiState.Success)?.data.orEmpty()

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("vetted_companions_list"),
        contentPadding = PaddingValues(
            top = contentPadding.calculateTopPadding() + 12.dp,
            bottom = contentPadding.calculateBottomPadding() + 100.dp,
            start = 16.dp,
            end = 16.dp
        ),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // 1. Editorial Warm Trust Header
        item {
            VettedCompanionsHeader(
                verifiedCount = allCompanions.count { it.verificationStatus == "verified" },
                onApplyClick = { showApplyDialog = true }
            )
        }

        // 2. Incoming Connection Requests Queue (live Firestore stream)
        if (incomingPendingRequests.isNotEmpty()) {
            item {
                Text(
                    text = stringResource(
                        R.string.companions_incoming_requests_title,
                        incomingPendingRequests.size
                    ),
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                    color = MaterialTheme.colorScheme.primary
                )
            }
            items(incomingPendingRequests, key = { "incoming_${it.id}" }) { req ->
                IncomingConnectionCard(
                    connection = req,
                    busy = actionBusy,
                    onAccept = { viewModel.respondToCompanionConnection(req, accept = true) },
                    onDecline = { viewModel.respondToCompanionConnection(req, accept = false) }
                )
            }
        }

        // 3. Live Search Bar
        item {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text(stringResource(R.string.companions_search_placeholder)) },
                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("companion_search_input")
            )
        }

        // 4. City Filter Chips
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = cityFilter == "All Cities",
                        onClick = { cityFilter = "All Cities" },
                        label = { Text("All Cities") },
                        modifier = Modifier.testTag("companion_city_all")
                    )
                }
                items(SafeHerConstants.INDIAN_CITIES) { city ->
                    FilterChip(
                        selected = cityFilter == city,
                        onClick = { cityFilter = city },
                        label = { Text(city) },
                        modifier = Modifier.testTag("companion_city_${city.lowercase().replace(" ", "_")}")
                    )
                }
            }
        }

        // 5. Vetted Companions LazyColumn Feed
        when (companionsState) {
            is UiState.Loading -> {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(28.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }
            }
            is UiState.Error -> {
                item {
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = (companionsState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            }
            is UiState.Success -> {
                if (verifiedCompanions.isEmpty()) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(20.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(20.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    "No vetted companions match this filter yet.",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    "Try selecting 'All Cities' or apply to become a verified local SafeHer companion.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else {
                    items(verifiedCompanions, key = { it.id }) { companion ->
                        val connection = outgoingByCompanionId[companion.id]
                        VettedCompanionCard(
                            companion = companion,
                            connection = connection,
                            isBusy = actionBusy,
                            onRequestConnection = { connectTarget = companion },
                            onCancelConnection = { conn ->
                                viewModel.cancelCompanionConnection(conn.id, companion.displayName)
                            },
                            onOpenChat = {
                                viewModel.startPrivateChatWithUser(
                                    peerUid = companion.userId,
                                    peerName = companion.displayName,
                                    peerCity = companion.city
                                )
                            },
                            onBookSession = { bookingTarget = companion }
                        )
                    }
                }
            }
        }

        // 6. Existing Zero-Fee Companion Bookings
        if (bookings.isNotEmpty()) {
            item {
                Text(
                    "My Companion Bookings",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 8.dp)
                )
            }
            items(bookings, key = { it.id }) { booking ->
                BookingRowCard(
                    booking = booking,
                    onPayFee = {
                        DeviceSafetyHelpers.launchExternalUrl(context, booking.paymentLinkUrl)
                    },
                    onConfirmPaid = {
                        viewModel.confirmBookingPayment(booking.id)
                    },
                    onShareWhatsApp = {
                        val msg = "SafeHer Companion Booking (${booking.status.uppercase()}): ${booking.companionName} on ${booking.bookingDate} for ${booking.durationHours}h (${booking.tripTitle}). Zero-fee ref: ${booking.razorpayOrderId}"
                        DeviceSafetyHelpers.launchWhatsAppAlert(context, "", msg)
                    }
                )
            }
        }
    }

    // Request Connection Dialog (One-Tap Send + Optional Intro Note)
    connectTarget?.let { comp ->
        ConnectionRequestDialog(
            companion = comp,
            isBusy = actionBusy,
            onDismiss = { connectTarget = null },
            onSendRequest = { note ->
                viewModel.requestCompanionConnection(comp, note) {
                    connectTarget = null
                }
            }
        )
    }

    bookingTarget?.let { comp ->
        BookingRequestDialog(
            companion = comp,
            trips = trips,
            isBusy = actionBusy,
            onDismiss = { bookingTarget = null },
            onSubmit = { trip, date, hours, notes ->
                viewModel.requestCompanionBooking(trip, comp, date, hours, notes) { booking ->
                    bookingTarget = null
                    createdBooking = booking
                }
            }
        )
    }

    createdBooking?.let { booking ->
        AlertDialog(
            onDismissRequest = { createdBooking = null },
            title = { Text("Zero-Fee Booking Ready", style = MaterialTheme.typography.headlineMedium) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "Companion: ${booking.companionName} (${booking.durationHours}h on ${booking.bookingDate})",
                        style = MaterialTheme.typography.titleSmall
                    )
                    Text(
                        "SafeHer Platform Fee: ₹0 (Free). Pay ₹${booking.amountInr} directly to your companion via any free Indian UPI app (BHIM, GPay, PhonePe, Paytm) or settle in person.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Button(
                        onClick = { DeviceSafetyHelpers.launchExternalUrl(context, booking.paymentLinkUrl) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("open_free_upi_payment_link")
                    ) {
                        Icon(Icons.Filled.Payment, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Pay ₹${booking.amountInr} Directly via Free UPI")
                    }
                    OutlinedButton(
                        onClick = {
                            val msg = "Hi ${booking.companionName}, I requested a SafeHer Travel session on ${booking.bookingDate} (${booking.durationHours}h) for '${booking.tripTitle}'. Ref: ${booking.razorpayOrderId}"
                            DeviceSafetyHelpers.launchWhatsAppAlert(context, "", msg)
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("share_booking_whatsapp")
                    ) {
                        Icon(Icons.Filled.Share, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Share Booking on WhatsApp")
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    viewModel.confirmBookingPayment(booking.id)
                    createdBooking = null
                }) {
                    Text("Mark Confirmed")
                }
            },
            dismissButton = {
                TextButton(onClick = { createdBooking = null }) { Text("Close") }
            }
        )
    }

    if (showApplyDialog) {
        ApplyCompanionDialog(
            isBusy = actionBusy,
            onDismiss = { showApplyDialog = false },
            onSubmit = { city, bio, langs, specs, rate ->
                viewModel.applyAsCompanion(bio, city, langs, specs, rate) {
                    showApplyDialog = false
                }
            }
        )
    }
}

@Composable
private fun VettedCompanionsHeader(
    verifiedCount: Int,
    onApplyClick: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = Color.Transparent),
        modifier = Modifier.fillMaxWidth()
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.linearGradient(
                        listOf(semantic.deepPlumGradientStart, semantic.deepPlumGradientEnd)
                    )
                )
                .padding(18.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = stringResource(R.string.companions_eyebrow),
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFFFFD3C4)
                    )
                    Text(
                        text = stringResource(R.string.companions_title),
                        style = MaterialTheme.typography.headlineMedium,
                        color = Color.White,
                        fontWeight = FontWeight.Bold
                    )
                    Surface(
                        color = semantic.safe,
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Filled.VerifiedUser,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(Modifier.width(5.dp))
                            Text(
                                text = stringResource(R.string.companions_verified_count, verifiedCount),
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
                Spacer(Modifier.width(10.dp))
                OutlinedButton(
                    onClick = onApplyClick,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("apply_companion_button")
                ) {
                    Icon(Icons.Filled.PersonAdd, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Join")
                }
            }
        }
    }
}

@Composable
private fun IncomingConnectionCard(
    connection: CompanionConnection,
    busy: Boolean,
    onAccept: () -> Unit,
    onDecline: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.55f)),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("incoming_connection_card_${connection.id}")
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = connection.requesterName,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold
                )
                Surface(color = CautionAmberContainer, shape = RoundedCornerShape(50)) {
                    Text(
                        text = "PENDING",
                        style = MaterialTheme.typography.labelSmall,
                        color = CautionAmber,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }
            if (connection.note.isNotBlank()) {
                Text(
                    text = "\"${connection.note}\"",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = onAccept,
                    enabled = !busy,
                    colors = ButtonDefaults.buttonColors(containerColor = SafeEmerald),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("accept_connection_${connection.id}")
                ) {
                    Icon(Icons.Filled.Check, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(R.string.companions_accept))
                }
                OutlinedButton(
                    onClick = onDecline,
                    enabled = !busy,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("decline_connection_${connection.id}")
                ) {
                    Icon(Icons.Filled.Close, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(R.string.companions_decline))
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun VettedCompanionCard(
    companion: CompanionProfile,
    connection: CompanionConnection?,
    isBusy: Boolean,
    onRequestConnection: () -> Unit,
    onCancelConnection: (CompanionConnection) -> Unit,
    onOpenChat: () -> Unit,
    onBookSession: () -> Unit
) {
    val badges = remember(companion) { companion.resolveVerificationBadges() }
    val initials = remember(companion.displayName) {
        companion.displayName
            .split(" ")
            .filter { it.isNotBlank() }
            .take(2)
            .joinToString("") { it.first().uppercaseChar().toString() }
            .ifBlank { "SC" }
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(20.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("vetted_companion_card_${companion.id}")
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Top Identity Row: Avatar Halo + Name + Rating + Rate
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(50.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.primaryContainer)
                        .border(2.dp, SafeEmerald, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = initials,
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = companion.displayName,
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(Modifier.width(5.dp))
                        Icon(
                            imageVector = Icons.Filled.Verified,
                            contentDescription = "Verified companion",
                            tint = SafeEmerald,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    Text(
                        text = "${companion.city} • ${companion.vouchCount} community vouches",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "₹${companion.hourlyRateInr}/hr",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                    Surface(
                        color = CautionAmberContainer,
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Star,
                                contentDescription = null,
                                tint = CautionAmber,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(Modifier.width(2.dp))
                            Text(
                                text = "${companion.avgRating}",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = CautionAmber
                            )
                        }
                    }
                }
            }

            // Multi-Tier Verification Badges Strip
            if (badges.isNotEmpty()) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.testTag("verification_badges_${companion.id}")
                ) {
                    badges.forEach { badge ->
                        VerificationBadgePill(badge = badge)
                    }
                }
            }

            Text(
                text = companion.bio,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurface
            )

            // Specialties & Languages Chips
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                companion.specialties.forEach { spec ->
                    Surface(color = MaterialTheme.colorScheme.primaryContainer, shape = RoundedCornerShape(50)) {
                        Text(
                            text = spec,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }
                companion.languages.forEach { lang ->
                    Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, shape = RoundedCornerShape(50)) {
                        Text(
                            text = lang,
                            style = MaterialTheme.typography.labelSmall,
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                        )
                    }
                }
            }

            // Primary Connection Status Action + Secondary Zero-Fee Booking Action
            when (connection?.status) {
                "pending" -> {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            color = CautionAmberContainer,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag("connection_pending_${companion.id}")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.HourglassTop,
                                    contentDescription = null,
                                    tint = CautionAmber,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = stringResource(R.string.companions_connection_pending),
                                    style = MaterialTheme.typography.labelLarge,
                                    color = CautionAmber,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                        OutlinedButton(
                            onClick = { onCancelConnection(connection) },
                            enabled = !isBusy,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .heightIn(min = 48.dp)
                                .testTag("cancel_connection_${companion.id}")
                        ) {
                            Text(stringResource(R.string.companions_cancel_request))
                        }
                    }
                }

                "accepted" -> {
                    Button(
                        onClick = onOpenChat,
                        enabled = !isBusy,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = SafeEmerald,
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .testTag("open_chat_companion_${companion.id}")
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Chat,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.companions_connected_chat),
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }

                "declined" -> {
                    Surface(
                        color = MaterialTheme.colorScheme.surfaceContainerHigh,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("connection_declined_${companion.id}")
                    ) {
                        Text(
                            text = stringResource(R.string.companions_connection_declined),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                        )
                    }
                }

                else -> {
                    Button(
                        onClick = onRequestConnection,
                        enabled = !isBusy,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .testTag("request_connection_${companion.id}")
                    ) {
                        Icon(
                            imageVector = Icons.Filled.ConnectWithoutContact,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = stringResource(R.string.companions_request_connection),
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }

            // Secondary Zero-Fee Session Booking Action (preserves existing UPI booking flow)
            OutlinedButton(
                onClick = onBookSession,
                enabled = !isBusy,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
                    .testTag("book_companion_${companion.id}")
            ) {
                Icon(
                    imageVector = Icons.Filled.CalendarMonth,
                    contentDescription = null,
                    modifier = Modifier.size(17.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(stringResource(R.string.companions_book_session))
            }
        }
    }
}

@Composable
private fun VerificationBadgePill(badge: CompanionVerificationBadge) {
    val icon: ImageVector = when (badge) {
        CompanionVerificationBadge.ID_VERIFIED -> Icons.Filled.Badge
        CompanionVerificationBadge.BACKGROUND_CHECKED -> Icons.Filled.VerifiedUser
        CompanionVerificationBadge.VOUCHED_SISTER -> Icons.Filled.WorkspacePremium
        CompanionVerificationBadge.PHONE_VERIFIED -> Icons.Filled.PhoneAndroid
    }
    Surface(
        color = SafeEmeraldContainer,
        shape = RoundedCornerShape(50)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = badge.label,
                tint = SafeEmerald,
                modifier = Modifier.size(13.dp)
            )
            Spacer(Modifier.width(4.dp))
            Text(
                text = badge.label,
                style = MaterialTheme.typography.labelSmall,
                color = SafeEmerald,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ConnectionRequestDialog(
    companion: CompanionProfile,
    isBusy: Boolean,
    onDismiss: () -> Unit,
    onSendRequest: (String) -> Unit
) {
    var introNote by remember { mutableStateOf("") }
    val badges = remember(companion) { companion.resolveVerificationBadges() }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = stringResource(R.string.companions_connect_dialog_title, companion.displayName),
                style = MaterialTheme.typography.headlineSmall
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    text = stringResource(R.string.companions_connect_dialog_subtitle),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (badges.isNotEmpty()) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        badges.forEach { badge -> VerificationBadgePill(badge) }
                    }
                }
                OutlinedTextField(
                    value = introNote,
                    onValueChange = { introNote = it.take(240) },
                    label = { Text(stringResource(R.string.companions_connect_note_label)) },
                    placeholder = { Text(stringResource(R.string.companions_connect_note_placeholder)) },
                    supportingText = { Text("${introNote.length} / 240") },
                    minLines = 2,
                    maxLines = 4,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("connection_request_note_input")
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onSendRequest(introNote.trim()) },
                enabled = !isBusy,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .testTag("confirm_send_connection_button")
            ) {
                Text(
                    text = if (isBusy) {
                        stringResource(R.string.companions_connect_sending)
                    } else {
                        stringResource(R.string.companions_connect_send_now)
                    }
                )
            }
        },
        dismissButton = {
            TextButton(
                onClick = onDismiss,
                modifier = Modifier.heightIn(min = 48.dp)
            ) {
                Text(stringResource(R.string.companions_cancel_request))
            }
        }
    )
}

@Composable
private fun BookingRowCard(
    booking: Booking,
    onPayFee: () -> Unit,
    onConfirmPaid: () -> Unit,
    onShareWhatsApp: () -> Unit
) {
    val isConfirmed = booking.status == "confirmed"
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(16.dp)
    ) {
        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text(booking.companionName, style = MaterialTheme.typography.titleSmall)
                Surface(
                    color = if (isConfirmed) SafeEmeraldContainer else CautionAmberContainer,
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        booking.status.uppercase(),
                        style = MaterialTheme.typography.labelSmall,
                        color = if (isConfirmed) SafeEmerald else CautionAmber,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }
            Text(
                "${booking.tripTitle} • ${booking.bookingDate} • ${booking.durationHours}h • ₹0 Platform Fee (Direct ₹${booking.amountInr})",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                if (!isConfirmed) {
                    Button(onClick = onPayFee, shape = RoundedCornerShape(10.dp)) {
                        Text("Pay UPI")
                    }
                    OutlinedButton(onClick = onConfirmPaid, shape = RoundedCornerShape(10.dp)) {
                        Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Confirm")
                    }
                }
                OutlinedButton(onClick = onShareWhatsApp, shape = RoundedCornerShape(10.dp)) {
                    Icon(Icons.Filled.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("WhatsApp")
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun BookingRequestDialog(
    companion: CompanionProfile,
    trips: List<Trip>,
    isBusy: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (Trip?, String, Int, String) -> Unit
) {
    var selectedTrip by remember { mutableStateOf(trips.firstOrNull()) }
    var date by remember { mutableStateOf("2026-12-02") }
    var durationHours by remember { mutableIntStateOf(3) }
    var notes by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Book ${companion.displayName}", style = MaterialTheme.typography.headlineMedium) },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                if (trips.isNotEmpty()) {
                    Text("Link to Trip", style = MaterialTheme.typography.titleSmall)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        trips.take(4).forEach { t ->
                            FilterChip(
                                selected = selectedTrip?.id == t.id,
                                onClick = { selectedTrip = t },
                                label = { Text(t.title.take(22)) }
                            )
                        }
                    }
                }
                OutlinedTextField(
                    value = date,
                    onValueChange = { date = it },
                    label = { Text("Date (YYYY-MM-DD)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Text("Duration: $durationHours hours", style = MaterialTheme.typography.titleSmall)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(2, 3, 4, 6, 8).forEach { hrs ->
                        FilterChip(
                            selected = durationHours == hrs,
                            onClick = { durationHours = hrs },
                            label = { Text("${hrs}h") }
                        )
                    }
                }
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text("Pickup / Meeting Notes") },
                    minLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                Surface(color = MaterialTheme.colorScheme.surfaceContainerLow, shape = RoundedCornerShape(12.dp)) {
                    Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Platform Booking Fee: ₹0 (Free Community)", style = MaterialTheme.typography.labelLarge, color = SafeEmerald)
                        Text(
                            "Companion Direct Fee (Free UPI or Cash): ₹${companion.hourlyRateInr * durationHours}",
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onSubmit(selectedTrip, date.trim(), durationHours, notes.trim()) },
                enabled = !isBusy,
                modifier = Modifier.testTag("confirm_booking_request_button")
            ) {
                Text(if (isBusy) "Creating..." else "Create Free UPI Booking")
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } }
    )
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ApplyCompanionDialog(
    isBusy: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (String, String, String, String, Int) -> Unit
) {
    var city by remember { mutableStateOf("Jaipur") }
    var bio by remember { mutableStateOf("") }
    var languages by remember { mutableStateOf("English, Hindi") }
    var specialties by remember { mutableStateOf("Heritage Walks, Airport Pickup") }
    var rateText by remember { mutableStateOf("650") }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Apply as Companion", style = MaterialTheme.typography.headlineMedium) },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    SafeHerConstants.INDIAN_CITIES.forEach { c ->
                        FilterChip(selected = city == c, onClick = { city = c }, label = { Text(c) })
                    }
                }
                OutlinedTextField(value = bio, onValueChange = { bio = it }, label = { Text("Short Bio (10+ chars)") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = languages, onValueChange = { languages = it }, label = { Text("Languages (comma separated)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = specialties, onValueChange = { specialties = it }, label = { Text("Specialties (comma separated)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(
                    value = rateText,
                    onValueChange = { rateText = it },
                    label = { Text("Hourly Rate (INR)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (error != null) Text(error!!, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val rate = rateText.toIntOrNull() ?: 0
                    if (bio.trim().length < 10) error = "Please write a bio of at least 10 characters."
                    else if (rate < 100) error = "Hourly rate must be at least ₹100."
                    else onSubmit(city, bio.trim(), languages, specialties, rate)
                },
                enabled = !isBusy
            ) {
                Text(if (isBusy) "Submitting..." else "Submit for Verification")
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } }
    )
}
