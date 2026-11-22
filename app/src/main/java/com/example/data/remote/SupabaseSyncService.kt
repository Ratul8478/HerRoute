package com.example.data.remote

import android.util.Base64
import android.util.Log
import com.example.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/**
 * Optional Supabase PostgREST sync connector (RLS-enforced anon key only).
 * Activates automatically when SUPABASE_URL and SUPABASE_ANON_KEY are configured
 * in the .env configuration. Never embeds or uses a service_role key.
 */
class SupabaseSyncService {
    private val client = OkHttpClient.Builder()
        .connectTimeout(10, TimeUnit.SECONDS)
        .readTimeout(10, TimeUnit.SECONDS)
        .build()

    private fun validatedBaseUrlOrNull(): okhttp3.HttpUrl? {
        val raw = BuildConfig.SUPABASE_URL.trim().trimEnd('/')
        if (raw.contains("your-project")) return null
        val parsed = raw.toHttpUrlOrNull() ?: return null
        if (parsed.scheme != "https") return null
        val host = parsed.host.lowercase()
        val isBlockedHost = host == "localhost" ||
            host == "127.0.0.1" ||
            host == "::1" ||
            host == "169.254.169.254" ||
            host.startsWith("10.") ||
            host.startsWith("192.168.") ||
            Regex("^172\\.(1[6-9]|2\\d|3[01])\\.").containsMatchIn(host)
        return if (isBlockedHost) null else parsed
    }

    val isConfigured: Boolean
        get() = validatedBaseUrlOrNull() != null &&
            isSafeClientAnonKey(BuildConfig.SUPABASE_ANON_KEY)

    fun statusSummary(): String =
        if (isConfigured) "Connected (${validatedBaseUrlOrNull()?.host.orEmpty()})"
        else "Standby — configure SUPABASE_URL & SUPABASE_ANON_KEY in .env for dual-sync"

    suspend fun mirrorRecord(table: String, payload: Map<String, Any?>): Boolean =
        withContext(Dispatchers.IO) {
            val baseUrl = validatedBaseUrlOrNull()
            if (baseUrl == null || !isConfigured) return@withContext false
            if (!SAFE_TABLE_REGEX.matches(table)) {
                Log.w(TAG, "Rejected invalid Supabase table identifier")
                return@withContext false
            }
            try {
                val json = JSONObject()
                payload.forEach { (k, v) -> if (v != null) json.put(k, v) }
                val targetUrl = baseUrl.newBuilder()
                    .addPathSegments("rest/v1")
                    .addPathSegment(table)
                    .build()
                val request = Request.Builder()
                    .url(targetUrl)
                    .addHeader("apikey", BuildConfig.SUPABASE_ANON_KEY)
                    .addHeader("Authorization", "Bearer ${BuildConfig.SUPABASE_ANON_KEY}")
                    .addHeader("Content-Type", "application/json")
                    .addHeader("Prefer", "return=minimal")
                    .post(json.toString().toRequestBody("application/json".toMediaType()))
                    .build()

                client.newCall(request).execute().use { response ->
                    if (!response.isSuccessful) {
                        Log.w(TAG, "Supabase mirror to $table returned HTTP ${response.code}")
                    }
                    response.isSuccessful
                }
            } catch (e: Exception) {
                Log.w(TAG, "Supabase optional mirror skipped for $table (${e.javaClass.simpleName})")
                false
            }
        }

    companion object {
        private const val TAG = "SupabaseSyncService"
        private val SAFE_TABLE_REGEX = Regex("^[a-z][a-z0-9_]{0,63}$")

        /**
         * Ensures the configured Supabase client key is a publishable/anon key and never a
         * privileged service_role JWT or sb_secret_ key that would bypass Row-Level Security.
         */
        internal fun isSafeClientAnonKey(rawKey: String): Boolean {
            val key = rawKey.trim()
            if (key.isEmpty() || key == "YOUR_SUPABASE_ANON_KEY" || key.startsWith("YOUR_")) {
                return false
            }
            if (key.startsWith("sb_secret_", ignoreCase = true)) {
                Log.w(TAG, "Blocked privileged Supabase secret key in client configuration")
                return false
            }
            val parts = key.split('.')
            if (parts.size == 3) {
                val payloadRole = runCatching {
                    val decoded = Base64.decode(parts[1], Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING)
                    JSONObject(String(decoded, Charsets.UTF_8)).optString("role", "")
                }.getOrDefault("")
                if (payloadRole.equals("service_role", ignoreCase = true)) {
                    Log.w(TAG, "Blocked privileged Supabase service_role JWT in client configuration")
                    return false
                }
            }
            return true
        }
    }
}
