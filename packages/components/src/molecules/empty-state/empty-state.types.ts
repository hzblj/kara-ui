import type {ReactNode} from 'react'
import type {IconName} from '../../atoms/icon'

/**
 * The "nothing here" placeholder for an empty list, a failed search or a cleared inbox, drawn by the platform:
 * SwiftUI's `ContentUnavailableView` on iOS, a Material column in its shape on Android. It arrives natively, the whole
 * state growing in and its lines rising after it one by one, and only fades with motion reduced.
 *
 * It renders anywhere: inside a `Screen` or `Island` it joins that host, elsewhere it brings its own, sized to its
 * content. Offer a way out with `actionLabel` and `onAction` (an underlined link, a retry say), or put a `Button` in
 * `action`.
 */
export type EmptyStateProps = {
  /**
   * Under the text and the link, inside the state: a `Button`, say, or any other native view. It arrives with the
   * link, and gives way to the spinner while `loading`.
   */
  action?: ReactNode
  /** The underlined link under the text, in the accent colour. Shown together with `onAction`. */
  actionLabel?: string
  /** Test identifier of the link, for UI tests to press. */
  actionTestID?: string
  /** A second line under the title, in the secondary colour. */
  description?: string
  /**
   * Takes all the space it is given instead of its content's height, and centres the content in what the header and
   * the tab bar leave of it: a state filling a screen under a native header sits in the middle of what shows, from
   * the first frame.
   */
  fill?: boolean
  /** One of the app's icons, large and muted above the title. */
  icon?: IconName
  /** Swaps the action (the link and `action`) for a spinner while what it started is still running. */
  loading?: boolean
  /** Called when the link is pressed. */
  onAction?: () => void
  /** Test identifier, forwarded to the native view. */
  testID?: string
  /** The headline. */
  title: string
}

export type EmptyStateComponent = (props: EmptyStateProps) => ReactNode
