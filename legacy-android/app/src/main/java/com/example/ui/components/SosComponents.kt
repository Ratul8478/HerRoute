package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Sms
import androidx.compose.material.icons.filled.Warning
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
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.data.device.DeviceSafetyHelpers
import com.example.ui.theme.SosCrimson
import com.example.ui.theme.SosCrimsonDark
import com.example.viewmodel.ActiveSosBannerState
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Floating 3-second press-and-hold SOS trigger visible on all dashboard tabs.
 * Prevents accidental pocket triggers with a radial progress ring & haptic ticks.
 */
@Composable
fun FloatingHoldSosButton(
    onTriggerSos: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var isHolding by remember { mutableStateOf(false) }
    var progress by remember { mutableFloatStateOf(0f) }

    Box(
        modifier = modifier
            .size(74.dp)
            .shadow(10.dp, CircleShape)
            .clip(CircleShape)
            .background(if (isHolding) SosCrimsonDark else SosCrimson)
            .semantics { contentDescription = "SOS Emergency Button. Press and hold for 3 seconds to alert your emergency contact." }
            .testTag("sos_hold_button")
            .pointerInput(Unit) {
                detectTapGestures(
                    onPress = {
                        isHolding = true
                        progress = 0f
                        val job = scope.launch {
                            val totalSteps = 30
                            for (step in 1..totalSteps) {
                                delay(100L)
                                progress = step / totalSteps.toFloat()
                                if (step == 10 || step == 20) {
                                    DeviceSafetyHelpers.vibratePulse(context, 40L)
                                }
                            }
                            DeviceSafetyHelpers.vibratePulse(context, 220L)
                            isHolding = false
                            progress = 0f
                            onTriggerSos()
                        }
                        tryAwaitRelease()
                        if (job.isActive) {
                            job.cancel()
                        }
                        isHolding = false
                        progress = 0f
                    }
                )
            },
        contentAlignment = Alignment.Center
    ) {
        if (progress > 0f) {
            Canvas(modifier = Modifier.fillMaxSize().padding(4.dp)) {
                drawArc(
                    color = Color.White,
                    startAngle = -90f,
                    sweepAngle = 360f * progress,
                    useCenter = false,
                    style = Stroke(width = 5.dp.toPx(), cap = StrokeCap.Round)
                )
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "SOS",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
                color = Color.White
            )
            Text(
                text = if (isHolding) "${((1f - progress) * 3f).toInt() + 1}s" else "HOLD 3s",
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.92f)
            )
        }
    }
}

/**
 * Full-screen confirmation overlay displayed immediately after a 3-second SOS hold.
 * Gives the traveler a 10-second cancel window + immediate WhatsApp / SMS alert dispatch.
 */
@Composable
fun SosConfirmationOverlay(
    state: ActiveSosBannerState,
    onCancelWithinWindow: () -> Unit,
    onDispatchedAndClose: (String) -> Unit
) {
    val context = LocalContext.current
    var cancelSecondsLeft by remember(state.sosId) { mutableIntStateOf(10) }

    LaunchedEffect(state.sosId) {
        while (cancelSecondsLeft > 0) {
            delay(1000L)
            cancelSecondsLeft -= 1
        }
    }

    val mapsLink = DeviceSafetyHelpers.buildMapsLink(state.latitude, state.longitude)
    val alertBody = "EMERGENCY SOS from SafeHer Travel! I need help right now. " +
        "My location (${state.locationLabel}): $mapsLink"

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xF53B080A))
            .safeDrawingPadding()
            .padding(22.dp)
            .testTag("sos_confirmation_overlay"),
        contentAlignment = Alignment.Center
    ) {
        Card(
            colors = CardDefaults.cardColors(containerColor = Color(0xFF540D10)),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(22.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(SosCrimson),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Filled.Warning,
                        contentDescription = "Emergency SOS active",
                        tint = Color.White,
                        modifier = Modifier.size(34.dp)
                    )
                }

                Text(
                    text = "Help Is Being Notified",
                    style = MaterialTheme.typography.headlineLarge,
                    color = Color.White,
                    textAlign = TextAlign.Center
                )
                Text(
                    text = "SOS logged to SafeHer Cloud. Notify ${state.emergencyName} immediately via WhatsApp or SMS with your live OpenStreetMap pin.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.9f),
                    textAlign = TextAlign.Center
                )

                Surface(
                    color = Color.Black.copy(alpha = 0.3f),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(Icons.Filled.LocationOn, contentDescription = null, tint = Color(0xFFFFB4AB))
                        Spacer(Modifier.width(8.dp))
                        Column {
                            Text(state.locationLabel, style = MaterialTheme.typography.labelLarge, color = Color.White)
                            Text(mapsLink, style = MaterialTheme.typography.bodySmall, color = Color.White.copy(alpha = 0.78f))
                        }
                    }
                }

                Button(
                    onClick = {
                        DeviceSafetyHelpers.launchWhatsAppAlert(context, state.emergencyPhone, alertBody)
                        onDispatchedAndClose("WhatsApp SOS alert launched for ${state.emergencyName}")
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                        .testTag("sos_send_whatsapp_button"),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF25D366), contentColor = Color(0xFF0A2914)),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Send WhatsApp SOS Alert", fontWeight = FontWeight.Bold)
                }

                Button(
                    onClick = {
                        DeviceSafetyHelpers.launchSmsFallback(context, state.emergencyPhone, alertBody)
                        onDispatchedAndClose("SMS fallback SOS alert launched for ${state.emergencyName}")
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .testTag("sos_send_sms_button"),
                    colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = SosCrimsonDark),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(Icons.Filled.Sms, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Send SMS Fallback Alert", fontWeight = FontWeight.Bold)
                }

                if (cancelSecondsLeft > 0) {
                    OutlinedButton(
                        onClick = onCancelWithinWindow,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                            .testTag("sos_cancel_button"),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                    ) {
                        Icon(Icons.Filled.Close, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("I'm Safe — Cancel Alert (${cancelSecondsLeft}s)")
                    }
                } else {
                    OutlinedButton(
                        onClick = { onDispatchedAndClose("SOS acknowledged and active in cloud log") },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("sos_keep_open_close_overlay"),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White)
                    ) {
                        Text("Return to Dashboard (SOS Active)")
                    }
                }

                Text(
                    text = "India Emergency Helplines: 112 (National) • 1091 (Women) • Local 112 API gateway ready",
                    style = MaterialTheme.typography.labelSmall,
                    color = Color.White.copy(alpha = 0.72f),
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}
