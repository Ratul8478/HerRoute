package com.example.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Explore
import androidx.compose.material.icons.filled.Forum
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.ManageAccounts
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.Forum
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.ManageAccounts
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.core.UiState
import com.example.data.model.SafetyArea
import com.example.data.model.Trip
import com.example.data.model.UserProfile
import com.example.ui.components.AnimatedRoseWelcomeHero
import com.example.ui.components.AutoScrolling3DHeroBannerCarousel
import com.example.ui.components.CitySafetySpotlightBanner
import com.example.ui.components.FloatingHoldSosButton
import com.example.ui.components.FloatingRoseBlobsCanvas
import com.example.ui.components.HomeBannerAction
import com.example.ui.components.LiveBeaconDot
import com.example.ui.components.SoloTravelTipsBannerStrip
import com.example.ui.components.StaggeredEntranceItem
import com.example.ui.components.bouncySpringClickable
import com.example.ui.components.parallaxHeroScroll
import com.example.ui.components.scrollDepthCardMotion
import com.example.ui.theme.SafeHerThemeTokens
import com.example.viewmodel.SafeHerViewModel
import kotlinx.coroutines.launch

enum class DashboardDestination(
    val route: String,
    val labelRes: Int,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
) {
    HOME("home", R.string.nav_home, Icons.Filled.Home, Icons.Outlined.Home),
    SAFETY("safety", R.string.nav_safety, Icons.Filled.Shield, Icons.Outlined.Shield),
    TRIPS("trips", R.string.nav_trips, Icons.Filled.Explore, Icons.Outlined.Explore),
    COMMUNITY("community", R.string.nav_community, Icons.Filled.Forum, Icons.Outlined.Forum),
    ACCOUNT("account", R.string.nav_account, Icons.Filled.ManageAccounts, Icons.Outlined.ManageAccounts)
}

/**
 * Primary landing screen after India (+91) authentication & DPDP onboarding.
 * Houses the Rose Berry & Blush Pearl Material 3 Scaffold, animated tab transitions,
 * bespoke homepage banners, kinetic motion graphics, scroll-linked depth animations,
 * and the persistent 3-second hold SOS trigger.
 */
