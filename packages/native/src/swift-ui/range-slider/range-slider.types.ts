import type {ColorValue, StyleProp, ViewStyle} from 'react-native'

import type {RangeSliderSelection, RangeSliderValue} from '../../range-slider-selection'

export type RangeSliderProps = {
  /** The track between the thumbs. The view's tint when unset. */
  activeTrackColor?: ColorValue
  /** Stops both thumbs tracking; UIKit dims them. The track keeps the colours it is given. */
  disabled?: boolean
  /** The digits a moved value is rounded to. As many as `step` has when unset; no step rounds nothing. */
  fractionDigits?: number
  /** The track outside the thumbs. `systemFill` when unset. */
  inactiveTrackColor?: ColorValue
  /** VoiceOver's label for the lower thumb. */
  lowerAccessibilityLabel?: string
  maximumValue: number
  /** How close the thumbs may come. `step` when unset. */
  minimumDistance?: number
  minimumValue: number
  /** Every move of a thumb that changes a value, after the selection holds it. */
  onValueChange?: (value: RangeSliderValue) => void
  /** The release of a thumb, or a VoiceOver adjustment, with the final values. */
  onValueChangeFinished?: (value: RangeSliderValue) => void
  /** The values, from `useRangeSliderSelection`. */
  selection: RangeSliderSelection
  /** The grid a moved thumb snaps to, counted from `minimumValue`. Continuous when unset. */
  step?: number
  /** The view takes its size from layout: give it a width and a height (44 pt fits the system thumb's touch target). */
  style?: StyleProp<ViewStyle>
  testID?: string
  /** The thumbs. The system's when unset: white, or Liquid Glass on iOS 26. */
  thumbColor?: ColorValue
  /** VoiceOver's label for the upper thumb. */
  upperAccessibilityLabel?: string
}
