package com.example.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddAlert
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Map
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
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
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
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
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.R
import com.example.core.UiState
import com.example.data.device.DeviceSafetyHelpers
import com.example.data.device.VoiceNoteRecorder
import com.example.data.model.SafeHerConstants
import com.example.data.model.SafetyArea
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
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SafetyIntelScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues
) {
    val context = LocalContext.current
    val selectedCity by viewModel.selectedCity.collectAsStateWithLifecycle()
    val areasState by viewModel.safetyAreasState.collectAsStateWithLifecycle()
    val reportsState by viewModel.safetyReportsState.collectAsStateWithLifecycle()
    val briefState by viewModel.groundedBriefState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()
    val selectedSubTab by viewModel.preferredSafetySubTab.collectAsStateWithLifecycle()

    var reportingArea by remember { mutableStateOf<SafetyArea?>(null) }

    val allAreas = (areasState as? UiState.Success)?.data.orEmpty()
    val cityAreas = remember(allAreas, selectedCity) {
        allAreas.filter { it.city.equals(selectedCity, ignoreCase = true) }
    }
    val allReports = (reportsState as? UiState.Success)?.data.orEmpty()
    val cityReports = remember(allReports, selectedCity) {
        allReports.filter { it.city.equals(selectedCity, ignoreCase = true) }.take(6)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(top = contentPadding.calculateTopPadding())
    ) {
        // Warm Trust Segmented Switcher: Safe Route Map | Neighborhood Intel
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
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                SafetySubTabPill(
                    label = stringResource(R.string.safety_subtab_route_map),
                    icon = Icons.Filled.Map,
                    selected = selectedSubTab == 0,
                    onClick = { viewModel.setSafetySubTab(0) },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("safety_subtab_route_map")
                )
                SafetySubTabPill(
                    label = stringResource(R.string.safety_subtab_intel),
                    icon = Icons.Filled.Shield,
                    selected = selectedSubTab == 1,
                    onClick = { viewModel.setSafetySubTab(1) },
                    modifier = Modifier
                        .weight(1f)
                        .testTag("safety_subtab_intel")
                )
            }
        }

        if (selectedSubTab == 0) {
            SafeRouteMapSection(
                viewModel = viewModel,
                bottomPadding = contentPadding.calculateBottomPadding()
            )
            return@Column
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(
                top = 4.dp,
                bottom = contentPadding.calculateBottomPadding() + 100.dp,
                start = 16.dp,
                end = 16.dp
            ),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
        // Header
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "SAFETY INTELLIGENCE",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.secondary
                )
                Text(
                    text = "$selectedCity Safety Pulse",
                    style = MaterialTheme.typography.displayMedium
                )
                Text(
                    text = "Community-verified scores paired with free Gemini Flash intelligence & OpenStreetMap.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        // City selector pills
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(SafeHerConstants.INDIAN_CITIES) { city ->
                    FilterChip(
                        selected = city == selectedCity,
                        onClick = { viewModel.selectCity(city) },
                        label = { Text(city) },
                        modifier = Modifier.testTag("safety_city_${city.lowercase().replace(" ", "_")}")
                    )
                }
            }
        }

        // Live Gemini Maps & Search Grounded Safety Brief Card
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = Color.Transparent)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(
                            Brush.linearGradient(listOf(DeepPlum, DeepPlumDark))
                        )
                        .padding(18.dp)
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    Icons.Filled.AutoAwesome,
                                    contentDescription = null,
                                    tint = Color(0xFFFFD3C4),
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = "Live Maps & Search Brief",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = Color.White
                                )
                            }
                            Surface(
                                color = Color.White.copy(alpha = 0.16f),
                                shape = RoundedCornerShape(50)
                            ) {
                                Text(
                                    text = "Gemini Grounded",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }

                        when (val state = briefState) {
                            is AiTaskState.Idle -> {
                                Text(
                                    text = "Get live neighborhood advisories, open 24/7 hospitals, metro hubs, and women's helpline tips for $selectedCity.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.White.copy(alpha = 0.88f)
                                )
                            }
                            is AiTaskState.Loading -> {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(18.dp),
                                        color = Color(0xFFFFD3C4),
                                        strokeWidth = 2.dp
                                    )
                                    Spacer(Modifier.width(10.dp))
                                    Text(
                                        "Loading live free-tier Gemini safety brief...",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color.White
                                    )
                                }
                            }
                            is AiTaskState.Error -> {
                                Text(
                                    text = state.message,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFFFFB4AB)
                                )
                            }
                            is AiTaskState.Success -> {
                                Text(
                                    text = state.data.summary,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.White.copy(alpha = 0.95f)
                                )
                                if (state.data.sources.isNotEmpty()) {
                                    FlowRow(
                                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                                        verticalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        state.data.sources.forEach { (title, uri) ->
                                            AssistChip(
                                                onClick = { DeviceSafetyHelpers.launchExternalUrl(context, uri) },
                                                label = {
                                                    Text(
                                                        text = title.take(26),
                                                        style = MaterialTheme.typography.labelSmall,
                                                        color = Color.White
                                                    )
                                                },
                                                trailingIcon = {
                                                    Icon(
                                                        Icons.AutoMirrored.Filled.OpenInNew,
                                                        contentDescription = "Open source",
                                                        tint = Color(0xFFFFD3C4),
                                                        modifier = Modifier.size(14.dp)
                                                    )
                                                }
                                            )
                                        }
                                    }
                                }
                            }
                            is AiTaskState.Streaming -> Unit
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Button(
                                onClick = {
                                    viewModel.fetchGroundedSafetyBrief(selectedCity, cityAreas.firstOrNull())
                                },
                                enabled = briefState !is AiTaskState.Loading,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = MaterialTheme.colorScheme.secondary,
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.testTag("fetch_live_safety_brief_button")
                            ) {
                                Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(if (briefState is AiTaskState.Success) "Refresh Brief" else "Load Live Brief")
                            }

                            OutlinedButton(
                                onClick = {
                                    val mapsUrl = DeviceSafetyHelpers.buildSafeHavensMapUrl(selectedCity)
                                    DeviceSafetyHelpers.launchExternalUrl(context, mapsUrl)
                                },
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.testTag("open_safe_havens_map_button")
                            ) {
                                Icon(Icons.Filled.Map, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("OpenStreetMap")
                            }
                        }
                    }
                }
            }
        }

        // Area List or Empty State
        when (areasState) {
            is UiState.Loading -> {
                item {
                    Box(Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }
            }
            is UiState.Error -> {
                item {
                    Surface(
                        color = MaterialTheme.colorScheme.errorContainer,
                        shape = RoundedCornerShape(16.dp)
                    ) {
                        Text(
                            text = (areasState as UiState.Error).message,
                            color = MaterialTheme.colorScheme.onErrorContainer,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            }
            is UiState.Success -> {
                if (cityAreas.isEmpty()) {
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
                                    tint = MaterialTheme.colorScheme.secondary,
                                    modifier = Modifier.size(40.dp)
                                )
                                Text(
                                    "No neighborhood reports yet in $selectedCity",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    "Use the Live Maps & Search Brief above for real-time local safety data, or switch to Jaipur, Bengaluru, Mumbai, Delhi NCR, or Goa.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (allAreas.isNotEmpty()) {
                                    Button(
                                        onClick = { reportingArea = allAreas.first() },
                                        modifier = Modifier.testTag("empty_city_report_cta")
                                    ) {
                                        Text("Submit First Community Report")
                                    }
                                }
                            }
                        }
                    }
                } else {
                    items(cityAreas, key = { it.id }) { area ->
                        SafetyAreaCard(
                            area = area,
                            onOpenMaps = {
                                DeviceSafetyHelpers.launchFreeMapPin(
                                    context,
                                    area.latitude,
                                    area.longitude,
                                    "${area.areaName}, ${area.city}"
                                )
                            },
                            onReportClick = {
                                viewModel.resetVoiceAndClassification()
                                reportingArea = area
                            }
                        )
                    }
                }
            }
        }

        // Recent Community Reports Feed (Encrypted summary)
        if (cityReports.isNotEmpty()) {
            item {
                Text(
                    text = "Recent Encrypted Community Reports",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 6.dp)
                )
            }
            items(cityReports, key = { it.id }) { report ->
                val isMine = report.userId == viewModel.currentUserId
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${report.areaName} • ${report.reportType.replace("_", " ").uppercase()}",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Surface(
                                color = if (report.verified) SafeEmeraldContainer else CautionAmberContainer,
                                shape = RoundedCornerShape(50)
                            ) {
                                Text(
                                    text = if (report.verified) "Verified" else "In Review",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (report.verified) SafeEmerald else CautionAmber,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }
                        Text(
                            text = if (isMine) viewModel.decryptForCurrentUser(report.descriptionEnc)
                            else "AES-256-GCM encrypted community report (Severity ${report.severity}/5)",
                            style = MaterialTheme.typography.bodySmall
                        )
                        if (!report.aiClassification.isNullOrBlank()) {
                            Text(
                                text = "Gemini AI: ${report.aiClassification}",
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.secondary
                            )
                        }
                    }
                }
            }
        }
    }
    }

    // Encrypted + Voice-Enabled Safety Report Dialog
    reportingArea?.let { area ->
        SafetyReportDialog(
            area = area,
            viewModel = viewModel,
            isBusy = actionBusy,
            onDismiss = { reportingArea = null }
        )
    }
}

