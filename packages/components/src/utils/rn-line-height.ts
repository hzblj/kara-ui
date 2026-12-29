import {Platform} from 'react-native'

/**
 * A hundredth of a point off every line on iOS, which no one can see and which keeps the last line on screen. React
 * Native measures a paragraph and rounds the height up to the pixel grid, then draws it into the frame Yoga laid out,
 * and that frame can come back a hair short of the exact height (`53.9998` for three 18 pt lines, depending on where
 * the text sits on the page). With `lineHeight` fixed, the lines need exactly 54 and the text container drops the last
 * one, cutting the line before it off mid-word. Lines a hair shorter leave the rounding room to absorb the error.
 */
const LINE_HEIGHT_SLACK = Platform.OS === 'ios' ? 0.01 : 0

/**
 * The `lineHeight` `RnText` sets for a variant's line height at the user's text size. Shared with the native views laid
 * over an `RnText` (`NativeTextFrame`), which have to sit in exactly the line box React Native draws.
 */
export const rnLineHeight = (lineHeight: number, fontScale: number) => lineHeight * fontScale - LINE_HEIGHT_SLACK
