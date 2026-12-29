import {useCallback, useMemo, useState} from 'react'
import type {LayoutChangeEvent, LayoutRectangle, ViewStyle} from 'react-native'

import {Box} from '../box'
import type {SkeletonPlaceholderProps} from './skeleton.types'
import {skeletonBlurs} from './skeleton-blur'
import {
  PLACEHOLDER_LEAVING,
  PLACEHOLDER_SHOWN,
  SkeletonLeavingContext,
  useRequiredSkeletonScope,
} from './skeleton-context'

const {LeavingBlur, OverlayBlur, leavingLayerStyle} = skeletonBlurs

/**
 * Out of the flow at its last measured frame: the content lays out under it at once, in the place it leaves, and
 * nothing moves while it fades out.
 */
const leavingStyle = ({height, width, x, y}: LayoutRectangle): ViewStyle => ({
  ...leavingLayerStyle,
  height,
  left: x,
  marginBottom: 0,
  marginLeft: 0,
  marginRight: 0,
  marginTop: 0,
  position: 'absolute',
  top: y,
  width,
})

/**
 * There is no `exiting` on purpose: Reanimated drops a view's CSS animations when React unmounts it, so a skeleton
 * removed with an exit animation froze its shimmer mid-fade. It fades by a CSS transition on the inner view and
 * unmounts once the reveal is over; outside the reveal that view is plain opaque, with nothing animated left on it.
 */
export const SkeletonPlaceholder = ({children, isFilled = false, testID, ...sx}: SkeletonPlaceholderProps) => {
  const scope = useRequiredSkeletonScope('Skeleton.Placeholder')
  const [frame, setFrame] = useState<LayoutRectangle | null>(null)
  const {isLeaving} = scope

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (isLeaving) {
        return
      }

      setFrame(event.nativeEvent.layout)
    },
    [isLeaving]
  )

  const style = useMemo(() => (isLeaving && frame ? leavingStyle(frame) : undefined), [frame, isLeaving])

  if (!scope.isPlaceholderShown) {
    return null
  }

  return (
    <Box {...sx} aria-hidden onLayout={handleLayout} pointerEvents="none" style={style} testID={testID}>
      <SkeletonLeavingContext.Provider value={isLeaving}>
        <Box
          animated
          collapsable={false}
          flex={isFilled ? 1 : undefined}
          style={isLeaving ? PLACEHOLDER_LEAVING : PLACEHOLDER_SHOWN}
        >
          {children}
          {isLeaving ? <LeavingBlur /> : null}
        </Box>
      </SkeletonLeavingContext.Provider>
      {isLeaving ? <OverlayBlur /> : null}
    </Box>
  )
}
