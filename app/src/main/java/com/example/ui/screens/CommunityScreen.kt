package com.example.ui.screens

import android.content.Intent
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Diversity3
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Tag
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.Flag
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.LoginActivity
import com.example.R
import com.example.core.UiState
import com.example.data.model.CommunityMessage
import com.example.data.model.CommunityRoom
import com.example.data.model.SafeHerConstants
import com.example.ui.theme.SafeHerThemeTokens
import com.example.viewmodel.SafeHerViewModel
import java.text.SimpleDateFormat
import java.util.Locale

private val QUICK_COMMUNITY_CHIPS = listOf(
    Triple("Just reached safely!", "safety_checkin", "Safe Check-In"),
    Triple("Looking for a trusted commute buddy nearby", "buddy_request", "Buddy Request"),
    Triple("This area feels well-lit and safe right now", "safety_checkin", "Area Update"),
    Triple("Namaste sisters! Anyone active right now?", "text", "Say Hello")
)

/**
 * Community Hub housing:
 * 1) City-specific & interest-based Women's Chat ("Sisterhood Circles") — instant open drop-in
 *    browsing for all signed-in users, verified-only posting & circle creation enforced in Firestore rules.
 * 2) Verified Companions — vetted local women companion directory & zero-fee direct UPI booking.
 */
@Composable
fun CommunityHubScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues
) {
    val activeRoomId by viewModel.activeCommunityRoomId.collectAsStateWithLifecycle()
    val activeDirectThreadId by viewModel.activeDirectThreadId.collectAsStateWithLifecycle()
    val roomsState by viewModel.communityRoomsState.collectAsStateWithLifecycle()
    var selectedSegment by rememberSaveable { mutableIntStateOf(0) }

    val rooms = (roomsState as? UiState.Success)?.data.orEmpty()
    val activeRoom = remember(rooms, activeRoomId) {
        rooms.firstOrNull { it.id == activeRoomId }
    }

    // Priority overlay: Private E2EE 1-on-1 chat (preserves activeRoomId underneath for seamless Back return)
    if (activeDirectThreadId != null) {
        PrivateChatRoomScreen(
            viewModel = viewModel,
            contentPadding = contentPadding
        )
        return
    }

    if (activeRoomId != null) {
        CommunityChatRoomView(
            viewModel = viewModel,
            roomId = activeRoomId!!,
            room = activeRoom,
            contentPadding = contentPadding
        )
        return
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(top = contentPadding.calculateTopPadding())
    ) {
        // Warm Trust Segmented Switcher: Circles | Direct (E2EE) | Companions
        Surface(
            color = MaterialTheme.colorScheme.surfaceContainerLow,
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 10.dp)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(4.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                CommunitySegmentTab(
                    label = stringResource(R.string.community_tab_circles),
                    icon = Icons.Filled.Forum,
                    selected = selectedSegment == 0,
                    onClick = { selectedSegment = 0 },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("community_segment_chat")
                )
                CommunitySegmentTab(
                    label = stringResource(R.string.community_tab_direct),
                    icon = Icons.Filled.Lock,
                    selected = selectedSegment == 1,
                    onClick = { selectedSegment = 1 },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("community_segment_direct")
                )
                CommunitySegmentTab(
                    label = stringResource(R.string.community_tab_companions),
                    icon = Icons.Filled.Groups,
                    selected = selectedSegment == 2,
                    onClick = { selectedSegment = 2 },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("community_segment_companions")
                )
            }
        }

        when (selectedSegment) {
            0 -> WomensCircleLobbyContent(
                viewModel = viewModel,
                roomsState = roomsState,
                bottomPadding = contentPadding.calculateBottomPadding()
            )
            1 -> DirectMessagesInboxSection(
                viewModel = viewModel,
                bottomPadding = contentPadding.calculateBottomPadding()
            )
            else -> CompanionsScreen(
                viewModel = viewModel,
                contentPadding = PaddingValues(bottom = contentPadding.calculateBottomPadding())
            )
        }
    }
}

