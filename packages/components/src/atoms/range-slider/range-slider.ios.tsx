import {RNHostView} from '@expo/ui/swift-ui'
import {RangeSlider as NativeRangeSlider} from '@hzblj/kara-native/swift-ui'
import {useAppTheme} from '@hzblj/kara-theme'

import {useInsideHost} from '../../hooks/host-context'
import type {RangeSliderComponent, RangeSliderProps} from './range-slider.types'
import {useRangeSliderSync} from './use-range-slider-sync'

const MATCH_HEIGHT_ONLY = {horizontal: false, vertical: true}

/** UIKit's slider is shorter, and only the view's bounds take a touch: the system's minimum touch target instead. */
const TOUCH_TARGET = {height: 44}

/**
 * kara-native's two-thumb slider: two system `UISlider` thumbs, Liquid Glass on iOS 26, over a track in
 * `fill.accent.primary` (`fill.accent.disabled` while disabled). A plain `UIView` in React Native layout: it needs no
 * host and takes the width it is given. Inside a `Screen` or `Island` it is carried into that host by `RNHostView`
 * (see `useInsideHost`). A continuous `UISlider` plays no haptics, and neither does this.
 */
export const RangeSlider: RangeSliderComponent = ({
  disabled = false,
  fractionDigits,
  lowerAccessibilityLabel,
  max = 1,
  min = 0,
  minimumDistance,
  onValueChange,
  onValueChangeEnd,
  step,
  testID,
  upperAccessibilityLabel,
  value,
}: RangeSliderProps) => {
  const theme = useAppTheme()
  const insideHost = useInsideHost()
  const sync = useRangeSliderSync({onValueChange, onValueChangeEnd, value})

  const slider = (
    <NativeRangeSlider
      activeTrackColor={theme.color(disabled ? 'fill.accent.disabled' : 'fill.accent.primary')}
      disabled={disabled}
      fractionDigits={fractionDigits}
      lowerAccessibilityLabel={lowerAccessibilityLabel}
      maximumValue={max}
      minimumDistance={minimumDistance}
      minimumValue={min}
      onValueChange={sync.onValueChange}
      onValueChangeFinished={sync.onValueChangeEnd}
      selection={sync.selection}
      step={step}
      style={TOUCH_TARGET}
      testID={testID}
      upperAccessibilityLabel={upperAccessibilityLabel}
    />
  )

  return insideHost ? <RNHostView matchContents={MATCH_HEIGHT_ONLY}>{slider}</RNHostView> : slider
}
