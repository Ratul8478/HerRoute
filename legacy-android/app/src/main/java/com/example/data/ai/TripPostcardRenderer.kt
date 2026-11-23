package com.example.data.ai

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.core.graphics.createBitmap
import androidx.core.graphics.toColorInt
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

data class PostcardArtSpec(
    val tagline: String,
    val safetyMotto: String,
    val skyMood: String,
    val landmarkMotif: String,
    val highlights: List<String>
)

/**
 * Free, zero-billing editorial postcard renderer producing crisp 1K, 2K, or 4K
 * Warm Trust travel postcards directly on Android Canvas using Gemini-authored copy & mood.
 */
object TripPostcardRenderer {

    fun render(
        tripTitle: String,
        city: String,
        dateRange: String,
        spec: PostcardArtSpec,
        resolution: TripCardResolution
    ): Bitmap {
        val width = resolution.widthPx
        val height = resolution.heightPx
        val scale = width / 1024f

        val bitmap = createBitmap(width, height)
        val canvas = Canvas(bitmap)

        // 1. Layered Warm Trust atmospheric sky gradient based on Gemini skyMood
        val skyColors = when (spec.skyMood.lowercase()) {
            "terracotta_dawn" -> intArrayOf(
                "#3B1434".toColorInt(),
                "#8D354A".toColorInt(),
                "#D4653F".toColorInt(),
                "#F6C38E".toColorInt()
            )
            "plum_twilight" -> intArrayOf(
                "#240A20".toColorInt(),
                "#4A1942".toColorInt(),
                "#7D3456".toColorInt(),
                "#D98C6C".toColorInt()
            )
            "coastal_breeze" -> intArrayOf(
                "#2B193D".toColorInt(),
                "#543864".toColorInt(),
                "#C25B4A".toColorInt(),
                "#F4D4A7".toColorInt()
            )
            else -> intArrayOf( // golden_dusk
                "#33102E".toColorInt(),
                "#6B2748".toColorInt(),
                "#D4653F".toColorInt(),
                "#F8D9A8".toColorInt()
            )
        }

        val skyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, 0f, height * 0.85f,
                skyColors,
                floatArrayOf(0f, 0.36f, 0.72f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), skyPaint)

        // 2. Glowing golden sun / moon halo
        val sunX = width * 0.78f
        val sunY = height * 0.30f
        val sunGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                sunX, sunY, 175f * scale,
                intArrayOf(
                    Color.argb(180, 255, 232, 184),
                    Color.argb(70, 244, 166, 108),
                    Color.TRANSPARENT
                ),
                floatArrayOf(0f, 0.55f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawCircle(sunX, sunY, 175f * scale, sunGlowPaint)

        val sunCorePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FFF2D1".toColorInt()
        }
        canvas.drawCircle(sunX, sunY, 52f * scale, sunCorePaint)

