package com.example.data.device

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.media.MediaRecorder
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import androidx.core.content.ContextCompat
import androidx.core.net.toUri
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.google.android.gms.tasks.CancellationTokenSource
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import java.io.File
import java.net.URLEncoder
import kotlin.coroutines.resume

data class CapturedLocation(
    val latitude: Double,
    val longitude: Double,
    val label: String,
    val fromGps: Boolean
)

/**
 * Extensible dispatch gateway abstraction so local police / 112 emergency APIs
 * can be plugged in later without changing SOS UI or repository flows.
 */
interface EmergencyDispatchGateway {
    fun buildMapsLink(lat: Double, lng: Double): String
    fun launchWhatsAppAlert(context: Context, phone: String, message: String): Boolean
    fun launchSmsFallback(context: Context, phone: String, message: String): Boolean
    fun launchExternalUrl(context: Context, url: String): Boolean
    fun launchShareText(context: Context, title: String, text: String)
}

object DeviceSafetyHelpers : EmergencyDispatchGateway {
    private const val TAG = "DeviceSafetyHelpers"

    val CITY_COORDS = mapOf(
        "Jaipur" to (26.9124 to 75.7873),
        "Bengaluru" to (12.9716 to 77.5946),
        "Mumbai" to (19.0596 to 72.8295),
        "Delhi NCR" to (28.6139 to 77.2090),
        "Goa" to (15.4909 to 73.8278),
        "Kochi" to (9.9312 to 76.2673),
        "Udaipur" to (24.5854 to 73.7125),
        "Pune" to (18.5204 to 73.8567)
    )

    fun hasLocationPermission(context: Context): Boolean {
        val fine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    fun hasAudioPermission(context: Context): Boolean =
        ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    @SuppressLint("MissingPermission")
    suspend fun captureBestLocation(context: Context, fallbackCity: String): CapturedLocation {
        val fallback = CITY_COORDS[fallbackCity] ?: (26.9124 to 75.7873)
        if (!hasLocationPermission(context)) {
            return CapturedLocation(fallback.first, fallback.second, "$fallbackCity (city center fallback)", false)
        }
        val fused = LocationServices.getFusedLocationProviderClient(context)
        val liveLoc: Location? = withTimeoutOrNull(4500L) {
            suspendCancellableCoroutine { cont ->
                val cts = CancellationTokenSource()
                cont.invokeOnCancellation { cts.cancel() }
                fused.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, cts.token)
                    .addOnSuccessListener { loc -> if (cont.isActive) cont.resume(loc) }
                    .addOnFailureListener { if (cont.isActive) cont.resume(null) }
            }
        }
        val loc = liveLoc ?: withTimeoutOrNull(2000L) {
            suspendCancellableCoroutine { cont ->
                fused.lastLocation
                    .addOnSuccessListener { last -> if (cont.isActive) cont.resume(last) }
                    .addOnFailureListener { if (cont.isActive) cont.resume(null) }
            }
        }
        return if (loc != null) {
            CapturedLocation(
                latitude = loc.latitude,
                longitude = loc.longitude,
                label = "GPS ${"%.4f".format(loc.latitude)}, ${"%.4f".format(loc.longitude)}",
                fromGps = true
            )
        } else {
            CapturedLocation(fallback.first, fallback.second, "$fallbackCity (GPS unavailable fallback)", false)
        }
    }

    fun vibratePulse(context: Context, durationMs: Long = 50L) {
        try {
            val vibrator = getVibrator(context)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(durationMs)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Vibration unavailable: ${e.message}")
        }
    }

