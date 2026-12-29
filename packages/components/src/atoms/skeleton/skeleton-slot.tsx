import {useReducedMotion} from '@hzblj/kara-theme'
import {type ReactNode, useCallback, useLayoutEffect, useRef, useState} from 'react'
import {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'
import {scheduleOnRN} from 'react-native-worklets'

import {Box} from '../box'
import type {SkeletonSlotProps} from './skeleton.types'
import {
  nextOverlayId,
  PLACEHOLDER_FADE_TIMING,
  SkeletonLeavingContext,
  SLOT_ENTERING,
  SLOT_LAYOUT,
  usePlateSurface,
  useSkeletonScope,
} from './skeleton-context'

/** Content mounted under a skeleton that waits for it: laid out, but taking no room and not seen. */
const HIDDEN_CONTENT_STYLE = {left: 0, opacity: 0, position: 'absolute', right: 0, top: 0} as const

type SlotOverlay = {element: ReactNode; id: number}

type SkeletonSlotOverlayProps = {children: ReactNode; onFinish: () => void}

/**
 * The skeleton's copy over the slot, fading out as a reveal's skeleton does. It lies on an opaque plate of the surface,
 * so it is a true crossfade: cards stay, and only the bones and the texts swap. A bare copy let the loaded text show
 * through its bars. Its bones get no highlight: the copy is leaving from its first frame.
 */
const SkeletonSlotOverlay = ({children, onFinish}: SkeletonSlotOverlayProps) => {
  const opacity = useSharedValue(1)
  const surface = usePlateSurface()

  useLayoutEffect(() => {
    opacity.value = withTiming(0, PLACEHOLDER_FADE_TIMING, isFinished => {
      if (isFinished) {
        scheduleOnRN(onFinish)
      }
    })
  }, [onFinish, opacity])

  const style = useAnimatedStyle(() => ({opacity: opacity.value}))

  return (
    <Box absolute aria-hidden bg={surface} pointerEvents="none" style={style}>
      <SkeletonLeavingContext.Provider value>{children}</SkeletonLeavingContext.Provider>
    </Box>
  )
}

/**
 * The copy is made in the render that shows the content (state set during render), never from a layout effect: the
 * frame painted in between flashed the whole loaded section before its skeleton came back over it. With motion reduced
 * there is no copy and no morph: the content replaces the skeleton at once.
 */
export const SkeletonSlot = ({children, id, isLoading, placeholder, testID, ...sx}: SkeletonSlotProps) => {
  const scope = useSkeletonScope()
  const reduced = useReducedMotion()
  const isControlled = isLoading !== undefined
  const isShown = isControlled ? !isLoading : !scope || scope.isContentShown
  // While a skeleton waits for its content, the content mounts hidden under it.
  const isMounted = isShown || (!isControlled && !!scope?.isContentReady)
  const [tracked, setTracked] = useState({id, isShown})
  const [overlay, setOverlay] = useState<SlotOverlay | null>(null)
  // A row that mounts already loaded while its list reveals fades in with the rest.
  const [entering] = useState(() => (isControlled && isShown && scope?.isRevealing ? SLOT_ENTERING : undefined))
  const committedId = useRef(id)
  const isSameSlot = committedId.current === id

  const clearOverlay = useCallback(() => setOverlay(null), [])

  if (tracked.id !== id) {
    setTracked({id, isShown})
    setOverlay(null)
  } else if (tracked.isShown !== isShown) {
    setTracked({id, isShown})
    setOverlay(isShown && placeholder && !reduced ? {element: placeholder, id: nextOverlayId()} : null)
  }

  useLayoutEffect(() => {
    committedId.current = id
  })

  return (
    <Box
      {...sx}
      animated
      entering={entering}
      layout={isSameSlot && !reduced ? SLOT_LAYOUT : undefined}
      overflow="hidden"
      testID={testID}
    >
      {isShown ? null : <Box>{placeholder}</Box>}
      {isMounted ? (
        <Box
          aria-hidden={!isShown}
          pointerEvents={isShown ? 'auto' : 'none'}
          style={isShown ? undefined : HIDDEN_CONTENT_STYLE}
        >
          {children}
        </Box>
      ) : null}
      {overlay ? (
        <SkeletonSlotOverlay key={overlay.id} onFinish={clearOverlay}>
          {overlay.element}
        </SkeletonSlotOverlay>
      ) : null}
    </Box>
  )
}
