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
 * Out of the flow at its last measured frame, fading out: the content lays out under it at once, in the place it
 * leaves, and nothing moves while it goes.
 */
const leavingStyle = ({height, width, x, y}: LayoutRectangle): ViewStyle & typeof PLACEHOLDER_LEAVING => ({
  ...leavingLayerStyle,
  ...PLACEHOLDER_LEAVING,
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
 * One view, the caller's `sx` on it with the bones right inside, so its background, border and child layout (`gap`,
 * alignment) fade with the bones and lay them out. There is no `exiting` on purpose: Reanimated drops a view's CSS
 * animations when React unmounts it, so a skeleton removed with an exit animation froze its shimmer mid-fade. It fades
 * by a CSS transition and unmounts once the reveal is over; outside the reveal it is plain opaque, with nothing
 * animated left on it. Loading again mid-reveal brings a new view, never the leaving one turned opaque: Android
 * applies a dropped transition before React commits, so the old view came back over the content for the frames until
 * the content's unmount landed. The iOS blur lies beside it, over the content too, never inside the view that fades.
 */
export const SkeletonPlaceholder = ({children, isFilled: _isFilled, testID, ...sx}: SkeletonPlaceholderProps) => {
  const scope = useRequiredSkeletonScope('Skeleton.Placeholder')
  const [frame, setFrame] = useState<LayoutRectangle | null>(null)
  const [generation, setGeneration] = useState(0)
  const {isLeaving} = scope
  const [wasLeaving, setWasLeaving] = useState(isLeaving)

  if (wasLeaving !== isLeaving) {
    setWasLeaving(isLeaving)

    if (!isLeaving) {
      setGeneration(current => current + 1)
    }
  }

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (isLeaving) {
        return
      }

      setFrame(event.nativeEvent.layout)
    },
    [isLeaving]
  )

  const style = useMemo(() => {
    if (!isLeaving) {
      return PLACEHOLDER_SHOWN
    }

    return frame ? leavingStyle(frame) : PLACEHOLDER_LEAVING
  }, [frame, isLeaving])

  if (!scope.isPlaceholderShown) {
    return null
  }

  return (
    <>
      <Box
        {...sx}
        animated
        aria-hidden
        collapsable={false}
        key={generation}
        onLayout={handleLayout}
        pointerEvents="none"
        style={style}
        testID={testID}
      >
        <SkeletonLeavingContext.Provider value={isLeaving}>{children}</SkeletonLeavingContext.Provider>
        {isLeaving ? <LeavingBlur /> : null}
      </Box>
      {isLeaving && frame ? <OverlayBlur frame={frame} /> : null}
    </>
  )
}
