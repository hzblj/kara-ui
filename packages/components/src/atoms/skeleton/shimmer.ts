import {type ColorToken, duration, type Theme} from '@hzblj/kara-theme'
import {css} from 'react-native-reanimated'

import type {SkeletonTone} from './skeleton.types'

/**
 * One highlight stream over the whole screen, as skullet draws it: a band slanted 20°, `clamp(0.4 × window width, 80,
 * 320)` wide, every 851 pt across, at a constant 571 pt/s. Each bone holds a strip of the bands that can cross it, and
 * places the strip by its own window position, so every bone, however late it mounts, is in step with the rest.
 */
const SLANT = (20 * Math.PI) / 180
const SLANT_TAN = Math.tan(SLANT)
const BAND_SPACING = 800
const PACE_MS_PER_PT = 1.75
const BAND_WIDTH_RATIO = 0.4
const BAND_MIN_WIDTH = 80
const BAND_MAX_WIDTH = 320
const MIN_BANDS = 2

/** A strip mounting after none has run for this long starts a new stream, its first band entering at the top left. */
const STREAM_GRACE = 150

export const SHIMMER_PERIOD = BAND_SPACING / Math.cos(SLANT)
export const SHIMMER_DURATION = Math.round(SHIMMER_PERIOD * PACE_MS_PER_PT)
export const SHIMMER_SKEW = '-20deg'

/** The highlight arrives over a bone that is already there: the bone itself shows at once. */
export const SHIMMER_FADE_IN_DURATION = duration.fast

/** Moves the strip by one period, so the next band takes the place of the one before: `translateX` only. */
export const SHIMMER_KEYFRAMES = css.keyframes({
  from: {transform: [{translateX: 0}]},
  to: {transform: [{translateX: SHIMMER_PERIOD}]},
})

export const SHIMMER_FADE_IN_KEYFRAMES = css.keyframes({
  from: {opacity: 0},
  to: {opacity: 1},
})

/** The highlight leaves first when the reveal starts, `quick`, so nothing sweeps on over a skeleton on its way out. */
export const SHIMMER_FADE_OUT_DURATION = duration.quick

export const SHIMMER_FADE_OUT_KEYFRAMES = css.keyframes({
  from: {opacity: 1},
  to: {opacity: 0},
})

/** A bone's frame in the window, from `measureInWindow`. */
export type ShimmerFrame = {
  height: number
  width: number
  x: number
  y: number
}

export type ShimmerLayout = {
  /** How many bands the strip holds: the ones that can cross the bone during one period. */
  bands: number
  /** Where the strip starts, relative to the bone. */
  left: number
}

export type ShimmerHighlight = {
  /** The band's strength: the highlight's alpha. */
  opacity: number
  /** The highlight's colour, opaque, which tints the band image. */
  tint: string
}

const modulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor

export const shimmerBandWidth = (windowWidth: number) =>
  Math.min(BAND_MAX_WIDTH, Math.max(BAND_MIN_WIDTH, windowWidth * BAND_WIDTH_RATIO))

/**
 * Where a bone's strip starts, from the bone's place on the slanted stream (`x + (y + h / 2) · tan 20°`), shifted by
 * whole periods so the band that leaves the strip when a loop ends and the one that enters when it starts both lie
 * outside the bone.
 */
export const shimmerLayout = ({height, width, x, y}: ShimmerFrame, bandWidth: number): ShimmerLayout => {
  const skewReach = (height / 2) * SLANT_TAN
  const leading = bandWidth + skewReach
  const streamPosition = x + (y + height / 2) * SLANT_TAN
  const offset = leading + modulo(streamPosition - leading, SHIMMER_PERIOD)
  const bands = Math.max(MIN_BANDS, Math.ceil((width + bandWidth + 2 * skewReach) / SHIMMER_PERIOD) + 1)

  return {bands, left: -offset}
}

/** The stream's clock, shared by every strip: how many run, when the stream started, when the last one stopped. */
const clock = {active: 0, epoch: 0, releasedAt: 0, startedAt: 0}

/**
 * The negative `animationDelay` that puts a strip mounting now in step with the stream. With no strip running for a
 * while it starts a new stream, timed so its first band enters at the top left corner: a phase taken from the wall
 * clock alone showed a fresh skeleton with its band anywhere, often mid-screen.
 */
export const shimmerDelay = (bandWidth: number) => {
  const now = Date.now()
  const isIdle = clock.active === 0 && now - clock.releasedAt > STREAM_GRACE && now - clock.startedAt > STREAM_GRACE

  if (isIdle) {
    clock.epoch = now + bandWidth * PACE_MS_PER_PT
    clock.startedAt = now
  }

  return -modulo(now - clock.epoch, SHIMMER_DURATION)
}

export const retainShimmer = () => {
  clock.active += 1
}

export const releaseShimmer = () => {
  clock.active = Math.max(0, clock.active - 1)
  clock.releasedAt = Date.now()
}

const HEX_RGB_LENGTH = 7
const HEX_RGBA_LENGTH = 9
const CHANNEL_MAX = 255

const highlights = new Map<string, ShimmerHighlight>()

/** A `#rrggbb` or `#rrggbbaa` hex split into its opaque colour and its alpha. */
const splitAlpha = (hex: string): ShimmerHighlight => {
  const cached = highlights.get(hex)

  if (cached) {
    return cached
  }

  const highlight =
    hex.startsWith('#') && (hex.length === HEX_RGB_LENGTH || hex.length === HEX_RGBA_LENGTH)
      ? {
          opacity: hex.length === HEX_RGBA_LENGTH ? Number.parseInt(hex.slice(HEX_RGB_LENGTH), 16) / CHANNEL_MAX : 1,
          tint: hex.slice(0, HEX_RGB_LENGTH),
        }
      : {opacity: 1, tint: hex}

  highlights.set(hex, highlight)

  return highlight
}

type Branches = {dark: string; light: string}

const branchesOf = (entry: unknown): Branches | undefined => {
  if (typeof entry !== 'object' || entry === null) {
    return undefined
  }

  const source = 'adaptive' in entry ? entry.adaptive : 'native' in entry ? entry.native : undefined

  if (typeof source !== 'object' || source === null || !('light' in source) || !('dark' in source)) {
    return undefined
  }

  const {dark, light} = source

  return typeof dark === 'string' && typeof light === 'string' ? {dark, light} : undefined
}

/**
 * The highlight's alpha and its opaque colour, read from the token in the current appearance. The alpha becomes the
 * band's `opacity` and the colour its `tintColor`. On Android every token arrives as a hex; on iOS an `adaptive` one is
 * a colour UIKit switches itself, so its hex is read from the palette entry for the active appearance.
 */
export const shimmerHighlight = (theme: Theme, tone: SkeletonTone): ShimmerHighlight => {
  const token: ColorToken = tone === 'inverse' ? 'fill.shimmer.inverse' : 'fill.shimmer.base'
  const resolved = theme.color(token)

  if (typeof resolved === 'string') {
    return splitAlpha(resolved)
  }

  const branches = branchesOf(tone === 'inverse' ? theme.fill.shimmer.inverse : theme.fill.shimmer.base)

  return splitAlpha(branches ? branches[theme.dark ? 'dark' : 'light'] : '#ffffff00')
}
