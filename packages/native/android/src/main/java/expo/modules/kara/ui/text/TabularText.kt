package expo.modules.kara.ui.text

import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.sp
import com.facebook.react.common.ReactConstants
import com.facebook.react.views.text.ReactTypefaceUtils
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import java.io.Serializable
import kotlin.math.ceil
import kotlin.math.roundToInt

/** How a rolling text or number moves to its next value: one of kara's spring tokens as JS resolves it (`springPhysics`). */
class RollSpringRecord(
  @Field val dampingRatio: Float = 0.85f,
  @Field val stiffness: Float = 304.6f
) : Record, Serializable

/**
 * The typeface React Native draws a text of the same style with, through React Native's own path
 * (`ReactTypefaceUtils.applyStyles`): the app's face by name, or the system face, at the numeric weight React Native was
 * given. A view laid over that text then matches it glyph for glyph.
 */
@Composable
internal fun rememberReactTypeface(fontFamily: String?, fontWeight: String?): Typeface {
  val assets = LocalContext.current.assets
  return remember(fontFamily, fontWeight, assets) {
    ReactTypefaceUtils.applyStyles(
      null,
      ReactConstants.UNSET,
      ReactTypefaceUtils.parseFontWeight(fontWeight),
      fontFamily,
      assets
    )
  }
}

/**
 * The text at its natural height, in tabular figures (`tnum`, React Native's `tabular-nums`), without font padding: the
 * line box React Native adds around it is `rememberHalfLeading`'s offset instead.
 */
internal fun tabularTextStyle(typeface: Typeface, fontSize: Float, color: Color, strikethrough: Boolean) = TextStyle(
  fontFamily = FontFamily(typeface),
  fontSize = fontSize.sp,
  color = color,
  fontFeatureSettings = "tnum",
  textDecoration = if (strikethrough) TextDecoration.LineThrough else null,
  platformStyle = PlatformTextStyle(includeFontPadding = false)
)

/**
 * How far React Native's `CustomLineHeightSpan` moves the text down inside a line of `lineHeight` sp: half the leading,
 * `ceil((lineHeight - (descent - ascent)) / 2)`, taken off the ascent of the same font metrics. Compose's own
 * `LineHeightStyle.Alignment.Center` keeps the whole ascent when the line is shorter than the font, which set the digits
 * several pixels below the text they cover.
 */
@Composable
internal fun rememberHalfLeading(typeface: Typeface, fontSize: Float, lineHeight: Float): Int {
  val density = LocalDensity.current
  return remember(typeface, fontSize, lineHeight, density) {
    if (lineHeight <= 0f) {
      return@remember 0
    }
    val metrics = Paint().apply {
      this.typeface = typeface
      textSize = with(density) { fontSize.sp.toPx() }
    }.fontMetricsInt
    val lineHeightPx = ceil(with(density) { lineHeight.sp.toPx() }).toInt()
    val leading = lineHeightPx - (metrics.descent - metrics.ascent)
    ceil(leading / 2.0f).toInt()
  }
}

/**
 * `text` drawn one character at a time over the glyph boxes of the whole run, measured in composition
 * (`rememberTextMeasurer`), so a text that gains or loses a character places every character in the same frame. The run
 * sits at the top trailing corner of the view, moved down by `halfLeading`; each character keeps its animation by its
 * position from the end, so the last digit stays the last digit when a leading one appears. Hidden from TalkBack: the
 * React Native frame under it carries the label.
 */
@Composable
internal fun RollingCharacters(
  text: String,
  style: TextStyle,
  halfLeading: Int,
  countsDown: Boolean,
  rolls: Boolean,
  roll: RollSpringRecord?
) {
  val textMeasurer = rememberTextMeasurer()
  val layout = remember(textMeasurer, text, style) {
    textMeasurer.measure(text, style, overflow = TextOverflow.Visible, softWrap = false, maxLines = 1)
  }
  val density = LocalDensity.current

  Box(
    modifier = Modifier
      .fillMaxSize()
      .offset { IntOffset(0, halfLeading) }
      .clearAndSetSemantics {},
    contentAlignment = Alignment.TopEnd
  ) {
    Box(
      modifier = Modifier.size(
        width = with(density) { layout.size.width.toDp() },
        height = with(density) { layout.size.height.toDp() }
      )
    ) {
      text.forEachIndexed { index, character ->
        val box = layout.getBoundingBox(index)
        key(text.length - index) {
          RollingDigit(
            character,
            style,
            countsDown = countsDown,
            rolls = rolls,
            roll = roll,
            modifier = Modifier
              .offset { IntOffset(box.left.roundToInt(), 0) }
              .width(with(density) { box.width.toDp() })
          )
        }
      }
    }
  }
}

/**
 * One character that slides to its next value: in from below and out at the top while the number grows, the other way
 * while it falls, on the given spring and clipped to its own box. Without `rolls` it switches in place.
 */
@Composable
internal fun RollingDigit(
  digit: Char,
  style: TextStyle,
  countsDown: Boolean,
  rolls: Boolean,
  roll: RollSpringRecord?,
  modifier: Modifier
) {
  val entry = if (countsDown) -1 else 1
  val dampingRatio = roll?.dampingRatio ?: 0.85f
  val stiffness = roll?.stiffness ?: 304.6f

  AnimatedContent(
    targetState = digit,
    transitionSpec = {
      if (rolls) {
        val motion = spring<IntOffset>(dampingRatio = dampingRatio, stiffness = stiffness)
        val fade = spring<Float>(stiffness = stiffness)
        (slideInVertically(motion) { height -> height * entry } + fadeIn(fade)) togetherWith
          (slideOutVertically(motion) { height -> -height * entry } + fadeOut(fade)) using SizeTransform(clip = true)
      } else {
        EnterTransition.None togetherWith ExitTransition.None using SizeTransform(clip = true)
      }
    },
    modifier = modifier,
    label = "rollingDigit"
  ) { value ->
    Text(
      value.toString(),
      style = style,
      textAlign = TextAlign.Center,
      softWrap = false,
      maxLines = 1,
      overflow = TextOverflow.Visible
    )
  }
}
