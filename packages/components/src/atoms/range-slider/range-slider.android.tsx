import {RangeSlider as NativeRangeSlider} from '@hzblj/kara-native/jetpack-compose'
import {useAppTheme} from '@hzblj/kara-theme'

import {ComposeHost} from '../../hooks/compose-host'
import {useInsideHost} from '../../hooks/host-context'
import type {RangeSliderComponent, RangeSliderProps} from './range-slider.types'
import {useRangeSliderSync} from './use-range-slider-sync'

const MATCH_HEIGHT_ONLY = {horizontal: false, vertical: true}

/**
 * Material 3's range slider from kara-native, the thumbs and the active track in `fill.accent.primary` like `Slider`.
 * Its own host, themed like an `Island`, so it drops into React Native layout the way the iOS slider does; inside a
 * `Screen` or `Island` it renders into that host instead (see `useInsideHost`). Material's `steps` would draw a tick
 * for every value of a large range, so it stays continuous and kara-native snaps to `step`; with that many stops it
 * plays no tick per stop either. The accessibility labels are iOS only: Material labels its thumbs itself.
 */
export const RangeSlider: RangeSliderComponent = ({
  disabled = false,
  fractionDigits,
  max = 1,
  min = 0,
  minimumDistance,
  onValueChange,
  onValueChangeEnd,
  step,
  testID,
  value,
}: RangeSliderProps) => {
  const theme = useAppTheme()
  const insideHost = useInsideHost()
  const sync = useRangeSliderSync({onValueChange, onValueChangeEnd, value})

  const slider = (
    <NativeRangeSlider
      activeTrackColor={theme.color('fill.accent.primary')}
      disabled={disabled}
      fractionDigits={fractionDigits}
      maximumValue={max}
      minimumDistance={minimumDistance}
      minimumValue={min}
      onValueChange={sync.onValueChange}
      onValueChangeFinished={sync.onValueChangeEnd}
      selection={sync.selection}
      step={step}
      testID={testID}
      thumbColor={theme.color('fill.accent.primary')}
    />
  )

  if (insideHost) {
    return slider
  }

  return <ComposeHost matchContents={MATCH_HEIGHT_ONLY}>{slider}</ComposeHost>
}
