import type {ReactElement, ReactNode} from 'react'
import type {Insets, PointProp, StyleProp, ViewStyle} from 'react-native'

export type ScrollEdgeEffect = 'automatic' | 'hard' | 'soft'

/** What the container sets on its scroll view. Any React Native scroll view takes these. */
export type ScrollEdgeScrollableProps = {
  contentInset?: Insets
  contentOffset?: PointProp
  scrollIndicatorInsets?: Insets
}

export type ScrollEdgeContainerProps = {
  /**
   * Adds the bars' heights to the scroll view's `contentInset` (on top of its own) and starts it scrolled to the top
   * of that inset. On by default: a bar laid over padding rather than inset leaves UIKit's scroll pocket invisible
   * until the first scroll. Every inset side is a number, never `undefined`.
   */
  automaticInsets?: boolean
  bottomBar?: ReactNode
  /** Exactly one React Native scroll view. */
  children: ReactElement<ScrollEdgeScrollableProps>
  /**
   * Makes the scroll view its screen's content scroll view for the bottom edge, the one the iOS 26 tab bar watches to
   * minimise on scroll. UIKit otherwise takes the screen's first scroll view, which may be another one.
   */
  contentScrollView?: boolean
  /** How hard both edges cut, unless `topEffect` gives the top its own. `soft` by default. */
  effect?: ScrollEdgeEffect
  /**
   * The bottom bar's height until it is measured. The bars are measured after the first frame, so without it a newly
   * mounted container lays the scroll view out with no bottom inset for that frame.
   */
  initialBottomBarHeight?: number
  /**
   * The top bar's height until it is measured: a caller that already knows it (a pager page, a screen whose bar was
   * measured elsewhere) keeps the first frame's content from starting under the bar.
   */
  initialTopBarHeight?: number
  /**
   * Offsets each new scroll child's top inset by a few ten-thousandths of a point, so a scroll view React Native
   * recycles under the same inset gets it back (React Native 0.86 zeroes it and keeps the old props). On by default.
   * Turn it off for the navigation bar's content scroll view (`topContentScrollView`) when it never remounts under the
   * same `key`: UIKit rounds the offset to pixels, so with a fractional inset the bar never sees the list at its top
   * and a collapsed large title or a hidden search field does not come back.
   */
  insetNudge?: boolean
  /**
   * Under a native header, with the scroll view's `contentInsetAdjustmentBehavior` set to `never`: the native side adds
   * the navigation bar's height to the top bar, in the same frame as the bar moves (its search field opening or
   * closing), so the content and the edge effect follow it exactly. The top bar then holds only what sits under
   * the navigation bar, and `initialTopBarHeight` stays the top inset JS knows: pass the expanded header plus the top
   * bar, never less.
   */
  navigationBarInset?: boolean
  style?: StyleProp<ViewStyle>
  testID?: string
  topBar?: ReactNode
  /**
   * Stretches the top bar's edge effect this far below the bar without moving the content: the room of a title pinned
   * under the bar (drawn by the top bar, below its own height), which would blur like content inside the scroll view.
   * Shows only while the content has scrolled past `topBarOverhangStart`, natively, in the scroll's own frame.
   */
  topBarOverhang?: number
  /**
   * The top edge's style while the overhang shows: `hard` draws the system line under the pinned title. `soft` by
   * default.
   */
  topBarOverhangEffect?: ScrollEdgeEffect
  /**
   * How far the content scrolls from its resting top before the overhang shows: where the pinned title reaches the
   * bar. Unset, the overhang never shows.
   */
  topBarOverhangStart?: number
  /**
   * Makes the scroll view its screen's content scroll view for the top edge, the one the navigation bar follows: its
   * large title collapses and a search field that hides on scroll hides as this scroll view scrolls. UIKit otherwise
   * finds no scroll view inside the container.
   */
  topContentScrollView?: boolean
  /** Hides the top edge effect, e.g. while a cover image sits under the top bar. */
  topEdgeEffectHidden?: boolean
  /** How hard the top edge cuts, when it differs from `effect`: say `hard` under a row of pills over a soft bottom. */
  topEffect?: ScrollEdgeEffect
}
