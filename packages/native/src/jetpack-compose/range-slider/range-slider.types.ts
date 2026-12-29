import type {ColorValue} from 'react-native'

import type {RangeSliderSelection, RangeSliderValue} from '../../range-slider-selection'

export type RangeSliderProps = {
  /** The track between the thumbs. Material's when unset. */
  activeTrackColor?: ColorValue
  /** Stops both thumbs and draws Material's disabled colours. */
  disabled?: boolean
  /** The digits a moved value is rounded to. As many as `step` has when unset; no step rounds nothing. */
  fractionDigits?: number
  /** The track outside the thumbs. Material's when unset. */
  inactiveTrackColor?: ColorValue
  maximumValue: number
  /** How close the thumbs may come. `step` when unset. */
  minimumDistance?: number
  minimumValue: number
  /** Every move of a thumb that changes a value, after the selection holds it. */
  onValueChange?: (value: RangeSliderValue) => void
  /** The release of a thumb, or a TalkBack adjustment, with the final values. */
  onValueChangeFinished?: (value: RangeSliderValue) => void
  /** The values, from `useRangeSliderSelection`. */
  selection: RangeSliderSelection
  /** The grid a moved thumb snaps to, counted from `minimumValue`. Continuous when unset, and never drawn as ticks. */
  step?: number
  /** The slider's test tag, exposed as its resource id. */
  testID?: string
  /** The thumbs. Material's when unset. */
  thumbColor?: ColorValue
}
