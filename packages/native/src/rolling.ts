import type {ColorValue} from 'react-native'

/** How a rolling text or number moves to its next value: a spring token's physics (`springPhysics` in kara-theme). */
export type RollSpring = {
  dampingRatio: number
  stiffness: number
}

/**
 * What both rolling views share: the look of the React Native text they are laid over, which they must match glyph for
 * glyph, and how they move.
 */
export type RollingStyleProps = {
  /** Plays the roll. Off while motion is reduced: a new value shows at once. `true` by default. */
  animated?: boolean
  /** The app's face by name, as React Native's `fontFamily`. Unset for the system face. */
  fontFamily?: string
  /** In points on iOS, already grown by the user's text size as React Native grows it; in sp on Android. */
  fontSize: number
  /** React Native's numeric weight (`'500'`), for the system face; a face of the app's own carries its weight. */
  fontWeight?: string
  /** The line box of the text it covers, in the unit of `fontSize`. The text sits in it as React Native sets it. */
  lineHeight?: number
  /** The spring a change rolls on. kara's `snappy` unless given. */
  spring?: RollSpring
  /** The text's colour. Not `color`, which is a React Native style key. */
  textColor?: ColorValue
}

export type RollingTextProps = RollingStyleProps & {
  /** Strikes the text through: a price that no longer applies. */
  strikethrough?: boolean
  /** The text on screen, formatted. */
  text: string
  /** The number the text shows: a change rolls the digits up while it grows and down while it falls. */
  value: number
}

export type RollingNumberProps = RollingStyleProps & {
  /** How long counting to a new `value` takes, in milliseconds. 0 by default: the digits roll to it at once. */
  countDuration?: number
  /** Where the first count starts, on mount. Read once; later values count from the number on screen. */
  countFrom?: number
  /** The whole number it counts to. */
  value: number
}
