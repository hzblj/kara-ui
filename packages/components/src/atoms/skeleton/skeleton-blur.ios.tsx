import {RevealBlur} from '@hzblj/kara-native'
import {easing, spacing, zIndex} from '@hzblj/kara-theme'
import {useMemo} from 'react'
import type {LayoutRectangle, ViewStyle} from 'react-native'

import type {OverlayBlurProps, SkeletonBlurs} from './skeleton-blur.types'
import {REVEAL_BLUR_IOS, REVEAL_DURATION} from './skeleton-context'

/**
 * Past the skeleton's frame on every side, so what touches its edge blurs out instead of being cut off there: a blur
 * only reaches as far as the view that draws it. Lifted with the leaving placeholder, and after it, so it lies on top.
 */
const overlayStyle = ({height, width, x, y}: LayoutRectangle): ViewStyle => ({
  height: height + 2 * spacing.s4,
  left: x - spacing.s4,
  position: 'absolute',
  top: y - spacing.s4,
  width: width + 2 * spacing.s4,
  zIndex: zIndex.z1,
})

const OverlayBlur = ({frame}: OverlayBlurProps) => {
  const style = useMemo(() => overlayStyle(frame), [frame])

  return <RevealBlur duration={REVEAL_DURATION} easing={easing.inOut} radius={REVEAL_BLUR_IOS} style={style} />
}

const ArrivingBlur = () => null

const LeavingBlur = () => null

export const skeletonBlurs: SkeletonBlurs = {
  ArrivingBlur,
  LeavingBlur,
  leavingLayerStyle: {zIndex: zIndex.z1},
  OverlayBlur,
}
