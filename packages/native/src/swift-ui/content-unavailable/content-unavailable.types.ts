import type {ReactNode} from 'react'
import type {ColorValue} from 'react-native'

import type {ContentUnavailableEntering} from '../../content-unavailable'
import type {TextWeight} from '../../text-weight'
import type {ScaledFontTextStyle} from '../modifiers/scaled-font'

export type {ContentUnavailableEntering} from '../../content-unavailable'

/** One of the state's texts, as a theme variant: the face, its exact size and the Dynamic Type curve it follows. */
export type ContentUnavailableTextStyle = {
  /** A registered font's name. Unset means the system face. */
  fontFamily?: string
  fontSize: number
  /** Applied to the system face only: with a `fontFamily` the face is the weight. */
  fontWeight?: TextWeight
  lineHeight: number
  /** The text style whose Dynamic Type curve the size follows. `body` by default. */
  textStyle?: ScaledFontTextStyle
}

export type ContentUnavailableProps = {
  actionColor?: ColorValue
  /** The link's text. Shown only with `onAction`. */
  actionLabel?: string
  actionStyle?: ContentUnavailableTextStyle
  /** The link's accessibility identifier. */
  actionTestID?: string
  /** Native views under the action, a `Button` say. Hidden while `loading`. */
  children?: ReactNode
  entering?: ContentUnavailableEntering
  /** Takes all the space it is offered and centres the content in its safe area, instead of its content's height. */
  fill?: boolean
  iconColor?: ColorValue
  /** An image in the app's asset catalog: the custom SF Symbol of one of its icons. */
  iconName?: string
  /** Swaps the action for a spinner. */
  loading?: boolean
  message?: string
  messageColor?: ColorValue
  messageStyle?: ContentUnavailableTextStyle
  onAction?: () => void
  progressColor?: ColorValue
  testID?: string
  title: string
  titleColor?: ColorValue
  titleStyle?: ContentUnavailableTextStyle
}
