package com.example.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.ripple
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Pure Jetpack Compose kinetic organic blob & silk wave motion graphic backdrop.
 * Uses GPU-friendly InfiniteTransition phase angles inside Canvas with zero layout recomposition.
 */
@Composable
fun FloatingRoseBlobsCanvas(
    modifier: Modifier = Modifier,
    primaryBlob: Color = Color(0xFFFF88B2),
    secondaryBlob: Color = Color(0xFFFFD9E8),
    tertiaryBlob: Color = Color(0xFFF5BFA8),
    showSilkWaves: Boolean = true
) {
    val transition = rememberInfiniteTransition(label = "rose_blobs_motion")
    val phaseA by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 11000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "blob_phase_a"
    )
    val phaseB by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 15000, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "blob_phase_b"
    )

    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        if (w <= 0f || h <= 0f) return@Canvas

        // Blob 1: Upper-right glowing rose petal orb
        val c1 = Offset(
            x = w * (0.82f + 0.08f * cos(phaseA)),
            y = h * (0.20f + 0.12f * sin(phaseA))
        )
        val r1 = (w.coerceAtLeast(h) * 0.48f) * (0.94f + 0.06f * sin(phaseB))
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(primaryBlob.copy(alpha = 0.36f), Color.Transparent),
                center = c1,
                radius = r1
            ),
            radius = r1,
            center = c1
        )

        // Blob 2: Lower-left soft blush pearl aura
        val c2 = Offset(
            x = w * (0.14f + 0.09f * sin(phaseB)),
            y = h * (0.85f + 0.10f * cos(phaseA))
        )
        val r2 = (w.coerceAtLeast(h) * 0.42f) * (0.93f + 0.07f * cos(phaseA))
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(secondaryBlob.copy(alpha = 0.28f), Color.Transparent),
                center = c2,
                radius = r2
            ),
            radius = r2,
            center = c2
        )

        // Blob 3: Center-right champagne rose gold accent glow
        val c3 = Offset(
            x = w * (0.58f + 0.10f * cos(phaseB + 1.2f)),
            y = h * (0.64f + 0.12f * sin(phaseA + 0.7f))
        )
        val r3 = w.coerceAtLeast(h) * 0.30f
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(tertiaryBlob.copy(alpha = 0.24f), Color.Transparent),
                center = c3,
                radius = r3
            ),
            radius = r3,
            center = c3
        )

        // Flowing translucent silk ribbon curves
        if (showSilkWaves) {
            val waveShift = sin(phaseA) * h * 0.07f
            val silkPath = Path().apply {
                moveTo(-w * 0.05f, h * 0.72f + waveShift)
                cubicTo(
                    w * 0.30f, h * 0.48f - waveShift,
                    w * 0.65f, h * 0.92f + waveShift,
                    w * 1.05f, h * 0.36f - waveShift
                )
            }
            drawPath(
                path = silkPath,
                brush = Brush.horizontalGradient(
                    listOf(
                        Color.Transparent,
                        Color.White.copy(alpha = 0.18f),
                        secondaryBlob.copy(alpha = 0.24f),
                        Color.Transparent
                    )
                ),
                style = Stroke(width = 2.5f, cap = StrokeCap.Round)
            )
        }
    }
}

/**
 * Animated diagonal pearl shimmer sweep for featured rose banners and tip cards.
 */
@Composable
fun PearlShimmerOverlay(
    modifier: Modifier = Modifier,
    shimmerColor: Color = Color.White.copy(alpha = 0.22f),
    durationMillis: Int = 3400
) {
    val transition = rememberInfiniteTransition(label = "pearl_shimmer")
    val progress by transition.animateFloat(
        initialValue = -0.6f,
        targetValue = 1.6f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = durationMillis, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmer_sweep"
    )

    Canvas(modifier = modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        if (w <= 0f || h <= 0f) return@Canvas
        val bandWidth = w * 0.38f
        val startX = progress * w - bandWidth
        drawRect(
            brush = Brush.linearGradient(
                colors = listOf(Color.Transparent, shimmerColor, Color.Transparent),
                start = Offset(startX, 0f),
                end = Offset(startX + bandWidth, h)
            )
        )
    }
}

/**
 * Expanding concentric radar pulse beacon for live safety & active check-in status.
 */
@Composable
fun LiveBeaconDot(
    color: Color,
    modifier: Modifier = Modifier,
    dotSize: Dp = 8.dp
) {
    val transition = rememberInfiniteTransition(label = "live_beacon")
    val pulse by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1700, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "beacon_ring"
    )

    Box(
        modifier = modifier.size(dotSize * 2.4f),
        contentAlignment = Alignment.Center
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val maxR = size.minDimension / 2f
            val ringR = maxR * (0.35f + 0.65f * pulse)
            drawCircle(
                color = color.copy(alpha = (1f - pulse) * 0.55f),
                radius = ringR,
                center = center
            )
        }
        Box(
            modifier = Modifier
                .size(dotSize)
                .background(color = color, shape = CircleShape)
        )
    }
}