    /**
     * Plays a calm, reassuring double-tap haptic confirmation and (when enabled & device ringer
     * is in NORMAL mode) a brief, gentle notification chime when inspecting or entering a
     * glowing green designated safe area (score >= 72).
     */
    fun playSafeZoneConfirmationFeedback(context: Context, playChime: Boolean) {
        // 1. Calm two-pulse confirmation haptic waveform
        try {
            val vibrator = getVibrator(context)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val timings = longArrayOf(0L, 18L, 48L, 28L)
                val amplitudes = intArrayOf(0, 85, 0, 125)
                vibrator?.vibrate(VibrationEffect.createWaveform(timings, amplitudes, -1))
            } else {
                @Suppress("DEPRECATION")
                vibrator?.vibrate(longArrayOf(0L, 18L, 48L, 28L), -1)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Safe-zone haptic unavailable: ${e.message}")
        }

        // 2. Soft ringer-respecting confirmation chime
        if (!playChime) return
        try {
            val audioMgr = context.getSystemService(Context.AUDIO_SERVICE) as? android.media.AudioManager
            if (audioMgr != null && audioMgr.ringerMode != android.media.AudioManager.RINGER_MODE_NORMAL) {
                return
            }
            val toneGen = android.media.ToneGenerator(android.media.AudioManager.STREAM_NOTIFICATION, 36)
            toneGen.startTone(android.media.ToneGenerator.TONE_PROP_ACK, 140)
            android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(
                { runCatching { toneGen.release() } },
                240L
            )
        } catch (e: Exception) {
            Log.w(TAG, "Safe-zone chime unavailable: ${e.message}")
        }
    }

    private fun getVibrator(context: Context): Vibrator? {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val mgr = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
            mgr?.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
        }
    }

    override fun buildMapsLink(lat: Double, lng: Double): String =
        "https://www.openstreetmap.org/?mlat=$lat&mlon=$lng#map=16/$lat/$lng"

    fun buildSafeHavensMapUrl(city: String): String {
        val query = URLEncoder.encode("hospital police $city India", "UTF-8")
        return "https://www.openstreetmap.org/search?query=$query"
    }

    fun launchFreeMapPin(context: Context, lat: Double, lng: Double, label: String): Boolean {
        return try {
            val encodedLabel = URLEncoder.encode(label, "UTF-8")
            val geoUri = "geo:$lat,$lng?q=$lat,$lng($encodedLabel)".toUri()
            val geoIntent = Intent(Intent.ACTION_VIEW, geoUri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(geoIntent)
            true
        } catch (_: Exception) {
            launchExternalUrl(context, buildMapsLink(lat, lng))
        }
    }

    fun buildFreeUpiPaymentUri(
        payeeName: String,
        amountInr: Int,
        note: String,
        refId: String
    ): String {
        val pn = URLEncoder.encode(payeeName.take(40), "UTF-8")
        val tn = URLEncoder.encode(note.take(60), "UTF-8")
        val tr = URLEncoder.encode(refId.take(32), "UTF-8")
        return "upi://pay?pa=safeher@upi&pn=$pn&tr=$tr&tn=$tn&am=$amountInr&cu=INR"
    }

    fun shareBitmapPostcard(context: Context, bitmap: android.graphics.Bitmap, title: String): Boolean {
        return try {
            val dir = File(context.cacheDir, "postcards").apply { mkdirs() }
            val outFile = File(dir, "safeher_postcard_${System.currentTimeMillis()}.png")
            outFile.outputStream().use { out ->
                bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG, 95, out)
            }
            val uri = androidx.core.content.FileProvider.getUriForFile(
                context,
                "${context.packageName}.fileprovider",
                outFile
            )
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "image/png"
                putExtra(Intent.EXTRA_STREAM, uri)
                putExtra(Intent.EXTRA_SUBJECT, title)
                putExtra(Intent.EXTRA_TEXT, "My SafeHer Travel postcard for $title")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(
                Intent.createChooser(intent, "Share SafeHer Postcard").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )
            true
        } catch (e: Exception) {
            Log.w(TAG, "Postcard image share failed: ${e.message}")
            false
        }
    }

    override fun launchWhatsAppAlert(context: Context, phone: String, message: String): Boolean {
        return try {
            val cleanPhone = phone.filter { it.isDigit() }
            val encoded = URLEncoder.encode(message, "UTF-8")
            val uri = if (cleanPhone.length >= 10) {
                "https://wa.me/$cleanPhone?text=$encoded".toUri()
            } else {
                "https://wa.me/?text=$encoded".toUri()
            }
            val intent = Intent(Intent.ACTION_VIEW, uri).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (e: Exception) {
            Log.w(TAG, "WhatsApp intent unavailable: ${e.message}")
            false
        }
    }

    override fun launchSmsFallback(context: Context, phone: String, message: String): Boolean {
        return try {
            val cleanPhone = phone.filter { it.isDigit() || it == '+' }
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = "smsto:$cleanPhone".toUri()
                putExtra("sms_body", message)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            true
        } catch (e: Exception) {
            Log.w(TAG, "SMS intent unavailable: ${e.message}")
            false
        }
    }

    /**
     * Validates that an external URI uses an explicitly permitted safe scheme before
     * launching ACTION_VIEW, blocking file://, content://, intent://, javascript:, data:, and cleartext http://.
     */
    fun isSafeExternalUri(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase() ?: return false
        return when (scheme) {
            "https" -> !uri.host.isNullOrBlank()
            "upi" -> uri.authority.equals("pay", ignoreCase = true)
            else -> false
        }
    }

    override fun launchExternalUrl(context: Context, url: String): Boolean {
        return try {
            val parsed = url.trim().toUri()
            if (!isSafeExternalUri(parsed)) {
                Log.w(TAG, "Blocked external launch for disallowed URI scheme: ${parsed.scheme ?: "none"}")
                return false
            }
            val intent = Intent(Intent.ACTION_VIEW, parsed)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(intent)
            true
        } catch (e: Exception) {
            Log.w(TAG, "External intent unavailable: ${e.message}")
            false
        }
    }

    override fun launchShareText(context: Context, title: String, text: String) {
        try {
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_SUBJECT, title)
                putExtra(Intent.EXTRA_TEXT, text)
            }
            context.startActivity(
                Intent.createChooser(shareIntent, title).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            )
        } catch (e: Exception) {
            Log.w(TAG, "Share sheet failed: ${e.message}")
        }
    }
}

