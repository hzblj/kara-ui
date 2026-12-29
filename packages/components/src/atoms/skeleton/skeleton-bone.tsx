import {type FillToken, useAppTheme, useReducedMotion} from '@hzblj/kara-theme'
import {memo, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState} from 'react'
import type {View} from 'react-native'

import {Box} from '../box'
import {pulseStyle, releasePulse, retainPulse} from './pulse'
import {type ShimmerFrame, shimmerHighlight} from './shimmer'
import type {SkeletonProps, SkeletonTone} from './skeleton.types'
import {SkeletonAnimationContext, SkeletonLeavingContext, SkeletonPauseContext} from './skeleton-context'
import {SkeletonShimmer} from './skeleton-shimmer'

const FILLS = {
  default: 'fill.quaternary',
  inverse: 'fill.inverse',
  strong: 'fill.secondary',
} as const satisfies Record<SkeletonTone, `fill.${FillToken}`>

/**
 * The bone's pulse while it may move: in step with every bone on screen, taken from the shared clock each time it
 * starts. It runs on through a reveal, under the skeleton's own fade: a pulse is even and slow, so the bone only
 * drifts, where stopping it would change the style of every bone in the commit that mounts the content.
 */
const usePulse = (isPulsing: boolean) => {
  const style = useMemo(() => (isPulsing ? pulseStyle() : undefined), [isPulsing])

  useLayoutEffect(() => {
    if (!isPulsing) {
      return
    }

    retainPulse()

    return releasePulse
  }, [isPulsing])

  return style
}

/**
 * A static fill, with nothing animating but its highlight or its pulse. The highlight mounts once the bone knows where it is in the
 * window, and only while it may move: no `isPaused`, no paused `Skeleton.Pause` above, motion not reduced. Mounting it
 * again takes the stream's phase again. It fades away when the skeleton around it starts to leave.
 */
export const SkeletonBone = memo(
  ({
    animation,
    aspectRatio,
    borderRadius = 'small',
    children,
    flex,
    h,
    isPaused = false,
    testID,
    tone = 'default',
    w,
  }: SkeletonProps) => {
    const theme = useAppTheme()
    const reduced = useReducedMotion()
    const isPausedAbove = useContext(SkeletonPauseContext)
    const isLeaving = useContext(SkeletonLeavingContext)
    const scopeAnimation = useContext(SkeletonAnimationContext)
    const ref = useRef<View>(null)
    const [frame, setFrame] = useState<ShimmerFrame | null>(null)
    const isAnimated = !isPaused && !isPausedAbove && !reduced
    const isPulse = (animation ?? scopeAnimation) === 'pulse'
    const pulse = usePulse(isPulse && isAnimated)
    // A bare bone fills the row, unless something else gives it a width: `w`, `flex`, its children, or `h` with a ratio.
    const isWide = w === undefined && flex === undefined && children === undefined && !(aspectRatio && h !== undefined)

    const handleLayout = useCallback(() => {
      ref.current?.measureInWindow((x, y, width, height) => setFrame({height, width, x, y}))
    }, [])

    return (
      <Box
        animated={isPulse}
        aria-hidden
        aspectRatio={aspectRatio}
        bg={FILLS[tone]}
        borderRadius={borderRadius}
        flex={flex}
        h={h}
        onLayout={isPulse ? undefined : handleLayout}
        overflow="hidden"
        ref={ref}
        style={pulse}
        testID={testID}
        w={w}
        wide={isWide}
      >
        {isAnimated && !isPulse && frame ? (
          <SkeletonShimmer frame={frame} highlight={shimmerHighlight(theme, tone)} isLeaving={isLeaving} />
        ) : null}
        {children}
      </Box>
    )
  }
)

SkeletonBone.displayName = 'Skeleton'