@Composable
fun DashboardScreen(
    viewModel: SafeHerViewModel,
    profile: UserProfile,
    snackbarHostState: SnackbarHostState,
    onTriggerSos: () -> Unit,
    onSignOut: () -> Unit
) {
    var currentTab by rememberSaveable { mutableStateOf(DashboardDestination.HOME) }
    val activeCommunityRoomId by viewModel.activeCommunityRoomId.collectAsStateWithLifecycle()
    val activeDirectThreadId by viewModel.activeDirectThreadId.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()

    BackHandler(enabled = currentTab != DashboardDestination.HOME && activeCommunityRoomId == null && activeDirectThreadId == null) {
        currentTab = DashboardDestination.HOME
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useNavigationRail = maxWidth >= 600.dp

        Row(modifier = Modifier.fillMaxSize()) {
            if (useNavigationRail) {
                NavigationRail(
                    containerColor = MaterialTheme.colorScheme.surface,
                    contentColor = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier
                        .windowInsetsPadding(WindowInsets.safeDrawing)
                        .testTag("dashboard_navigation_rail")
                ) {
                    Spacer(Modifier.height(12.dp))
                    DashboardDestination.entries.forEach { dest ->
                        val selected = dest == currentTab
                        val label = stringResource(dest.labelRes)
                        NavigationRailItem(
                            selected = selected,
                            onClick = { currentTab = dest },
                            icon = {
                                Icon(
                                    imageVector = if (selected) dest.selectedIcon else dest.unselectedIcon,
                                    contentDescription = label
                                )
                            },
                            label = {
                                Text(
                                    text = label,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            },
                            colors = NavigationRailItemDefaults.colors(
                                selectedIconColor = MaterialTheme.colorScheme.primary,
                                selectedTextColor = MaterialTheme.colorScheme.primary,
                                indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                            ),
                            modifier = Modifier.testTag("nav_${dest.route}")
                        )
                    }
                }
            }

            Scaffold(
                containerColor = MaterialTheme.colorScheme.background,
                contentWindowInsets = WindowInsets.safeDrawing,
                snackbarHost = { SnackbarHost(snackbarHostState) },
                bottomBar = {
                    if (!useNavigationRail) {
                        Column {
                            HorizontalDivider(
                                thickness = 0.8.dp,
                                color = MaterialTheme.colorScheme.outlineVariant
                            )
                            NavigationBar(
                                containerColor = MaterialTheme.colorScheme.surface,
                                tonalElevation = 2.dp,
                                windowInsets = WindowInsets.navigationBars,
                                modifier = Modifier.testTag("dashboard_bottom_nav")
                            ) {
                                DashboardDestination.entries.forEach { dest ->
                                    val selected = dest == currentTab
                                    val label = stringResource(dest.labelRes)
                                    NavigationBarItem(
                                        selected = selected,
                                        onClick = { currentTab = dest },
                                        icon = {
                                            Icon(
                                                imageVector = if (selected) dest.selectedIcon else dest.unselectedIcon,
                                                contentDescription = label
                                            )
                                        },
                                        label = {
                                            Text(
                                                text = label,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        },
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = MaterialTheme.colorScheme.primary,
                                            selectedTextColor = MaterialTheme.colorScheme.primary,
                                            indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                                            unselectedIconColor = MaterialTheme.colorScheme.onSurfaceVariant,
                                            unselectedTextColor = MaterialTheme.colorScheme.onSurfaceVariant
                                        ),
                                        modifier = Modifier.testTag("nav_${dest.route}")
                                    )
                                }
                            }
                        }
                    }
                }
            ) { innerPadding ->
                Box(modifier = Modifier.fillMaxSize()) {
                    val screenPadding = PaddingValues(
                        top = innerPadding.calculateTopPadding(),
                        bottom = innerPadding.calculateBottomPadding()
                    )

                    AnimatedContent(
                        targetState = currentTab,
                        transitionSpec = {
                            val forward = targetState.ordinal >= initialState.ordinal
                            val slideOffset = if (forward) 48 else -48
                            (fadeIn(tween(240)) + slideInHorizontally(tween(240)) { slideOffset })
                                .togetherWith(
                                    fadeOut(tween(180)) + slideOutHorizontally(tween(180)) { -slideOffset / 2 }
                                )
                        },
                        label = "dashboard_tab_transition"
                    ) { destination ->
                        when (destination) {
                            DashboardDestination.HOME -> DashboardHomeContent(
                                viewModel = viewModel,
                                profile = profile,
                                contentPadding = screenPadding,
                                onNavigate = { currentTab = it },
                                onShowSosGuide = {
                                    scope.launch {
                                        snackbarHostState.showSnackbar(
                                            "SOS Shield Ready: Hold the red SOS button for 3 seconds anytime for instant GPS + 112/1091 dispatch."
                                        )
                                    }
                                }
                            )
                            DashboardDestination.SAFETY -> SafetyIntelScreen(
                                viewModel = viewModel,
                                contentPadding = screenPadding
                            )
                            DashboardDestination.TRIPS -> TripsScreen(
                                viewModel = viewModel,
                                contentPadding = screenPadding
                            )
                            DashboardDestination.COMMUNITY -> CommunityHubScreen(
                                viewModel = viewModel,
                                contentPadding = screenPadding
                            )
                            DashboardDestination.ACCOUNT -> AccountHubScreen(
                                viewModel = viewModel,
                                contentPadding = screenPadding,
                                onSignOut = onSignOut
                            )
                        }
                    }

                    // Persistent Floating 3-Second Hold SOS Trigger across all tabs
                    val inChatComposer = currentTab == DashboardDestination.COMMUNITY &&
                        (activeCommunityRoomId != null || activeDirectThreadId != null)
                    if (!inChatComposer) {
                        FloatingHoldSosButton(
                            onTriggerSos = onTriggerSos,
                            modifier = Modifier
                                .align(Alignment.BottomEnd)
                                .padding(
                                    end = 18.dp,
                                    bottom = innerPadding.calculateBottomPadding() + 18.dp
                                )
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun DashboardHomeContent(
    viewModel: SafeHerViewModel,
    profile: UserProfile,
    contentPadding: PaddingValues,
    onNavigate: (DashboardDestination) -> Unit,
    onShowSosGuide: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val listState = rememberLazyListState()

    val selectedCity by viewModel.selectedCity.collectAsStateWithLifecycle()
    val areasState by viewModel.safetyAreasState.collectAsStateWithLifecycle()
    val tripsState by viewModel.tripsState.collectAsStateWithLifecycle()
    val companionsState by viewModel.companionsState.collectAsStateWithLifecycle()
    val communityRoomsState by viewModel.communityRoomsState.collectAsStateWithLifecycle()
    val subscriptionState by viewModel.subscriptionState.collectAsStateWithLifecycle()

    val areas = (areasState as? UiState.Success)?.data.orEmpty()
    val cityAreas = remember(areas, selectedCity) {
        areas.filter { it.city.equals(selectedCity, ignoreCase = true) }
    }
    val averageCityScore = remember(cityAreas) {
        if (cityAreas.isEmpty()) 87 else cityAreas.map { it.safetyScore }.average().toInt()
    }
    val trips = (tripsState as? UiState.Success)?.data.orEmpty()
    val activeTrip = remember(trips) { trips.firstOrNull { it.status == "active" } }
    val communityRooms = (communityRoomsState as? UiState.Success)?.data.orEmpty()
    val verifiedCompanionsCount = remember(companionsState, selectedCity) {
        val list = (companionsState as? UiState.Success)?.data.orEmpty()
        list.count { it.verificationStatus == "verified" && it.city.equals(selectedCity, ignoreCase = true) }
            .takeIf { it > 0 }
            ?: list.count { it.verificationStatus == "verified" }
    }
    val isCommunityPlus = remember(subscriptionState) {
        val sub = (subscriptionState as? UiState.Success)?.data
        sub?.plan == "safeher_plus" && sub.status == "active"
    }

    val handleBannerAction: (HomeBannerAction) -> Unit = { action ->
        when (action) {
            HomeBannerAction.GO_HOME_SAFELY -> {
                viewModel.prepareGoHomeRoute()
                onNavigate(DashboardDestination.SAFETY)
            }
            HomeBannerAction.SAFETY_INTEL -> {
                viewModel.setSafetySubTab(1)
                onNavigate(DashboardDestination.SAFETY)
            }
            HomeBannerAction.VETTED_SISTERS -> onNavigate(DashboardDestination.COMMUNITY)
            HomeBannerAction.PLAN_TRIP -> onNavigate(DashboardDestination.TRIPS)
            HomeBannerAction.PRIVACY_VAULT -> onNavigate(DashboardDestination.ACCOUNT)
            HomeBannerAction.SOS_READINESS -> onShowSosGuide()
        }
    }

    val firstName = remember(profile.displayName) {
        profile.displayName.trim().substringBefore(" ").ifBlank { "Traveler" }
    }

    LazyColumn(
        state = listState,
        modifier = Modifier
            .fillMaxSize()
            .testTag("dashboard_home_list"),
        contentPadding = PaddingValues(
            top = contentPadding.calculateTopPadding() + 14.dp,
            bottom = contentPadding.calculateBottomPadding() + 108.dp,
            start = 16.dp,
            end = 16.dp
        ),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        // 1. Parallax Animated Rose Berry Welcome Hero with Kinetic Blobs & Live Radar Pulse
        item(key = "home_hero") {
            StaggeredEntranceItem(index = 0) {
                AnimatedRoseWelcomeHero(
                    firstName = firstName,
                    selectedCity = selectedCity,
                    averageCityScore = averageCityScore,
                    onGoHomeSafely = { handleBannerAction(HomeBannerAction.GO_HOME_SAFELY) },
                    onSafetyPulse = { handleBannerAction(HomeBannerAction.SAFETY_INTEL) },
                    modifier = Modifier.parallaxHeroScroll(listState, "home_hero")
                )
            }
        }

        // 2. Auto-Scrolling 3D Coverflow Feature Banners (SOS Shield, Safe Routes, Vetted Sisters)
        item(key = "home_carousel") {
            StaggeredEntranceItem(index = 1) {
                AutoScrolling3DHeroBannerCarousel(
                    onBannerAction = handleBannerAction,
                    modifier = Modifier.scrollDepthCardMotion(listState, "home_carousel")
                )
            }
        }

        // 3. Live Trip Check-In Beacon Card (or Quick Start Trip Prompt)
        item(key = "home_live_trip") {
            StaggeredEntranceItem(index = 2) {
                Box(modifier = Modifier.scrollDepthCardMotion(listState, "home_live_trip")) {
                    if (activeTrip != null) {
                        ActiveTripDashboardCard(
                            trip = activeTrip,
                            onCheckInSafe = { viewModel.checkInSafe(activeTrip) },
                            onOpenTrips = { onNavigate(DashboardDestination.TRIPS) }
                        )
                    } else {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            shape = RoundedCornerShape(22.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(16.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(
                                        text = stringResource(R.string.dashboard_no_active_trip_title),
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Text(
                                        text = stringResource(R.string.dashboard_no_active_trip_body),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Spacer(Modifier.width(12.dp))
                                Button(
                                    onClick = { onNavigate(DashboardDestination.TRIPS) },
                                    shape = RoundedCornerShape(14.dp),
                                    modifier = Modifier.testTag("dashboard_plan_trip_button")
                                ) {
                                    Text(stringResource(R.string.dashboard_action_plan))
                                }
                            }
                        }
                    }
                }
            }
        }

        // 4. Rose Berry & Blush Pearl 2x2 Tactile Spring-Bounce Quick Metrics Grid
        item(key = "home_metrics") {
            StaggeredEntranceItem(index = 3) {
                Column(
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.scrollDepthCardMotion(listState, "home_metrics")
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        DashboardStatTile(
                            title = stringResource(R.string.dashboard_stat_city_score),
                            value = "$averageCityScore",
                            subtitle = "$selectedCity index",
                            icon = Icons.Filled.Shield,
                            accentBg = semantic.safeContainer,
                            accentFg = semantic.safe,
                            onClick = { onNavigate(DashboardDestination.SAFETY) },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("dashboard_tile_safety")
                        )
                        DashboardStatTile(
                            title = stringResource(R.string.dashboard_stat_trips),
                            value = "${trips.size}",
                            subtitle = if (activeTrip != null) "1 live active" else "Planned journeys",
                            icon = Icons.Filled.Explore,
                            accentBg = MaterialTheme.colorScheme.secondaryContainer,
                            accentFg = MaterialTheme.colorScheme.secondary,
                            onClick = { onNavigate(DashboardDestination.TRIPS) },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("dashboard_tile_trips")
                        )
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        DashboardStatTile(
                            title = stringResource(R.string.dashboard_stat_companions),
                            value = "${communityRooms.size}",
                            subtitle = "${communityRooms.size} circles • $verifiedCompanionsCount guides",
                            icon = Icons.Filled.Forum,
                            accentBg = MaterialTheme.colorScheme.primaryContainer,
                            accentFg = MaterialTheme.colorScheme.primary,
                            onClick = { onNavigate(DashboardDestination.COMMUNITY) },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("dashboard_tile_community")
                        )
                        DashboardStatTile(
                            title = stringResource(R.string.dashboard_stat_privacy),
                            value = if (isCommunityPlus) "Plus ₹0" else "DPDP v1",
                            subtitle = "Encrypted vault",
                            icon = Icons.Filled.VerifiedUser,
                            accentBg = MaterialTheme.colorScheme.tertiaryContainer,
                            accentFg = MaterialTheme.colorScheme.tertiary,
                            onClick = { onNavigate(DashboardDestination.ACCOUNT) },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("dashboard_tile_account")
                        )
                    }
                }
            }
        }

        // 5. Featured City Safety Spotlight Banner with Custom Heritage Artwork
        item(key = "home_city_spotlight") {
            StaggeredEntranceItem(index = 4) {
                CitySafetySpotlightBanner(
                    selectedCity = selectedCity,
                    averageCityScore = averageCityScore,
                    cityAreas = cityAreas,
                    onExploreCity = { handleBannerAction(HomeBannerAction.SAFETY_INTEL) },
                    modifier = Modifier.scrollDepthCardMotion(listState, "home_city_spotlight")
                )
            }
        }

        // 6. Horizontal Women's Solo Travel Tip Banners
        item(key = "home_solo_tips") {
            StaggeredEntranceItem(index = 5) {
                SoloTravelTipsBannerStrip(
                    onTipAction = handleBannerAction,
                    modifier = Modifier.scrollDepthCardMotion(listState, "home_solo_tips")
                )
            }
        }

        // 7. Women's Trusted Community Chat Spotlight Card (Soft Blush Gradient + Blobs)
        item(key = "home_community_spotlight") {
            StaggeredEntranceItem(index = 6) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.Transparent),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    shape = RoundedCornerShape(24.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .scrollDepthCardMotion(listState, "home_community_spotlight")
                        .bouncySpringClickable { onNavigate(DashboardDestination.COMMUNITY) }
                        .testTag("dashboard_community_spotlight_card")
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.linearGradient(
                                    listOf(
                                        semantic.softBlushGradientStart,
                                        semantic.softBlushGradientEnd
                                    )
                                )
                            )
                    ) {
                        FloatingRoseBlobsCanvas(
                            modifier = Modifier.matchParentSize(),
                            primaryBlob = MaterialTheme.colorScheme.secondary,
                            secondaryBlob = MaterialTheme.colorScheme.primaryContainer,
                            tertiaryBlob = MaterialTheme.colorScheme.tertiaryContainer,
                            showSilkWaves = false
                        )
                        Column(
                            modifier = Modifier.padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(CircleShape)
                                        .background(MaterialTheme.colorScheme.primary),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Forum,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                                Column {
                                    Text(
                                        text = stringResource(R.string.dashboard_community_title),
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onPrimaryContainer
                                    )
                                    Text(
                                        text = "${communityRooms.size} live sisterhood circles active now",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.primary
                                    )
                                }
                            }
                            Text(
                                text = stringResource(R.string.dashboard_community_body, selectedCity),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.88f)
                            )
                            Button(
                                onClick = { onNavigate(DashboardDestination.COMMUNITY) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = MaterialTheme.colorScheme.primary,
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("dashboard_open_community_button")
                            ) {
                                Icon(Icons.Filled.Groups, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(8.dp))
                                Text(stringResource(R.string.dashboard_community_cta))
                            }
                        }
                    }
                }
            }
        }

        // 8. Emergency Circle Readiness Card
        item(key = "home_emergency_circle") {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow),
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                shape = RoundedCornerShape(22.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .scrollDepthCardMotion(listState, "home_emergency_circle")
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(semantic.sosContainer),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Shield,
                            contentDescription = null,
                            tint = semantic.sos,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(
                            text = "Trusted Circle: ${profile.emergencyContactName.ifBlank { "Configured" }}",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = stringResource(R.string.dashboard_sos_hint),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }

        // 9. Top Safe Neighborhoods Preview
        if (cityAreas.isNotEmpty()) {
            item(key = "home_top_areas_header") {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .scrollDepthCardMotion(listState, "home_top_areas_header"),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = stringResource(R.string.dashboard_top_areas_header, selectedCity),
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                    TextButton(
                        onClick = { onNavigate(DashboardDestination.SAFETY) },
                        modifier = Modifier.testTag("dashboard_see_all_areas")
                    ) {
                        Text(stringResource(R.string.dashboard_see_all))
                        Spacer(Modifier.width(4.dp))
                        Icon(Icons.AutoMirrored.Filled.ArrowForward, contentDescription = null, modifier = Modifier.size(16.dp))
                    }
                }
            }

            items(cityAreas.take(2), key = { it.id }) { area ->
                DashboardAreaPreviewCard(
                    area = area,
                    onClick = { onNavigate(DashboardDestination.SAFETY) },
                    modifier = Modifier.scrollDepthCardMotion(listState, area.id)
                )
            }
        }
    }
}

@Composable
private fun ActiveTripDashboardCard(
    trip: Trip,
    onCheckInSafe: () -> Unit,
    onOpenTrips: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Card(
        colors = CardDefaults.cardColors(containerColor = semantic.safeContainer),
        shape = RoundedCornerShape(22.dp),
        modifier = Modifier.fillMaxWidth()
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
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    LiveBeaconDot(color = semantic.safe, dotSize = 7.dp)
                    Text(
                        text = "LIVE CHECK-IN • ${trip.city.uppercase()}",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = semantic.safe
                    )
                }
                Text(
                    text = "Every ${trip.checkinIntervalHours}h",
                    style = MaterialTheme.typography.labelSmall,
                    color = semantic.safe
                )
            }
            Text(trip.title, style = MaterialTheme.typography.titleLarge)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(
                    onClick = onCheckInSafe,
                    colors = ButtonDefaults.buttonColors(containerColor = semantic.safe, contentColor = Color.White),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .weight(1f)
                        .testTag("dashboard_im_safe_button")
                ) {
                    Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("I'm Safe")
                }
                OutlinedButton(
                    onClick = onOpenTrips,
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text("Details")
                }
            }
        }
    }
}

