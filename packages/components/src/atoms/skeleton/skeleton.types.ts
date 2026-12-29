import type {ResponsiveViewSx, SxDimension} from '@hzblj/kara-sx'
import type {ColorToken, RadiiSize, TextVariant} from '@hzblj/kara-theme'
import type {ReactNode} from 'react'

/**
 * The bone's fill. `default` is `fill.quaternary`; `strong` is `fill.secondary`, for a bone that has to read on a grey
 * surface; `inverse` is `fill.inverse`, for one on the inverted surface (`surface.high.contrast`), shimmering with the
 * softer `fill.shimmer.inverse`.
 */
export type SkeletonTone = 'default' | 'inverse' | 'strong'

/**
 * How a bone shows that it is loading. `shimmer`: one highlight sweeps across every bone on screen in a single slanted
 * stream. `pulse`: every bone dims to half and back once a second, all in step, as transitions.dev's skeleton loader.
 */
export type SkeletonAnimation = 'pulse' | 'shimmer'

/**
 * A bone: a placeholder in the shape of what is loading. One highlight sweeps across every bone on screen in a single
 * slanted stream, so a screen of them reads as one surface. It holds still with motion reduced, under a paused
 * `Skeleton.Pause` and with `isPaused`. Hidden from screen readers: what is loading is for the screen to say. A React
 * Native view, so it needs no host.
 */
export type SkeletonProps = {
  /** How it shows that it is loading. What the `Skeleton.Scope` above says, else `shimmer`. */
  animation?: SkeletonAnimation
  /** Width over height. With `w` or `h` unset, the other follows from it: a photo tile that fills the row. */
  aspectRatio?: number
  /** The corner radius. `small` by default. */
  borderRadius?: RadiiSize
  /** Laid out inside the bone, which takes their size: wrap a layout to make the whole of it one bone. */
  children?: ReactNode
  /** Takes a share of the room along its parent's axis, as `flex` on a `Box`. */
  flex?: number
  /** In points, or a percentage of the parent. Unset, the bone is as tall as its children. */
  h?: SxDimension
  /** Holds the bone still, for one hidden by an ancestor's opacity: a bone that is not seen still animates. */
  isPaused?: boolean
  /** Test identifier, forwarded to the view. */
  testID?: string
  /** The fill, for the surface it sits on. `default` by default. */
  tone?: SkeletonTone
  /** In points, or a percentage of the row (`60%` for a line that ends early). Unset, it fills the row. */
  w?: SxDimension
}

/**
 * Lines of text, as tall as the text they stand for: each line is a box of the variant's line height at the user's text
 * size (as `RnText` sets it), with a bar of 0.8 × the font size centred in it.
 */
export type SkeletonTextProps = {
  /** Where a bar shorter than the line sits. `start` by default. */
  align?: 'center' | 'start'
  /** How the bars show that they are loading, as on `Skeleton`. */
  animation?: SkeletonAnimation
  /** The bars' corner radius. `small` by default. */
  borderRadius?: RadiiSize
  /** Holds the bars still, as on `Skeleton`. */
  isPaused?: boolean
  /** One width per line, in points or a percentage of the row. One full line by default. */
  lines?: SxDimension[]
  /** Test identifier, forwarded to the view. */
  testID?: string
  /** The bars' fill, as on `Skeleton`. `default` by default. */
  tone?: SkeletonTone
  /** The text style the lines stand for. `body` by default. */
  variant?: TextVariant
}

/** How `useSkeletonReveal` hands over. */
export type SkeletonRevealOptions = {
  /**
   * For content that is slow to mount: once loaded, the skeleton stays while the content mounts hidden under it, and
   * the reveal starts when you call `markContentReady()` (at most 600 ms later). Off by default.
   */
  waitsForContent?: boolean
}

/** When to show the skeleton and when the content, from `useSkeletonReveal`. Hand it to `Skeleton.Scope`. */
export type SkeletonRevealState = {
  /** The content is on screen, fading in at first. */
  isContentShown: boolean
  /** The skeleton is on screen, fading out at the end. */
  isPlaceholderShown: boolean
  /** With `waitsForContent`: the content has mounted and laid out, so the reveal can start. */
  markContentReady: () => void
}

/**
 * Carries a `useSkeletonReveal` to the pieces below it: `Skeleton.Placeholder`, `Skeleton.Content`, `Skeleton.Slot`,
 * `Skeleton.Crossfade` and `Skeleton.Fade`. It adds no view.
 */
