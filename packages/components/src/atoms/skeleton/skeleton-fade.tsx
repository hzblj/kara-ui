import {useContext, useEffect} from 'react'
import {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated'

import {Box} from '../box'
import type {SkeletonFadeProps} from './skeleton.types'
import {REVEAL_TIMING, SkeletonFadeGroupContext, useRevealMode, useSkeletonScope} from './skeleton-context'

/** In a `Skeleton.Crossfade` row it takes the row's opacity; elsewhere in a reveal it fades by itself, in the same time. */
export const SkeletonFade = ({children, testID, ...sx}: SkeletonFadeProps) => {
  const group = useContext(SkeletonFadeGroupContext)
  const scope = useSkeletonScope()
  const mode = useRevealMode(scope)
  const isAnimated = group !== null || mode !== 'none'
  const isStarted = mode === 'reveal' || !!scope?.isRevealing
  const own = useSharedValue(isAnimated ? 0 : 1)
  const opacity = group?.opacity ?? own
  const style = useAnimatedStyle(() => ({opacity: opacity.value}))

  useEffect(() => {
    if (group || !isAnimated || !isStarted) {
      return
    }

    own.value = withTiming(1, REVEAL_TIMING)
  }, [group, isAnimated, isStarted, own])

  return (
    <Box {...sx} style={isAnimated ? style : undefined} testID={testID}>
      {children}
    </Box>
  )
}
