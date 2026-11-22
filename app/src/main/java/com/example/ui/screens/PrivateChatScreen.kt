package com.example.ui.screens

import android.content.Intent
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.EnhancedEncryption
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.LoginActivity
import com.example.R
import com.example.core.UiState
import com.example.data.model.ActiveDirectSession
import com.example.data.model.DecryptedDirectMessage
import com.example.data.model.DirectThreadSummary
import com.example.data.model.UserPublicKey
import com.example.ui.theme.SafeHerThemeTokens
import com.example.viewmodel.SafeHerViewModel
import java.text.SimpleDateFormat
import java.util.Locale

/**
 * Community → Direct sub-tab:
 * Shows active end-to-end encrypted 1-on-1 threads and a searchable directory
 * of verified members who have active EC P-256 public keys.
 */
@Composable
fun DirectMessagesInboxSection(
    viewModel: SafeHerViewModel,
    bottomPadding: Dp
) {
    val context = LocalContext.current
    val semantic = SafeHerThemeTokens.semanticColors
    val isVerified by viewModel.isVerifiedForCommunity.collectAsStateWithLifecycle()
    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val threadsState by viewModel.directThreadsState.collectAsStateWithLifecycle()
    val publicKeysState by viewModel.verifiedPublicKeysState.collectAsStateWithLifecycle()
    val actionBusy by viewModel.actionBusy.collectAsStateWithLifecycle()

    val profile = (profileState as? UiState.Success)?.data
    val isPendingVerification = profile?.verificationStatus == "pending" && !isVerified

    var searchQuery by rememberSaveable { mutableStateOf("") }

    val threads = (threadsState as? UiState.Success)?.data.orEmpty()
    val otherVerifiedMembers = remember(publicKeysState, viewModel.currentUserId) {
        (publicKeysState as? UiState.Success)?.data.orEmpty()
            .filter { it.userId != viewModel.currentUserId && it.publicKeyX509.isNotBlank() }
    }

    val filteredThreads = remember(threads, searchQuery) {
        val q = searchQuery.trim()
        if (q.isBlank()) threads
        else threads.filter {
            it.peerName.contains(q, ignoreCase = true) ||
                it.peerCity.contains(q, ignoreCase = true) ||
                it.lastDecryptedPreview.contains(q, ignoreCase = true)
        }
    }

    val filteredMembers = remember(otherVerifiedMembers, searchQuery) {
        val q = searchQuery.trim()
        if (q.isBlank()) otherVerifiedMembers
        else otherVerifiedMembers.filter {
            it.displayName.contains(q, ignoreCase = true) ||
                it.city.contains(q, ignoreCase = true)
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("direct_inbox_list"),
        contentPadding = PaddingValues(
            start = 16.dp,
            end = 16.dp,
            top = 6.dp,
            bottom = bottomPadding + 104.dp
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. E2EE Direct Messaging Banner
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
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Surface(
                            color = semantic.safe,
                            shape = RoundedCornerShape(50)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.EnhancedEncryption,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(Modifier.width(5.dp))
                                Text(
                                    text = stringResource(R.string.dm_hero_eyebrow),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                        Text(
                            text = stringResource(R.string.dm_hero_title),
                            style = MaterialTheme.typography.headlineMedium,
                            color = Color.White
                        )
                        Text(
                            text = stringResource(R.string.dm_hero_subtitle),
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.88f)
                        )
                    }
                }
            }
        }

        // Verification Gate if user is not verified yet
        if (!isVerified) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = semantic.cautionContainer),
                    shape = RoundedCornerShape(20.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("dm_verification_gate_card")
                ) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Filled.Lock, contentDescription = null, tint = semantic.caution)
                            Text(
                                text = if (isPendingVerification) {
                                    "Verification Pending — Private Chat Locked"
                                } else {
                                    "Verify Account for Private E2EE Chats"
                                },
                                style = MaterialTheme.typography.titleMedium,
                                color = semantic.caution,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Text(
                            text = "Private 1-on-1 encrypted chats are exclusively for verified SafeHer members. Verify via Phone OTP or request an Admin review to generate your device E2EE keys.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { context.startActivity(Intent(context, LoginActivity::class.java)) },
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f)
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
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text(if (actionBusy) "Sending..." else "Request Review")
                                }
                            }
                        }
                    }
                }
            }
            return@LazyColumn
        }

        // 2. Search across Encrypted Chats & Verified Members
        item {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text(stringResource(R.string.dm_search_placeholder)) },
                leadingIcon = { Icon(Icons.Filled.Search, contentDescription = "Search private chats") },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(onClick = { searchQuery = "" }) {
                            Icon(Icons.Filled.Close, contentDescription = "Clear search")
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("dm_search_input")
            )
        }

        // 3. Active Encrypted Conversations
        item {
            Text(
                text = "Your Encrypted Chats (${filteredThreads.size})",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }

        when (threadsState) {
            is UiState.Loading -> {
                item {
                    Box(Modifier.fillMaxWidth().padding(vertical = 20.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator()
                    }
                }
            }
            is UiState.Error -> {
                item {
                    Text(
                        text = (threadsState as UiState.Error).message,
                        color = MaterialTheme.colorScheme.error,
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
            is UiState.Success -> {
                if (filteredThreads.isEmpty()) {
                    item {
                        Card(
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                            shape = RoundedCornerShape(18.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(
                                modifier = Modifier.padding(16.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = stringResource(R.string.dm_no_threads_title),
                                    style = MaterialTheme.typography.titleSmall
                                )
                                Text(
                                    text = stringResource(R.string.dm_no_threads_body),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                    }
                } else {
                    items(filteredThreads, key = { it.threadId }) { summary ->
                        DirectThreadCard(
                            summary = summary,
                            onClick = { viewModel.openDirectThread(summary) }
                        )
                    }
                }
            }
        }

        // 4. Verified Members Directory (Start New Encrypted Chat)
        item {
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Start Private E2EE Chat (${filteredMembers.size} verified)",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold
            )
        }

        if (filteredMembers.isEmpty()) {
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerLow),
                    shape = RoundedCornerShape(18.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Your device's EC P-256 public key is live! As other verified SafeHer sisters open Community, they will appear here and you can also tap any verified member inside a group circle to message them privately.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(16.dp)
                    )
                }
            }
        } else {
            items(filteredMembers, key = { it.userId }) { member ->
                VerifiedMemberKeyCard(
                    member = member,
                    busy = actionBusy,
                    onStartChat = {
                        viewModel.startPrivateChatWithUser(
                            peerUid = member.userId,
                            peerName = member.displayName,
                            peerCity = member.city
                        )
                    }
                )
            }
        }
    }
}

@Composable
private fun DirectThreadCard(
    summary: DirectThreadSummary,
    onClick: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val timeText = remember(summary.lastMessageAt) {
        val date = summary.lastMessageAt?.toDate()
        if (date != null) SimpleDateFormat("hh:mm a", Locale.getDefault()).format(date) else ""
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(18.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("dm_thread_card_${summary.threadId}")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(46.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primaryContainer),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = summary.peerName.trim().firstOrNull()?.uppercase() ?: "S",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Text(
                            text = summary.peerName,
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Icon(
                            imageVector = Icons.Filled.Verified,
                            contentDescription = "Verified member",
                            tint = semantic.safe,
                            modifier = Modifier.size(15.dp)
                        )
                    }
                    if (timeText.isNotEmpty()) {
                        Text(
                            text = timeText,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Filled.Lock,
                        contentDescription = "End-to-end encrypted",
                        tint = semantic.safe,
                        modifier = Modifier.size(13.dp)
                    )
                    Spacer(Modifier.width(4.dp))
                    Text(
                        text = summary.lastDecryptedPreview,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@Composable
private fun VerifiedMemberKeyCard(
    member: UserPublicKey,
    busy: Boolean,
    onStartChat: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = RoundedCornerShape(18.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("dm_member_card_${member.userId}")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(semantic.safeContainer),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = member.displayName.trim().firstOrNull()?.uppercase() ?: "S",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = semantic.safe
                )
            }
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Text(
                        text = member.displayName,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Icon(
                        imageVector = Icons.Filled.Verified,
                        contentDescription = "Verified",
                        tint = semantic.safe,
                        modifier = Modifier.size(14.dp)
                    )
                }
                Text(
                    text = "${member.city} • E2EE Ready (${member.keyFingerprint.take(9)}…)",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Spacer(Modifier.width(8.dp))
            Button(
                onClick = onStartChat,
                enabled = !busy,
                shape = RoundedCornerShape(12.dp),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                modifier = Modifier.testTag("dm_start_chat_${member.userId}")
            ) {
                Icon(Icons.Filled.Lock, contentDescription = null, modifier = Modifier.size(14.dp))
                Spacer(Modifier.width(5.dp))
                Text("Chat", style = MaterialTheme.typography.labelMedium)
            }
        }
    }
}

/**
 * Full-screen True End-to-End Encrypted 1-on-1 Chat Room with:
 * - Clickable Emerald E2EE Lock Badge opening the 60-digit Safety Verification Fingerprint dialog
 * - Real-time AES-256-GCM decrypted messages
 * - Secure imePadding() message composer
 */
@Composable
fun PrivateChatRoomScreen(
    viewModel: SafeHerViewModel,
    contentPadding: PaddingValues
) {
    BackHandler { viewModel.closeDirectThread() }

    val semantic = SafeHerThemeTokens.semanticColors
    val session by viewModel.activeDirectSession.collectAsStateWithLifecycle()
    val messagesState by viewModel.activeDirectMessagesState.collectAsStateWithLifecycle()
    val messages = (messagesState as? UiState.Success)?.data.orEmpty()
    val listState = rememberLazyListState()

    var draftText by rememberSaveable(session?.threadId ?: "dm") { mutableStateOf("") }
    var showSafetySheet by remember { mutableStateOf(false) }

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
            .testTag("private_chat_room_screen")
    ) {
        // 1. Warm Trust Encrypted Chat Header with Interactive E2EE Lock Badge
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
                    onClick = { viewModel.closeDirectThread() },
                    modifier = Modifier.testTag("private_chat_back_button")
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = stringResource(R.string.login_back_desc),
                        tint = Color.White
                    )
                }

                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color.White.copy(alpha = 0.2f)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = session?.peerName?.trim()?.firstOrNull()?.uppercase() ?: "S",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }

                Spacer(Modifier.width(10.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        Text(
                            text = session?.peerName ?: "Verified Sister",
                            style = MaterialTheme.typography.titleMedium,
                            color = Color.White,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Icon(
                            imageVector = Icons.Filled.Verified,
                            contentDescription = "Verified member",
                            tint = Color(0xFF9DF0C8),
                            modifier = Modifier.size(16.dp)
                        )
                    }
                    Text(
                        text = "${session?.peerCity ?: "SafeHer"} • Private 1-on-1",
                        style = MaterialTheme.typography.labelSmall,
                        color = Color.White.copy(alpha = 0.85f)
                    )
                }

                // Interactive Encryption Lock Badge -> Opens Safety Verification Fingerprint
                Surface(
                    color = semantic.safe,
                    shape = RoundedCornerShape(50),
                    modifier = Modifier
                        .clickable { showSafetySheet = true }
                        .testTag("private_chat_e2ee_badge")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Lock,
                            contentDescription = "Verify encryption safety number",
                            tint = Color.White,
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = stringResource(R.string.dm_e2ee_badge),
                            style = MaterialTheme.typography.labelSmall,
                            color = Color.White,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        // 2. Clickable E2EE Trust Strip
        Surface(
            color = semantic.safeContainer,
            modifier = Modifier
                .fillMaxWidth()
                .clickable { showSafetySheet = true }
                .testTag("private_chat_trust_banner")
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Filled.Fingerprint,
                    contentDescription = null,
                    tint = semantic.safe,
                    modifier = Modifier.size(16.dp)
                )
                Text(
                    text = stringResource(R.string.dm_e2ee_banner_text),
                    style = MaterialTheme.typography.labelSmall,
                    color = semantic.safe,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // 3. Live Decrypted Messages Stream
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
                        modifier = Modifier.fillMaxSize().padding(20.dp),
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
                                    .size(60.dp)
                                    .clip(CircleShape)
                                    .background(semantic.safeContainer),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.EnhancedEncryption,
                                    contentDescription = null,
                                    tint = semantic.safe,
                                    modifier = Modifier.size(30.dp)
                                )
                            }
                            Spacer(Modifier.height(12.dp))
                            Text(
                                text = stringResource(R.string.dm_empty_title),
                                style = MaterialTheme.typography.titleMedium
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = stringResource(R.string.dm_empty_body, session?.peerName ?: "your peer"),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.Center
                            )
                            Spacer(Modifier.height(12.dp))
                            OutlinedButton(
                                onClick = { showSafetySheet = true },
                                shape = RoundedCornerShape(12.dp)
                            ) {
                                Icon(Icons.Filled.Fingerprint, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Inspect Safety Number")
                            }
                        }
                    } else {
                        LazyColumn(
                            state = listState,
                            modifier = Modifier
                                .fillMaxSize()
                                .testTag("private_messages_list"),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            items(messages, key = { it.id }) { msg ->
                                EncryptedMessageBubble(
                                    message = msg,
                                    isOwnMessage = msg.senderUid == viewModel.currentUserId,
                                    onDelete = { viewModel.deleteDirectMessage(msg.id) }
                                )
                            }
                        }
                    }
                }
            }
        }

        HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)

        // 4. Encrypted Composer Bar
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
                    onValueChange = { if (it.length <= 1000) draftText = it },
                    placeholder = { Text(stringResource(R.string.dm_message_placeholder)) },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Filled.Lock,
                            contentDescription = null,
                            tint = semantic.safe,
                            modifier = Modifier.size(18.dp)
                        )
                    },
                    maxLines = 4,
                    shape = RoundedCornerShape(22.dp),
                    modifier = Modifier
                        .weight(1f)
                        .testTag("private_message_input")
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
                                viewModel.sendDirectMessage(toSend) {
                                    draftText = ""
                                }
                            }
                        },
                        enabled = canSend,
                        modifier = Modifier.testTag("private_send_button")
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
    }

    if (showSafetySheet && session != null) {
        SafetyVerificationFingerprintDialog(
            session = session!!,
            onDismiss = { showSafetySheet = false }
        )
    }
}

