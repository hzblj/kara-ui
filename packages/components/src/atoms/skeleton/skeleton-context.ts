import {type MotionPresetConfig, timing} from '@hzblj/kara-sx'
import {type ColorToken, duration} from '@hzblj/kara-theme'
import {createContext, useContext, useState} from 'react'
import {
  type LayoutAnimationFunction,
  type SharedValue,
  type WithTimingConfig,
  withTiming,
} from 'react-native-reanimated'

import {useSheetSurface} from '../../hooks/sheet-surface'
import type {SkeletonRevealState} from './skeleton.types'

/** Every hand-over from skeleton to content: one thing swapped for another in place. */
export const REVEAL_TIMING: WithTimingConfig = timing('fast', 'inOut')

/** Content that matches its skeleton fades in over it, in step with the skeleton fading out. */
export const CROSSFADE: MotionPresetConfig = {duration: 'fast', easing: 'inOut', preset: 'fade'}

/** How many blocks of a `cascade` take a turn of their own; the rest arrive with the last. */
export const MAX_CASCADE_STEPS = 8

const CASCADE: MotionPresetConfig[] = Array.from({length: MAX_CASCADE_STEPS + 1}, (_, step) => ({
  ...CROSSFADE,
  delay: step * duration.stagger,
}))

/** The crossfade, one `stagger` step later per block in screen order. */
export const cascade = (index: number): MotionPresetConfig =>
  CASCADE[Math.min(Math.max(Math.round(index), 0), MAX_CASCADE_STEPS)] ?? CROSSFADE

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
  /** The skeleton's opacity. */
  placeholderOpacity: SharedValue<number> | undefined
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
    placeholderOpacity: undefined,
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
