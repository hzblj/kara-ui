import {easing} from '@hzblj/kara-theme'
import {memo, useLayoutEffect, useMemo, useState} from 'react'
import {Image, type ImageStyle, useWindowDimensions, type ViewStyle} from 'react-native'
import Animated, {type CSSAnimationProperties, cubicBezier} from 'react-native-reanimated'

import {
  releaseShimmer,
  retainShimmer,
  SHIMMER_DURATION,
  SHIMMER_FADE_IN_DURATION,
  SHIMMER_FADE_IN_KEYFRAMES,
  SHIMMER_KEYFRAMES,
  SHIMMER_PERIOD,
  SHIMMER_SKEW,
  type ShimmerFrame,
  type ShimmerHighlight,
  shimmerBandWidth,
  shimmerDelay,
  shimmerLayout,
} from './shimmer'

/** Shipped beside this file in `src` and `lib`, so Metro resolves it from the published package. */
const BAND = require('./skeleton-band.png')

/**
 * The strip moves by a CSS animation, run by Reanimated in C++ through the synchronous props path: no worklet per
 * frame, and only `translateX` changes, so no frame goes through layout. The fade in is the highlight arriving over a
 * bone that is already on screen.
 */
const ANIMATION = {
  animationDuration: [SHIMMER_DURATION, SHIMMER_FADE_IN_DURATION],
  animationFillMode: ['none', 'both'],
  animationIterationCount: ['infinite', 1],
  animationName: [SHIMMER_KEYFRAMES, SHIMMER_FADE_IN_KEYFRAMES],
  animationTimingFunction: ['linear', cubicBezier(...easing.out)],
} satisfies CSSAnimationProperties

const BAND_TRANSFORM = [{skewX: SHIMMER_SKEW}]

/**
 * A band is the 256 × 1 PNG (a white raised-cosine ramp) stretched to the band and tinted, never a gradient view: a
 * gradient renders into a bitmap of the view's full size on the main thread on iOS, which cost megabytes and frames
 * per photo-sized bone. `height: '100%'`, because a local image is otherwise sized to the file, 1 pt tall.
 */
const bandStyle = (index: number, bandWidth: number, opacity: number): ImageStyle => ({
  height: '100%',
  left: index * SHIMMER_PERIOD,
  opacity,
  position: 'absolute',
  top: 0,
  transform: BAND_TRANSFORM,
  width: bandWidth,
})

type SkeletonShimmerProps = {
  frame: ShimmerFrame
  highlight: ShimmerHighlight
}

/** The highlight over one bone: a strip of the bands that can cross it, in step with every other bone on screen. */
export const SkeletonShimmer = memo(({frame, highlight}: SkeletonShimmerProps) => {
  const {width: windowWidth} = useWindowDimensions()
  const bandWidth = shimmerBandWidth(windowWidth)
  // Read once, when the strip mounts: a remount takes the stream's phase again.
  const [delays] = useState(() => [shimmerDelay(bandWidth), 0])
  const {bands, left} = useMemo(() => shimmerLayout(frame, bandWidth), [bandWidth, frame])

  useLayoutEffect(() => {
    retainShimmer()

    return releaseShimmer
  }, [])

  const stripStyle = useMemo<ViewStyle & CSSAnimationProperties>(
    () => ({
      ...ANIMATION,
      animationDelay: delays,
      bottom: 0,
      left,
      position: 'absolute',
      top: 0,
      width: (bands - 1) * SHIMMER_PERIOD + bandWidth,
    }),
    [bandWidth, bands, delays, left]
  )

  const bandStyles = useMemo(
    () => Array.from({length: bands}, (_, index) => bandStyle(index, bandWidth, highlight.opacity)),
    [bandWidth, bands, highlight.opacity]
  )

  return (
    <Animated.View pointerEvents="none" style={stripStyle}>
      {bandStyles.map((style, index) => (
        <Image
          fadeDuration={0}
          key={index}
          resizeMode="stretch"
          source={BAND}
          style={style}
          tintColor={highlight.tint}
        />
      ))}
    </Animated.View>
  )
})

SkeletonShimmer.displayName = 'SkeletonShimmer'
