import {useEffect, useMemo, useState} from 'react'
import {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'
import {scheduleOnRN} from 'react-native-worklets'

import {Box} from '../box'
import type {SkeletonCrossfadeProps} from './skeleton.types'
import {REVEAL_TIMING, SkeletonFadeGroupContext, useRevealMode, useSkeletonScope} from './skeleton-context'

/**
 * The copy lies straight on the row, with no plate: the row's own surface is real and opaque under it, so only the
 * leaves change. Bars fade out while the texts and icons in `Skeleton.Fade` fade in with them; a bar never resizes into
 * its text.
 */
export const SkeletonCrossfade = ({children, placeholder, testID, ...sx}: SkeletonCrossfadeProps) => {
  const scope = useSkeletonScope()
  const mode = useRevealMode(scope)
  const isAnimated = mode !== 'none'
  const isRevealed = mode === 'reveal' || !!scope?.isRevealing
  const [isPlaceholderShown, setIsPlaceholderShown] = useState(isAnimated)
  const contentOpacity = useSharedValue(isAnimated ? 0 : 1)
  const placeholderOpacity = useSharedValue(1)
  const group = useMemo(() => ({opacity: contentOpacity}), [contentOpacity])

  useEffect(() => {
    if (!isAnimated || !isRevealed) {
      return
    }

    contentOpacity.value = withTiming(1, REVEAL_TIMING)
    placeholderOpacity.value = withTiming(0, REVEAL_TIMING, isFinished => {
      if (isFinished) {
        scheduleOnRN(setIsPlaceholderShown, false)
      }
    })
  }, [contentOpacity, isAnimated, isRevealed, placeholderOpacity])

  const placeholderStyle = useAnimatedStyle(() => ({opacity: placeholderOpacity.value}))

  return (
    <Box {...sx} testID={testID}>
      <SkeletonFadeGroupContext.Provider value={isAnimated ? group : null}>
        {children}
      </SkeletonFadeGroupContext.Provider>
      {isPlaceholderShown ? (
        <Box absolute aria-hidden pointerEvents="none" style={placeholderStyle}>
          {placeholder}
        </Box>
      ) : null}
    </Box>
  )
}
