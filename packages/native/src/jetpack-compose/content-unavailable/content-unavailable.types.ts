import type {ReactNode} from 'react'
import type {ColorValue} from 'react-native'

import type {ContentUnavailableEntering} from '../../content-unavailable'
import type {TextWeight} from '../../text-weight'

export type {ContentUnavailableEntering} from '../../content-unavailable'

/** One of the state's texts, as a theme variant. Its size follows the system font scale. */
export type ContentUnavailableTextStyle = {
  /** A registered font's name. Unset means the system face. */
  fontFamily?: string
  fontSize: number
  /** Applied to the system face only: with a `fontFamily` the face is the weight. */
  fontWeight?: TextWeight
  lineHeight: number
}

export type ContentUnavailableProps = {
  actionColor?: ColorValue
  /** The link's text. Shown only with `onAction`. */
  actionLabel?: string
  actionStyle?: ContentUnavailableTextStyle
  /** The link's test tag. */
  actionTestID?: string
  /** Composables under the action, a `Button` say. Hidden while `loading`. */
  children?: ReactNode
  entering?: ContentUnavailableEntering
  /** Takes all the space it is offered and centres the content in it, instead of its content's height. */
  fill?: boolean
  iconColor?: ColorValue
  /** A drawable in the app's resources: one of its icons. */
  iconName?: string
  /** Swaps the action for Material's loading indicator. */
  loading?: boolean
  message?: string
  messageColor?: ColorValue
  messageStyle?: ContentUnavailableTextStyle
  onAction?: () => void
  progressColor?: ColorValue
  /** The column's test tag. Not `testID`, which React Native keeps for the view itself. */
  testTag?: string
  title: string
  titleColor?: ColorValue
  titleStyle?: ContentUnavailableTextStyle
}
