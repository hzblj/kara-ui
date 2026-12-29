package expo.modules.kara.ui.rangeslider

import androidx.compose.runtime.mutableStateOf
import expo.modules.kotlin.sharedobjects.SharedObject

/** A range slider's two values. */
data class RangeSliderRange(val lower: Double, val upper: Double)

/**
 * The values of a `RangeSliderView`, shared with JavaScript. A drag writes them here before it sends `onValueChange`,
 * so JavaScript reads `lower` / `upper` without waiting for a render, and a write from JavaScript moves the thumbs with
 * no React commit and no echo of the view's own values. Compose state, so the view recomposes on a write from any
 * thread.
 */
class RangeSliderSelection(lower: Double, upper: Double) : SharedObject() {
  private val state = mutableStateOf(RangeSliderRange(lower, upper))

  var range: RangeSliderRange
    get() = state.value
    set(newRange) {
      state.value = newRange
    }
}
