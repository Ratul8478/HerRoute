package com.example.data.device

import android.annotation.SuppressLint
import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Build
import android.telephony.TelephonyManager
import android.util.Log
import com.example.data.model.LocalNetworkActivitySnapshot
import com.example.data.model.LocalNetworkTransport
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.distinctUntilChanged

/**
 * Play-Policy-Compliant Local Network Activity Monitor:
 * Reads real live device connectivity health via standard Android ConnectivityManager
 * (NetworkCapabilities) and non-privileged TelephonyManager.signalStrength.level (API 28+).
 *
 * Uses ONLY the normal install-time ACCESS_NETWORK_STATE permission — zero invasive
 * READ_PHONE_STATE or background tracking permissions required.
 */
class LocalNetworkActivityMonitor(private val context: Context) {

    fun sampleCurrentSnapshot(): LocalNetworkActivitySnapshot {
        return try {
            val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
                ?: return offlineSnapshot()
            val activeNetwork = cm.activeNetwork ?: return offlineSnapshot()
            val caps = cm.getNetworkCapabilities(activeNetwork) ?: return offlineSnapshot()
            buildSnapshotFromCapabilities(caps)
        } catch (e: Exception) {
            Log.w(TAG, "Unable to sample network snapshot: ${e.message}")
            offlineSnapshot()
        }
    }

    @SuppressLint("MissingPermission")
    fun observeNetworkActivity(): Flow<LocalNetworkActivitySnapshot> = callbackFlow {
        val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as? ConnectivityManager
        trySend(sampleCurrentSnapshot())

        if (cm == null) {
            awaitClose {}
            return@callbackFlow
        }

        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                trySend(sampleCurrentSnapshot())
            }

            override fun onCapabilitiesChanged(network: Network, networkCapabilities: NetworkCapabilities) {
                trySend(buildSnapshotFromCapabilities(networkCapabilities))
            }

            override fun onLost(network: Network) {
                trySend(sampleCurrentSnapshot())
            }

            override fun onUnavailable() {
                trySend(offlineSnapshot())
            }
        }

        val registered = runCatching {
            cm.registerDefaultNetworkCallback(callback)
        }.isSuccess

        awaitClose {
            if (registered) {
                runCatching { cm.unregisterNetworkCallback(callback) }
            }
        }
    }.distinctUntilChanged { old, new ->
        old.transport == new.transport &&
            old.isValidatedInternet == new.isValidatedInternet &&
            old.signalBars == new.signalBars &&
            old.sosSignalScore == new.sosSignalScore
    }

    private fun buildSnapshotFromCapabilities(caps: NetworkCapabilities): LocalNetworkActivitySnapshot {
        val hasInternet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        val isValidated = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        val downKbps = caps.linkDownstreamBandwidthKbps.coerceAtLeast(0)
        val upKbps = caps.linkUpstreamBandwidthKbps.coerceAtLeast(0)

        val transport = when {
            !hasInternet -> LocalNetworkTransport.OFFLINE
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> LocalNetworkTransport.WIFI
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> LocalNetworkTransport.CELLULAR
            caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> LocalNetworkTransport.ETHERNET
            else -> LocalNetworkTransport.CELLULAR
        }

        if (transport == LocalNetworkTransport.OFFLINE) {
            return offlineSnapshot()
        }

        // Read non-privileged cellular signal level (0..4) on Android 9+ if available
        val cellLevel: Int? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            runCatching {
                val tm = context.getSystemService(Context.TELEPHONY_SERVICE) as? TelephonyManager
                tm?.signalStrength?.level?.takeIf { it in 0..4 }
            }.getOrNull()
        } else {
            null
        }

        // Derive normalized 1..4 bar strength from real signalStrength or link bandwidth/RSSI
        val signalBars = when (transport) {
            LocalNetworkTransport.CELLULAR -> {
                cellLevel?.coerceIn(1, 4) ?: bandwidthToBars(downKbps)
            }
            LocalNetworkTransport.WIFI -> {
                val rssiBars = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    val rssi = caps.signalStrength
                    if (rssi != NetworkCapabilities.SIGNAL_STRENGTH_UNSPECIFIED && rssi < 0) {
                        when {
                            rssi >= -55 -> 4
                            rssi >= -67 -> 3
                            rssi >= -78 -> 2
                            else -> 1
                        }
                    } else null
                } else null
                rssiBars ?: bandwidthToBars(downKbps)
            }
            LocalNetworkTransport.ETHERNET -> 4
            LocalNetworkTransport.OFFLINE -> 0
        }

        val validationScore = if (isValidated) 26 else 10
        val barScore = signalBars * 14 // up to 56
        val bandwidthBonus = when {
            downKbps >= 25_000 && upKbps >= 5_000 -> 18
            downKbps >= 8_000 -> 14
            downKbps >= 1_500 -> 9
            downKbps > 0 -> 5
            else -> 4
        }
        val sosSignalScore = (validationScore + barScore + bandwidthBonus).coerceIn(22, 100)

        val qualityWord = when {
            sosSignalScore >= 85 -> "Strong"
            sosSignalScore >= 65 -> "Good"
            sosSignalScore >= 45 -> "Moderate"
            else -> "Weak"
        }
        val statusLabel = "${transport.label} $qualityWord • $signalBars/4 bars"
        val detailLabel = when {
            isValidated && sosSignalScore >= 80 -> "Live SOS & map telemetry verified (${formatMbps(downKbps)})"
            isValidated -> "Connected SOS link active (${formatMbps(downKbps)})"
            else -> "Limited internet reachability — SOS SMS fallback recommended"
        }

        return LocalNetworkActivitySnapshot(
            transport = transport,
            isValidatedInternet = isValidated,
            signalBars = signalBars,
            downstreamKbps = downKbps,
            sosSignalScore = sosSignalScore,
            statusLabel = statusLabel,
            detailLabel = detailLabel,
            sampledAtMs = System.currentTimeMillis()
        )
    }

    private fun bandwidthToBars(downKbps: Int): Int = when {
        downKbps >= 30_000 -> 4
        downKbps >= 10_000 -> 3
        downKbps >= 2_000 -> 2
        else -> 1
    }

    private fun formatMbps(kbps: Int): String {
        if (kbps <= 0) return "Live"
        val mbps = kbps / 1000.0
        return if (mbps >= 10.0) "${mbps.toInt()} Mbps" else String.format(java.util.Locale.US, "%.1f Mbps", mbps)
    }

    private fun offlineSnapshot(): LocalNetworkActivitySnapshot = LocalNetworkActivitySnapshot(
        transport = LocalNetworkTransport.OFFLINE,
        isValidatedInternet = false,
        signalBars = 0,
        downstreamKbps = 0,
        sosSignalScore = 14,
        statusLabel = "Offline • 0/4 bars",
        detailLabel = "No live internet — using cached designated safe areas & SMS fallback",
        sampledAtMs = System.currentTimeMillis()
    )

    companion object {
        private const val TAG = "LocalNetMonitor"
    }
}
