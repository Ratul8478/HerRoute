package com.example.data.ai

import android.graphics.Bitmap
import android.util.Log
import com.google.firebase.Firebase
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Schema
import com.google.firebase.ai.type.ThinkingLevel
import com.google.firebase.ai.type.Tool
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.ai.type.thinkingConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import org.json.JSONObject

enum class TripCardResolution(val label: String, val widthPx: Int, val heightPx: Int) {
    RES_1K("1K", 1024, 576),
    RES_2K("2K", 2048, 1152),
    RES_4K("4K", 3840, 2160)
}

data class GroundedSafetyBrief(
    val summary: String,
    val sources: List<Pair<String, String>>
)

data class ReportClassification(
    val suggestedType: String,
    val suggestedSeverity: Int,
    val summary: String
)

data class VoiceTranscriptionResult(
    val transcript: String,
    val suggestedType: String,
    val suggestedSeverity: Int
)

/**
 * 100% Free-Tier Gemini integration powered by Firebase AI Logic + App Check.
 * Exclusively uses no-billing-required models (gemini-3.8-flash) and local Canvas rendering
 * for 1K/2K/4K editorial trip postcards — zero Blaze billing or paid API keys required.
 */
class GeminiSafetyService {
    // 1. Live Safety Intel Brief (free gemini-3.8-flash with Search Grounding + free fallback)
    private val groundedIntelModel by lazy {
        Firebase.ai.generativeModel(
            modelName = FREE_FLASH_MODEL,
            tools = listOf(Tool.googleSearch())
        )
    }

    // Pure free gemini-3.8-flash fallback if Search Grounding tool is unavailable on Spark tier
    private val standardFlashModel by lazy {
        Firebase.ai.generativeModel(modelName = FREE_FLASH_MODEL)
    }

