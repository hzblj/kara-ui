import {useCallback} from 'react'
import type {NativeSyntheticEvent} from 'react-native'

import {type RangeSliderValue, rangeSliderFractionDigits} from '../../range-slider-selection'
import {requireKaraView} from '../../require-view'
import {sharedObjectId} from '../../shared-object'
import type {RangeSliderProps} from './range-slider.types'

type RangeSliderEvent = NativeSyntheticEvent<RangeSliderValue>

type NativeRangeSliderProps = Omit<
  RangeSliderProps,
  'fractionDigits' | 'minimumDistance' | 'onValueChange' | 'onValueChangeFinished' | 'selection' | 'step' | 'testID'
> & {
  fractionDigits: number
  minimumDistance: number
  onValueChange: (event: RangeSliderEvent) => void
  onValueChangeFinished: (event: RangeSliderEvent) => void
  selection: number | null
  sliderTestID?: string
  step: number
}

const NativeRangeSlider = requireKaraView<NativeRangeSliderProps>('RangeSliderView')

/**
 * Material 3's range slider over a `selection`, which a drag writes before it reports and which moves the thumbs when
 * written, without a render. Kept continuous, with `step` snapped natively, so a large range draws no ticks. A Compose
 * view: it renders inside a host, as wide as the host lets it.
 */
export const RangeSlider = ({
  fractionDigits,
  minimumDistance,
  onValueChange,
  onValueChangeFinished,
  selection,
  step = 0,
  testID,
  ...props
}: RangeSliderProps) => {
  const handleValueChange = useCallback(
    ({nativeEvent: {lower, upper}}: RangeSliderEvent) => onValueChange?.({lower, upper}),
    [onValueChange]
  )

  const handleValueChangeFinished = useCallback(
    ({nativeEvent: {lower, upper}}: RangeSliderEvent) => onValueChangeFinished?.({lower, upper}),
    [onValueChangeFinished]
  )

  return (
    <NativeRangeSlider
      {...props}
      fractionDigits={rangeSliderFractionDigits(step, fractionDigits)}
      minimumDistance={Math.max(minimumDistance ?? step, 0)}
      onValueChange={handleValueChange}
      onValueChangeFinished={handleValueChangeFinished}
      selection={sharedObjectId(selection)}
      sliderTestID={testID}
      step={Math.max(step, 0)}
    />
  )
}