@Composable
private fun CommunitySegmentTab(
    label: String,
    icon: ImageVector,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val bgColor = if (selected) MaterialTheme.colorScheme.primary else Color.Transparent
    val fgColor = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSurfaceVariant

    Surface(
        color = bgColor,
        shape = RoundedCornerShape(12.dp),
        modifier = modifier
            .height(48.dp)
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 6.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fgColor,
                modifier = Modifier.size(16.dp)
            )
            Spacer(Modifier.width(4.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                color = fgColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun WomensCircleLobbyContent(
    viewModel: SafeHerViewModel,
    roomsState: UiState<List<CommunityRoom>>,
    bottomPadding: Dp
) {
    val context = LocalContext.current
    val semantic = SafeHerThemeTokens.semanticColors
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()
    val isVerified by viewModel.isVerifiedForCommunity.collectAsStateWithLifecycle()
    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val profile = (profileState as? UiState.Success)?.data
    val isPendingVerification = profile?.verificationStatus == "pending" && !isVerified

    var searchQuery by rememberSaveable { mutableStateOf("") }
    var cityFilter by rememberSaveable { mutableStateOf("All") }
    var interestFilter by rememberSaveable { mutableStateOf("all") }
    var showCreateDialog by remember { mutableStateOf(false) }
    var showVerifyDialog by remember { mutableStateOf(false) }

    val filterCities = remember { listOf("All", "All India") + SafeHerConstants.INDIAN_CITIES }
    val interestChoices = remember { listOf("all" to "All Interests") + SafeHerConstants.COMMUNITY_TOPICS }
    val topicLabelMap = remember { SafeHerConstants.COMMUNITY_TOPICS.toMap() }

    val allRooms = (roomsState as? UiState.Success)?.data.orEmpty()
    val filteredRooms = remember(allRooms, searchQuery, cityFilter, interestFilter) {
        val q = searchQuery.trim()
        allRooms.filter { room ->
            val cityMatch = cityFilter == "All" || room.city.equals(cityFilter, ignoreCase = true)
            val interestMatch = interestFilter == "all" || room.topicTag.equals(interestFilter, ignoreCase = true)
            val topicLabel = topicLabelMap[room.topicTag].orEmpty()
            val queryMatch = q.isBlank() ||
                room.name.contains(q, ignoreCase = true) ||
                room.city.contains(q, ignoreCase = true) ||
                room.description.contains(q, ignoreCase = true) ||
                topicLabel.contains(q, ignoreCase = true) ||
                room.lastMessagePreview.contains(q, ignoreCase = true)
            cityMatch && interestMatch && queryMatch
        }
    }
    val hasActiveFilters = searchQuery.isNotBlank() || cityFilter != "All" || interestFilter != "all"

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("community_rooms_list"),
        contentPadding = PaddingValues(
            start = 16.dp,
            end = 16.dp,
            top = 6.dp,
            bottom = bottomPadding + 104.dp
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Editorial Warm Trust Hero Card with Verification Badge
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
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
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                color = if (isVerified) semantic.safe else semantic.caution,
                                shape = RoundedCornerShape(50)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = if (isVerified) Icons.Filled.Verified else Icons.Filled.Lock,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(13.dp)
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Text(
                                        text = when {
                                            isVerified -> stringResource(R.string.community_badge_verified)
                                            isPendingVerification -> stringResource(R.string.community_badge_pending)
                                            else -> stringResource(R.string.community_badge_browse_only)
                                        },
                                        style = MaterialTheme.typography.labelSmall,
                                        color = Color.White,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                            }
                            Surface(
                                color = Color.White.copy(alpha = 0.16f),
                                shape = RoundedCornerShape(50)
                            ) {
                                Text(
                                    text = "${allRooms.size} Live Circles",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }

                        Text(
                            text = stringResource(R.string.community_hero_title),
                            style = MaterialTheme.typography.headlineMedium,
                            color = Color.White
                        )
                        Text(
                            text = stringResource(R.string.community_hero_subtitle),
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color.White.copy(alpha = 0.88f)
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Button(
                                onClick = {
                                    if (isVerified) showCreateDialog = true else showVerifyDialog = true
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = MaterialTheme.colorScheme.secondary,
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.testTag("community_create_circle_button")
                            ) {
                                Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(stringResource(R.string.community_create_circle_cta))
                            }
                            if (!isVerified) {
                                OutlinedButton(
                                    onClick = { showVerifyDialog = true },
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.testTag("community_verify_prompt_button")
                                ) {
                                    Text(if (isPendingVerification) "Status: Pending" else "Verify to Post")
                                }
                            }
                        }
                    }
                }
            }
        }

        // 2. Live Search Bar across city & interest circles
        item {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text(stringResource(R.string.community_search_placeholder)) },
                leadingIcon = {
                    Icon(Icons.Filled.Search, contentDescription = "Search circles")
                },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(
                            onClick = { searchQuery = "" },
                            modifier = Modifier.testTag("community_search_clear")
                        ) {
                            Icon(Icons.Filled.Close, contentDescription = "Clear search")
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("community_search_input")
            )
        }

        // 3. Dual Discovery Filters: City Filter Row + Interest Tag Filter Row
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = stringResource(R.string.community_filter_by_city),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(filterCities) { city ->
                        FilterChip(
                            selected = cityFilter == city,
                            onClick = { cityFilter = city },
                            label = { Text(city) },
                            modifier = Modifier.testTag("community_city_filter_${city.lowercase().replace(" ", "_")}")
                        )
                    }
                }

                Text(
                    text = stringResource(R.string.community_filter_by_interest),
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    items(interestChoices) { (code, label) ->
                        FilterChip(
                            selected = interestFilter == code,
                            onClick = { interestFilter = code },
                            label = { Text(label) },
                            leadingIcon = if (code != "all") {
                                {
                                    Icon(
                                        imageVector = Icons.Filled.Tag,
                                        contentDescription = null,
                                        modifier = Modifier.size(15.dp)
                                    )
                                }
                            } else null,
                            modifier = Modifier.testTag("community_interest_filter_$code")
                        )
                    }
                }

                AnimatedVisibility(visible = hasActiveFilters) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 2.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Showing ${filteredRooms.size} of ${allRooms.size} circles",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary
                        )
                        TextButton(
                            onClick = {
                                searchQuery = ""
                                cityFilter = "All"
                                interestFilter = "all"
                            },
                            modifier = Modifier.testTag("community_reset_filters_button")
                        ) {
                            Text(stringResource(R.string.community_reset_filters))
                        }
                    }
                }
            }
        }

        // 4. Instant Drop-In Circles List
        when (roomsState) {
            is UiState.Loading -> {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 36.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        CircularProgressIndicator()
                    }
                }
            }
            is UiState.Error -> {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                        shape = RoundedCornerShape(18.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = roomsState.message,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            }
            is UiState.Success -> {
                if (filteredRooms.isEmpty()) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(20.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Diversity3,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(36.dp)
                                )
                                Text(
                                    text = stringResource(R.string.community_empty_filter_title),
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    text = stringResource(R.string.community_empty_filter_body),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    if (hasActiveFilters) {
                                        OutlinedButton(
                                            onClick = {
                                                searchQuery = ""
                                                cityFilter = "All"
                                                interestFilter = "all"
                                            }
                                        ) {
                                            Text(stringResource(R.string.community_reset_filters))
                                        }
                                    }
                                    Button(
                                        onClick = {
                                            if (isVerified) showCreateDialog = true else showVerifyDialog = true
                                        },
                                        shape = RoundedCornerShape(12.dp)
                                    ) {
                                        Text(stringResource(R.string.community_create_circle_cta))
                                    }
                                }
                            }
                        }
                    }
                } else {
                    items(filteredRooms, key = { it.id }) { room ->
                        CommunityRoomCard(
                            room = room,
                            onOpen = { viewModel.openCommunityRoom(room.id) }
                        )
                    }
                }
            }
        }
    }

    if (showCreateDialog) {
        CreateCircleDialog(
            initialCity = if (cityFilter == "All") "All India" else cityFilter,
            initialTopic = if (interestFilter == "all") "city_circle" else interestFilter,
            busy = actionBusy,
            onDismiss = { showCreateDialog = false },
            onCreate = { name, city, desc, topic ->
                viewModel.createCommunityCircle(name, city, desc, topic) {
                    showCreateDialog = false
                }
            }
        )
    }

    if (showVerifyDialog) {
        VerificationRequiredDialog(
            isPending = isPendingVerification,
            busy = actionBusy,
            onDismiss = { showVerifyDialog = false },
            onVerifyPhone = {
                showVerifyDialog = false
                context.startActivity(Intent(context, LoginActivity::class.java))
            },
            onRequestAdminVerify = {
                viewModel.requestCommunityVerification()
                showVerifyDialog = false
            }
        )
    }
}

