import type {AccessibilityProps, MotionProps, ResponsiveViewSx} from '@hzblj/kara-sx'
import type {ColorToken, TextVariant} from '@hzblj/kara-theme'
import type {ReactNode} from 'react'

/**
 * A formatted number whose digits roll to the next value, the way a price or a total changes in place: up while it
 * grows, down while it falls. The first value shows at once, and so does a new text for the same `value`. Set in
 * tabular figures, so a digit that changes does not move the others.
 *
 * It renders anywhere: it takes its size from React Native layout, as an `RnText` of the same string would, and its
 * box takes `Box`'s `sx` (`align="flex-end"` keeps the text at the trailing edge of a wider box). Inside a `Screen` or
 * an `Island` it joins that host. Screen readers read it as one text, `text` unless `accessibilityLabel` says otherwise.
 */
export type RollingTextProps = ResponsiveViewSx &
  MotionProps &
  AccessibilityProps & {
    /** The text's colour. `content.primary` by default. */
    color?: ColorToken
    /** Strikes the text through: a price that no longer applies. On Android the line breaks while a digit rolls. */
    strikethrough?: boolean
    /** Test identifier, on the React Native view that holds it. */
    testID?: string
    /**
     * The text on screen, formatted: `'1 299 Kč'`, `'£12.40'`, `'3 items'`. One line. Its digits roll when `value`
     * changes; a new text with the same `value` (another currency, another locale) shows at once.
     */
    text: string
    /** The number `text` shows. It says which way the digits roll: up while it grows, down while it falls. */
    value: number
    /** The typography variant. `body` by default. */
    variant?: TextVariant
  }

export type RollingTextComponent = (props: RollingTextProps) => ReactNode
