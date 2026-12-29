import Foundation

/**
 * The rules a range slider's values follow, in `Double`. The sliders only hold the thumbs' positions from 0 to 1: a
 * `Float` value of a large range came out as `20504.001953…`. A moved thumb snaps to the `step` grid counted from
 * `minimum`, keeps `minimumDistance` from the other thumb and is rounded to `fractionDigits`. The bounds need not sit on
 * the grid, and rounding never leaves them (it takes the nearer digit inside). The same rules as Android's
 * `RangeSliderScale`: change both together.
 */
struct RangeSliderScale: Equatable {
  /// No rounding at all: a continuous slider without a step.
  static let noFractionDigits = -1

  var minimum: Double = 0
  var maximum: Double = 1
  var step: Double = 0
  var minimumDistance: Double = 0
  var fractionDigits: Int = noFractionDigits

  /// A maximum below the minimum collapses the range onto the minimum instead of inverting it.
  private var upperBound: Double {
    max(maximum, minimum)
  }

  private var span: Double {
    upperBound - minimum
  }

  private var distance: Double {
    min(max(minimumDistance, 0), span)
  }

  /// Where a value sits between the bounds, from 0 to 1: what a slider holds.
  func position(of value: Double) -> Float {
    guard span > 0 else {
      return 0
    }

    return Float((value - minimum) / span)
  }

  /// The value at a slider's position, before snapping.
  func value(at position: Float) -> Double {
    minimum + Double(position) * span
  }

  func movingLower(to value: Double, in range: RangeSliderRange) -> RangeSliderRange {
    let lower = rounded(clamp(snapped(value), minimum, max(range.upper - distance, minimum)))
    return RangeSliderRange(lower: lower, upper: range.upper)
  }

  func movingUpper(to value: Double, in range: RangeSliderRange) -> RangeSliderRange {
    let upper = rounded(clamp(snapped(value), min(range.lower + distance, upperBound), upperBound))
    return RangeSliderRange(lower: range.lower, upper: upper)
  }

  /// The upper thumb is at the maximum with the lower one against it: only the lower one can move.
  func isLowerBlockedAtMaximum(_ range: RangeSliderRange) -> Bool {
    range.upper >= upperBound && range.lower >= range.upper - distance
  }

  /// The lower thumb is at the minimum with the upper one against it: only the upper one can move.
  func isUpperBlockedAtMinimum(_ range: RangeSliderRange) -> Bool {
    range.lower <= minimum && range.upper <= range.lower + distance
  }

  /// A range from outside (JavaScript, new bounds) brought within the bounds and apart by the minimum distance.
  func sanitized(_ range: RangeSliderRange) -> RangeSliderRange {
    let lower = rounded(clamp(range.lower, minimum, upperBound - distance))
    let upper = rounded(clamp(range.upper, min(lower + distance, upperBound), upperBound))
    return RangeSliderRange(lower: lower, upper: upper)
  }

  private static let formatter: NumberFormatter = {
    let formatter = NumberFormatter()
    formatter.numberStyle = .decimal
    return formatter
  }()

  /// What VoiceOver reads for a thumb: the value in the user's locale, with the slider's digits.
  func format(_ value: Double) -> String {
    Self.formatter.maximumFractionDigits = fractionDigits >= 0 ? fractionDigits : 6
    return Self.formatter.string(from: NSNumber(value: value)) ?? String(value)
  }

  private func snapped(_ value: Double) -> Double {
    guard step > 0 else {
      return value
    }

    return minimum + ((value - minimum) / step).rounded() * step
  }

  private func rounded(_ value: Double) -> Double {
    guard fractionDigits >= 0 else {
      return value
    }

    let factor = pow(10, Double(fractionDigits))
    let result = (value * factor).rounded() / factor

    if result > upperBound {
      return (value * factor).rounded(.down) / factor
    }

    if result < minimum {
      return (value * factor).rounded(.up) / factor
    }

    return result
  }

  private func clamp(_ value: Double, _ lower: Double, _ upper: Double) -> Double {
    min(max(value, lower), max(lower, upper))
  }
}
