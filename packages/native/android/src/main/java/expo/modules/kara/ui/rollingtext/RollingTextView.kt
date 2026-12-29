package expo.modules.kara.ui.rollingtext

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import expo.modules.kara.ui.text.RollSpringRecord
import expo.modules.kara.ui.text.RollingCharacters
import expo.modules.kara.ui.text.rememberHalfLeading
import expo.modules.kara.ui.text.rememberReactTypeface
import expo.modules.kara.ui.text.tabularTextStyle
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.views.ComposableScope
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.ExpoComposeView
import expo.modules.ui.composeOrNull

data class RollingTextProps(
  val text: MutableState<String> = mutableStateOf(""),
  val value: MutableState<Double> = mutableStateOf(0.0),
  val fontFamily: MutableState<String?> = mutableStateOf(null),
  val fontWeight: MutableState<String?> = mutableStateOf(null),
  val fontSize: MutableState<Float> = mutableStateOf(16f),
  val lineHeight: MutableState<Float> = mutableStateOf(0f),
  val textColor: MutableState<Color?> = mutableStateOf(null),
  val strikethrough: MutableState<Boolean> = mutableStateOf(false),
  val animated: MutableState<Boolean> = mutableStateOf(true),
  val spring: MutableState<RollSpringRecord?> = mutableStateOf(null)
) : ComposeProps

/** The value the characters last rolled to: what tells a new `value` whether it grows or falls. */
private class SettledValue(var value: Double)

/**
 * A formatted string (a price, a total) whose characters roll when `value` changes: up while it grows, down while it
 * falls, the direction taken from `value`, not from the text. One `RollingDigit` per character, keyed by its position
 * from the end, over the glyph boxes of the whole string.
 *
 * The text it mounts with shows without animation, and so do a change of the text alone (same `value`) and any change
 * while `animated` is off (motion reduced, read in JS so `KaraProvider reduceMotion` counts too). It is laid over the
 * React Native text of the same string (`NativeTextFrame` in kara-components), in its typeface, size, tabular figures
 * and line box, at the frame's trailing edge. `strikethrough` is drawn per character, so the line breaks for the moment
 * a character rolls.
 */
@SuppressLint("ViewConstructor")
class RollingTextView(context: Context, appContext: AppContext) :
  ExpoComposeView<RollingTextProps>(context, appContext) {

  override val props = RollingTextProps()

  @Composable
  override fun ComposableScope.Content() {
    val text by props.text
    val value by props.value
    val fontFamily by props.fontFamily
    val fontWeight by props.fontWeight
    val fontSize by props.fontSize
    val lineHeight by props.lineHeight
    val textColor by props.textColor
    val strikethrough by props.strikethrough
    val animated by props.animated
    val spring by props.spring

    val settled = remember { SettledValue(value) }
    val rolls = animated && value != settled.value
    val countsDown = value < settled.value
    SideEffect { settled.value = value }

    val typeface = rememberReactTypeface(fontFamily, fontWeight)
    val contentColor = textColor.composeOrNull ?: LocalContentColor.current
    val style = remember(typeface, fontSize, contentColor, strikethrough) {
      tabularTextStyle(typeface, fontSize, contentColor, strikethrough)
    }
    val halfLeading = rememberHalfLeading(typeface, fontSize, lineHeight)

    RollingCharacters(text, style, halfLeading, countsDown = countsDown, rolls = rolls, roll = spring)
  }
}
