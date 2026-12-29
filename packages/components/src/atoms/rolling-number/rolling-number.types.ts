import type {AccessibilityProps, MotionProps, ResponsiveViewSx} from '@hzblj/kara-sx'
import type {ColorToken, TextVariant} from '@hzblj/kara-theme'
import type {ReactNode} from 'react'

/**
 * A whole number that counts to its value: from `countFrom` when it mounts, and from the number on screen whenever
 * `value` changes, each digit rolling as it changes. Mount it when the count should start: a score at the end of a
 * game, a total once it is known. Set in tabular figures, as wide as the widest number it shows, with the digits at its
 * trailing edge, so the ones digit never moves and a new leading digit appears in its own place.
 *
 * It renders anywhere: it takes its size from React Native layout and its box takes `Box`'s `sx`. Inside a `Screen` or
 * an `Island` it joins that host. Screen readers read `value` at once, unless `accessibilityLabel` says otherwise.
 */
export type RollingNumberProps = ResponsiveViewSx &
  MotionProps &
  AccessibilityProps & {
    /** The text's colour. `content.primary` by default. */
    color?: ColorToken
    /**
     * How long a count takes, in milliseconds, easing out. 0 by default: the number goes straight to `value` and its
     * digits roll there. With motion reduced it always goes straight there, without the roll.
     */
    countDuration?: number
    /**
     * Where the first count starts, when it mounts: `0` for a score counting up. Read once; a later `value` counts from
     * the number on screen. Unset, it starts at `value`.
     */
    countFrom?: number
    /** Test identifier, on the React Native view that holds it. */
    testID?: string
    /** The number it counts to, rounded to a whole one. */
    value: number
    /** The typography variant. `body` by default. */
    variant?: TextVariant
  }

export type RollingNumberComponent = (props: RollingNumberProps) => ReactNode