@Composable
private fun SafetySubTabPill(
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
                .padding(horizontal = 8.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = fgColor,
                modifier = Modifier.size(17.dp)
            )
            Spacer(Modifier.width(6.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                color = fgColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SafetyAreaCard(
    area: SafetyArea,
    onOpenMaps: () -> Unit,
    onReportClick: () -> Unit
) {
    val scoreBg = when {
        area.safetyScore >= 85 -> SafeEmeraldContainer
        area.safetyScore >= 65 -> CautionAmberContainer
        else -> SosCrimsonContainer
    }
    val scoreTint = when {
        area.safetyScore >= 85 -> SafeEmerald
        area.safetyScore >= 65 -> CautionAmber
        else -> SosCrimson
    }
    val updatedLabel = remember(area.lastUpdated) {
        val date = area.lastUpdated?.toDate() ?: Date()
        SimpleDateFormat("dd MMM, hh:mm a", Locale.getDefault()).format(date)
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(20.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(area.areaName, style = MaterialTheme.typography.titleLarge)
                    Text(
                        text = "${area.incidentCount30d} incidents (30d) • Updated $updatedLabel",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Spacer(Modifier.width(12.dp))
                Surface(
                    color = scoreBg,
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "${area.safetyScore}",
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.Bold,
                            color = scoreTint
                        )
                        Text(
                            text = "SCORE",
                            style = MaterialTheme.typography.labelSmall,
                            color = scoreTint
                        )
                    }
                }
            }

            if (area.safeHavens.isNotEmpty()) {
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    area.safeHavens.forEach { haven ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceContainerLow,
                            shape = RoundedCornerShape(50)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    Icons.Filled.CheckCircle,
                                    contentDescription = null,
                                    tint = SafeEmerald,
                                    modifier = Modifier.size(13.dp)
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(haven, style = MaterialTheme.typography.labelSmall)
                            }
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Button(
                    onClick = onReportClick,
                    modifier = Modifier
                        .weight(1f)
                        .testTag("report_area_${area.id}"),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Filled.AddAlert, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Submit Report")
                }
                OutlinedButton(
                    onClick = onOpenMaps,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.testTag("map_area_${area.id}")
                ) {
                    Icon(Icons.Filled.Map, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Map")
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SafetyReportDialog(
    area: SafetyArea,
    viewModel: SafeHerViewModel,
    isBusy: Boolean,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val voiceState by viewModel.voiceTranscribeState.collectAsStateWithLifecycle()
    val classState by viewModel.classificationState.collectAsStateWithLifecycle()

    val recorder = remember(context) { VoiceNoteRecorder(context) }
    DisposableEffect(Unit) { onDispose { recorder.stopAndDiscard() } }

    var reportType by remember { mutableStateOf("poor_lighting") }
    var severity by remember { mutableFloatStateOf(3f) }
    var description by remember { mutableStateOf("") }
    var aiSummary by remember { mutableStateOf<String?>(null) }
    var isRecording by remember { mutableStateOf(false) }
    var capturedLat by remember { mutableStateOf(area.latitude) }
    var capturedLng by remember { mutableStateOf(area.longitude) }
    var gpsStatus by remember { mutableStateOf("Using ${area.areaName} coordinates") }
    var formError by remember { mutableStateOf<String?>(null) }

    val audioPermLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            if (recorder.startRecording()) isRecording = true
            else formError = "Could not start microphone recording."
        } else {
            formError = "Microphone permission is needed for Voice-to-Report transcription."
        }
    }

    val locPermLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { perms ->
        if (perms.values.any { it }) {
            scope.launch {
                val loc = DeviceSafetyHelpers.captureBestLocation(context, area.city)
                capturedLat = loc.latitude
                capturedLng = loc.longitude
                gpsStatus = loc.label
            }
        } else {
            gpsStatus = "Location denied — using ${area.areaName} coordinates"
        }
    }

    LaunchedEffect(voiceState) {
        if (voiceState is AiTaskState.Success) {
            val res = (voiceState as AiTaskState.Success).data
            if (res.transcript.isNotBlank()) {
                description = res.transcript
            }
            reportType = res.suggestedType
            severity = res.suggestedSeverity.toFloat()
            aiSummary = "Voice transcribed & categorized (${res.suggestedType}, severity ${res.suggestedSeverity}/5)"
        }
    }

    LaunchedEffect(classState) {
        if (classState is AiTaskState.Success) {
            val res = (classState as AiTaskState.Success).data
            reportType = res.suggestedType
            severity = res.suggestedSeverity.toFloat()
            aiSummary = res.summary
        }
    }

    AlertDialog(
        onDismissRequest = {
            recorder.stopAndDiscard()
            onDismiss()
        },
        title = {
            Column {
                Text("Safety Report", style = MaterialTheme.typography.headlineMedium)
                Text(
                    "${area.areaName}, ${area.city}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.secondary
                )
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer,
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Row(
                        modifier = Modifier.padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            Icons.Filled.Lock,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = "Your report is anonymized and encrypted. It will not be shared with third parties.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onPrimaryContainer
                        )
                    }
                }

                // Voice-to-Report Microphone Transcription
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Button(
                        onClick = {
                            formError = null
                            if (isRecording) {
                                isRecording = false
                                val bytes = recorder.stopAndReadBytes()
                                if (bytes != null) {
                                    viewModel.transcribeVoiceReport(bytes)
                                } else {
                                    formError = "No audio captured. Hold or tap again to speak."
                                }
                            } else {
                                if (DeviceSafetyHelpers.hasAudioPermission(context)) {
                                    if (recorder.startRecording()) isRecording = true
                                    else formError = "Microphone unavailable on this device."
                                } else {
                                    audioPermLauncher.launch(Manifest.permission.RECORD_AUDIO)
                                }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (isRecording) SosCrimson else MaterialTheme.colorScheme.secondary
                        ),
                        modifier = Modifier
                            .weight(1f)
                            .testTag("voice_report_mic_button")
                    ) {
                        Icon(
                            if (isRecording) Icons.Filled.Stop else Icons.Filled.Mic,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(6.dp))
                        Text(if (isRecording) "Stop & Transcribe" else "Voice Report (AI)")
                    }

                    OutlinedButton(
                        onClick = {
                            locPermLauncher.launch(
                                arrayOf(
                                    Manifest.permission.ACCESS_COARSE_LOCATION,
                                    Manifest.permission.ACCESS_FINE_LOCATION
                                )
                            )
                        },
                        modifier = Modifier.testTag("capture_report_gps_button")
                    ) {
                        Icon(Icons.Filled.MyLocation, contentDescription = "Capture GPS", modifier = Modifier.size(18.dp))
                    }
                }

                Text(gpsStatus, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)

                AnimatedVisibility(visible = voiceState is AiTaskState.Loading) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        CircularProgressIndicator(Modifier.size(16.dp), strokeWidth = 2.dp)
                        Spacer(Modifier.width(8.dp))
                        Text("Transcribing voice with Gemini AI...", style = MaterialTheme.typography.bodySmall)
                    }
                }
                if (voiceState is AiTaskState.Error) {
                    Text(
                        (voiceState as AiTaskState.Error).message,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }

                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("What did you observe?") },
                    minLines = 3,
                    maxLines = 5,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("report_description_input")
                )

                TextButton(
                    onClick = {
                        if (description.trim().length >= 5) {
                            viewModel.classifyReportWithAi(description.trim(), area.city)
                        } else {
                            formError = "Write at least 5 characters before AI classification."
                        }
                    },
                    enabled = classState !is AiTaskState.Loading,
                    modifier = Modifier.testTag("ai_classify_report_button")
                ) {
                    Icon(Icons.Filled.AutoAwesome, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(if (classState is AiTaskState.Loading) "Classifying..." else "Auto-Classify Severity with Gemini")
                }

                if (!aiSummary.isNullOrBlank()) {
                    Text(
                        "AI Note: $aiSummary",
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.secondary
                    )
                }

                Text("Category", style = MaterialTheme.typography.titleSmall)
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    SafeHerConstants.REPORT_TYPES.forEach { (code, label) ->
                        FilterChip(
                            selected = reportType == code,
                            onClick = { reportType = code },
                            label = { Text(label, style = MaterialTheme.typography.labelSmall) }
                        )
                    }
                }

                Text("Severity: ${severity.toInt()} / 5", style = MaterialTheme.typography.titleSmall)
                Slider(
                    value = severity,
                    onValueChange = { severity = it },
                    valueRange = 1f..5f,
                    steps = 3
                )

                if (formError != null) {
                    Text(formError!!, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (description.trim().length < 5) {
                        formError = "Please describe your observation (at least 5 characters)."
                    } else {
                        viewModel.submitSafetyReport(
                            area = area,
                            reportType = reportType,
                            severity = severity.toInt(),
                            description = description.trim(),
                            aiNote = aiSummary,
                            lat = capturedLat,
                            lng = capturedLng,
                            onSuccess = onDismiss
                        )
                    }
                },
                enabled = !isBusy,
                modifier = Modifier.testTag("submit_safety_report_button")
            ) {
                Text(if (isBusy) "Encrypting..." else "Submit Report")
            }
        },
        dismissButton = {
            TextButton(onClick = {
                recorder.stopAndDiscard()
                onDismiss()
            }) {
                Text("Cancel")
            }
        }
    )
}