@Composable
private fun EncryptedMessageBubble(
    message: DecryptedDirectMessage,
    isOwnMessage: Boolean,
    onDelete: () -> Unit
) {
    val timeFormatted = remember(message.createdAt) {
        val date = message.createdAt?.toDate()
        if (date != null) SimpleDateFormat("hh:mm a", Locale.getDefault()).format(date) else "Encrypting…"
    }

    val bubbleBg = if (isOwnMessage) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface
    val bubbleFg = if (isOwnMessage) Color.White else MaterialTheme.colorScheme.onSurface
    val bubbleShape = if (isOwnMessage) {
        RoundedCornerShape(topStart = 18.dp, topEnd = 4.dp, bottomStart = 18.dp, bottomEnd = 18.dp)
    } else {
        RoundedCornerShape(topStart = 4.dp, topEnd = 18.dp, bottomStart = 18.dp, bottomEnd = 18.dp)
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (isOwnMessage) Arrangement.End else Arrangement.Start
    ) {
        Surface(
            color = bubbleBg,
            shape = bubbleShape,
            tonalElevation = if (isOwnMessage) 0.dp else 1.dp,
            modifier = Modifier.widthIn(max = 290.dp)
        ) {
            Column(
                modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = message.plaintext,
                    style = MaterialTheme.typography.bodyMedium,
                    color = if (message.decryptedSuccessfully) bubbleFg else bubbleFg.copy(alpha = 0.7f)
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(5.dp),
                    modifier = Modifier.align(Alignment.End)
                ) {
                    Icon(
                        imageVector = Icons.Filled.Lock,
                        contentDescription = "Encrypted",
                        tint = bubbleFg.copy(alpha = 0.7f),
                        modifier = Modifier.size(11.dp)
                    )
                    Text(
                        text = timeFormatted,
                        style = MaterialTheme.typography.labelSmall,
                        color = bubbleFg.copy(alpha = 0.72f)
                    )
                    if (isOwnMessage) {
                        Icon(
                            imageVector = Icons.Filled.DeleteOutline,
                            contentDescription = "Delete encrypted message",
                            tint = bubbleFg.copy(alpha = 0.75f),
                            modifier = Modifier
                                .size(15.dp)
                                .clickable(onClick = onDelete)
                                .testTag("private_delete_msg_${message.id}")
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SafetyVerificationFingerprintDialog(
    session: ActiveDirectSession,
    onDismiss: () -> Unit
) {
    val semantic = SafeHerThemeTokens.semanticColors
    val clipboard = LocalClipboardManager.current
    var copied by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(semantic.safeContainer),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Filled.VerifiedUser,
                    contentDescription = null,
                    tint = semantic.safe,
                    modifier = Modifier.size(26.dp)
                )
            }
        },
        title = {
            Text(
                text = stringResource(R.string.dm_safety_number_title),
                textAlign = TextAlign.Center
            )
        },
        text = {
            Column(
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "Messages with ${session.peerName} are end-to-end encrypted using ECDH (P-256) + HKDF-SHA256 + AES-256-GCM. Only your two devices hold the private keys.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                // 60-Digit Deterministic Safety Number Block
                Surface(
                    color = semantic.safeContainer,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("safety_number_display")
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "SHARED SAFETY NUMBER",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Bold,
                            color = semantic.safe
                        )
                        Text(
                            text = session.safetyNumber,
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontFamily = FontFamily.Monospace,
                                letterSpacing = 1.sp,
                                lineHeight = 24.sp
                            ),
                            fontWeight = FontWeight.Bold,
                            color = semantic.safe,
                            textAlign = TextAlign.Center
                        )
                    }
                }

                // Individual Key Fingerprints
                Surface(
                    color = MaterialTheme.colorScheme.surfaceContainerLow,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("Your EC Key", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = session.ownKeyFingerprint,
                                style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("${session.peerName.substringBefore(" ")}'s Key", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text(
                                text = session.peerKeyFingerprint,
                                style = MaterialTheme.typography.labelSmall.copy(fontFamily = FontFamily.Monospace),
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }

                Text(
                    text = "Compare these 60 digits with ${session.peerName} in person or on a call. If they match identically, your chat is cryptographically verified against interception.",
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    clipboard.setText(AnnotatedString(session.safetyNumber))
                    copied = true
                },
                colors = ButtonDefaults.buttonColors(containerColor = semantic.safe, contentColor = Color.White),
                modifier = Modifier.testTag("copy_safety_number_button")
            ) {
                Icon(Icons.Filled.ContentCopy, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(6.dp))
                Text(if (copied) "Copied!" else "Copy Safety Number")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Done")
            }
        }
    )
}
