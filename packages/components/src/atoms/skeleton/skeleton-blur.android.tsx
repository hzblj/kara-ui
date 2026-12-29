import {LayerBlur} from '@hzblj/kara-native'
import {easing} from '@hzblj/kara-theme'
import {Platform} from 'react-native'

import type {ArrivingBlurProps, SkeletonBlurs} from './skeleton-blur.types'
import {CONTENT_FADE_DELAY, CONTENT_FADE_DURATION, PLACEHOLDER_FADE_DURATION, REVEAL_BLUR} from './skeleton-context'

/** `RenderEffect` arrived in Android 12 (API 31). Below it the reveal only fades. */
const HAS_LAYER_BLUR = typeof Platform.Version === 'number' && Platform.Version >= 31

/** A child with no size and out of the flow: the effect is set on the view it is mounted in. */
const NO_ROOM = {height: 0, left: 0, position: 'absolute', top: 0, width: 0} as const

const LeavingBlur = () =>
  HAS_LAYER_BLUR ? (
    <LayerBlur duration={PLACEHOLDER_FADE_DURATION} easing={easing.inOut} from={0} style={NO_ROOM} to={REVEAL_BLUR} />
  ) : null

const ArrivingBlur = ({delay}: ArrivingBlurProps) =>
  HAS_LAYER_BLUR ? (
    <LayerBlur
      delay={CONTENT_FADE_DELAY + delay}
      duration={CONTENT_FADE_DURATION}
      easing={easing.inOut}
      from={REVEAL_BLUR}
      style={NO_ROOM}
      to={0}
    />
  ) : null

const OverlayBlur = () => null

export const skeletonBlurs: SkeletonBlurs = {ArrivingBlur, LeavingBlur, leavingLayerStyle: undefined, OverlayBlur}
