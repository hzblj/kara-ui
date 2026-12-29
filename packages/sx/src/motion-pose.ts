import type {MotionPresetConfig} from './motion.types'

export type MotionPhase = 'entering' | 'exiting'

/** Where a preset starts when it arrives, and where it ends when it leaves: the box at rest is opaque, unmoved, 1:1. */
export type Pose = {opacity: number; scale: number; translateY: number}

export const REST: Pose = {opacity: 1, scale: 1, translateY: 0}

/** Small enough to read as the box itself growing, not as something flying in from behind it. */
const SCALE_FROM = 0.92

/**
 * Named by the way the box moves, both ways: `fadeUp` rises into place and floats away upward, `fadeDown` settles from
 * above and sinks away. Shared by the Reanimated presets and the native `appear`, so a preset moves the same on both.
 */
export const poseOf = ({preset}: MotionPresetConfig, distance: number, phase: MotionPhase): Pose => {
  const arriving = phase === 'entering'

  switch (preset) {
    case 'fadeUp':
      return {opacity: 0, scale: 1, translateY: arriving ? distance : -distance}
    case 'fadeDown':
      return {opacity: 0, scale: 1, translateY: arriving ? -distance : distance}
    case 'scale':
      return {opacity: 0, scale: SCALE_FROM, translateY: 0}
    default:
      return {opacity: 0, scale: 1, translateY: 0}
  }
}
