import {curve, timing} from '@hzblj/kara-sx'
import {type ColorToken, duration} from '@hzblj/kara-theme'
import {createContext, useContext, useState} from 'react'
import {
  type CSSAnimationProperties,
  type CSSTransitionProperties,
  css,
  type EntryExitAnimationFunction,
  type LayoutAnimationFunction,
  ReduceMotion,
  type SharedValue,
  type WithTimingConfig,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import {useSheetSurface} from '../../hooks/sheet-surface'
import type {SkeletonRevealState} from './skeleton.types'

/** The whole hand-over from skeleton to content, as transitions.dev's reveal: `slow`, one thing swapped for another. */
export const REVEAL_DURATION = duration.slow

/**
 * The skeleton fades out over the first 60 % of the reveal and the content fades in over the last 75 %, both `inOut`:
 * a fade through. Crossfaded over the same time, both sat near half for most of it, and loaded text lay over bars
 * that were still plain to see.
 */
export const PLACEHOLDER_FADE_DURATION = Math.round(REVEAL_DURATION * 0.6)

export const CONTENT_FADE_DELAY = Math.round(REVEAL_DURATION * 0.25)

export const CONTENT_FADE_DURATION = REVEAL_DURATION - CONTENT_FADE_DELAY

/** How far each layer blurs on its way, as a standard deviation: transitions.dev's 2 px. */
export const REVEAL_BLUR = 2

/** iOS blurs both layers with one view at the middle of the reveal, where each of them is about halfway blurred. */
export const REVEAL_BLUR_IOS = 1.5

/** How many blocks of a `cascade` take a turn of their own; the rest arrive with the last. */
export const MAX_CASCADE_STEPS = 8

/** A block's turn in a `cascade`, from its `index`: one `stagger` step later per block in screen order, up to the cap. */
export const cascadeStep = (index: number) => Math.min(Math.max(Math.round(index), 0), MAX_CASCADE_STEPS)

/** How long what mounts after the reveal started still fades in: the reveal and the longest cascade. */
export const REVEAL_WINDOW = REVEAL_DURATION + MAX_CASCADE_STEPS * duration.stagger

/**
 * The `inOut` token's curve as CSS names it: React Native's own style types take a CSS timing function only as a
 * string, and Reanimated reads `ease-in-out` as the same bézier (0.42, 0, 0.58, 1).
 */
const IN_OUT = 'ease-in-out'

/** A CSS time, a string as React Native's style types want it and Reanimated reads it. */
const ms = (value: number) => `${value}ms` as const

/**
 * The same two fades as Reanimated timings, for the pieces that mount already fading (a copy of the skeleton laid over
 * a row) and so cannot wait for a transition. `ReduceMotion.Never`: they do not mount with motion reduced.
 */
export const PLACEHOLDER_FADE_TIMING: WithTimingConfig = {
  duration: PLACEHOLDER_FADE_DURATION,
  easing: curve('inOut'),
  reduceMotion: ReduceMotion.Never,
}

export const CONTENT_FADE_TIMING: WithTimingConfig = {
  duration: CONTENT_FADE_DURATION,
  easing: curve('inOut'),
  reduceMotion: ReduceMotion.Never,
}

/**
 * Opacity moves by Reanimated's CSS transitions, in C++ with no worklet per frame. The opacity is part of the
 * committed style: a skeleton that comes back (no duration, so no transition) is opaque in the very commit that shows
 * it, where a shared value set from an effect painted one frame at the last reveal's 0.
 */
const fadeStyle = (opacity: number, fadeDuration: number, delay = 0) =>
  ({
    opacity,
    transitionDelay: ms(delay),
    transitionDuration: ms(fadeDuration),
    transitionProperty: 'opacity',
    transitionTimingFunction: IN_OUT,
  }) satisfies CSSTransitionProperties & {opacity: number}

type FadeStyle = ReturnType<typeof fadeStyle>

export const PLACEHOLDER_SHOWN = fadeStyle(1, 0)

export const PLACEHOLDER_LEAVING = fadeStyle(0, PLACEHOLDER_FADE_DURATION)

/** Content mounted hidden under a skeleton that waits for it, before the reveal. */
export const CONTENT_ARMED = fadeStyle(0, 0)

/** Hidden content shown at once: motion reduced. */
export const CONTENT_SHOWN = fadeStyle(1, 0)

const ARRIVING = Array.from({length: MAX_CASCADE_STEPS + 1}, (_, step) =>
  fadeStyle(1, CONTENT_FADE_DURATION, CONTENT_FADE_DELAY + step * duration.stagger)
)

/** Hidden content fading in when the reveal starts, on its cascade step (`cascadeStep`). */
export const contentArriving = (step: number): FadeStyle => ARRIVING[step] ?? CONTENT_SHOWN

/** A list row's `Skeleton.Slot` mounted already loaded while its list reveals: the content's fade, as `entering`. */
export const SLOT_ENTERING: EntryExitAnimationFunction = () => {
  'worklet'
  return {
    animations: {opacity: withDelay(CONTENT_FADE_DELAY, withTiming(1, CONTENT_FADE_TIMING), ReduceMotion.Never)},
    initialValues: {opacity: 0},
  }
}

const FADE_IN = css.keyframes({from: {opacity: 0}, to: {opacity: 1}})

const enteringStyle = (step: number) =>
  ({
    animationDelay: ms(CONTENT_FADE_DELAY + step * duration.stagger),
    animationDuration: ms(CONTENT_FADE_DURATION),
    animationFillMode: 'both',
    animationName: FADE_IN,
    animationTimingFunction: IN_OUT,
    opacity: 0,
  }) satisfies CSSAnimationProperties & {opacity: number}

const ENTERING = Array.from({length: MAX_CASCADE_STEPS + 1}, (_, step) => enteringStyle(step))

/**
 * Content mounted by the reveal fades in by a CSS animation on its cascade step (`cascadeStep`), held at both ends.
 * Its own opacity is 0: Reanimated attaches the animation a commit after the mount, and the frame in between showed
 * the content whole over its skeleton.
 */
export const contentEntering = (step: number) => ENTERING[step] ?? ENTERING[0]

const SLOT_TIMING = timing('medium', 'smoothOut')

/** Past this, a slot is jumping from off screen (a recycled list row), not resizing, and lands without a move. */
const OFF_SCREEN_JUMP = 100000

/** A slot resizing from its skeleton's height to its content's, and moving with its siblings. */
export const SLOT_LAYOUT: LayoutAnimationFunction = values => {
  'worklet'
  const target = {
    height: values.targetHeight,
    originX: values.targetOriginX,
    originY: values.targetOriginY,
    width: values.targetWidth,
  }
  const isOffScreenJump =
    Math.abs(values.targetOriginY - values.currentOriginY) > OFF_SCREEN_JUMP ||
    Math.abs(values.targetOriginX - values.currentOriginX) > OFF_SCREEN_JUMP

  if (isOffScreenJump) {
    return {animations: target, initialValues: target}
  }

  return {
    animations: {
      height: withTiming(values.targetHeight, SLOT_TIMING),
      originX: withTiming(values.targetOriginX, SLOT_TIMING),
      originY: withTiming(values.targetOriginY, SLOT_TIMING),
      width: withTiming(values.targetWidth, SLOT_TIMING),
    },
    initialValues: {
      height: values.currentHeight,
      originX: values.currentOriginX,
      originY: values.currentOriginY,
      width: values.currentWidth,
    },
  }
}

/** What a reveal carries besides its public state: what the pieces of a scope animate by. */
export type RevealInternals = {
  /** The content may mount: shown, or hidden under the skeleton while `waitsForContent` prepares it. */
  isContentReady: boolean
  /** The skeleton is fading out over the content. */
  isLeaving: boolean
  /** Loaded, and waiting for `markContentReady`. */
  isPreparing: boolean
  /** The reveal has started and its fades are still playing: what mounts now fades in. */
  isRevealing: boolean
}

/**
 * Each state `useSkeletonReveal` hands out, with what only the scope reads. Kept beside the state rather than on it, so
 * the public type stays what the screen uses.
 */
export const revealInternals = new WeakMap<SkeletonRevealState, RevealInternals>()

/** A state built by hand rather than by the hook: it shows and hides, with no fades. */
const internalsOf = (reveal: SkeletonRevealState): RevealInternals =>
  revealInternals.get(reveal) ?? {
    isContentReady: reveal.isContentShown,
    isLeaving: false,
    isPreparing: false,
    isRevealing: false,
  }

export type SkeletonScopeState = RevealInternals &
  Pick<SkeletonRevealState, 'isContentShown' | 'isPlaceholderShown'> & {
    /** What a fading copy lies on, when the scope names one. */
    surface: ColorToken | undefined
  }

export const scopeStateOf = (reveal: SkeletonRevealState, surface: ColorToken | undefined): SkeletonScopeState => ({
  ...internalsOf(reveal),
  isContentShown: reveal.isContentShown,
  isPlaceholderShown: reveal.isPlaceholderShown,
  surface,
})

export const SkeletonScopeContext = createContext<SkeletonScopeState | null>(null)

/** The nearest `Skeleton.Scope`, or `null` outside one. */
export const useSkeletonScope = (): SkeletonScopeState | null => useContext(SkeletonScopeContext)

/** The nearest `Skeleton.Scope`, which this piece cannot work without. */
export const useRequiredSkeletonScope = (name: string): SkeletonScopeState => {
  const scope = useSkeletonScope()

  if (scope === null) {
    throw new Error(`[kara-ui] <${name}> must be used inside <Skeleton.Scope>.`)
  }

  return scope
}

/**
 * How a piece that mounts now takes part in the reveal, decided once, at mount: `reveal` mounted while it plays (it
 * fades in at once), `armed` mounted hidden under a skeleton that waits for content (it fades in when the reveal
 * starts), `none` otherwise (it shows as it is).
 */
export type RevealMode = 'armed' | 'none' | 'reveal'

export const useRevealMode = (scope: SkeletonScopeState | null): RevealMode => {
  const [mode] = useState<RevealMode>(() => {
    if (scope?.isRevealing) {
      return 'reveal'
    }

    return scope?.isPreparing ? 'armed' : 'none'
  })

  return mode
}

/** The opacity a `Skeleton.Crossfade` row's `Skeleton.Fade` children share, in step with the copy fading out. */
export type SkeletonFadeGroup = {opacity: SharedValue<number>}

export const SkeletonFadeGroupContext = createContext<SkeletonFadeGroup | null>(null)

/**
 * Whether the skeleton around a bone is fading out: its highlight fades away quickly rather than sweeping on over a
 * skeleton on its way out, and a bone mounted already leaving (a fading copy) gets none.
 */
export const SkeletonLeavingContext = createContext(false)

/** Whether a `Skeleton.Pause` above holds the bones still. */
export const SkeletonPauseContext = createContext(false)

/**
 * What a fading copy of the skeleton lies on, so it is a true crossfade and loaded text never shows through its bars:
 * the scope's `surface`, else the sheet's colour, else the page's. `undefined` over iOS's translucent sheet background,
 * which no opaque colour can stand in for.
 */
export const usePlateSurface = (): ColorToken | undefined => {
  const scope = useSkeletonScope()
  const sheet = useSheetSurface()

  if (scope?.surface) {
    return scope.surface
  }

  return sheet ? sheet.bg : 'surface.base'
}

let overlayCount = 0

/** A key for a fading copy: a new one each time, so a copy never takes over the one before it. */
export const nextOverlayId = () => {
  overlayCount += 1

  return overlayCount
}
