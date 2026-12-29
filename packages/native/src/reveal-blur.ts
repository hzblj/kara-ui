import type {StyleProp, ViewStyle} from 'react-native'

import {requireKaraView} from './require-view'

/** Cubic bézier control points (`x1, y1, x2, y2`), as the theme's `easing` tokens hold them. */
export type RevealBlurEasing = readonly [number, number, number, number]

export type RevealBlurProps = {
  /** In milliseconds, before it starts. 0 by default. */
  delay?: number
  /** In milliseconds: from no blur, up to `radius` and back. 400 by default. */
  duration?: number
  /** The curve the run follows. Ease in out by default. */
  easing?: RevealBlurEasing
  /** The blur's standard deviation at the middle of the run, in points. */
  radius: number
  style?: StyleProp<ViewStyle>
}

export type LayerBlurProps = {
  /** In milliseconds, before it starts. 0 by default. */
  delay?: number
  /** In milliseconds. 400 by default. */
  duration?: number
  /** The curve the run follows. Ease in out by default. */
  easing?: RevealBlurEasing
  /** The blur's standard deviation at the start, in dp. */
  from: number
  style?: StyleProp<ViewStyle>
  /** The blur's standard deviation at the end, in dp. */
  to: number
}

/**
 * iOS only. A soft blur that comes and goes once over what lies behind it, timed from the moment it mounts: a skeleton
 * handing over to its content. Lay it over both, never inside a view that fades. Internal to kara's skeleton: not in
 * the `swift-ui` bindings.
 */
export const RevealBlur = requireKaraView<RevealBlurProps>('RevealBlurView')

/**
 * Android only. Blurs the view it is mounted in, once, from `from` to `to`, timed from the moment it mounts, and clears the
 * blur when the run ends (Android 12+; nothing below). A child with no size: mount it inside the view to blur, which
 * must not be flattened away (`collapsable={false}`). Internal to kara's skeleton: not in the `jetpack-compose`
 * bindings.
 */
export const LayerBlur = requireKaraView<LayerBlurProps>('RevealBlurView')
