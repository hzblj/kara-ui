import {useCallback} from 'react'
import type {NativeSyntheticEvent} from 'react-native'

import {type RangeSliderValue, rangeSliderFractionDigits} from '../../range-slider-selection'
import {requireKaraView} from '../../require-view'
import {sharedObjectId} from '../../shared-object'
import type {RangeSliderProps} from './range-slider.types'

type RangeSliderEvent = NativeSyntheticEvent<RangeSliderValue>

type NativeRangeSliderProps = Omit<
  RangeSliderProps,
  'fractionDigits' | 'minimumDistance' | 'onValueChange' | 'onValueChangeFinished' | 'selection' | 'step'
> & {
  fractionDigits: number
  minimumDistance: number
  onValueChange: (event: RangeSliderEvent) => void
  onValueChangeFinished: (event: RangeSliderEvent) => void
  selection: number | null
  step: number
}

const NativeRangeSlider = requireKaraView<NativeRangeSliderProps>('RangeSliderView')

/**
 * A slider with two thumbs, which UIKit and SwiftUI do not have: two system `UISlider` thumbs (Liquid Glass on iOS 26)
 * over a track kara draws. The values live in `selection`, which a drag writes before it reports and which moves the
 * thumbs when written, without a render. A plain `UIView`: it needs no host.
 */
export const RangeSlider = ({
  fractionDigits,
  minimumDistance,
  onValueChange,
  onValueChangeFinished,
  selection,
  step = 0,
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
      step={Math.max(step, 0)}
    />
  )
}