@Composable
private fun CommunityRoomCard(
    room: CommunityRoom,
    onOpen: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val topicLabel = remember(room.topicTag) {
        SafeHerConstants.COMMUNITY_TOPICS.firstOrNull { it.first == room.topicTag }?.second ?: "Women's Circle"
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(20.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onOpen)
            .testTag("community_room_card_${room.id}")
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
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        color = MaterialTheme.colorScheme.primaryContainer,
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Filled.LocationOn,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(13.dp)
                            )
                            Spacer(Modifier.width(3.dp))
                            Text(
                                text = room.city,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.primary,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                    Surface(
                        color = MaterialTheme.colorScheme.secondaryContainer,
                        shape = RoundedCornerShape(50)
                    ) {
                        Text(
                            text = topicLabel,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSecondaryContainer,
                            modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                        )
                    }
                }

                Surface(
                    color = semantic.safeContainer,
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        text = "${room.memberCount} sisters",
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = semantic.safe,
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                    )
                }
            }

            Text(
                text = room.name,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )

            Text(
                text = room.description,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )

            Surface(
                color = MaterialTheme.colorScheme.surfaceContainerLow,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = room.lastMessagePreview.ifBlank { "Tap to drop into live chat" },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(Modifier.width(8.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = stringResource(R.string.community_open_chat),
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(Modifier.width(2.dp))
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun CommunityChatRoomView(
    viewModel: SafeHerViewModel,
    roomId: String,
    room: CommunityRoom?,
    contentPadding: PaddingValues
) {
    BackHandler { viewModel.closeCommunityRoom() }

    val context = LocalContext.current
    val semantic = SafeHerThemeTokens.semanticColors
    val messagesState by viewModel.activeRoomMessagesState.collectAsStateWithLifecycle()
    val isVerified by viewModel.isVerifiedForCommunity.collectAsStateWithLifecycle()
    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()
    val profile = (profileState as? UiState.Success)?.data
    val isPendingVerification = profile?.verificationStatus == "pending" && !isVerified

    val messages = (messagesState as? UiState.Success)?.data.orEmpty()
    val listState = rememberLazyListState()
    val topicLabel = remember(room?.topicTag) {
        SafeHerConstants.COMMUNITY_TOPICS.firstOrNull { it.first == room?.topicTag }?.second ?: "Circle"
    }

    var draftText by rememberSaveable(roomId) { mutableStateOf("") }
    var reportTarget by remember { mutableStateOf<CommunityMessage?>(null) }
    var selectedMemberMsg by remember { mutableStateOf<CommunityMessage?>(null) }

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.lastIndex)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(
                top = contentPadding.calculateTopPadding(),
                bottom = contentPadding.calculateBottomPadding()
            )
            .imePadding()
            .testTag("community_chat_room_screen")
    ) {
        // Warm Trust Chat Top Header
        Surface(
            color = MaterialTheme.colorScheme.primary,
            contentColor = MaterialTheme.colorScheme.onPrimary,
            tonalElevation = 2.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = { viewModel.closeCommunityRoom() },
                    modifier = Modifier.testTag("community_chat_back_button")
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = stringResource(R.string.login_back_desc),
                        tint = Color.White
                    )
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = room?.name ?: "Community Circle",
                        style = MaterialTheme.typography.titleMedium,
                        color = Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Filled.Shield,
                            contentDescription = null,
                            tint = Color(0xFF9DF0C8),
                            modifier = Modifier.size(13.dp)
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = "${room?.city ?: "SafeHer"} • $topicLabel • Open Browse",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White.copy(alpha = 0.85f),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }

        // Safe Space Guidelines Strip
        Surface(
            color = semantic.safeContainer,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(
                text = stringResource(R.string.community_guidelines_notice),
                style = MaterialTheme.typography.labelSmall,
                color = semantic.safe,
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp)
            )
        }

        // Real-Time Messages List
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
        ) {
            when (messagesState) {
                is UiState.Loading -> {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }
                is UiState.Error -> {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(20.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = (messagesState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
                is UiState.Success -> {
                    if (messages.isEmpty()) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(28.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(56.dp)
                                    .clip(CircleShape)
                                    .background(MaterialTheme.colorScheme.primaryContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Forum,
                                    contentDescription = null,
                                    tint = MaterialTheme.colorScheme.primary,
                                    modifier = Modifier.size(28.dp)
                                )
                            }
                            Spacer(Modifier.height(12.dp))
                            Text(
                                text = stringResource(R.string.community_empty_chat_title),
                                style = MaterialTheme.typography.titleMedium
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = if (isVerified) {
                                    stringResource(R.string.community_empty_chat_body)
                                } else {
                                    stringResource(R.string.community_browse_only_empty_body)
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    } else {
                        LazyColumn(
                            state = listState,
                            modifier = Modifier
                                .fillMaxSize()
                                .testTag("community_messages_list"),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(messages, key = { it.id }) { msg ->
                                CommunityMessageBubble(
                                    message = msg,
                                    isOwnMessage = msg.senderUid == viewModel.currentUserId,
                                    onMemberClick = { selectedMemberMsg = msg },
                                    onReport = { reportTarget = msg },
                                    onDelete = { viewModel.deleteCommunityMessage(msg.id) }
                                )
                            }
                        }
                    }
                }
            }
        }

        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

        if (isVerified) {
            // Verified Members: Quick Safety Chips + Interactive Composer
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.surface)
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(QUICK_COMMUNITY_CHIPS) { (messageText, msgType, chipLabel) ->
                    AssistChip(
                        onClick = {
                            viewModel.sendCommunityMessage(
                                roomId = roomId,
                                text = messageText,
                                messageType = msgType
                            )
                        },
                        label = {
                            Text(
                                text = chipLabel,
                                style = MaterialTheme.typography.labelSmall
                            )
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = if (msgType == "safety_checkin") Icons.Filled.CheckCircle else Icons.Filled.Diversity3,
                                contentDescription = null,
                                modifier = Modifier.size(15.dp)
                            )
                        },
                        colors = AssistChipDefaults.assistChipColors(
                            containerColor = if (msgType == "safety_checkin") semantic.safeContainer else MaterialTheme.colorScheme.secondaryContainer,
                            labelColor = if (msgType == "safety_checkin") semantic.safe else MaterialTheme.colorScheme.onSecondaryContainer,
                            leadingIconContentColor = if (msgType == "safety_checkin") semantic.safe else MaterialTheme.colorScheme.secondary
                        ),
                        modifier = Modifier.testTag("community_quick_chip_${chipLabel.lowercase().replace(" ", "_")}")
                    )
                }
            }

            Surface(
                color = MaterialTheme.colorScheme.surface,
                tonalElevation = 4.dp
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.Bottom,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = draftText,
                        onValueChange = { if (it.length <= 600) draftText = it },
                        placeholder = { Text(stringResource(R.string.community_message_placeholder)) },
                        maxLines = 4,
                        shape = RoundedCornerShape(22.dp),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("community_message_input")
                    )

                    val canSend = draftText.trim().isNotEmpty()
                    Surface(
                        color = if (canSend) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                        shape = CircleShape,
                        modifier = Modifier.size(48.dp)
                    ) {
                        IconButton(
                            onClick = {
                                val toSend = draftText.trim()
                                if (toSend.isNotEmpty()) {
                                    viewModel.sendCommunityMessage(roomId = roomId, text = toSend) {
                                        draftText = ""
                                    }
                                }
                            },
                            enabled = canSend,
                            modifier = Modifier.testTag("community_send_button")
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Send,
                                contentDescription = stringResource(R.string.community_send_desc),
                                tint = if (canSend) Color.White else MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        } else {
            // Unverified Members: Browse-Only Read Banner with Verification Actions
            Surface(
                color = semantic.cautionContainer,
                tonalElevation = 2.dp,
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("community_browse_only_banner")
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Lock,
                            contentDescription = null,
                            tint = semantic.caution,
                            modifier = Modifier.size(18.dp)
                        )
                        Text(
                            text = if (isPendingVerification) {
                                stringResource(R.string.community_pending_banner_title)
                            } else {
                                stringResource(R.string.community_readonly_banner_title)
                            },
                            style = MaterialTheme.typography.titleSmall,
                            color = semantic.caution,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Text(
                        text = if (isPendingVerification) {
                            stringResource(R.string.community_pending_banner_body)
                        } else {
                            stringResource(R.string.community_readonly_banner_body)
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = { context.startActivity(Intent(context, LoginActivity::class.java)) },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = MaterialTheme.colorScheme.primary,
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .weight(1f)
                                .testTag("community_verify_phone_cta")
                        ) {
                            Icon(Icons.Filled.PhoneAndroid, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Verify Phone OTP")
                        }
                        if (!isPendingVerification) {
                            OutlinedButton(
                                onClick = { viewModel.requestCommunityVerification() },
                                enabled = !actionBusy,
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("community_request_admin_verify_cta")
                            ) {
                                Text(if (actionBusy) "Sending..." else "Request Review")
                            }
                        }
                    }
                }
            }
        }
    }

    reportTarget?.let { target ->
        AlertDialog(
            onDismissRequest = { reportTarget = null },
            title = { Text("Report Message?") },
            text = {
                Text("Flag this message from ${target.senderName} for SafeHer community safety review? Messages flagged by 3 members are hidden automatically.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.flagCommunityMessage(target.id)
                        reportTarget = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text("Report")
                }
            },
            dismissButton = {
                TextButton(onClick = { reportTarget = null }) {
                    Text("Cancel")
                }
            }
        )
    }

    selectedMemberMsg?.let { member ->
        MemberPrivateChatDialog(
            memberName = member.senderName,
            memberCity = member.senderCity,
            memberTrusted = member.senderTrusted,
            isCurrentUserVerified = isVerified,
            isPendingVerification = isPendingVerification,
            busy = actionBusy,
            onDismiss = { selectedMemberMsg = null },
            onStartPrivateChat = {
                selectedMemberMsg = null
                viewModel.startPrivateChatWithUser(
                    peerUid = member.senderUid,
                    peerName = member.senderName,
                    peerCity = member.senderCity
                )
            },
            onVerifyPhone = {
                selectedMemberMsg = null
                context.startActivity(Intent(context, LoginActivity::class.java))
            },
            onRequestAdminVerify = {
                viewModel.requestCommunityVerification()
                selectedMemberMsg = null
            }
        )
    }
}

@Composable
private fun MemberPrivateChatDialog(
    memberName: String,
    memberCity: String,
    memberTrusted: Boolean,
    isCurrentUserVerified: Boolean,
    isPendingVerification: Boolean,
    busy: Boolean,
    onDismiss: () -> Unit,
    onStartPrivateChat: () -> Unit,
    onVerifyPhone: () -> Unit,
    onRequestAdminVerify: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = memberName.trim().firstOrNull()?.uppercase() ?: "S",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
            }
        },
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text(memberName)
                if (memberTrusted) {
                    Icon(
                        imageVector = Icons.Filled.Verified,
                        contentDescription = "Verified member",
                        tint = semantic.safe,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "$memberCity • Verified SafeHer Community Member",
                    style = MaterialTheme.typography.labelMedium,
                    color = semantic.safe
                )
                Text(
                    text = if (isCurrentUserVerified) {
                        "Start a private 1-on-1 conversation with $memberName protected by end-to-end encryption (ECDH P-256 + AES-256-GCM). Only your two devices can read the messages."
                    } else {
                        "Private 1-on-1 encrypted messaging is exclusive to verified SafeHer members. Verify your phone via OTP or request an Admin review to message $memberName privately."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        },
        confirmButton = {
            if (isCurrentUserVerified) {
                Button(
                    onClick = onStartPrivateChat,
                    enabled = !busy,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.primary,
                        contentColor = Color.White
                    ),
                    modifier = Modifier.testTag("dialog_start_private_chat_button")
                ) {
                    Icon(Icons.Filled.Lock, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(stringResource(R.string.dm_start_private_chat))
                }
            } else {
                Button(
                    onClick = onVerifyPhone,
                    modifier = Modifier.testTag("dialog_member_verify_phone_button")
                ) {
                    Text("Verify Phone OTP")
                }
            }
        },
        dismissButton = {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (!isCurrentUserVerified && !isPendingVerification) {
                    TextButton(
                        onClick = onRequestAdminVerify,
                        enabled = !busy
                    ) {
                        Text("Request Review")
                    }
                }
                TextButton(onClick = onDismiss) {
                    Text("Close")
                }
            }
        }
    )
}

