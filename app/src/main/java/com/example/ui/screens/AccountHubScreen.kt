package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudDone
import androidx.compose.material.icons.filled.DeleteForever
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.GppGood
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.core.UiState
import com.example.data.device.DeviceSafetyHelpers
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.CautionAmberContainer
import com.example.ui.theme.SafeEmerald
import com.example.ui.theme.SafeEmeraldContainer
import com.example.ui.theme.SosCrimson
import com.example.ui.theme.SosCrimsonContainer
import com.example.viewmodel.SafeHerViewModel

@Composable
fun AccountHubScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues,
    onSignOut: () -> Unit
) {
    val context = LocalContext.current
    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val subscriptionState by viewModel.subscriptionState.collectAsStateWithLifecycle()
    val consentsState by viewModel.consentRecordsState.collectAsStateWithLifecycle()
    val grievancesState by viewModel.grievancesState.collectAsStateWithLifecycle()
    val companionsState by viewModel.companionsState.collectAsStateWithLifecycle()
    val reportsState by viewModel.safetyReportsState.collectAsStateWithLifecycle()
    val adminSosState by viewModel.adminSosEventsState.collectAsStateWithLifecycle()
    val pendingUsersState by viewModel.pendingUserVerificationsState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()

    var selectedSection by remember { mutableIntStateOf(0) } // 0=Plus/Billing, 1=DPDP Privacy, 2=Admin Ops
    var showDeleteConfirm by remember { mutableStateOf(false) }
    var grievanceSubject by remember { mutableStateOf("") }
    var grievanceDetails by remember { mutableStateOf("") }

    val profile = (profileState as? UiState.Success)?.data
    val subscription = (subscriptionState as? UiState.Success)?.data
    val isPlus = subscription?.plan == "safeher_plus" && subscription.status == "active"
    val consents = (consentsState as? UiState.Success)?.data.orEmpty()
    val grievances = (grievancesState as? UiState.Success)?.data.orEmpty()
    val pendingCompanions = (companionsState as? UiState.Success)?.data.orEmpty()
        .filter { it.verificationStatus == "pending" }
    val unverifiedReports = (reportsState as? UiState.Success)?.data.orEmpty()
        .filter { !it.verified }
    val openSosEvents = (adminSosState as? UiState.Success)?.data.orEmpty()
        .filter { it.status == "open" }
    val pendingMembers = (pendingUsersState as? UiState.Success)?.data.orEmpty()

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            top = contentPadding.calculateTopPadding() + 12.dp,
            bottom = contentPadding.calculateBottomPadding() + 100.dp,
            start = 16.dp,
            end = 16.dp
        ),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = profile?.city?.uppercase() ?: "ACCOUNT",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.secondary
                    )
                    Text(
                        text = profile?.displayName ?: "SafeHer Account",
                        style = MaterialTheme.typography.displayMedium
                    )
                }
                OutlinedButton(
                    onClick = onSignOut,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.testTag("account_sign_out_button")
                ) {
                    Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Sign Out")
                }
            }
        }

        // Section selector tabs
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = selectedSection == 0,
                    onClick = { selectedSection = 0 },
                    label = { Text("Plus & Sync") },
                    leadingIcon = { Icon(Icons.Filled.WorkspacePremium, contentDescription = null, modifier = Modifier.size(16.dp)) },
                    modifier = Modifier.testTag("account_tab_billing")
                )
                FilterChip(
                    selected = selectedSection == 1,
                    onClick = { selectedSection = 1 },
                    label = { Text("DPDP Privacy") },
                    leadingIcon = { Icon(Icons.Filled.GppGood, contentDescription = null, modifier = Modifier.size(16.dp)) },
                    modifier = Modifier.testTag("account_tab_privacy")
                )
                FilterChip(
                    selected = selectedSection == 2,
                    onClick = { selectedSection = 2 },
                    label = { Text("Admin Ops") },
                    leadingIcon = { Icon(Icons.Filled.AdminPanelSettings, contentDescription = null, modifier = Modifier.size(16.dp)) },
                    modifier = Modifier.testTag("account_tab_admin")
                )
            }
        }

        when (selectedSection) {
            // --- TAB 0: FREE COMMUNITY PLUS & ZERO-BILLING STACK ---
            0 -> {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("SafeHer Community Plus", style = MaterialTheme.typography.titleLarge)
                                Surface(
                                    color = SafeEmeraldContainer,
                                    shape = RoundedCornerShape(50)
                                ) {
                                    Text(
                                        text = if (isPlus) "PLUS • ₹0 FREE" else "FREE TIER",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = SafeEmerald,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                    )
                                }
                            }
                            Text(
                                text = "₹0/month Free Forever • Unlimited Gemini Flash High-Thinking trip safety audits, 1K/2K/4K editorial trip postcards, zero-fee direct UPI companion bookings, and OpenStreetMap safe havens.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (subscription != null && isPlus) {
                                Text(
                                    "Community Pass: ${subscription.razorpaySubscriptionId} • Status: ${subscription.currentPeriodEnd}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = SafeEmerald
                                )
                            }
                            Button(
                                onClick = { viewModel.toggleSafeHerPlus(!isPlus) },
                                enabled = !actionBusy,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("toggle_safeher_plus_button"),
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Text(if (isPlus) "Switch to Standard Free" else "Activate Free Community Plus (₹0)")
                            }
                        }
                    }
                }

                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.CloudDone, contentDescription = null, tint = SafeEmerald)
                                Spacer(Modifier.width(8.dp))
                                Text("100% Free-Tier Open Stack", style = MaterialTheme.typography.titleMedium)
                            }
                            Text(
                                "• AI Engine: Free Gemini 3.8 Flash via Firebase AI Logic + App Check (No Blaze billing)",
                                style = MaterialTheme.typography.bodySmall
                            )
                            Text(
                                "• Maps & Navigation: Free OpenStreetMap + native geo: intents (No Maps API key)",
                                style = MaterialTheme.typography.bodySmall
                            )
                            Text(
                                "• Payments & Alerts: Free Direct UPI (₹0 commission) + WhatsApp / SMS SOS fallback",
                                style = MaterialTheme.typography.bodySmall
                            )
                            Text(
                                "• Primary Cloud: Firebase Firestore Free Tier + Google Sign-In (Active)",
                                style = MaterialTheme.typography.bodySmall
                            )
                            Text(
                                "• Optional Free Supabase Sync: ${viewModel.repository.supabaseSync.statusSummary()}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }

            // --- TAB 1: DPDP ACT PRIVACY CENTER ---
            1 -> {
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("DPDP Act Data Controls", style = MaterialTheme.typography.titleLarge)
                            Text(
                                "Retention Policy: Safety reports anonymized after 24 months; SOS audit logs purged after 36 months.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Button(
                                    onClick = {
                                        val exportJson = viewModel.buildDpdpExportJson()
                                        DeviceSafetyHelpers.launchShareText(context, "SafeHer DPDP Data Export (JSON)", exportJson)
                                    },
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("dpdp_export_data_button"),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Icon(Icons.Filled.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("Export JSON")
                                }
                                OutlinedButton(
                                    onClick = { showDeleteConfirm = true },
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = SosCrimson),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.testTag("dpdp_delete_account_button")
                                ) {
                                    Icon(Icons.Filled.DeleteForever, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Delete")
                                }
                            }
                            if (profile?.accountDeletionScheduledAt != null) {
                                Surface(color = SosCrimsonContainer, shape = RoundedCornerShape(10.dp)) {
                                    Text(
                                        "Soft deletion scheduled (30-day DPDP grace window active).",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = SosCrimson,
                                        modifier = Modifier.padding(10.dp)
                                    )
                                }
                            }
                        }
                    }
                }

                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("Recorded DPDP Consents (Notice v1)", style = MaterialTheme.typography.titleMedium)
                            if (consents.isEmpty()) {
                                Text("No consent records loaded.", style = MaterialTheme.typography.bodySmall)
                            } else {
                                consents.forEach { record ->
                                    val withdrawn = record.withdrawnAt != null
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(record.purposeCode.replace("_", " ").uppercase(), style = MaterialTheme.typography.labelLarge)
                                            Text(
                                                if (withdrawn) "Withdrawn" else "Active (${record.legalBasis})",
                                                style = MaterialTheme.typography.bodySmall,
                                                color = if (withdrawn) SosCrimson else SafeEmerald
                                            )
                                        }
                                        if (!withdrawn) {
                                            TextButton(
                                                onClick = { viewModel.withdrawConsent(record.purposeCode) },
                                                modifier = Modifier.testTag("withdraw_consent_${record.purposeCode}")
                                            ) {
                                                Text("Withdraw", color = SosCrimson)
                                            }
                                        }
                                    }
                                    HorizontalDivider()
                                }
                            }
                        }
                    }
                }

                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        shape = RoundedCornerShape(20.dp)
                    ) {
                        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("DPDP Grievance Officer", style = MaterialTheme.typography.titleMedium)
                            OutlinedTextField(
                                value = grievanceSubject,
                                onValueChange = { grievanceSubject = it },
                                label = { Text("Subject") },
                                singleLine = true,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("grievance_subject_input")
                            )
                            OutlinedTextField(
                                value = grievanceDetails,
                                onValueChange = { grievanceDetails = it },
                                label = { Text("Details (at least 10 characters)") },
                                minLines = 2,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .testTag("grievance_details_input")
                            )
                            Button(
                                onClick = {
                                    viewModel.submitGrievance(grievanceSubject, grievanceDetails) {
                                        grievanceSubject = ""
                                        grievanceDetails = ""
                                    }
                                },
                                enabled = !actionBusy,
                                modifier = Modifier.testTag("submit_grievance_button")
                            ) {
                                Text("Submit Grievance Ticket")
                            }
                            if (grievances.isNotEmpty()) {
                                HorizontalDivider()
                                grievances.take(3).forEach { ticket ->
                                    Text(
                                        "• [${ticket.status.uppercase()}] ${ticket.subject}",
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // --- TAB 2: INTERNAL ADMIN OPS ---
            2 -> {
                if (!viewModel.isAdmin) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(20.dp)
                        ) {
                            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("Admin Operations Protected", style = MaterialTheme.typography.titleMedium)
                                Text(
                                    "Internal companion verification, SOS resolution, and safety report moderation require an authorized SafeHer Admin role.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else {
                    item {
                        Text("1. Open SOS Events (${openSosEvents.size})", style = MaterialTheme.typography.titleMedium)
                    }
                    if (openSosEvents.isEmpty()) {
                        item { Text("No open SOS emergencies.", style = MaterialTheme.typography.bodySmall) }
                    } else {
                        items(openSosEvents, key = { it.id }) { sos ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = SosCrimsonContainer),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("${sos.userName} — ${sos.locationLabel}", style = MaterialTheme.typography.titleSmall, color = SosCrimson)
                                    sos.escalationLog.takeLast(3).forEach {
                                        Text("• $it", style = MaterialTheme.typography.bodySmall)
                                    }
                                    Button(
                                        onClick = { viewModel.adminResolveSos(sos) },
                                        colors = ButtonDefaults.buttonColors(containerColor = SafeEmerald)
                                    ) {
                                        Icon(Icons.Filled.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(6.dp))
                                        Text("Mark SOS Resolved")
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("2. Pending Companion Verifications (${pendingCompanions.size})", style = MaterialTheme.typography.titleMedium)
                    }
                    if (pendingCompanions.isEmpty()) {
                        item { Text("All companion applications reviewed.", style = MaterialTheme.typography.bodySmall) }
                    } else {
                        items(pendingCompanions, key = { it.id }) { comp ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text("${comp.displayName} (${comp.city}) • ₹${comp.hourlyRateInr}/hr", style = MaterialTheme.typography.titleSmall)
                                    Text(comp.bio, style = MaterialTheme.typography.bodySmall)
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(
                                            onClick = { viewModel.adminUpdateCompanion(comp.id, "verified") },
                                            colors = ButtonDefaults.buttonColors(containerColor = SafeEmerald)
                                        ) { Text("Approve") }
                                        OutlinedButton(
                                            onClick = { viewModel.adminUpdateCompanion(comp.id, "rejected") },
                                            colors = ButtonDefaults.outlinedButtonColors(contentColor = SosCrimson)
                                        ) { Text("Reject") }
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("3. Unverified Safety Reports (${unverifiedReports.size})", style = MaterialTheme.typography.titleMedium)
                    }
                    if (unverifiedReports.isEmpty()) {
                        item { Text("All community reports verified.", style = MaterialTheme.typography.bodySmall) }
                    } else {
                        items(unverifiedReports, key = { it.id }) { report ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("${report.areaName} (${report.city}) • ${report.reportType} • Sev ${report.severity}/5", style = MaterialTheme.typography.titleSmall)
                                    if (!report.aiClassification.isNullOrBlank()) {
                                        Text("AI: ${report.aiClassification}", style = MaterialTheme.typography.bodySmall)
                                    }
                                    Button(onClick = { viewModel.adminVerifyReport(report) }) {
                                        Text("Verify & Recalculate Area Score")
                                    }
                                }
                            }
                        }
                    }

                    item {
                        Text("4. Pending Community Member Verifications (${pendingMembers.size})", style = MaterialTheme.typography.titleMedium)
                    }
                    if (pendingMembers.isEmpty()) {
                        item { Text("No pending member verification requests.", style = MaterialTheme.typography.bodySmall) }
                    } else {
                        items(pendingMembers, key = { it.id }) { member ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                                shape = RoundedCornerShape(16.dp)
                            ) {
                                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Text("${member.displayName} (${member.city})", style = MaterialTheme.typography.titleSmall)
                                    Text("Requested community posting verification • Consent ${member.consentVersion}", style = MaterialTheme.typography.bodySmall)
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Button(
                                            onClick = { viewModel.adminSetUserVerification(member.id, "verified") },
                                            colors = ButtonDefaults.buttonColors(containerColor = SafeEmerald),
                                            modifier = Modifier.testTag("admin_verify_member_${member.id}")
                                        ) { Text("Verify Member") }
                                        OutlinedButton(
                                            onClick = { viewModel.adminSetUserVerification(member.id, "rejected") },
                                            colors = ButtonDefaults.outlinedButtonColors(contentColor = SosCrimson)
                                        ) { Text("Decline") }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            title = { Text("Delete Account (30-Day Grace)?") },
            text = {
                Text("Under DPDP Act compliance, your account will be soft-deleted with a 30-day grace period before permanent erasure of personal records.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.scheduleAccountDeletion()
                        showDeleteConfirm = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = SosCrimson)
                ) {
                    Text("Schedule Deletion")
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) { Text("Cancel") }
            }
        )
    }
}
