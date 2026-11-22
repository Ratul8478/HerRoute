package com.example.ui.components

import androidx.annotation.DrawableRes
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.NightsStay
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.SafetyArea
import com.example.ui.theme.ChampagneRoseGold
import com.example.ui.theme.PetalRose
import com.example.ui.theme.PetalRoseLight
import com.example.ui.theme.RoseBerry
import com.example.ui.theme.RoseBerryDeep
import com.example.ui.theme.RoseBerryVelvet
import com.example.ui.theme.SafeHerThemeTokens
import kotlinx.coroutines.delay
import kotlin.math.absoluteValue

enum class HomeBannerAction {
    GO_HOME_SAFELY,
    SAFETY_INTEL,
    VETTED_SISTERS,
    PLAN_TRIP,
    PRIVACY_VAULT,
    SOS_READINESS
}

private data class HomeHeroBannerSlide(
    val id: String,
    val eyebrowRes: Int,
    val titleRes: Int,
    val bodyRes: Int,
    val ctaRes: Int,
    @DrawableRes val imageRes: Int,
    val badgeColor: Color,
    val icon: ImageVector,
    val action: HomeBannerAction
)

private data class SoloTravelTipBanner(
    val id: String,
    val tag: String,
    val title: String,
    val body: String,
    val ctaLabel: String,
    val icon: ImageVector,
    val gradientStart: Color,
    val gradientEnd: Color,
    val accentColor: Color,
    val action: HomeBannerAction
)

/**
 * 1. Animated Rose Berry & Blush Pearl Welcome Hero Banner with drifting organic blobs,
 * silk light waves, live safety radar pulse, and quick action pills.
 */
