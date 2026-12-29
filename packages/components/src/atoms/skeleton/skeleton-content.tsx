import type {ResponsiveViewSx} from '@hzblj/kara-sx'
import {duration, useReducedMotion} from '@hzblj/kara-theme'
import type {ReactNode} from 'react'

import {Box} from '../box'
import type {SkeletonContentProps} from './skeleton.types'
import {skeletonBlurs} from './skeleton-blur'
import {
  CONTENT_ARMED,
  CONTENT_SHOWN,
  cascadeStep,
  contentArriving,
  contentEntering,
  type SkeletonScopeState,
  useRequiredSkeletonScope,
  useRevealMode,
} from './skeleton-context'

const {ArrivingBlur} = skeletonBlurs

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
 * Mounted at the reveal, it fades in from its first frame. Mounted earlier, under a skeleton that waits for it, it
 * stays hidden and out of the flow, and fades in when the reveal starts. Either way it waits a quarter of the reveal
 * (plus its cascade step), and on Android it blurs into focus while it fades; the blur stays mounted only while the
 * scope reveals, so a settled screen carries no extra view. Mounted outside a reveal, it just shows.
 */
const ContentBody = ({children, enter, index, scope, sx, testID}: ContentBodyProps) => {
  const mode = useRevealMode(scope)
  const reduced = useReducedMotion()
  const isShown = scope.isContentShown
  const step = enter === 'cascade' ? cascadeStep(index) : 0
  const blur = scope.isRevealing && isShown ? <ArrivingBlur delay={step * duration.stagger} /> : null

  if (mode === 'armed') {
    const shownStyle = reduced ? CONTENT_SHOWN : contentArriving(step)

    return (
      <Box
        {...sx}
        animated
        aria-hidden={!isShown}
        collapsable={false}
        pointerEvents={isShown ? 'auto' : 'none'}
        style={isShown ? shownStyle : [HIDDEN_STYLE, CONTENT_ARMED]}
        testID={testID}
      >
        {children}
        {blur}
      </Box>
    )
  }

  if (mode === 'reveal') {
    return (
      <Box {...sx} animated collapsable={false} style={contentEntering(step)} testID={testID}>
        {children}
        {blur}
      </Box>
    )
  }

  return (
    <Box {...sx} testID={testID}>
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