        // 3. Subtle starfield / warm firefly sparks in upper sky
        val sparkPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(135, 255, 244, 224)
        }
        val sparkCoords = listOf(
            0.12f to 0.14f, 0.24f to 0.10f, 0.39f to 0.16f, 0.55f to 0.11f,
            0.66f to 0.18f, 0.88f to 0.15f, 0.92f to 0.26f, 0.48f to 0.23f
        )
        sparkCoords.forEachIndexed { idx, (fx, fy) ->
            val r = (if (idx % 2 == 0) 2.8f else 1.8f) * scale
            canvas.drawCircle(width * fx, height * fy, r, sparkPaint)
        }

        // 4. Distant soft hills layer
        val farHillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(120, 74, 25, 66)
        }
        val farPath = Path().apply {
            moveTo(0f, height * 0.72f)
            cubicTo(width * 0.22f, height * 0.56f, width * 0.45f, height * 0.68f, width * 0.68f, height * 0.59f)
            cubicTo(width * 0.82f, height * 0.54f, width * 0.92f, height * 0.62f, width.toFloat(), height * 0.60f)
            lineTo(width.toFloat(), height.toFloat())
            lineTo(0f, height.toFloat())
            close()
        }
        canvas.drawPath(farPath, farHillPaint)

        // 5. City-specific Indian architectural skyline silhouette
        drawCitySilhouette(canvas, width.toFloat(), height.toFloat(), scale, spec.landmarkMotif, city)

        // 6. Hanging warm editorial lanterns along top right
        drawLantern(canvas, width * 0.86f, height * 0.08f, 44f * scale, scale)
        drawLantern(canvas, width * 0.92f, height * 0.08f, 70f * scale, scale)

        // 7. Soft dark plum scrim on left for razor-sharp editorial typography
        val scrimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, width * 0.68f, 0f,
                intArrayOf(
                    Color.argb(205, 36, 10, 32),
                    Color.argb(140, 56, 18, 50),
                    Color.TRANSPARENT
                ),
                floatArrayOf(0f, 0.65f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), scrimPaint)

        // 8. Cream editorial double border frame
        val outerBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            color = Color.argb(150, 250, 246, 241)
            strokeWidth = 2.4f * scale
        }
        val pad = 22f * scale
        canvas.drawRoundRect(
            RectF(pad, pad, width - pad, height - pad),
            18f * scale, 18f * scale, outerBorder
        )

        val innerBorder = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            color = Color.argb(85, 255, 211, 196)
            strokeWidth = 1.2f * scale
        }
        val pad2 = 30f * scale
        canvas.drawRoundRect(
            RectF(pad2, pad2, width - pad2, height - pad2),
            14f * scale, 14f * scale, innerBorder
        )

        // 9. Editorial typography block
        val leftX = 56f * scale

        // Top badge pill: SAFEHER TRAVEL • CITY
        val badgeText = "SAFEHER TRAVEL  •  ${city.uppercase()}"
        val badgeTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FAF6F1".toColorInt()
            textSize = 15f * scale
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            letterSpacing = 0.12f
        }
        val badgeW = badgeTextPaint.measureText(badgeText) + 34f * scale
        val badgeRect = RectF(leftX, 54f * scale, leftX + badgeW, 88f * scale)
        val badgeBg = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(215, 212, 101, 63)
        }
        canvas.drawRoundRect(badgeRect, 18f * scale, 18f * scale, badgeBg)
        canvas.drawText(badgeText, leftX + 17f * scale, 76f * scale, badgeTextPaint)

        // Resolution tag top-right
        val resLabel = "${resolution.label} POSTCARD"
        val resPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(200, 250, 246, 241)
            textSize = 13f * scale
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(resLabel, width - 54f * scale, 75f * scale, resPaint)

        // Main Serif Title (auto-wrapped up to 2 lines)
        val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FAF6F1".toColorInt()
            textSize = 52f * scale
            typeface = Typeface.create(Typeface.SERIF, Typeface.BOLD)
        }
        val titleLines = wrapText(tripTitle.ifBlank { "$city Solo Journey" }, titlePaint, width * 0.56f, 2)
        var cursorY = 160f * scale
        titleLines.forEach { line ->
            canvas.drawText(line, leftX, cursorY, titlePaint)
            cursorY += 60f * scale
        }

        // Date Range
        val datePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FFD3C4".toColorInt()
            textSize = 20f * scale
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        canvas.drawText(dateRange, leftX, cursorY + 4f * scale, datePaint)
        cursorY += 42f * scale

        // Gemini-authored poetic tagline
        val tagPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(235, 250, 246, 241)
            textSize = 22f * scale
            typeface = Typeface.create(Typeface.SERIF, Typeface.ITALIC)
        }
        val tagLines = wrapText("\"${spec.tagline}\"", tagPaint, width * 0.54f, 2)
        tagLines.forEach { line ->
            canvas.drawText(line, leftX, cursorY, tagPaint)
            cursorY += 30f * scale
        }

        // Highlights chips along lower left
        val chipY = height - 134f * scale
        var chipX = leftX
        val chipTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FAF6F1".toColorInt()
            textSize = 14.5f * scale
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        val chipBg = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(150, 74, 25, 66)
        }
        val chipStroke = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            color = Color.argb(130, 255, 211, 196)
            strokeWidth = 1.2f * scale
        }
        spec.highlights.take(3).forEach { item ->
            val label = "✦ ${item.take(22)}"
            val w = chipTextPaint.measureText(label) + 26f * scale
            if (chipX + w < width - 54f * scale) {
                val rect = RectF(chipX, chipY, chipX + w, chipY + 34f * scale)
                canvas.drawRoundRect(rect, 17f * scale, 17f * scale, chipBg)
                canvas.drawRoundRect(rect, 17f * scale, 17f * scale, chipStroke)
                canvas.drawText(label, chipX + 13f * scale, chipY + 22f * scale, chipTextPaint)
                chipX += w + 10f * scale
            }
        }

        // Bottom Safety Motto Bar
        val footerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(225, 255, 224, 200)
            textSize = 16f * scale
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
        }
        canvas.drawText(
            "✓ ${spec.safetyMotto.take(66)}",
            leftX,
            height - 56f * scale,
            footerPaint
        )

        return bitmap
    }

    private fun drawCitySilhouette(
        canvas: Canvas,
        width: Float,
        height: Float,
        scale: Float,
        motif: String,
        city: String
    ) {
        val basePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#2E0E29".toColorInt()
        }
        val windowGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(185, 255, 218, 152)
        }

        val groundY = height * 0.80f
        canvas.drawRect(0f, groundY, width, height, basePaint)

        val resolvedMotif = when {
            motif.contains("jaipur", true) || city.contains("jaipur", true) || city.contains("udaipur", true) -> "jaipur"
            motif.contains("mumbai", true) || city.contains("mumbai", true) -> "mumbai"
            motif.contains("goa", true) || city.contains("goa", true) || city.contains("kochi", true) -> "coastal"
            motif.contains("delhi", true) || city.contains("delhi", true) -> "delhi"
            else -> "heritage"
        }

        when (resolvedMotif) {
            "jaipur" -> {
                // Stylized Hawa Mahal / Rajasthani jharokha domes on the right half
                val startX = width * 0.56f
                val palaceRect = RectF(startX, height * 0.54f, width * 0.94f, groundY)
                canvas.drawRect(palaceRect, basePaint)
                // Stepped chhatri domes
                val domeXs = listOf(0.62f, 0.70f, 0.78f, 0.86f)
                domeXs.forEachIndexed { i, fx ->
                    val cx = width * fx
                    val topOffset = if (i == 1 || i == 2) 0.45f else 0.49f
                    canvas.drawCircle(cx, height * topOffset, 26f * scale, basePaint)
                    canvas.drawRect(cx - 24f * scale, height * topOffset, cx + 24f * scale, height * 0.56f, basePaint)
                    // Glowing arched windows
                    canvas.drawRoundRect(
                        RectF(cx - 7f * scale, height * 0.60f, cx + 7f * scale, height * 0.67f),
                        6f * scale, 6f * scale, windowGlowPaint
                    )
                    canvas.drawRoundRect(
                        RectF(cx - 7f * scale, height * 0.70f, cx + 7f * scale, height * 0.76f),
                        6f * scale, 6f * scale, windowGlowPaint
                    )
                }
            }
            "mumbai" -> {
                // Gateway arch + modern skyline silhouettes
                val archX = width * 0.74f
                canvas.drawRect(archX - 78f * scale, height * 0.52f, archX + 78f * scale, groundY, basePaint)
                // Central arch cutout glow
                val archCutout = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.argb(170, 244, 179, 128)
                }
                canvas.drawRoundRect(
                    RectF(archX - 28f * scale, height * 0.62f, archX + 28f * scale, groundY),
                    28f * scale, 28f * scale, archCutout
                )
                // Side minarets
                canvas.drawRect(archX - 88f * scale, height * 0.46f, archX - 66f * scale, groundY, basePaint)
                canvas.drawRect(archX + 66f * scale, height * 0.46f, archX + 88f * scale, groundY, basePaint)
                // Coastal reflection shimmer
                val shimmer = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.argb(85, 255, 212, 160)
                    strokeWidth = 3f * scale
                }
                for (i in 0..4) {
                    val ry = groundY + (18f + i * 14f) * scale
                    canvas.drawLine(width * 0.62f + i * 12f * scale, ry, width * 0.90f - i * 10f * scale, ry, shimmer)
                }
            }
            "coastal" -> {
                // Palm tree silhouettes curving over warm sea horizon
                drawPalmTree(canvas, width * 0.66f, groundY, 170f * scale, -18f * scale, basePaint)
                drawPalmTree(canvas, width * 0.86f, groundY, 200f * scale, 22f * scale, basePaint)
            }
            "delhi" -> {
                // India Gate inspired monumental arch & domes
                val cx = width * 0.76f
                canvas.drawRect(cx - 72f * scale, height * 0.44f, cx + 72f * scale, groundY, basePaint)
                canvas.drawRect(cx - 84f * scale, height * 0.41f, cx + 84f * scale, height * 0.45f, basePaint)
                val innerArch = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = Color.argb(175, 236, 152, 112)
                }
                canvas.drawRoundRect(
                    RectF(cx - 26f * scale, height * 0.56f, cx + 26f * scale, groundY),
                    26f * scale, 26f * scale, innerArch
                )
            }
            else -> {
                // Modern garden & heritage skyline (Bengaluru, Pune, etc.)
                val buildings = listOf(
                    Triple(0.58f, 0.56f, 0.65f),
                    Triple(0.66f, 0.48f, 0.74f),
                    Triple(0.75f, 0.52f, 0.84f),
                    Triple(0.85f, 0.46f, 0.94f)
                )
                buildings.forEach { (l, t, r) ->
                    canvas.drawRoundRect(
                        RectF(width * l, height * t, width * r, groundY + 6f * scale),
                        8f * scale, 8f * scale, basePaint
                    )
                    // Warm lit windows
                    val wx = width * ((l + r) / 2f)
                    canvas.drawCircle(wx, height * (t + 0.08f), 5f * scale, windowGlowPaint)
                    canvas.drawCircle(wx, height * (t + 0.15f), 5f * scale, windowGlowPaint)
                }
            }
        }
    }

    private fun drawPalmTree(
        canvas: Canvas,
        baseX: Float,
        baseY: Float,
        trunkHeight: Float,
        curveOffset: Float,
        paint: Paint
    ) {
        val stroke = Paint(paint).apply {
            style = Paint.Style.STROKE
            strokeWidth = trunkHeight * 0.075f
            strokeCap = Paint.Cap.ROUND
        }
        val topX = baseX + curveOffset
        val topY = baseY - trunkHeight
        val trunk = Path().apply {
            moveTo(baseX, baseY)
            quadTo(baseX + curveOffset * 0.3f, baseY - trunkHeight * 0.5f, topX, topY)
        }
        canvas.drawPath(trunk, stroke)

        val frondStroke = Paint(paint).apply {
            style = Paint.Style.STROKE
            strokeWidth = trunkHeight * 0.045f
            strokeCap = Paint.Cap.ROUND
        }
        for (angleDeg in listOf(-155, -125, -75, -35, 10, 45)) {
            val rad = angleDeg * PI / 180.0
            val len = trunkHeight * 0.46f
            val endX = topX + (cos(rad) * len).toFloat()
            val endY = topY + (sin(rad) * len).toFloat() + len * 0.25f
            val frond = Path().apply {
                moveTo(topX, topY)
                quadTo(topX + (cos(rad) * len * 0.5f).toFloat(), topY + (sin(rad) * len * 0.5f).toFloat(), endX, endY)
            }
            canvas.drawPath(frond, frondStroke)
        }
    }

    private fun drawLantern(canvas: Canvas, x: Float, topY: Float, cordLen: Float, scale: Float) {
        val cordPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.argb(140, 255, 224, 196)
            strokeWidth = 1.6f * scale
        }
        val bodyTop = topY + cordLen
        canvas.drawLine(x, topY, x, bodyTop, cordPaint)

        val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                x, bodyTop + 14f * scale, 28f * scale,
                intArrayOf(Color.argb(180, 255, 214, 138), Color.TRANSPARENT),
                floatArrayOf(0f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawCircle(x, bodyTop + 14f * scale, 28f * scale, glowPaint)

        val bodyPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = "#FFD996".toColorInt()
        }
        canvas.drawRoundRect(
            RectF(x - 8f * scale, bodyTop, x + 8f * scale, bodyTop + 26f * scale),
            7f * scale, 7f * scale, bodyPaint
        )
    }

    private fun wrapText(text: String, paint: Paint, maxWidth: Float, maxLines: Int): List<String> {
        val words = text.trim().split(Regex("\\s+"))
        val lines = mutableListOf<String>()
        var current = StringBuilder()

        for (word in words) {
            val candidate = if (current.isEmpty()) word else "$current $word"
            if (paint.measureText(candidate) <= maxWidth) {
                current = StringBuilder(candidate)
            } else {
                if (current.isNotEmpty()) {
                    lines.add(current.toString())
                    if (lines.size == maxLines) return lines
                }
                current = StringBuilder(word)
            }
        }
        if (current.isNotEmpty() && lines.size < maxLines) {
            lines.add(current.toString())
        }
        return lines
    }
}
