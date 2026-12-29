import type {ReactNode} from 'react'

/** The two ends of a range. `lower` is never above `upper`. */
export type RangeSliderValue = {
  lower: number
  upper: number
}

/**
 * Two thumbs on one track, for a range such as a price filter: two system `UISlider` thumbs over kara's own track on
 * iOS (Liquid Glass on iOS 26), Material 3's `RangeSlider` on Android, tinted `fill.accent.primary`. It needs no
 * `Screen` or `Island`: iOS is a plain view, Android brings its own host. Inside one it joins that host. It takes the
 * width it is given. Values are kept in double precision and snapped to `step`, so a large range reports exact numbers.
 * While a thumb is held it ignores `value`, and a late `value` it reported itself does not move it back, so fields
 * typed into can drive it without fighting the finger.
 */
export type RangeSliderProps = {
  /** Stops the user moving the thumbs, and dims the slider. */
  disabled?: boolean
  /**
   * The digits a value is rounded to. As many as `step` has by default (`1` rounds to whole numbers, `0.25` to two
   * digits); without a step nothing is rounded.
   */
  fractionDigits?: number
  /** What VoiceOver calls the lower thumb, such as `Minimum price`. iOS only: TalkBack reads Material's own label. */
  lowerAccessibilityLabel?: string
  /** The upper end. `1` by default. */
  max?: number
  /** The lower end. `0` by default. */
  min?: number
  /** How close the thumbs may come. One `step` by default, none without a step. */
  minimumDistance?: number
  /** Called with both values as a thumb moves, once per change. */
  onValueChange?: (value: RangeSliderValue) => void
  /**
   * Called once with the final values when the user lets go of a thumb (or a screen reader adjusts one): where a
   * filter applies, rather than at every step of the drag.
   */
  onValueChangeEnd?: (value: RangeSliderValue) => void
  /** The increment a thumb snaps to, counted from `min`; leave it unset for a continuous slider. Never drawn as ticks. */
  step?: number
  /** Test identifier, forwarded to the native view. */
  testID?: string
  /** What VoiceOver calls the upper thumb, such as `Maximum price`. iOS only: TalkBack reads Material's own label. */
  upperAccessibilityLabel?: string
  /**
   * Both ends, between `min` and `max`. Controlled: pass back what `onValueChange` reports. A value outside the bounds
   * or closer than `minimumDistance` is brought within them.
   */
  value: RangeSliderValue
}

export type RangeSliderComponent = (props: RangeSliderProps) => ReactNode
