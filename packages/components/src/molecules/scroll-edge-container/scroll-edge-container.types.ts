import type {ScrollEdgeEffect, ScrollEdgeScrollableProps} from '@hzblj/kara-native/swift-ui'
import type {ResponsiveViewSx} from '@hzblj/kara-sx'
import type {ReactElement, ReactNode} from 'react'

export type {ScrollEdgeEffect, ScrollEdgeScrollableProps} from '@hzblj/kara-native/swift-ui'

/**
 * Bars over one React Native scroll view, with each platform's scroll edge under them: on iOS 26 the system's
 * progressive blur where content scrolls past a bar; on Android a Material top app bar's behaviour, the bars stacked
 * around the scroll view and filling with `surface.secondary` once content scrolls under them. The React Native tier:
 * it needs no host.
 *
 * A screen-level container: wrap the screen's scroll view with it. Mounted inside a cell of a virtualized list on iOS
 * it draws only its bottom bar; the hosted scroll view and the top bar stay blank.
 */
export type ScrollEdgeContainerProps = ResponsiveViewSx & {
  /**
   * iOS: adds the bars' heights to the scroll view's own `contentInset` and starts it at the top of that inset, so the
   * content begins below the top bar and scrolls under it. On by default.
   */
  automaticInsets?: boolean
  /** Laid over the scroll view's bottom edge on iOS; stacked below it on Android, filled while content continues below. */
  bottomBar?: ReactNode
  /** Exactly one React Native scroll view: `RnScrollView`, `RnFlatList`, `RnSectionList`. */
  children: ReactElement<ScrollEdgeScrollableProps>
  /** iOS 26: the tab bar minimises as this scroll view scrolls, not as the screen's first one does. */
  contentScrollView?: boolean
  /** iOS 26: how hard both edges cut, unless `topEffect` gives the top its own. `soft` by default. */
  effect?: ScrollEdgeEffect
  /**
   * iOS: for a scroll view under a native header that runs under the header itself
   * (`contentInsetAdjustmentBehavior="never"`). The header's height is added to the top bar's inset in the same frame
   * as the header changes (its search field opening or closing), so the content and the edge effect follow it exactly.
   * The top bar then holds only what sits under the header. Set `initialTopBarHeight` to the expanded header
   * (`useSearchHeaderInset()` with a search field) plus the top bar, never less.
   */
  headerInset?: boolean
  /** iOS: the bottom bar's height before it is measured, so the first frame already has the inset. */
  initialBottomBarHeight?: number
  /** iOS: the top bar's height before it is measured, so the first frame's content starts below the bar. */
  initialTopBarHeight?: number
  /**
   * iOS: offsets each new scroll view's top inset by a fraction of a point, so a list remounted by `key` gets its inset
   * back (React Native 0.86 drops it). On by default. Turn it off with `topContentScrollView` when the list never
   * remounts under the same `key`: with a fractional inset the header never sees the list at its top, and a collapsed
   * large title or a hidden search field does not come back.
   */
  insetNudge?: boolean
  /** Test identifier, forwarded to the container view. */
  testID?: string
  /** Laid over the scroll view's top edge on iOS; stacked above it on Android, filled once content scrolls under it. */
  topBar?: ReactNode
  /**
   * iOS 26: stretches the top edge effect this far below the top bar without moving the content, once the content has
   * scrolled past `topBarOverhangStart`. For a title pinned under the bar: draw it in the top bar, absolutely placed
   * below the bar's own height, so it blurs nothing and gets the same fog as the bar.
   */
  topBarOverhang?: number
  /** iOS 26: the top edge's style while the overhang shows. `hard` draws the system line under it. `soft` by default. */
  topBarOverhangEffect?: ScrollEdgeEffect
  /**
   * iOS 26: how far the content scrolls from its resting top before the overhang shows, say where the pinned title
   * reaches the bar. Unset, the overhang never shows.
   */
  topBarOverhangStart?: number
  /**
   * iOS: the header follows this scroll view: its large title collapses and a search field that hides on scroll hides
   * as it scrolls. Inside the container the header finds no scroll view of its own.
   */
  topContentScrollView?: boolean
  /** iOS 26: hides the top edge effect, e.g. while a cover image sits under the top bar. */
  topEdgeEffectHidden?: boolean
  /** iOS 26: how hard the top edge cuts, when it differs from `effect`. Say `hard` under a row of pills. */
  topEffect?: ScrollEdgeEffect
}

export type ScrollEdgeContainerComponent = (props: ScrollEdgeContainerProps) => ReactNode