/**
 * Live Safety Radar Pulse pill showing animated concentric shield waves next to the city score.
 */
@Composable
fun SafetyRadarPulseBadge(
    score: Int,
    modifier: Modifier = Modifier
) {
    val transition = rememberInfiniteTransition(label = "safety_radar")
    val ring1 by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "radar_ring_1"
    )
    val ring2 by transition.animateFloat(
        initialValue = 0.5f,
        targetValue = 1.5f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "radar_ring_2"
    )

    Surface(
        color = Color.White.copy(alpha = 0.18f),
        shape = RoundedCornerShape(50),
        modifier = modifier
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier.size(22.dp),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val maxR = size.minDimension / 2f
                    val p1 = ring1
                    val p2 = ring2 % 1f
                    drawCircle(
                        color = Color(0xFFFFD9E8).copy(alpha = (1f - p1) * 0.65f),
                        radius = maxR * (0.4f + 0.6f * p1),
                        style = Stroke(width = 1.8f)
                    )
                    drawCircle(
                        color = Color(0xFFFFB3CF).copy(alpha = (1f - p2) * 0.55f),
                        radius = maxR * (0.4f + 0.6f * p2),
                        style = Stroke(width = 1.5f)
                    )
                }
                Icon(
                    imageVector = Icons.Filled.Shield,
                    contentDescription = null,
                    tint = Color(0xFFFFE5F0),
                    modifier = Modifier.size(13.dp)
                )
            }
            Spacer(Modifier.width(5.dp))
            Text(
                text = "Score $score/100",
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.Bold,
                color = Color.White
            )
        }
    }
}

/**
 * Staggered spring entrance reveal for homepage items on first open.
 */
@Composable
fun StaggeredEntranceItem(
    index: Int,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val progress = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        delay((index.coerceAtMost(8) * 55L))
        progress.animateTo(
            targetValue = 1f,
            animationSpec = spring(
                dampingRatio = Spring.DampingRatioLowBouncy,
                stiffness = Spring.StiffnessLow
            )
        )
    }

    Box(
        modifier = modifier.graphicsLayer {
            val v = progress.value
            alpha = v.coerceIn(0f, 1f)
            translationY = (1f - v) * 34f
            val s = 0.96f + 0.04f * v
            scaleX = s
            scaleY = s
        }
    ) {
        content()
    }
}

/**
 * GPU-accelerated parallax scroll effect for the top homepage hero card.
 */
fun Modifier.parallaxHeroScroll(
    listState: LazyListState,
    itemKey: Any
): Modifier = graphicsLayer {
    val info = listState.layoutInfo.visibleItemsInfo.firstOrNull { it.key == itemKey }
    if (info != null && info.offset < 0 && info.size > 0) {
        val fraction = ((-info.offset).toFloat() / info.size.toFloat()).coerceIn(0f, 1f)
        translationY = (-info.offset) * 0.30f
        val scale = 1f - (fraction * 0.065f)
        scaleX = scale
        scaleY = scale
        alpha = (1f - fraction * 0.42f).coerceIn(0.45f, 1f)
        rotationX = fraction * 7f
        cameraDistance = 14f * density
    }
}

/**
 * GPU-accelerated scroll-driven 3D perspective depth & scale animation as cards scroll into view.
 */
fun Modifier.scrollDepthCardMotion(
    listState: LazyListState,
    itemKey: Any
): Modifier = graphicsLayer {
    val layoutInfo = listState.layoutInfo
    val viewportEnd = layoutInfo.viewportEndOffset
    val viewportStart = layoutInfo.viewportStartOffset
    val viewportHeight = (viewportEnd - viewportStart).coerceAtLeast(1)
    val info = layoutInfo.visibleItemsInfo.firstOrNull { it.key == itemKey } ?: return@graphicsLayer

    // Subtle entrance depth as items rise from the bottom 28% of the viewport
    val itemTopFromBottom = (viewportEnd - info.offset).toFloat()
    val entranceZone = viewportHeight * 0.28f
    if (itemTopFromBottom < entranceZone && info.offset > viewportStart) {
        val progress = (itemTopFromBottom / entranceZone).coerceIn(0f, 1f)
        val scale = 0.93f + 0.07f * progress
        scaleX = scale
        scaleY = scale
        alpha = 0.65f + 0.35f * progress
        rotationX = (1f - progress) * -8f
        cameraDistance = 14f * density
    }
}

/**
 * Tactile spring press-bounce modifier with standard Material ripple feedback.
 */
fun Modifier.bouncySpringClickable(
    enabled: Boolean = true,
    onClick: () -> Unit
): Modifier = composed {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (isPressed) 0.965f else 1f,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessMedium
        ),
        label = "spring_press_scale"
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .clickable(
            enabled = enabled,
            interactionSource = interactionSource,
            indication = ripple(),
            onClick = onClick
        )
}