@Composable
private fun VerificationRequiredDialog(
    isPending: Boolean,
    busy: Boolean,
    onDismiss: () -> Unit,
    onVerifyPhone: () -> Unit,
    onRequestAdminVerify: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(if (isPending) "Verification Under Review" else "Verified Members Only")
        },
        text = {
            Text(
                if (isPending) {
                    "Your verification request is pending Admin approval. You can browse all circles right now, or verify instantly using Phone OTP."
                } else {
                    "Anyone signed into SafeHer can browse city and interest circles immediately. To post messages or create new circles, verify your account via Phone OTP or request an Admin review."
                }
            )
        },
        confirmButton = {
            Button(
                onClick = onVerifyPhone,
                modifier = Modifier.testTag("dialog_verify_phone_button")
            ) {
                Text("Verify Phone OTP")
            }
        },
        dismissButton = {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (!isPending) {
                    TextButton(
                        onClick = onRequestAdminVerify,
                        enabled = !busy,
                        modifier = Modifier.testTag("dialog_request_verify_button")
                    ) {
                        Text("Request Review")
                    }
                }
                TextButton(onClick = onDismiss) {
                    Text("Browse")
                }
            }
        }
    )
}

@Composable
private fun CommunityMessageBubble(
    message: CommunityMessage,
    isOwnMessage: Boolean,
    onMemberClick: () -> Unit,
    onReport: () -> Unit,
    onDelete: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val timeFormatted = remember(message.createdAt) {
        val date = message.createdAt?.toDate()
        if (date != null) SimpleDateFormat("hh:mm a", Locale.getDefault()).format(date) else "Sending..."
    }

    val bubbleBg = when {
        message.messageType == "safety_checkin" && isOwnMessage -> semantic.safe
        message.messageType == "safety_checkin" -> semantic.safeContainer
        message.messageType == "buddy_request" && isOwnMessage -> MaterialTheme.colorScheme.secondary
        message.messageType == "buddy_request" -> MaterialTheme.colorScheme.secondaryContainer
        isOwnMessage -> MaterialTheme.colorScheme.primary
        else -> MaterialTheme.colorScheme.surface
    }

    val bubbleFg = when {
        isOwnMessage -> Color.White
        message.messageType == "safety_checkin" -> semantic.safe
        message.messageType == "buddy_request" -> MaterialTheme.colorScheme.onSecondaryContainer
        else -> MaterialTheme.colorScheme.onSurface
    }

    val bubbleShape = if (isOwnMessage) {
        RoundedCornerShape(topStart = 18.dp, topEnd = 4.dp, bottomStart = 18.dp, bottomEnd = 18.dp)
    } else {
        RoundedCornerShape(topStart = 4.dp, topEnd = 18.dp, bottomStart = 18.dp, bottomEnd = 18.dp)
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (isOwnMessage) Arrangement.End else Arrangement.Start,
        verticalAlignment = Alignment.Top
    ) {
        if (!isOwnMessage) {
            Box(
                modifier = Modifier
                    .padding(top = 4.dp, end = 8.dp)
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primaryContainer)
                    .clickable(onClick = onMemberClick)
                    .testTag("community_member_avatar_${message.senderUid}"),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = message.senderName.trim().firstOrNull()?.uppercase() ?: "S",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
            }
        }

        Column(
            horizontalAlignment = if (isOwnMessage) Alignment.End else Alignment.Start,
            modifier = Modifier.widthIn(max = 290.dp)
        ) {
            if (!isOwnMessage) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable(onClick = onMemberClick)
                        .padding(bottom = 3.dp, start = 2.dp, end = 4.dp)
                        .testTag("community_member_name_${message.senderUid}")
                ) {
                    Text(
                        text = message.senderName,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold,
                        color = MaterialTheme.colorScheme.primary
                    )
                    if (message.senderTrusted) {
                        Icon(
                            imageVector = Icons.Filled.Verified,
                            contentDescription = "Verified SafeHer Member — tap for private encrypted chat",
                            tint = semantic.safe,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                    Text(
                        text = "• ${message.senderCity}",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Icon(
                        imageVector = Icons.Filled.Lock,
                        contentDescription = "Tap to start private E2EE chat",
                        tint = semantic.safe.copy(alpha = 0.8f),
                        modifier = Modifier.size(11.dp)
                    )
                }
            }

            Surface(
                color = bubbleBg,
                shape = bubbleShape,
                tonalElevation = if (isOwnMessage) 0.dp else 1.dp
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp),
                    verticalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    if (message.messageType == "safety_checkin" || message.messageType == "buddy_request") {
                        Text(
                            text = if (message.messageType == "safety_checkin") "SAFE CHECK-IN" else "COMMUTE BUDDY",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = bubbleFg.copy(alpha = 0.85f)
                        )
                    }
                    Text(
                        text = message.text,
                        style = MaterialTheme.typography.bodyMedium,
                        color = bubbleFg
                    )
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        modifier = Modifier.align(Alignment.End)
                    ) {
                        Text(
                            text = timeFormatted,
                            style = MaterialTheme.typography.labelSmall,
                            color = bubbleFg.copy(alpha = 0.72f)
                        )
                        if (isOwnMessage) {
                            Icon(
                                imageVector = Icons.Filled.DeleteOutline,
                                contentDescription = "Delete message",
                                tint = bubbleFg.copy(alpha = 0.75f),
                                modifier = Modifier
                                    .size(16.dp)
                                    .clickable(onClick = onDelete)
                                    .testTag("community_delete_msg_${message.id}")
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Outlined.Flag,
                                contentDescription = "Report message",
                                tint = bubbleFg.copy(alpha = 0.65f),
                                modifier = Modifier
                                    .size(15.dp)
                                    .clickable(onClick = onReport)
                                    .testTag("community_report_msg_${message.id}")
                            )
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun CreateCircleDialog(
    initialCity: String,
    initialTopic: String,
    busy: Boolean,
    onDismiss: () -> Unit,
    onCreate: (name: String, city: String, description: String, topicTag: String) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var city by remember { mutableStateOf(initialCity) }
    var description by remember { mutableStateOf("") }
    var topicTag by remember { mutableStateOf(initialTopic) }

    val cityChoices = remember { listOf("All India") + SafeHerConstants.INDIAN_CITIES }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Create Community Circle") },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { if (it.length <= 70) name = it },
                    label = { Text("Circle Name") },
                    placeholder = { Text("e.g., Kolkata Late-Shift Sisters") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("create_circle_name_input")
                )

                Text("City / Region", style = MaterialTheme.typography.labelMedium)
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    cityChoices.forEach { option ->
                        FilterChip(
                            selected = city == option,
                            onClick = { city = option },
                            label = { Text(option) }
                        )
                    }
                }

                Text("Interest Tag", style = MaterialTheme.typography.labelMedium)
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    SafeHerConstants.COMMUNITY_TOPICS.forEach { (code, label) ->
                        FilterChip(
                            selected = topicTag == code,
                            onClick = { topicTag = code },
                            label = { Text(label) }
                        )
                    }
                }

                OutlinedTextField(
                    value = description,
                    onValueChange = { if (it.length <= 220) description = it },
                    label = { Text("What is this circle for?") },
                    placeholder = { Text("Share safe routes, cab splits, hostel tips, and real-time check-ins.") },
                    minLines = 2,
                    maxLines = 4,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("create_circle_desc_input")
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onCreate(name.trim(), city, description.trim(), topicTag) },
                enabled = !busy && name.trim().length >= 3 && description.trim().length >= 5,
                modifier = Modifier.testTag("create_circle_confirm_button")
            ) {
                Text(if (busy) "Creating..." else "Create & Open")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel")
            }
        }
    )
}