export type SkeletonScopeProps = {
  /** How every bone below shows that it is loading, unless a bone says otherwise. A scope above's, else `shimmer`. */
  animation?: SkeletonAnimation
  children?: ReactNode
  /** The reveal from `useSkeletonReveal`. */
  reveal: SkeletonRevealState
  /**
   * @deprecated Ignored. A `Skeleton.Slot` skeleton fades out before its content fades in, so it reads on any surface
   * (a page, a card, a sheet) without a colour to match.
   */
  surface?: ColorToken
}

/**
 * The skeleton of a scope. It renders while the scope needs it and shows at once, with no fade in. When the content
 * arrives it leaves the layout where it was and fades out over the content, so nothing moves.
 */
export type SkeletonPlaceholderProps = ResponsiveViewSx & {
  /** The bones, in the layout of the content they stand for. */
  children?: ReactNode
  /**
   * @deprecated Ignored. The bones sit right in the placeholder, so one sized by `flex` or `h` already holds them at
   * its own height.
   */
  isFilled?: boolean
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/**
 * The loaded content of a scope. It renders once the scope reveals it and fades in over the leaving skeleton:
 * `crossfade` for content that matches its skeleton, `cascade` for blocks that come in one after another in screen
 * order (`index`), for content without a matching skeleton.
 */
export type SkeletonContentProps = ResponsiveViewSx & {
  children?: ReactNode
  /** How it comes in when revealed. `crossfade` by default. */
  enter?: 'cascade' | 'crossfade'
  /** Its turn in a `cascade`, one `stagger` step (40 ms) each, up to 8. `0` by default. */
  index?: number
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/**
 * A section that morphs from its skeleton into its content: the slot resizes from the skeleton's height to the
 * content's, its siblings move with it, and the skeleton fades out on top while the content fades in after it. It
 * collapses when the content is empty. Inside `Skeleton.Scope` it follows the reveal; with `isLoading` it follows that
 * instead, for a list row.
 */
export type SkeletonSlotProps = ResponsiveViewSx & {
  /** The content. */
  children?: ReactNode
  /** Which row it is, with `isLoading`. A new `id` is another row: it swaps at once, with no morph and no fade. */
  id?: number | string
  /** Shows the placeholder while true and morphs into the content once false. Unset, the slot follows its scope. */
  isLoading?: boolean
  /** The skeleton of this section. */
  placeholder?: ReactNode
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/**
 * A real row that arrives with a copy of its skeleton laid over it, which fades out while the row's `Skeleton.Fade`
 * children fade in. For lists that drop the skeleton rows the moment the data arrives. Outside a reveal it is the row.
 */
export type SkeletonCrossfadeProps = ResponsiveViewSx & {
  /** The row. */
  children?: ReactNode
  /** The row's skeleton, laid over it. Keep it the row's shape: only the leaves (text, images) should differ. */
  placeholder?: ReactNode
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/**
 * Fades its children in with the reveal: in step with the row's skeleton inside `Skeleton.Crossfade`, with the scope's
 * reveal elsewhere. For the text of a row, and the icon beside it. Outside a reveal it shows them at once.
 */
export type SkeletonFadeProps = ResponsiveViewSx & {
  children?: ReactNode
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/** One slot that crossfades from its skeleton to its content: `useSkeletonReveal` and `Skeleton.Scope` in one. */
export type SkeletonRevealProps = ResponsiveViewSx & {
  /** How the placeholder's bones show that they are loading, as on `Skeleton.Scope`. */
  animation?: SkeletonAnimation
  /** The content, shown once `isLoading` is false. */
  children?: ReactNode
  /** The initial load. Pass `isInitialLoading` or keep the previous data, never a background refetch. */
  isLoading: boolean
  /** The skeleton, shown while `isLoading`. */
  placeholder: ReactNode
  /** Test identifier, forwarded to the view. */
  testID?: string
}

/**
 * Holds every bone below it still: a screen that is not focused, a tab in the background, an end-to-end test run that
 * waits for the screen to settle.
 */
export type SkeletonPauseProps = {
  children?: ReactNode
  /** Pauses the bones while true. A paused ancestor wins. */
  isPaused: boolean
}

export type SkeletonComponent = ((props: SkeletonProps) => ReactNode) & {
  Content: (props: SkeletonContentProps) => ReactNode
  Crossfade: (props: SkeletonCrossfadeProps) => ReactNode
  Fade: (props: SkeletonFadeProps) => ReactNode
  Pause: (props: SkeletonPauseProps) => ReactNode
  Placeholder: (props: SkeletonPlaceholderProps) => ReactNode
  Reveal: (props: SkeletonRevealProps) => ReactNode
  Scope: (props: SkeletonScopeProps) => ReactNode
  Slot: (props: SkeletonSlotProps) => ReactNode
  Text: (props: SkeletonTextProps) => ReactNode
}