@Composable
private fun DashboardStatTile(
    title: String,
    value: String,
    subtitle: String,
    icon: ImageVector,
    accentBg: Color,
    accentFg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        shape = RoundedCornerShape(22.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = modifier.bouncySpringClickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(accentBg),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = title,
                    tint = accentFg,
                    modifier = Modifier.size(20.dp)
                )
            }
            Text(
                text = value,
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onSurface
            )
            Column {
                Text(
                    text = title,
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun DashboardAreaPreviewCard(
    area: SafetyArea,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        shape = RoundedCornerShape(20.dp),
        modifier = modifier
            .fillMaxWidth()
            .bouncySpringClickable(onClick = onClick)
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
                Text(area.areaName, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                Surface(color = semantic.safeContainer, shape = RoundedCornerShape(50)) {
                    Text(
                        text = "${area.safetyScore}/100",
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.Bold,
                        color = semantic.safe,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }
            if (area.safeHavens.isNotEmpty()) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    area.safeHavens.take(2).forEach { haven ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(50)
                        ) {
                            Text(
                                text = haven,
                                style = MaterialTheme.typography.labelSmall,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

@Preview(name = "Safe Area Card Preview", showBackground = true)
@Composable
fun SafeAreaCardPreview() {
    com.example.ui.theme.SafeHerTheme {
        SafeAreaCard(
            area = SafetyArea(
                id = "area_1",
                name = "Connaught Place Hub",
                city = "New Delhi",
                safetyScore = 96,
                lightingQuality = "Well-lit (High CCTV)",
                policePresence = "Active 24/7 Patrol",
                safeHavens = listOf("Central Metro Station", "Lady Hardinge Post")
            )
        )
    }
}