class VoiceNoteRecorder(private val context: Context) {
    private var recorder: MediaRecorder? = null
    private var outputFile: File? = null

    fun startRecording(): Boolean {
        stopAndDiscard()
        return try {
            val file = File(context.cacheDir, "safeher_voice_${System.currentTimeMillis()}.m4a")
            val mediaRecorder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                MediaRecorder(context)
            } else {
                @Suppress("DEPRECATION")
                MediaRecorder()
            }
            mediaRecorder.apply {
                setAudioSource(MediaRecorder.AudioSource.MIC)
                setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
                setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
                setAudioSamplingRate(16000)
                setAudioEncodingBitRate(64000)
                setOutputFile(file.absolutePath)
                prepare()
                start()
            }
            recorder = mediaRecorder
            outputFile = file
            true
        } catch (e: Exception) {
            Log.e("VoiceNoteRecorder", "Failed to start recording", e)
            stopAndDiscard()
            false
        }
    }

    fun stopAndReadBytes(): ByteArray? {
        val file = outputFile
        try {
            recorder?.apply {
                stop()
                release()
            }
        } catch (e: Exception) {
            Log.w("VoiceNoteRecorder", "Stop recording error: ${e.message}")
        } finally {
            recorder = null
        }
        return try {
            val bytes = file?.takeIf { it.exists() && it.length() > 0 }?.readBytes()
            file?.delete()
            outputFile = null
            bytes
        } catch (e: Exception) {
            Log.e("VoiceNoteRecorder", "Failed reading recorded audio", e)
            null
        }
    }

    fun stopAndDiscard() {
        try {
            recorder?.release()
        } catch (_: Exception) {
        }
        recorder = null
        outputFile?.delete()
        outputFile = null
    }
}
