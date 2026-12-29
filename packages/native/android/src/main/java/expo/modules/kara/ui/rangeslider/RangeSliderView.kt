package expo.modules.kara.ui.rangeslider

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.RangeSlider
import androidx.compose.material3.SliderDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color as ComposeColor
import androidx.compose.ui.platform.LocalView
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ComposableScope
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.ExpoComposeView
import expo.modules.ui.applyTestTag
import expo.modules.ui.composeOrNull
import java.io.Serializable

data class RangeSliderProps(
  /** The values, shared with JavaScript; nothing is drawn without one. */
  val selection: MutableState<RangeSliderSelection?> = mutableStateOf(null),
  val minimumValue: MutableState<Double> = mutableStateOf(0.0),
  val maximumValue: MutableState<Double> = mutableStateOf(1.0),
  /** The grid a moved thumb snaps to; 0 for none. */
  val step: MutableState<Double> = mutableStateOf(0.0),
  /** How close the thumbs may come. */
  val minimumDistance: MutableState<Double> = mutableStateOf(0.0),
  /** The digits a value is rounded to; `NO_FRACTION_DIGITS` for none. */
  val fractionDigits: MutableState<Int> = mutableStateOf(NO_FRACTION_DIGITS),
  val disabled: MutableState<Boolean> = mutableStateOf(false),
  /** Material's own colours where unset. */
  val activeTrackColor: MutableState<Color?> = mutableStateOf(null),
  val inactiveTrackColor: MutableState<Color?> = mutableStateOf(null),
  val thumbColor: MutableState<Color?> = mutableStateOf(null),
  /** The slider's test tag, as a resource id: a Compose view in a host has no view of its own for `testID`. */
  val sliderTestID: MutableState<String?> = mutableStateOf(null)
) : ComposeProps

open class RangeSliderValueEvent(
  @Field open val lower: Double = 0.0,
  @Field open val upper: Double = 0.0
) : Record, Serializable

/**
 * Material 3's `RangeSlider` over a `RangeSliderSelection`, inside a Compose host. It is kept continuous over 0…1:
 * Material's `steps` would draw a tick for every value of a large range, so the view snaps to `step` itself
 * (`RangeSliderScale`). A drag writes the selection and sends `onValueChange`, the release `onValueChangeFinished`; a
 * range that breaks the bounds is brought within them and written back without an event. Once a thumb moves, the
 * parent may not intercept the touch, so a scroll view around it does not take the drag.
 */
@SuppressLint("ViewConstructor")
class RangeSliderView(context: Context, appContext: AppContext) :
  ExpoComposeView<RangeSliderProps>(context, appContext) {

  override val props = RangeSliderProps()
  internal val onValueChange by EventDispatcher<RangeSliderValueEvent>()
  internal val onValueChangeFinished by EventDispatcher<RangeSliderValueEvent>()

  @Composable
  override fun ComposableScope.Content() {
    val selection by props.selection
    val minimum by props.minimumValue
    val maximum by props.maximumValue
    val step by props.step
    val minimumDistance by props.minimumDistance
    val fractionDigits by props.fractionDigits
    val disabled by props.disabled
    val activeTrackColor by props.activeTrackColor
    val inactiveTrackColor by props.inactiveTrackColor
    val thumbColor by props.thumbColor
    val sliderTestID by props.sliderTestID

    val currentSelection = selection ?: return
    val hostView = LocalView.current
    val scale = RangeSliderScale(minimum, maximum, maxOf(step, 0.0), maxOf(minimumDistance, 0.0), fractionDigits)
    val stored = currentSelection.range
    val range = scale.sanitized(stored)
    var isDragging by remember { mutableStateOf(false) }

    LaunchedEffect(range, stored) {
      if (!isDragging && range != stored) {
        currentSelection.range = range
      }
    }

    val positions = scale.position(range.lower)..scale.position(range.upper)

    RangeSlider(
      value = positions,
      onValueChange = { next ->
        if (!isDragging) {
          isDragging = true
          hostView.parent?.requestDisallowInterceptTouchEvent(true)
        }

        // Material reports both ends; the one that moved is the thumb being dragged.
        val current = currentSelection.range
        val moved =
          if (next.start != positions.start) {
            scale.movingLower(scale.value(next.start), current)
          } else {
            scale.movingUpper(scale.value(next.endInclusive), current)
          }

        if (moved != current) {
          currentSelection.range = moved
          this@RangeSliderView.onValueChange(moved.toEvent())
        }
      },
      onValueChangeFinished = {
        isDragging = false
        this@RangeSliderView.onValueChangeFinished(currentSelection.range.toEvent())
      },
      enabled = !disabled,
      valueRange = 0f..1f,
      colors = SliderDefaults.colors(
        thumbColor = thumbColor.composeOrNull ?: ComposeColor.Unspecified,
        activeTrackColor = activeTrackColor.composeOrNull ?: ComposeColor.Unspecified,
        inactiveTrackColor = inactiveTrackColor.composeOrNull ?: ComposeColor.Unspecified
      ),
      modifier = Modifier.fillMaxWidth().applyTestTag(sliderTestID)
    )
  }

  private fun RangeSliderRange.toEvent() = RangeSliderValueEvent(lower, upper)
}
