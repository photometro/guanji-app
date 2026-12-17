package com.guanji.app

import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * App-owned shadow candidate for the ordinary card family.
 *
 * The candidate is enabled only in the isolated vc4Probe build type. Normal debug/release
 * builds continue to use the existing platform elevation shadow until the cross-device
 * comparison is signed off. No OEM, model, API, density, or screen-size branching is used.
 */
internal fun Modifier.nativeCardShadow(cornerRadius: Dp): Modifier {
    if (!BuildConfig.VC4_SHADOW_CANDIDATE) {
        return shadow(2.dp, RoundedCornerShape(cornerRadius), clip = false)
    }

    return drawBehind {
        val radiusPx = cornerRadius.toPx()
        // VC4 R4 edge scans showed the Meizu 21 reference is symmetric at the straight
        // top/side edges. The previous 0.5dp downward shift under-rendered the top contour.
        val verticalOffsetPx = 0.dp.toPx()

        // The fixed profile approximates the M21 post-VC3 2dp-card reference. Each expanded
        // rounded rectangle is a deterministic alpha band; drawing outer-to-inner composes the
        // bands into a soft contour without delegating blur/elevation to the platform renderer.
        val outermost = 4.0
        val step = 0.25
        val halfStep = step / 2.0
        var spread = outermost
        while (spread >= step) {
            val outsideAlpha = targetCardShadowAlpha(spread + halfStep)
            val insideAlpha = targetCardShadowAlpha(spread - halfStep)
            val bandAlpha = ((insideAlpha - outsideAlpha) / (1.0 - outsideAlpha))
                .coerceIn(0.0, 1.0)
                .toFloat()
            val spreadPx = spread.dp.toPx()

            drawRoundRect(
                color = Color.Black.copy(alpha = bandAlpha),
                topLeft = Offset(-spreadPx, verticalOffsetPx - spreadPx),
                size = Size(size.width + 2f * spreadPx, size.height + 2f * spreadPx),
                cornerRadius = CornerRadius(radiusPx + spreadPx, radiusPx + spreadPx),
            )
            spread -= step
        }
    }
}

private fun targetCardShadowAlpha(distanceDp: Double): Double =
    CARD_SHADOW_ALPHA_PROFILE.let { profile ->
        val distance = distanceDp.coerceAtLeast(0.0)
        if (distance <= profile.first().first) return@let profile.first().second
        for (index in 0 until profile.lastIndex) {
            val (startDp, startAlpha) = profile[index]
            val (endDp, endAlpha) = profile[index + 1]
            if (distance <= endDp) {
                val fraction = (distance - startDp) / (endDp - startDp)
                return@let startAlpha + (endAlpha - startAlpha) * fraction
            }
        }
        profile.last().second
    }

private val CARD_SHADOW_ALPHA_PROFILE = listOf(
    0.0 to 0.055,
    0.25 to 0.045,
    0.5 to 0.035,
    1.0 to 0.017,
    1.5 to 0.016,
    2.0 to 0.008,
    2.5 to 0.005,
    3.0 to 0.002,
    4.0 to 0.0,
)

/**
 * VC4 candidate for the native record-details Sheet only.
 *
 * Normal debug/release variants retain the existing Compose elevation shadow. The isolated
 * vc4Probe variant uses an app-owned alpha profile measured from the Meizu 21 Native reference.
 * It intentionally has no OEM/API/density/screen-size branches and does not affect layout bounds.
 */
internal fun Modifier.nativeRecordDetailsSheetShadow(cornerRadius: Dp): Modifier {
    if (!BuildConfig.VC4_SHADOW_CANDIDATE) {
        return shadow(18.dp, RoundedCornerShape(cornerRadius), clip = false)
    }

    return drawBehind {
        val radiusPx = cornerRadius.toPx()
        // The current reusable evidence is strongest on the straight side edge. Top/bottom
        // samples are not sufficiently isolated from page content to justify directional bias,
        // so keep this candidate symmetric until same-state device captures prove otherwise.
        val verticalOffsetPx = 0.dp.toPx()
        val outermost = 9.0
        val step = 0.25
        val halfStep = step / 2.0
        var spread = outermost
        while (spread >= step) {
            val outsideAlpha = targetRecordDetailsSheetShadowAlpha(spread + halfStep)
            val insideAlpha = targetRecordDetailsSheetShadowAlpha(spread - halfStep)
            val bandAlpha = ((insideAlpha - outsideAlpha) / (1.0 - outsideAlpha))
                .coerceIn(0.0, 1.0)
                .toFloat()
            val spreadPx = spread.dp.toPx()

            drawRoundRect(
                color = Color.Black.copy(alpha = bandAlpha),
                topLeft = Offset(-spreadPx, verticalOffsetPx - spreadPx),
                size = Size(size.width + 2f * spreadPx, size.height + 2f * spreadPx),
                cornerRadius = CornerRadius(radiusPx + spreadPx, radiusPx + spreadPx),
            )
            spread -= step
        }
    }
}

private fun targetRecordDetailsSheetShadowAlpha(distanceDp: Double): Double =
    RECORD_DETAILS_SHEET_ALPHA_PROFILE.let { profile ->
        val distance = distanceDp.coerceAtLeast(0.0)
        if (distance <= profile.first().first) return@let profile.first().second
        for (index in 0 until profile.lastIndex) {
            val (startDp, startAlpha) = profile[index]
            val (endDp, endAlpha) = profile[index + 1]
            if (distance <= endDp) {
                val fraction = (distance - startDp) / (endDp - startDp)
                return@let startAlpha + (endAlpha - startAlpha) * fraction
            }
        }
        profile.last().second
    }

private val RECORD_DETAILS_SHEET_ALPHA_PROFILE = listOf(
    0.0 to 0.045,
    0.25 to 0.040,
    0.5 to 0.035,
    1.5 to 0.035,
    2.0 to 0.021,
    3.0 to 0.021,
    4.0 to 0.014,
    6.0 to 0.014,
    8.0 to 0.007,
    9.0 to 0.0,
)