@Composable
fun AnimatedRoseWelcomeHero(
    firstName: String,
    selectedCity: String,
    averageCityScore: Int,
    onGoHomeSafely: () -> Unit,
    onSafetyPulse: () -> Unit,
    modifier: Modifier = Modifier
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Card(
        shape = RoundedCornerShape(28.dp),
        colors = CardDefaults.cardColors(containerColor = Color.Transparent),
        elevation = CardDefaults.cardElevation(defaultElevation = 4.dp),
        modifier = modifier
            .fillMaxWidth()
            .testTag("home_animated_welcome_hero")
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.linearGradient(
                        listOf(
                            semantic.deepPlumGradientStart,
                            semantic.deepPlumGradientEnd,
                            RoseBerryVelvet
                        )
                    )
                )
        ) {
            // Kinetic floating blush/rose/champagne organic blobs + silk ribbon
            FloatingRoseBlobsCanvas(
                modifier = Modifier.matchParentSize(),
                primaryBlob = PetalRoseLight,
                secondaryBlob = Color(0xFFFFD9E8),
                tertiaryBlob = Color(0xFFF6C3AE),
                showSilkWaves = true
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        color = PetalRose.copy(alpha = 0.92f),
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            LiveBeaconDot(color = Color.White, dotSize = 6.dp)
                            Text(
                                text = "${selectedCity.uppercase()} • INDIA SHIELD",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }

                    SafetyRadarPulseBadge(score = averageCityScore)
                }

                Text(
                    text = stringResource(R.string.dashboard_greeting, firstName),
                    style = MaterialTheme.typography.displayMedium,
                    color = Color.White
                )

                Text(
                    text = stringResource(R.string.dashboard_hero_subtitle, selectedCity),
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.90f)
                )

                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(
                        onClick = onGoHomeSafely,
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color.White,
                            contentColor = RoseBerry
                        ),
                        shape = RoundedCornerShape(16.dp),
                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("dashboard_go_home_safely_button")
                    ) {
                        Icon(Icons.Filled.Map, contentDescription = null, modifier = Modifier.size(17.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            text = stringResource(R.string.dashboard_action_go_home_safely),
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    OutlinedButton(
                        onClick = onSafetyPulse,
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = Color.White.copy(alpha = 0.14f),
                            contentColor = Color.White
                        ),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.45f)),
                        shape = RoundedCornerShape(16.dp),
                        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                        modifier = Modifier.testTag("dashboard_quick_safety_button")
                    ) {
                        Icon(Icons.Filled.Shield, contentDescription = null, modifier = Modifier.size(17.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            text = stringResource(R.string.dashboard_action_safety_pulse),
                            fontWeight = FontWeight.SemiBold,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

/**
 * 2. Auto-Scrolling 3D Coverflow Feature Banner Carousel right under the hero.
 * Showcases 3 bespoke 16:9 Rose Berry editorial banners (SOS Shield, Safe Routes, Vetted Sisters)
 * with 3D perspective rotationY, depth scale, pearl shimmer, and animated expanding pill indicators.
 */
@Composable
fun AutoScrolling3DHeroBannerCarousel(
    onBannerAction: (HomeBannerAction) -> Unit,
    modifier: Modifier = Modifier
) {
    val slides = remember {
        listOf(
            HomeHeroBannerSlide(
                id = "sos_shield",
                eyebrowRes = R.string.home_banner_sos_eyebrow,
                titleRes = R.string.home_banner_sos_title,
                bodyRes = R.string.home_banner_sos_body,
                ctaRes = R.string.home_banner_sos_cta,
                imageRes = R.drawable.img_banner_sos_shield,
                badgeColor = Color(0xFFD31936),
                icon = Icons.Filled.Shield,
                action = HomeBannerAction.SOS_READINESS
            ),
            HomeHeroBannerSlide(
                id = "safe_routes",
                eyebrowRes = R.string.home_banner_routes_eyebrow,
                titleRes = R.string.home_banner_routes_title,
                bodyRes = R.string.home_banner_routes_body,
                ctaRes = R.string.home_banner_routes_cta,
                imageRes = R.drawable.img_banner_safe_routes,
                badgeColor = RoseBerry,
                icon = Icons.Filled.Map,
                action = HomeBannerAction.GO_HOME_SAFELY
            ),
            HomeHeroBannerSlide(
                id = "vetted_sisters",
                eyebrowRes = R.string.home_banner_sisters_eyebrow,
                titleRes = R.string.home_banner_sisters_title,
                bodyRes = R.string.home_banner_sisters_body,
                ctaRes = R.string.home_banner_sisters_cta,
                imageRes = R.drawable.img_banner_vetted_sisters,
                badgeColor = PetalRose,
                icon = Icons.Filled.Groups,
                action = HomeBannerAction.VETTED_SISTERS
            )
        )
    }

    val pagerState = rememberPagerState(pageCount = { slides.size })

    // Smooth auto-scroll every 4.5s, automatically pausing while user drags
    LaunchedEffect(pagerState.currentPage, pagerState.isScrollInProgress) {
        if (!pagerState.isScrollInProgress) {
            delay(4500L)
            val nextPage = (pagerState.currentPage + 1) % slides.size
            pagerState.animateScrollToPage(
                page = nextPage,
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioNoBouncy,
                    stiffness = Spring.StiffnessLow
                )
            )
        }
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .testTag("home_hero_banner_carousel"),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = stringResource(R.string.home_banner_section_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )
            Surface(
                color = MaterialTheme.colorScheme.primaryContainer,
                shape = RoundedCornerShape(50)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Filled.AutoAwesome,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(13.dp)
                    )
                    Text(
                        text = stringResource(R.string.home_banner_section_badge),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.primary
                    )
                }
            }
        }

        HorizontalPager(
            state = pagerState,
            contentPadding = PaddingValues(end = 26.dp),
            pageSpacing = 12.dp,
            modifier = Modifier.fillMaxWidth()
        ) { page ->
            val slide = slides[page]
            val pageOffset = (
                (pagerState.currentPage - page) + pagerState.currentPageOffsetFraction
            ).coerceIn(-1f, 1f)
            val absOffset = pageOffset.absoluteValue

            Card(
                shape = RoundedCornerShape(24.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = (6f - absOffset * 3f).dp),
                colors = CardDefaults.cardColors(containerColor = RoseBerryVelvet),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(214.dp)
                    .graphicsLayer {
                        val scale = 1f - absOffset * 0.08f
                        scaleX = scale
                        scaleY = scale
                        alpha = 1f - absOffset * 0.28f
                        rotationY = pageOffset * -14f
                        cameraDistance = 16f * density
                    }
                    .bouncySpringClickable { onBannerAction(slide.action) }
                    .testTag("home_banner_slide_${slide.id}")
            ) {
                Box(modifier = Modifier.fillMaxSize()) {
                    Image(
                        painter = painterResource(id = slide.imageRes),
                        contentDescription = stringResource(slide.titleRes),
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )

                    // Rich Rose Berry editorial scrim ensuring crisp WCAG AA+ legibility
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.horizontalGradient(
                                    colorStops = arrayOf(
                                        0.0f to RoseBerryVelvet.copy(alpha = 0.90f),
                                        0.58f to RoseBerryDeep.copy(alpha = 0.72f),
                                        1.0f to RoseBerry.copy(alpha = 0.22f)
                                    )
                                )
                            )
                    )

                    // Subtle diagonal pearl sheen sweep
                    PearlShimmerOverlay(
                        shimmerColor = Color(0xFFFFE5F0).copy(alpha = 0.16f),
                        durationMillis = 4200
                    )

                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(18.dp),
                        verticalArrangement = Arrangement.SpaceBetween
                    ) {
                        Surface(
                            color = slide.badgeColor.copy(alpha = 0.90f),
                            shape = RoundedCornerShape(50)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Icon(
                                    imageVector = slide.icon,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(13.dp)
                                )
                                Text(
                                    text = stringResource(slide.eyebrowRes),
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = stringResource(slide.titleRes),
                                style = MaterialTheme.typography.headlineMedium,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = stringResource(slide.bodyRes),
                                style = MaterialTheme.typography.bodySmall,
                                color = Color.White.copy(alpha = 0.90f),
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(Modifier.height(2.dp))
                            Surface(
                                color = Color.White.copy(alpha = 0.95f),
                                shape = RoundedCornerShape(50)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Text(
                                        text = stringResource(slide.ctaRes),
                                        style = MaterialTheme.typography.labelMedium,
                                        fontWeight = FontWeight.Bold,
                                        color = RoseBerry
                                    )
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                        contentDescription = null,
                                        tint = RoseBerry,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Animated expanding Rose Berry pill indicators
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            slides.forEachIndexed { index, _ ->
                val selected = pagerState.currentPage == index
                val width by animateDpAsState(
                    targetValue = if (selected) 26.dp else 8.dp,
                    animationSpec = spring(
                        dampingRatio = Spring.DampingRatioMediumBouncy,
                        stiffness = Spring.StiffnessMedium
                    ),
                    label = "indicator_width_$index"
                )
                val color by animateColorAsState(
                    targetValue = if (selected) {
                        MaterialTheme.colorScheme.primary
                    } else {
                        MaterialTheme.colorScheme.outlineVariant
                    },
                    label = "indicator_color_$index"
                )
                Box(
                    modifier = Modifier
                        .padding(horizontal = 3.dp)
                        .height(7.dp)
                        .width(width)
                        .clip(CircleShape)
                        .background(color)
                )
            }
        }
    }
}

/**
 * 3a. Featured City Safety Spotlight Banner with bespoke pink sandstone heritage artwork,
 * live safety score badge, verified safe havens preview, and kinetic blush light orbs.
 */
@Composable
fun CitySafetySpotlightBanner(
    selectedCity: String,
    averageCityScore: Int,
    cityAreas: List<SafetyArea>,
    onExploreCity: () -> Unit,
    modifier: Modifier = Modifier
) {
    val safeHavens = remember(cityAreas) {
        cityAreas.flatMap { it.safeHavens }.distinct().take(2)
    }

    Card(
        shape = RoundedCornerShape(24.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
        colors = CardDefaults.cardColors(containerColor = RoseBerryVelvet),
        modifier = modifier
            .fillMaxWidth()
            .bouncySpringClickable(onClick = onExploreCity)
            .testTag("home_city_safety_spotlight_banner")
    ) {
        Box(modifier = Modifier.fillMaxWidth()) {
            Image(
                painter = painterResource(id = R.drawable.img_banner_city_spotlight),
                contentDescription = stringResource(R.string.home_spotlight_title, selectedCity),
                contentScale = ContentScale.Crop,
                modifier = Modifier.matchParentSize()
            )
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.verticalGradient(
                            listOf(
                                RoseBerryVelvet.copy(alpha = 0.72f),
                                RoseBerryDeep.copy(alpha = 0.88f)
                            )
                        )
                    )
            )
            FloatingRoseBlobsCanvas(
                modifier = Modifier.matchParentSize(),
                primaryBlob = PetalRoseLight,
                secondaryBlob = Color(0xFFFFEDE6),
                tertiaryBlob = PetalRose,
                showSilkWaves = false
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        color = Color.White.copy(alpha = 0.18f),
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            LiveBeaconDot(color = Color(0xFF7CD9AE), dotSize = 6.dp)
                            Text(
                                text = stringResource(R.string.home_spotlight_eyebrow),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }

                    Surface(
                        color = Color(0xFFD8F5E9),
                        shape = RoundedCornerShape(50)
                    ) {
                        Text(
                            text = "$averageCityScore/100 SAFE",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF145C42),
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }

                Text(
                    text = stringResource(R.string.home_spotlight_title, selectedCity),
                    style = MaterialTheme.typography.headlineMedium,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )

                Text(
                    text = stringResource(
                        R.string.home_spotlight_subtitle,
                        cityAreas.size.coerceAtLeast(3),
                        averageCityScore
                    ),
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.White.copy(alpha = 0.88f)
                )

                if (safeHavens.isNotEmpty()) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        safeHavens.forEach { haven ->
                            Surface(
                                color = Color.White.copy(alpha = 0.18f),
                                shape = RoundedCornerShape(50),
                                border = BorderStroke(0.8.dp, Color.White.copy(alpha = 0.30f))
                            ) {
                                Text(
                                    text = haven,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.End
                ) {
                    Surface(
                        color = Color.White,
                        shape = RoundedCornerShape(50)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = stringResource(R.string.home_spotlight_cta),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Bold,
                                color = RoseBerry
                            )
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = null,
                                tint = RoseBerry,
                                modifier = Modifier.size(14.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

/**
 * 3b. Horizontal Swipeable Women's Solo Travel Tip Banners with soft Blush Pearl gradients,
 * subtle shimmer sweeps, and direct quick-jump actions to India travel safety tools.
 */
@Composable
fun SoloTravelTipsBannerStrip(
    onTipAction: (HomeBannerAction) -> Unit,
    modifier: Modifier = Modifier
) {
    val tips = remember {
        listOf(
            SoloTravelTipBanner(
                id = "night_checkin",
                tag = "NIGHT COMMUTE",
                title = "Auto-Share Live Check-In",
                body = "Set a 2-hour check-in timer before late cab or metro rides so family gets instant status updates.",
                ctaLabel = "Start Check-In",
                icon = Icons.Filled.NightsStay,
                gradientStart = Color(0xFFFFE1EE),
                gradientEnd = Color(0xFFFFF3F8),
                accentColor = RoseBerry,
                action = HomeBannerAction.PLAN_TRIP
            ),
            SoloTravelTipBanner(
                id = "lit_corridors",
                tag = "SAFE CORRIDORS",
                title = "Follow Glowing Safe Zones",
                body = "Choose avenues lined with 24×7 hospitals, women's helpdesks, and active family hotspots.",
                ctaLabel = "View Safe Map",
                icon = Icons.Filled.Map,
                gradientStart = Color(0xFFFFE8F0),
                gradientEnd = Color(0xFFFFF4EB),
                accentColor = PetalRose,
                action = HomeBannerAction.GO_HOME_SAFELY
            ),
            SoloTravelTipBanner(
                id = "local_sister",
                tag = "SISTERHOOD TRUST",
                title = "Pair With a Vetted Sister",
                body = "Connect with ID-verified local women guides for temple visits, bazaars, or airport pickups.",
                ctaLabel = "Browse Sisters",
                icon = Icons.Filled.VerifiedUser,
                gradientStart = Color(0xFFFFEBE6),
                gradientEnd = Color(0xFFFFF6F9),
                accentColor = ChampagneRoseGold,
                action = HomeBannerAction.VETTED_SISTERS
            ),
            SoloTravelTipBanner(
                id = "dpdp_vault",
                tag = "INDIA DPDP PRIVACY",
                title = "Encrypted Emergency Vault",
                body = "Your +91 emergency numbers stay AES-256-GCM encrypted and under your full consent control.",
                ctaLabel = "Open Vault",
                icon = Icons.Filled.Lock,
                gradientStart = Color(0xFFFCE2EE),
                gradientEnd = Color(0xFFFFF7FA),
                accentColor = RoseBerryDeep,
                action = HomeBannerAction.PRIVACY_VAULT
            )
        )
    }

    Column(
        modifier = modifier
            .fillMaxWidth()
            .testTag("home_solo_tips_strip"),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                text = stringResource(R.string.home_tips_section_title),
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                color = MaterialTheme.colorScheme.onBackground
            )
            Text(
                text = stringResource(R.string.home_tips_section_subtitle),
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            contentPadding = PaddingValues(end = 8.dp)
        ) {
            items(tips, key = { it.id }) { tip ->
                Card(
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                    colors = CardDefaults.cardColors(containerColor = Color.Transparent),
                    modifier = Modifier
                        .width(248.dp)
                        .bouncySpringClickable { onTipAction(tip.action) }
                        .testTag("home_tip_banner_${tip.id}")
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(
                                Brush.linearGradient(
                                    listOf(tip.gradientStart, tip.gradientEnd)
                                )
                            )
                    ) {
                        PearlShimmerOverlay(
                            shimmerColor = Color.White.copy(alpha = 0.42f),
                            durationMillis = 3800
                        )
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Surface(
                                    color = tip.accentColor.copy(alpha = 0.14f),
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        text = tip.tag,
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = tip.accentColor,
                                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 3.dp)
                                    )
                                }
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(CircleShape)
                                        .background(tip.accentColor.copy(alpha = 0.16f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = tip.icon,
                                        contentDescription = null,
                                        tint = tip.accentColor,
                                        modifier = Modifier.size(17.dp)
                                    )
                                }
                            }

                            Text(
                                text = tip.title,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF2B1020),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )

                            Text(
                                text = tip.body,
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF5A3749),
                                maxLines = 3,
                                overflow = TextOverflow.Ellipsis
                            )

                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = tip.ctaLabel,
                                    style = MaterialTheme.typography.labelMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = tip.accentColor
                                )
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                    contentDescription = null,
                                    tint = tip.accentColor,
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
