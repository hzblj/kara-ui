import {useReducedMotion} from '@hzblj/kara-theme'
import {useContext, useEffect} from 'react'
import {useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated'

import {Box} from '../box'
import type {SkeletonFadeProps} from './skeleton.types'
import {
  CONTENT_FADE_DELAY,
  CONTENT_FADE_TIMING,
  SkeletonFadeGroupContext,
  useRevealMode,
  useSkeletonScope,
} from './skeleton-context'

/**
 * In a `Skeleton.Crossfade` row it takes the row's opacity; elsewhere in a reveal it fades in by itself, as content
 * does. With motion reduced it shows at once.
 */
export const SkeletonFade = ({children, testID, ...sx}: SkeletonFadeProps) => {
  const group = useContext(SkeletonFadeGroupContext)
  const scope = useSkeletonScope()
  const mode = useRevealMode(scope)
  const reduced = useReducedMotion()
  const isAnimated = group !== null || mode !== 'none'
  const isStarted = mode === 'reveal' || (mode === 'armed' && !!scope?.isContentShown)
  const own = useSharedValue(isAnimated ? 0 : 1)
  const opacity = group?.opacity ?? own
  const style = useAnimatedStyle(() => ({opacity: opacity.value}))

  useEffect(() => {
    if (group || !isAnimated || !isStarted) {
      return
    }

    own.value = reduced ? 1 : withDelay(CONTENT_FADE_DELAY, withTiming(1, CONTENT_FADE_TIMING))
  }, [group, isAnimated, isStarted, own, reduced])

  return (
    <Box {...sx} style={isAnimated ? style : undefined} testID={testID}>
      {children}
    </Box>
  )
}
