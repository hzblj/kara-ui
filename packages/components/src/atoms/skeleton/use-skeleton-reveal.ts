import {useReducedMotion} from '@hzblj/kara-theme'
import {useCallback, useEffect, useLayoutEffect, useMemo, useState} from 'react'

import type {SkeletonRevealOptions, SkeletonRevealState} from './skeleton.types'
import {REVEAL_DURATION, REVEAL_WINDOW, revealInternals} from './skeleton-context'

/** How long a skeleton waits for `markContentReady` before it reveals the content anyway. */
const PREPARE_TIMEOUT = 600

/**
 * `placeholder` while loading; `preparing` once loaded, with `waitsForContent`, while the content mounts hidden under
 * the skeleton; `leaving` while the skeleton fades out over the content; `content` after.
 */
type RevealPhase = 'content' | 'leaving' | 'placeholder' | 'preparing'

/**
 * Times the switch from a skeleton to the content it stands for. The skeleton shows at once, with no fade, on mount and
 * whenever loading starts again; once loaded, the content mounts and the two fade through each other, however fast the
 * data came. With motion reduced the content replaces the skeleton at once. Pass the initial load (`isInitialLoading`,
 * or keep the previous data), never a background refetch, or every refetch turns the screen back into its skeleton.
 */
export const useSkeletonReveal = (
  isLoading: boolean,
  {waitsForContent = false}: SkeletonRevealOptions = {}
): SkeletonRevealState => {
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<RevealPhase>(isLoading ? 'placeholder' : 'content')
  const [isRevealing, setIsRevealing] = useState(false)
  const [isContentMarkedReady, setIsContentMarkedReady] = useState(false)

  const reveal = useCallback(() => {
    if (reduced) {
      setPhase('content')
      return
    }

    setPhase('leaving')
    setIsRevealing(true)
  }, [reduced])

  const markContentReady = useCallback(() => setIsContentMarkedReady(true), [])

  // The skeleton stays, transparent, until the reveal has played out, so iOS's blur over it ends with the content.
  useEffect(() => {
    if (phase !== 'leaving') {
      return
    }

    const timer = setTimeout(() => setPhase(current => (current === 'leaving' ? 'content' : current)), REVEAL_DURATION)

    return () => clearTimeout(timer)
  }, [phase])

  // Loading again: the skeleton comes back at once, over whatever was there.
  useLayoutEffect(() => {
    if (!isLoading || phase === 'placeholder') {
      return
    }

    setIsRevealing(false)
    setIsContentMarkedReady(false)
    setPhase('placeholder')
  }, [isLoading, phase])

  useEffect(() => {
    if (isLoading || phase !== 'placeholder') {
      return
    }

    if (waitsForContent) {
      setPhase('preparing')
      return
    }

    reveal()
  }, [isLoading, phase, reveal, waitsForContent])

  useEffect(() => {
    if (phase !== 'preparing') {
      return
    }

    if (isContentMarkedReady) {
      reveal()
      return
    }

    const timer = setTimeout(reveal, PREPARE_TIMEOUT)

    return () => clearTimeout(timer)
  }, [isContentMarkedReady, phase, reveal])

  useEffect(() => {
    if (!isRevealing) {
      return
    }

    const timer = setTimeout(() => setIsRevealing(false), REVEAL_WINDOW)

    return () => clearTimeout(timer)
  }, [isRevealing])

  const isShowingContent = phase === 'leaving' || phase === 'content'
  // The render in which loading starts again, before the effect above has moved the phase: no frame of stale content.
  const isReloading = isLoading && phase !== 'placeholder'
  const isContentShown = isShowingContent && !isReloading
  const isPlaceholderShown = phase !== 'content' || isReloading
  const isLeaving = phase === 'leaving' && !isReloading
  const isPreparing = phase === 'preparing' && !isReloading
  const isContentReady = phase !== 'placeholder' && !isReloading

  return useMemo(() => {
    const state: SkeletonRevealState = {isContentShown, isPlaceholderShown, markContentReady}

    revealInternals.set(state, {
      isContentReady,
      isLeaving,
      isPreparing,
      isRevealing: isRevealing && !isReloading,
    })

    return state
  }, [
    isContentReady,
    isContentShown,
    isLeaving,
    isPlaceholderShown,
    isPreparing,
    isReloading,
    isRevealing,
    markContentReady,
  ])
}
