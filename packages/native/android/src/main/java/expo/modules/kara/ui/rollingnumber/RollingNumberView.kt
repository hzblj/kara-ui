package expo.modules.kara.ui.rollingnumber

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.EaseOutCubic
import androidx.compose.animation.core.tween
import androidx.compose.material3.LocalContentColor
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import kotlin.math.roundToInt

data class RollingNumberProps(
  val value: MutableState<Int> = mutableStateOf(0),
  val countFrom: MutableState<Int?> = mutableStateOf(null),
  val countDuration: MutableState<Int> = mutableStateOf(0),
  val fontFamily: MutableState<String?> = mutableStateOf(null),
  val fontWeight: MutableState<String?> = mutableStateOf(null),
  val fontSize: MutableState<Float> = mutableStateOf(16f),
  val lineHeight: MutableState<Float> = mutableStateOf(0f),
  val textColor: MutableState<Color?> = mutableStateOf(null),
  val animated: MutableState<Boolean> = mutableStateOf(true),
  val spring: MutableState<RollSpringRecord?> = mutableStateOf(null)
) : ComposeProps

/**
 * An integer that counts to `value` natively and rolls each changed digit, up while the number grows. On mount it counts
 * from `countFrom` over `countDuration` ms (ease-out cubic); a later `value` counts from the number on screen. The count
 * is an `Animatable`, so JS renders nothing while it counts. With `animated` off (motion reduced) it shows `value` at
 * once.
 *
 * Like `RollingTextView` it draws at the trailing edge of the React Native text it is laid over, the widest number it
 * shows, so the ones digit never moves and a new leading digit appears in its own place.
 */
@SuppressLint("ViewConstructor")
class RollingNumberView(context: Context, appContext: AppContext) :
  ExpoComposeView<RollingNumberProps>(context, appContext) {

  override val props = RollingNumberProps()

  @Composable
  override fun ComposableScope.Content() {
    val value by props.value
    val countDuration by props.countDuration
    val fontFamily by props.fontFamily
    val fontWeight by props.fontWeight
    val fontSize by props.fontSize
    val lineHeight by props.lineHeight
    val textColor by props.textColor
    val animated by props.animated
    val spring by props.spring

    val counter = remember { Animatable((props.countFrom.value ?: value).toFloat()) }
    var countsDown by remember { mutableStateOf(false) }

    LaunchedEffect(value, animated) {
      countsDown = value < counter.value
      if (animated) {
        counter.animateTo(value.toFloat(), tween(countDuration, easing = EaseOutCubic))
      } else {
        counter.snapTo(value.toFloat())
      }
    }

    val number = counter.value.roundToInt().toString()
    val typeface = rememberReactTypeface(fontFamily, fontWeight)
    val contentColor = textColor.composeOrNull ?: LocalContentColor.current
    val style = remember(typeface, fontSize, contentColor) {
      tabularTextStyle(typeface, fontSize, contentColor, strikethrough = false)
    }
    val halfLeading = rememberHalfLeading(typeface, fontSize, lineHeight)

    RollingCharacters(number, style, halfLeading, countsDown = countsDown, rolls = animated, roll = spring)
  }
}
