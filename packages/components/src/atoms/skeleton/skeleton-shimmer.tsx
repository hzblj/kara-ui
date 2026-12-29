import {memo, useLayoutEffect, useMemo, useState} from 'react'
import {Image, type ImageStyle, useWindowDimensions, type ViewStyle} from 'react-native'
import Animated, {type CSSAnimationProperties} from 'react-native-reanimated'

import {
  releaseShimmer,
  retainShimmer,
  SHIMMER_DURATION,
  SHIMMER_FADE_IN_DURATION,
  SHIMMER_FADE_IN_KEYFRAMES,
  SHIMMER_FADE_OUT_DURATION,
  SHIMMER_FADE_OUT_KEYFRAMES,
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
/** The `out` token's curve as CSS names it (0, 0, 0.58, 1): React Native's style types take a timing function as a string. */
const FADE_CURVE = 'ease-out'

/**
 * The sweep and, beside it, the fade in, or once the skeleton leaves the fade out in its place: Reanimated matches a
 * strip's animations by name, so the band goes on moving while it fades, where a paused one froze as a stripe over the
 * leaving skeleton.
 */
const animationOf = (isLeaving: boolean) =>
  ({
    animationDuration: [SHIMMER_DURATION, isLeaving ? SHIMMER_FADE_OUT_DURATION : SHIMMER_FADE_IN_DURATION],
    animationFillMode: ['none', isLeaving ? 'forwards' : 'both'],
    animationIterationCount: ['infinite', 1],
    animationName: [SHIMMER_KEYFRAMES, isLeaving ? SHIMMER_FADE_OUT_KEYFRAMES : SHIMMER_FADE_IN_KEYFRAMES],
    animationTimingFunction: ['linear', FADE_CURVE],
  }) satisfies CSSAnimationProperties

const ANIMATION = animationOf(false)

const LEAVING_ANIMATION = animationOf(true)

/**
 * A strip still fading in when its skeleton starts leaving keeps fading in: the fade out starts from full, so swapping
 * to it there would brighten the band first. The skeleton's own fade carries it away.
 */
const hasFadedIn = (mountedAt: number) => Date.now() - mountedAt >= SHIMMER_FADE_IN_DURATION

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
  /** The skeleton is fading out: the band fades away. */
  isLeaving: boolean
}

/**
 * The highlight over one bone: a strip of the bands that can cross it, in step with every other bone on screen. Its
 * own opacity is where its fade starts, 0 while it fades in and 1 once it fades out: Android draws a view's own style
 * for the commit before Reanimated attaches or swaps its animations, so a strip at full showed the band whole at the
 * bone's left end when a skeleton came back, and one at 0 blinked out when the reveal started.
 */
const ShimmerStrip = ({frame, highlight, isLeaving}: SkeletonShimmerProps) => {
  const {width: windowWidth} = useWindowDimensions()
  const bandWidth = shimmerBandWidth(windowWidth)
  // Read once, when the strip mounts: a remount takes the stream's phase again.
  const [delays] = useState(() => [shimmerDelay(bandWidth), 0])
  const [mountedAt] = useState(Date.now)
  const {bands, left} = useMemo(() => shimmerLayout(frame, bandWidth), [bandWidth, frame])

  useLayoutEffect(() => {
    retainShimmer()

    return releaseShimmer
  }, [])

  const stripStyle = useMemo<ViewStyle & CSSAnimationProperties>(() => {
    const isFadingOut = isLeaving && hasFadedIn(mountedAt)

    return {
      ...(isFadingOut ? LEAVING_ANIMATION : ANIMATION),
      animationDelay: delays,
      bottom: 0,
      left,
      opacity: isFadingOut ? 1 : 0,
      position: 'absolute',
      top: 0,
      width: (bands - 1) * SHIMMER_PERIOD + bandWidth,
    }
  }, [bandWidth, bands, delays, isLeaving, left, mountedAt])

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
}

/**
 * A strip that would mount on a skeleton already leaving (a fading copy, a bone measured late) stays out: it would
 * only flash in to fade away. Once loading starts again it comes in like any other.
 */
export const SkeletonShimmer = memo((props: SkeletonShimmerProps) => {
  const [isBornLeaving, setIsBornLeaving] = useState(props.isLeaving)

  if (isBornLeaving && !props.isLeaving) {
    setIsBornLeaving(false)
  }

  return isBornLeaving ? null : <ShimmerStrip {...props} />
})

SkeletonShimmer.displayName = 'SkeletonShimmer'
