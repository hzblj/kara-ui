import type {ReactNode} from 'react'
import type {ViewStyle} from 'react-native'

export type ArrivingBlurProps = {
  /** Milliseconds after the reveal starts that this block's own fade starts: its cascade step. */
  delay: number
}

/**
 * The blur a reveal passes through, by platform. Android blurs each layer itself: the skeleton away as it fades out,
 * each block of content into focus as it fades in. iOS cannot blur a layer, so one soft blur over the leaving skeleton
 * covers both, and the skeleton is lifted over the content while it leaves so the blur lies on top of the two.
 */
export type SkeletonBlurs = {
  /** Inside a block of content, while it fades in. Android only. */
  ArrivingBlur: (props: ArrivingBlurProps) => ReactNode
  /** Inside the fading skeleton, while it fades out. Android only. */
  LeavingBlur: () => ReactNode
  /** Over the leaving skeleton and the content under it, outside anything that fades. iOS only. */
  OverlayBlur: () => ReactNode
  /** What the leaving skeleton adds to its frame, so `OverlayBlur` lies over the content. */
  leavingLayerStyle: ViewStyle | undefined
}