    // 2. Structured Safety Report Severity Classifier (free gemini-3.8-flash + JSON schema)
    private val classifierModel by lazy {
        val schema = Schema.obj(
            properties = mapOf(
                "suggestedType" to Schema.enumeration(
                    values = listOf("harassment", "poor_lighting", "unsafe_transit", "scam", "safe_spot", "other"),
                    description = "Best matching safety report category"
                ),
                "suggestedSeverity" to Schema.integer(description = "Severity from 1 (low) to 5 (critical)"),
                "summary" to Schema.string(description = "Concise one-sentence safety classification note")
            )
        )
        Firebase.ai.generativeModel(
            modelName = FREE_FLASH_MODEL,
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = schema
            }
        )
    }

    // 3. Voice-to-Report Multimodal Audio Transcription + Classification (free gemini-3.8-flash)
    private val audioTranscribeModel by lazy {
        val schema = Schema.obj(
            properties = mapOf(
                "transcript" to Schema.string(description = "Clean transcription of the spoken audio"),
                "suggestedType" to Schema.enumeration(
                    values = listOf("harassment", "poor_lighting", "unsafe_transit", "scam", "safe_spot", "other"),
                    description = "Detected incident category"
                ),
                "suggestedSeverity" to Schema.integer(description = "Estimated severity 1 to 5")
            )
        )
        Firebase.ai.generativeModel(
            modelName = FREE_FLASH_MODEL,
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = schema
            }
        )
    }

    // 4. Deep Trip Safety Audit (free gemini-3.8-flash + ThinkingLevel.HIGH, no Blaze billing)
    private val deepThinkingModel by lazy {
        Firebase.ai.generativeModel(
            modelName = FREE_FLASH_MODEL,
            generationConfig = generationConfig {
                thinkingConfig = thinkingConfig {
                    thinkingLevel = ThinkingLevel.HIGH
                }
            }
        )
    }

    // 5. Editorial Trip Postcard Art Director (free gemini-3.8-flash JSON -> Canvas 1K/2K/4K render)
    private val postcardArtDirectorModel by lazy {
        val schema = Schema.obj(
            properties = mapOf(
                "tagline" to Schema.string(description = "Warm poetic 5-10 word travel tagline for the postcard"),
                "safetyMotto" to Schema.string(description = "Empowering solo women safety note under 60 chars"),
                "skyMood" to Schema.enumeration(
                    values = listOf("golden_dusk", "terracotta_dawn", "plum_twilight", "coastal_breeze"),
                    description = "Visual palette sky mood for the city"
                ),
                "landmarkMotif" to Schema.enumeration(
                    values = listOf("jaipur", "mumbai", "coastal", "delhi", "heritage"),
                    description = "Best matching Indian architectural skyline motif"
                ),
                "highlights" to Schema.array(
                    items = Schema.string(),
                    description = "3 short 2-3 word local highlights or safe-travel gems"
                )
            )
        )
        Firebase.ai.generativeModel(
            modelName = FREE_FLASH_MODEL,
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = schema
            }
        )
    }

    suspend fun fetchGroundedSafetyBrief(
        city: String,
        areaName: String?,
        lat: Double,
        lng: Double
    ): Result<GroundedSafetyBrief> = try {
        val target = if (!areaName.isNullOrBlank()) "$areaName, $city, India" else "$city, India"
        val prompt = """
            Provide an up-to-date women's travel safety brief for $target (coordinates: $lat, $lng).
            Include:
            1. Evening transit & neighborhood safety pulse (2-3 crisp bullets).
            2. Three specific real nearby safe havens (24/7 hospitals, major police stations, or well-lit transit hubs/cafes) with approximate area names.
            3. Practical local helpline numbers (e.g. 112 National Emergency, 1091 Women Helpline) and one smart local tip.
            Keep the tone calm, empowering, and concise (under 220 words).
        """.trimIndent()

        val response = try {
            withTimeout(60_000L) {
                groundedIntelModel.generateContent(prompt)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (groundingErr: Exception) {
            Log.w(TAG, "Search grounding unavailable on current tier, retrying with free Gemini Flash: ${groundingErr.message}")
            withTimeout(60_000L) {
                standardFlashModel.generateContent(prompt)
            }
        }

        val text = response.text?.takeIf { it.isNotBlank() }
            ?: return Result.failure(IllegalStateException("Gemini returned an empty safety brief."))

        val sources = response.candidates.firstOrNull()
            ?.groundingMetadata
            ?.groundingChunks
            ?.mapNotNull { chunk ->
                val web = chunk.web
                if (web != null && !web.uri.isNullOrBlank()) {
                    (web.title?.takeIf { it.isNotBlank() } ?: "Verified Source") to web.uri!!
                } else null
            }
            ?.distinctBy { it.second }
            ?.take(5)
            .orEmpty()

        Result.success(GroundedSafetyBrief(summary = text, sources = sources))
    } catch (e: TimeoutCancellationException) {
        Log.e(TAG, "Safety brief timed out", e)
        Result.failure(Exception("Live safety brief timed out after 60 seconds. Please retry."))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e(TAG, "Safety brief failed", e)
        Result.failure(e)
    }

    suspend fun classifySafetyReport(description: String, city: String): Result<ReportClassification> = try {
        val prompt = "Classify this women's travel safety report from $city, India: \"$description\""
        val response = withTimeout(45_000L) {
            classifierModel.generateContent(prompt)
        }
        val raw = response.text ?: throw IllegalStateException("Empty classification output.")
        val json = JSONObject(raw)
        Result.success(
            ReportClassification(
                suggestedType = json.optString("suggestedType", "other"),
                suggestedSeverity = json.optInt("suggestedSeverity", 3).coerceIn(1, 5),
                summary = json.optString("summary", "Classified by SafeHer AI")
            )
        )
    } catch (e: TimeoutCancellationException) {
        Result.failure(Exception("Report classification timed out."))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e(TAG, "Safety classification failed", e)
        Result.failure(e)
    }

    suspend fun transcribeVoiceReport(audioBytes: ByteArray): Result<VoiceTranscriptionResult> = try {
        require(audioBytes.isNotEmpty() && audioBytes.size < 18 * 1024 * 1024) {
            "Audio clip must be under 18MB."
        }
        val response = withTimeout(60_000L) {
            audioTranscribeModel.generateContent(
                content {
                    inlineData(audioBytes, "audio/mp4")
                    text(
                        "Transcribe this spoken women's travel safety report or SOS voice note accurately " +
                            "(preserving English or Hinglish meaning clearly), then suggest the best report type and severity (1-5)."
                    )
                }
            )
        }
        val raw = response.text ?: throw IllegalStateException("No transcription returned.")
        val json = JSONObject(raw)
        Result.success(
            VoiceTranscriptionResult(
                transcript = json.optString("transcript", "").trim(),
                suggestedType = json.optString("suggestedType", "other"),
                suggestedSeverity = json.optInt("suggestedSeverity", 3).coerceIn(1, 5)
            )
        )
    } catch (e: TimeoutCancellationException) {
        Result.failure(Exception("Audio transcription timed out after 60 seconds."))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e(TAG, "Audio transcription failed", e)
        Result.failure(e)
    }

    fun streamDeepTripSafetyAudit(
        title: String,
        city: String,
        startDate: String,
        endDate: String,
        checkinIntervalHours: Long
    ): Flow<String> = flow {
        val prompt = """
            You are SafeHer Travel's Senior India Safety Strategist. Perform a deep, structured solo women's travel safety audit for:
            - Trip: $title
            - Destination City: $city, India
            - Dates: $startDate to $endDate
            - Check-In Interval: Every $checkinIntervalHours hours

            Provide:
            1. Neighborhood & Transit Risk Analysis (airport/rail arrival, evening commute, rideshare tips).
            2. Recommended Safe Check-In Milestones aligned with the $checkinIntervalHours-hour schedule.
            3. Contingency Plan if mobile signal drops or a route feels unsafe.
            4. Local Cultural & Scam-Avoidance Guidance tailored specifically to $city.
        """.trimIndent()

        val accumulated = StringBuilder()
        withTimeout(60_000L) {
            deepThinkingModel.generateContentStream(prompt).collect { chunk ->
                val text = chunk.text.orEmpty()
                if (text.isNotEmpty()) {
                    accumulated.append(text)
                    emit(accumulated.toString())
                }
            }
        }
        if (accumulated.isBlank()) {
            throw IllegalStateException("Deep safety audit returned an empty response.")
        }
    }

    /**
     * Free-tier 1K / 2K / 4K Editorial Trip Postcard generator:
     * Uses free gemini-3.8-flash for personalized creative direction + on-device high-res Canvas rendering.
     */
    suspend fun generateTripVisualCard(
        tripTitle: String,
        city: String,
        dateRange: String,
        resolution: TripCardResolution
    ): Result<Bitmap> = try {
        val prompt = "Design an empowering solo women's travel postcard art spec for a trip titled '$tripTitle' in $city, India ($dateRange)."
        val response = withTimeout(45_000L) {
            postcardArtDirectorModel.generateContent(prompt)
        }
        val raw = response.text ?: throw IllegalStateException("Empty postcard art spec returned.")
        val json = JSONObject(raw)
        val highlightsArr = json.optJSONArray("highlights")
        val highlights = buildList {
            if (highlightsArr != null) {
                for (i in 0 until highlightsArr.length()) {
                    val h = highlightsArr.optString(i).trim()
                    if (h.isNotBlank()) add(h)
                }
            }
        }.ifEmpty { listOf("Safe Havens Mapped", "Live Check-Ins", "112 & 1091 Ready") }

        val spec = PostcardArtSpec(
            tagline = json.optString("tagline", "Explore $city with warmth, confidence, and grace."),
            safetyMotto = json.optString("safetyMotto", "Live check-ins & verified safe havens active in $city"),
            skyMood = json.optString("skyMood", "golden_dusk"),
            landmarkMotif = json.optString("landmarkMotif", "heritage"),
            highlights = highlights
        )

        val bitmap = withContext(Dispatchers.Default) {
            TripPostcardRenderer.render(
                tripTitle = tripTitle,
                city = city,
                dateRange = dateRange,
                spec = spec,
                resolution = resolution
            )
        }
        Result.success(bitmap)
    } catch (e: TimeoutCancellationException) {
        Result.failure(Exception("Visual postcard generation timed out after 45 seconds."))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e(TAG, "Trip visual card generation failed", e)
        Result.failure(e)
    }

    /**
     * Generates a calm, actionable women's safety verdict comparing the selected home route's
     * Green (Safe), Yellow (Caution), and Red (Unsafe) stretches plus nearby glowing family-safe zones.
     */
    suspend fun analyzeSafeHomeRoute(
        city: String,
        originLabel: String,
        destinationLabel: String,
        routeTitle: String,
        overallScore: Int,
        safePct: Int,
        cautionPct: Int,
        unsafePct: Int,
        glowingZoneNames: List<String>,
        redSegmentReasons: List<String>
    ): Result<String> = try {
        val prompt = """
            You are SafeHer Travel's Women's Commute Safety Advisor in India.
            Analyze this route home in $city:
            - From: $originLabel -> To: $destinationLabel
            - Selected Route: $routeTitle (Overall Safety Score: $overallScore/100)
            - Segment Breakdown: $safePct% Green (Safe), $cautionPct% Yellow (Caution), $unsafePct% Red (Unsafe)
            - Glowing Family-Safe Zones along path: ${glowingZoneNames.joinToString(", ").ifBlank { "Residential main arterial" }}
            - Flagged stretches: ${redSegmentReasons.joinToString("; ").ifBlank { "None flagged" }}

            Write a concise 3-bullet safety verdict (under 110 words):
            1. Clear recommendation (Take this route / Prefer safer alternative) and why.
            2. Which specific stretch needs extra awareness or well-lit main-road vigilance.
            3. Best nearby glowing family-safe haven to stop at if she feels uneasy, plus reminder of 112 / 1091.
        """.trimIndent()
        val response = withTimeout(45_000L) {
            standardFlashModel.generateContent(prompt)
        }
        val text = response.text?.trim()?.takeIf { it.isNotBlank() }
            ?: return Result.failure(IllegalStateException("Gemini returned an empty route verdict."))
        Result.success(text)
    } catch (e: TimeoutCancellationException) {
        Result.failure(Exception("Route safety verdict timed out. Please retry."))
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e(TAG, "Route safety analysis failed", e)
        Result.failure(e)
    }

    private companion object {
        const val TAG = "GeminiSafetyService"
        const val FREE_FLASH_MODEL = "gemini-3.8-flash"
    }
}
