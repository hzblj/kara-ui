package expo.modules.kara.ui.rangeslider

import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.sign

/** No rounding at all: a continuous slider without a step. */
internal const val NO_FRACTION_DIGITS = -1

/**
 * The rules a range slider's values follow, in `Double`. Compose's `RangeSlider` only holds the thumbs' positions from
 * 0 to 1: a `Float` value of a large range came out as `20504.001953…`. A moved thumb snaps to the `step` grid counted
 * from `minimum`, keeps `minimumDistance` from the other thumb and is rounded to `fractionDigits`. The bounds need not
 * sit on the grid, and rounding never leaves them (it takes the nearer digit inside). The same rules as iOS's
 * `RangeSliderScale`: change both together.
 */
internal data class RangeSliderScale(
  val minimum: Double,
  val maximum: Double,
  val step: Double,
  val minimumDistance: Double,
  val fractionDigits: Int
) {
  /** A maximum below the minimum collapses the range onto the minimum instead of inverting it. */
  private val upperBound: Double
    get() = maxOf(maximum, minimum)

  private val span: Double
    get() = upperBound - minimum

  private val distance: Double
    get() = minimumDistance.coerceIn(0.0, span)

  /** Where a value sits between the bounds, from 0 to 1: what the slider holds. */
  fun position(value: Double): Float =
    if (span > 0) ((value - minimum) / span).toFloat() else 0f

  /** The value at a position of the slider, before snapping. */
  fun value(position: Float): Double = minimum + position * span

  fun movingLower(value: Double, range: RangeSliderRange): RangeSliderRange {
    val lower = rounded(clamp(snapped(value), minimum, maxOf(range.upper - distance, minimum)))
    return range.copy(lower = lower)
  }

  fun movingUpper(value: Double, range: RangeSliderRange): RangeSliderRange {
    val upper = rounded(clamp(snapped(value), minOf(range.lower + distance, upperBound), upperBound))
    return range.copy(upper = upper)
  }

  /** A range from outside (JavaScript, new bounds) brought within the bounds and apart by the minimum distance. */
  fun sanitized(range: RangeSliderRange): RangeSliderRange {
    val lower = rounded(clamp(range.lower, minimum, upperBound - distance))
    val upper = rounded(clamp(range.upper, minOf(lower + distance, upperBound), upperBound))
    return RangeSliderRange(lower, upper)
  }

  private fun snapped(value: Double): Double {
    if (step <= 0) {
      return value
    }

    return minimum + roundHalfAwayFromZero((value - minimum) / step) * step
  }

  private fun rounded(value: Double): Double {
    if (fractionDigits < 0) {
      return value
    }

    val factor = 10.0.pow(fractionDigits)
    val result = roundHalfAwayFromZero(value * factor) / factor

    return when {
      result > upperBound -> floor(value * factor) / factor
      result < minimum -> ceil(value * factor) / factor
      else -> result
    }
  }

  private fun clamp(value: Double, lower: Double, upper: Double): Double =
    value.coerceIn(lower, maxOf(lower, upper))

  /** Swift's `rounded()`: Kotlin's `round` rounds halves to even, which would snap differently from iOS. */
  private fun roundHalfAwayFromZero(value: Double): Double = sign(value) * floor(abs(value) + 0.5)
}
