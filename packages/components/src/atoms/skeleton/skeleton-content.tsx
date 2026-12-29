import type {ResponsiveViewSx} from '@hzblj/kara-sx'
import {duration} from '@hzblj/kara-theme'
import {type ReactNode, useEffect} from 'react'
import {useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated'

import {Box} from '../box'
import type {SkeletonContentProps} from './skeleton.types'
import {
  CROSSFADE,
  cascade,
  MAX_CASCADE_STEPS,
  REVEAL_TIMING,
  type SkeletonScopeState,
  useRequiredSkeletonScope,
  useRevealMode,
} from './skeleton-context'

/** Content mounted under a skeleton that waits for it: laid out, but taking no room and not seen. */
const HIDDEN_STYLE = {left: 0, position: 'absolute', right: 0, top: 0} as const

type ContentBodyProps = {
  children: ReactNode
  enter: 'cascade' | 'crossfade'
  index: number
  scope: SkeletonScopeState
  sx: ResponsiveViewSx
  testID: string | undefined
}

/**
 * Mounted at the reveal, it fades in by `entering`. Mounted earlier, under a skeleton that waits for it, it stays hidden
 * and out of the flow, and fades in by its own opacity when the reveal starts. Mounted outside a reveal, it just shows.
 */
const ContentBody = ({children, enter, index, scope, sx, testID}: ContentBodyProps) => {
  const mode = useRevealMode(scope)
  const opacity = useSharedValue(mode === 'armed' ? 0 : 1)
  const fadeStyle = useAnimatedStyle(() => ({opacity: opacity.value}))
  const isShown = scope.isContentShown
  const step = enter === 'cascade' ? Math.min(Math.max(Math.round(index), 0), MAX_CASCADE_STEPS) : 0

  useEffect(() => {
    if (mode !== 'armed' || !isShown) {
      return
    }

    opacity.value = withDelay(step * duration.stagger, withTiming(1, REVEAL_TIMING))
  }, [isShown, mode, opacity, step])

  if (mode === 'armed') {
    return (
      <Box
        {...sx}
        aria-hidden={!isShown}
        pointerEvents={isShown ? 'auto' : 'none'}
        style={isShown ? fadeStyle : [HIDDEN_STYLE, fadeStyle]}
        testID={testID}
      >
        {children}
      </Box>
    )
  }

  const entering = mode === 'reveal' ? (enter === 'cascade' ? cascade(index) : CROSSFADE) : undefined

  return (
    <Box {...sx} entering={entering} testID={testID}>
      {children}
    </Box>
  )
}

/** Renders while the scope shows the content, and while a skeleton that waits for it prepares it underneath. */
export const SkeletonContent = ({children, enter = 'crossfade', index = 0, testID, ...sx}: SkeletonContentProps) => {
  const scope = useRequiredSkeletonScope('Skeleton.Content')

  if (!scope.isContentShown && !scope.isContentReady) {
    return null
  }

  return (
    <ContentBody enter={enter} index={index} scope={scope} sx={sx} testID={testID}>
      {children}
    </ContentBody>
  )
}
