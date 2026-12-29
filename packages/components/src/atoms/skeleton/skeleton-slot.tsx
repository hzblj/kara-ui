import {useReducedMotion} from '@hzblj/kara-theme'
import {type ReactNode, useCallback, useLayoutEffect, useRef, useState} from 'react'
import {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'
import {scheduleOnRN} from 'react-native-worklets'

import {Box} from '../box'
import type {SkeletonSlotProps} from './skeleton.types'
import {
  CONTENT_ARMED,
  CONTENT_SHOWN,
  contentArriving,
  contentEntering,
  nextOverlayId,
  PLACEHOLDER_FADE_TIMING,
  SkeletonLeavingContext,
  SLOT_ENTERING,
  SLOT_LAYOUT,
  useSkeletonScope,
} from './skeleton-context'

/** Content mounted under a skeleton that waits for it: laid out, but taking no room and not seen. */
const HIDDEN_CONTENT_STYLE = [{left: 0, position: 'absolute', right: 0, top: 0} as const, CONTENT_ARMED]

type SlotOverlay = {element: ReactNode; id: number}

type SkeletonSlotOverlayProps = {children: ReactNode; onFinish: () => void}

/**
 * The skeleton's copy over the slot, fading out as a reveal's skeleton does while the content fades in after it: a
 * fade through, on whatever the slot lies on. It has no plate: one of a guessed colour showed as dark boxes on a card,
 * and none can match iOS's translucent sheet. Its bones get no highlight: the copy is leaving from its first frame.
 */
const SkeletonSlotOverlay = ({children, onFinish}: SkeletonSlotOverlayProps) => {
  const opacity = useSharedValue(1)

  useLayoutEffect(() => {
    opacity.value = withTiming(0, PLACEHOLDER_FADE_TIMING, isFinished => {
      if (isFinished) {
        scheduleOnRN(onFinish)
      }
    })
  }, [onFinish, opacity])

  const style = useAnimatedStyle(() => ({opacity: opacity.value}))

  return (
    <Box absolute aria-hidden pointerEvents="none" style={style}>
      <SkeletonLeavingContext.Provider value>{children}</SkeletonLeavingContext.Provider>
    </Box>
  )
}

type SlotContentProps = {children: ReactNode; isArriving: boolean; isShown: boolean}

const slotContentStyle = (isShown: boolean, isArriving: boolean, wasHidden: boolean) => {
  if (!isShown) {
    return HIDDEN_CONTENT_STYLE
  }

  if (!isArriving) {
    return wasHidden ? CONTENT_SHOWN : undefined
  }

  return wasHidden ? contentArriving(0) : contentEntering(0)
}

/**
 * Shown under a copy of its skeleton, the content fades in after it, as `Skeleton.Content` does: by a CSS animation
 * when it mounts with the copy (its own opacity 0, since the animation attaches a commit later), by a transition when
 * it was mounted hidden under a skeleton that waits for it. Shown without a copy it just shows, as a plain view.
 */
const SlotContent = ({children, isArriving, isShown}: SlotContentProps) => {
  const [wasHidden] = useState(!isShown)
  const [isAnimated] = useState(!isShown || isArriving)

  if (!isAnimated) {
    return <Box>{children}</Box>
  }

  return (
    <Box
      animated
      aria-hidden={!isShown}
      pointerEvents={isShown ? 'auto' : 'none'}
      style={slotContentStyle(isShown, isArriving, wasHidden)}
    >
      {children}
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
  const [tracked, setTracked] = useState({id, isArriving: false, isShown})
  const [overlay, setOverlay] = useState<SlotOverlay | null>(null)
  // A row that mounts already loaded while its list reveals fades in with the rest.
  const [entering] = useState(() => (isControlled && isShown && scope?.isRevealing ? SLOT_ENTERING : undefined))
  const committedId = useRef(id)
  const isSameSlot = committedId.current === id

  const clearOverlay = useCallback(() => setOverlay(null), [])

  if (tracked.id !== id) {
    setTracked({id, isArriving: false, isShown})
    setOverlay(null)
  } else if (tracked.isShown !== isShown) {
    const hasCopy = isShown && !!placeholder && !reduced

    setTracked({id, isArriving: hasCopy, isShown})
    setOverlay(hasCopy ? {element: placeholder, id: nextOverlayId()} : null)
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
        <SlotContent isArriving={tracked.isArriving} isShown={isShown}>
          {children}
        </SlotContent>
      ) : null}
      {overlay ? (
        <SkeletonSlotOverlay key={overlay.id} onFinish={clearOverlay}>
          {overlay.element}
        </SkeletonSlotOverlay>
      ) : null}
    </Box>
  )
}
