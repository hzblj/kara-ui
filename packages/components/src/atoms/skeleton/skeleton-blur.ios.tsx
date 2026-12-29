import {RevealBlur} from '@hzblj/kara-native'
import {easing, spacing, zIndex} from '@hzblj/kara-theme'

import type {SkeletonBlurs} from './skeleton-blur.types'
import {REVEAL_BLUR_IOS, REVEAL_DURATION} from './skeleton-context'

/**
 * Past the skeleton's frame on every side, so what touches its edge blurs out instead of being cut off there: a blur
 * only reaches as far as the view that draws it.
 */
const OVERLAY = {
  bottom: -spacing.s4,
  left: -spacing.s4,
  position: 'absolute',
  right: -spacing.s4,
  top: -spacing.s4,
} as const

const OverlayBlur = () => (
  <RevealBlur duration={REVEAL_DURATION} easing={easing.inOut} radius={REVEAL_BLUR_IOS} style={OVERLAY} />
)

const ArrivingBlur = () => null

const LeavingBlur = () => null

export const skeletonBlurs: SkeletonBlurs = {
  ArrivingBlur,
  LeavingBlur,
  leavingLayerStyle: {zIndex: zIndex.z1},
  OverlayBlur,
}
