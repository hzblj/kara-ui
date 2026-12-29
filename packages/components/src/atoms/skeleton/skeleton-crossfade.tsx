import {useReducedMotion} from '@hzblj/kara-theme'
import {useEffect, useMemo, useState} from 'react'
import {useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated'
import {scheduleOnRN} from 'react-native-worklets'

import {Box} from '../box'
import type {SkeletonCrossfadeProps} from './skeleton.types'
import {
  CONTENT_FADE_DELAY,
  CONTENT_FADE_TIMING,
  PLACEHOLDER_FADE_TIMING,
  SkeletonFadeGroupContext,
  SkeletonLeavingContext,
  useRevealMode,
  useSkeletonScope,
} from './skeleton-context'

/**
 * The copy lies straight on the row, with no plate: the row's own surface is real and opaque under it, so only the
 * leaves change. Bars fade out while the texts and icons in `Skeleton.Fade` fade in after them, through each other as
 * a scope's reveal does; a bar never resizes into its text. With motion reduced the copy goes at once.
 */
export const SkeletonCrossfade = ({children, placeholder, testID, ...sx}: SkeletonCrossfadeProps) => {
  const scope = useSkeletonScope()
  const mode = useRevealMode(scope)
  const reduced = useReducedMotion()
  const isAnimated = mode !== 'none'
  const isRevealed = mode === 'reveal' || (mode === 'armed' && !!scope?.isContentShown)
  const [isPlaceholderShown, setIsPlaceholderShown] = useState(isAnimated)
  const contentOpacity = useSharedValue(isAnimated ? 0 : 1)
  const placeholderOpacity = useSharedValue(1)
  const group = useMemo(() => ({opacity: contentOpacity}), [contentOpacity])

  useEffect(() => {
    if (!isAnimated || !isRevealed) {
      return
    }

    if (reduced) {
      contentOpacity.value = 1
      setIsPlaceholderShown(false)
      return
    }

    contentOpacity.value = withDelay(CONTENT_FADE_DELAY, withTiming(1, CONTENT_FADE_TIMING))
    placeholderOpacity.value = withTiming(0, PLACEHOLDER_FADE_TIMING, isFinished => {
      if (isFinished) {
        scheduleOnRN(setIsPlaceholderShown, false)
      }
    })
  }, [contentOpacity, isAnimated, isRevealed, placeholderOpacity, reduced])

  const placeholderStyle = useAnimatedStyle(() => ({opacity: placeholderOpacity.value}))

  return (
    <Box {...sx} testID={testID}>
      <SkeletonFadeGroupContext.Provider value={isAnimated ? group : null}>
        {children}
      </SkeletonFadeGroupContext.Provider>
      {isPlaceholderShown ? (
        <Box absolute aria-hidden pointerEvents="none" style={placeholderStyle}>
          <SkeletonLeavingContext.Provider value={isRevealed}>{placeholder}</SkeletonLeavingContext.Provider>
        </Box>
      ) : null}
    </Box>
  )
}
