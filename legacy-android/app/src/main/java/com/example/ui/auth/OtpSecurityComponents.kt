package com.example.ui.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.GppBad
import androidx.compose.material.icons.filled.GppGood
import androidx.compose.material.icons.filled.LockClock
import androidx.compose.material.icons.filled.Security
import androidx.compose.material.icons.filled.Sms
import androidx.compose.material.icons.filled.Timer
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.core.OtpSecurityGuard
import com.example.core.OtpSecuritySnapshot
import com.example.ui.theme.CautionAmber
import com.example.ui.theme.CautionAmberContainer
import com.example.ui.theme.SafeEmerald
import com.example.ui.theme.SafeEmeraldContainer

@Composable
fun OtpSecurityShieldCard(
    providerLabel: String,
    appCheckVerified: Boolean,
    appCheckDetail: String,
    securitySnapshot: OtpSecuritySnapshot,
    smsAutoReadListening: Boolean,
    isOtpStep: Boolean,
    modifier: Modifier = Modifier
) {
    val isHealthy = !securitySnapshot.isLockedOut && securitySnapshot.remainingSmsSendsInWindow > 0
    val containerColor = when {
        securitySnapshot.isLockedOut -> MaterialTheme.colorScheme.errorContainer
        securitySnapshot.remainingSmsSendsInWindow == 0 -> CautionAmberContainer
        else -> SafeEmeraldContainer
    }
    val accentColor = when {
        securitySnapshot.isLockedOut -> MaterialTheme.colorScheme.error
        securitySnapshot.remainingSmsSendsInWindow == 0 -> CautionAmber
        else -> SafeEmerald
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = containerColor),
        shape = RoundedCornerShape(18.dp),
        modifier = modifier
            .fillMaxWidth()
            .testTag("otp_security_shield_card")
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
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = if (isHealthy) Icons.Filled.GppGood else Icons.Filled.GppBad,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = stringResource(R.string.otp_security_shield_title),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.Bold,
                        color = accentColor
                    )
                }
                Surface(
                    color = accentColor.copy(alpha = 0.14f),
                    shape = RoundedCornerShape(50)
                ) {
                    Text(
                        text = if (appCheckVerified) "$providerLabel ✓" else providerLabel,
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = accentColor,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                    )
                }
            }

            Text(
                text = appCheckDetail,
                style = MaterialTheme.typography.bodySmall,
                color = accentColor
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = stringResource(
                        R.string.otp_security_sms_quota,
                        securitySnapshot.remainingSmsSendsInWindow,
                        OtpSecurityGuard.MAX_SMS_SENDS_PER_WINDOW
                    ),
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.SemiBold,
                    color = accentColor,
                    modifier = Modifier.testTag("otp_sms_quota_label")
                )
                if (isOtpStep) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Filled.Security,
                            contentDescription = null,
                            tint = accentColor,
                            modifier = Modifier.size(13.dp)
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = stringResource(R.string.otp_security_screen_protected),
                            style = MaterialTheme.typography.labelSmall,
                            color = accentColor
                        )
                    }
                }
            }

            if (smsAutoReadListening && isOtpStep) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.testTag("otp_autoread_listening_row")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Sms,
                        contentDescription = null,
                        tint = accentColor,
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = stringResource(R.string.otp_security_auto_read_active),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Medium,
                        color = accentColor
                    )
                }
            }
        }
    }
}

@Composable
fun OtpLockoutBanner(
    isLockout: Boolean,
    retryAfterSeconds: Int,
    modifier: Modifier = Modifier
) {
    val formatted = OtpSecurityGuard.formatMinutesSeconds(retryAfterSeconds)
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
        shape = RoundedCornerShape(16.dp),
        modifier = modifier
            .fillMaxWidth()
            .testTag("otp_lockout_banner")
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(
                imageVector = Icons.Filled.LockClock,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.error,
                modifier = Modifier.size(22.dp)
            )
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = stringResource(R.string.otp_security_lockout_title),
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onErrorContainer
                )
                Text(
                    text = if (isLockout) {
                        stringResource(R.string.otp_security_lockout_body, formatted)
                    } else {
                        stringResource(R.string.otp_security_rate_limit_body, formatted)
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onErrorContainer
                )
            }
        }
    }
}

@Composable
fun OtpSessionStatusPills(
    attemptsRemaining: Int,
    otpSecondsRemaining: Int,
    modifier: Modifier = Modifier
) {
    val isExpired = otpSecondsRemaining <= 0
    val isLowAttempts = attemptsRemaining <= 1
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Surface(
            color = if (isLowAttempts) MaterialTheme.colorScheme.errorContainer else CautionAmberContainer,
            shape = RoundedCornerShape(50),
            modifier = Modifier.testTag("otp_attempts_pill")
        ) {
            Text(
                text = stringResource(R.string.otp_security_attempts_left, attemptsRemaining),
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (isLowAttempts) MaterialTheme.colorScheme.error else CautionAmber,
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
            )
        }

        Surface(
            color = if (isExpired) MaterialTheme.colorScheme.errorContainer else SafeEmeraldContainer,
            shape = RoundedCornerShape(50),
            modifier = Modifier.testTag("otp_expiry_pill")
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Filled.Timer,
                    contentDescription = null,
                    tint = if (isExpired) MaterialTheme.colorScheme.error else SafeEmerald,
                    modifier = Modifier.size(13.dp)
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    text = if (isExpired) {
                        stringResource(R.string.otp_security_expired_badge)
                    } else {
                        stringResource(
                            R.string.otp_security_expires_in,
                            OtpSecurityGuard.formatMinutesSeconds(otpSecondsRemaining)
                        )
                    },
                    style = MaterialTheme.typography.labelSmall,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.SemiBold,
                    color = if (isExpired) MaterialTheme.colorScheme.error else SafeEmerald
                )
            }
        }
    }
}

@Composable
fun HardenedOtpDigitCells(code: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        repeat(6) { index ->
            val char = code.getOrNull(index)?.toString().orEmpty()
            val isFocused = index == code.length.coerceAtMost(5)
            val borderColor = when {
                char.isNotEmpty() -> MaterialTheme.colorScheme.secondary
                isFocused -> MaterialTheme.colorScheme.primary
                else -> MaterialTheme.colorScheme.outlineVariant
            }
            val bgColor = if (char.isNotEmpty()) {
                MaterialTheme.colorScheme.secondaryContainer.copy(alpha = 0.5f)
            } else {
                MaterialTheme.colorScheme.surfaceContainerLow
            }

            Box(
                modifier = Modifier
                    .weight(1f)
                    .height(54.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(bgColor)
                    .border(
                        width = if (isFocused || char.isNotEmpty()) 1.8.dp else 1.dp,
                        color = borderColor,
                        shape = RoundedCornerShape(12.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = if (char.isNotEmpty()) char else "•",
                    style = MaterialTheme.typography.headlineMedium,
                    fontFamily = FontFamily.Monospace,
                    fontWeight = FontWeight.Bold,
                    color = if (char.isNotEmpty()) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}
