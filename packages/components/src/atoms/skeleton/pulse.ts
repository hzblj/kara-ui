import {curve} from '@hzblj/kara-sx'
import type {ViewStyle} from 'react-native'
import {type CSSAnimationProperties, css} from 'react-native-reanimated'

/** transitions.dev's skeleton pulse: down to half and back, `ease-in-out` each way, once a second. */
const PULSE_DURATION = 1000
const PULSE_MIN = 0.5
const PULSE_HALF = PULSE_DURATION / 2

/** A bone mounting after none has pulsed for this long starts a new pulse, from full. */
const STREAM_GRACE = 150

/** The `inOut` token's curve as CSS names it, the bézier Reanimated reads for `ease-in-out` (0.42, 0, 0.58, 1). */
const IN_OUT = 'ease-in-out'

const IN_OUT_CURVE = curve('inOut').factory()

const PULSE_KEYFRAMES = css.keyframes({
  '50%': {opacity: PULSE_MIN},
  from: {opacity: 1},
  to: {opacity: 1},
})

/** The pulse's clock, shared by every bone: how many pulse, when the pulse started, when the last one stopped. */
const clock = {active: 0, epoch: 0, releasedAt: 0, startedAt: 0}

const modulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor

/** Where a bone `elapsed` milliseconds into the pulse stands, as the keyframes and their curve draw it. */
const opacityAt = (elapsed: number) => {
  const isRising = elapsed >= PULSE_HALF
  const eased = IN_OUT_CURVE((isRising ? elapsed - PULSE_HALF : elapsed) / PULSE_HALF)

  return isRising ? PULSE_MIN + (1 - PULSE_MIN) * eased : 1 - (1 - PULSE_MIN) * eased
}

/**
 * The pulse of a bone that starts now, in step with every other bone on screen: a negative `animationDelay` from the
 * shared clock, with no bone pulsing for a while a new pulse from full. Its own opacity is where the pulse stands:
 * Reanimated attaches the animation a commit after the mount, and a bone joining mid-pulse would show at full for that
 * frame on Android.
 */
export const pulseStyle = (): ViewStyle & CSSAnimationProperties => {
  const now = Date.now()
  const isIdle = clock.active === 0 && now - clock.releasedAt > STREAM_GRACE && now - clock.startedAt > STREAM_GRACE

  if (isIdle) {
    clock.epoch = now
    clock.startedAt = now
  }

  const elapsed = modulo(now - clock.epoch, PULSE_DURATION)

  return {
    animationDelay: `${-elapsed}ms`,
    animationDuration: `${PULSE_DURATION}ms`,
    animationIterationCount: 'infinite',
    animationName: PULSE_KEYFRAMES,
    animationTimingFunction: IN_OUT,
    opacity: opacityAt(elapsed),
  }
}

export const retainPulse = () => {
  clock.active += 1
}

export const releasePulse = () => {
  clock.active = Math.max(0, clock.active - 1)
  clock.releasedAt = Date.now()
}
