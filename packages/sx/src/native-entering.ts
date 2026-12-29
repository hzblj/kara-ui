import type {AppearCurve, AppearParams} from '@hzblj/kara-native'
import {duration as durations, easing, spacing, springPhysics, useReducedMotion} from '@hzblj/kara-theme'

import type {MotionPreset, MotionPresetConfig} from './motion.types'
import {poseOf} from './motion-pose'

/**
 * How a native view arrives: a kara preset by name (`fade`, `fadeUp`, `fadeDown`, `scale`) or adjusted, as `entering`
 * takes it on a React Native view. Reanimated's own builders have no native counterpart.
 */
export type NativeEntering = MotionPreset | MotionPresetConfig

/** A spring token's physics, or a duration token on a curve's bézier: the same curve Reanimated draws for it. */
const curveOf = (config: MotionPresetConfig): AppearCurve => {
  if (config.spring) {
    const {dampingRatio, response, stiffness} = springPhysics(config.spring)

    return {dampingRatio, response, stiffness, type: 'spring'}
  }

  return {duration: durations[config.duration ?? 'fast'], easing: easing[config.easing ?? 'smoothOut'], type: 'timing'}
}

/** Bounded like the Reanimated presets: a delay is a free number, so a stagger could otherwise grow it. */
const MAX_ENTERINGS = 256

const enterings = new Map<string, AppearParams>()

/**
 * kara's `entering` for a SwiftUI or Compose view, as the params of kara-native's `appear` modifier: the preset's pose
 * (`fadeUp` from `s12` below, `scale` from 92 %), arriving in `fast` on `smoothOut` or on a `spring` token, `delay`
 * milliseconds after the view appears. With motion reduced every preset only fades. One frozen object per config, so a
 * memoised modifier list keeps its identity.
 *
 * `appear(nativeEntering('scale', reduced))` on a whole block, and `nativeEntering({delay: index * duration.stagger,
 * preset: 'fadeUp'}, reduced)` on its parts, is a stagger inside one native tree.
 */
export const nativeEntering = (value: NativeEntering, reduced: boolean): AppearParams => {
  const config: MotionPresetConfig = typeof value === 'string' ? {preset: value} : value
  const preset = reduced ? 'fade' : config.preset
  const distance = spacing[config.distance ?? 's12']
  const delay = config.delay ?? 0
  const key = `${preset}|${config.spring ?? `${config.duration ?? 'fast'}|${config.easing ?? 'smoothOut'}`}|${distance}|${delay}`
  const existing = enterings.get(key)

  if (existing) {
    return existing
  }

  if (enterings.size >= MAX_ENTERINGS) {
    enterings.clear()
  }

  const pose = poseOf({...config, preset}, distance, 'entering')
  const params: AppearParams = Object.freeze({
    curve: curveOf(config),
    delay,
    fromScale: pose.scale,
    offsetY: pose.translateY,
  })

  enterings.set(key, params)

  return params
}

/** `nativeEntering` with the user's Reduce Motion read for you: `appear(useNativeEntering('fadeUp'))`. */
export const useNativeEntering = (value: NativeEntering): AppearParams => nativeEntering(value, useReducedMotion())
