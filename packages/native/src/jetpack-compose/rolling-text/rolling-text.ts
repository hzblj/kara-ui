import {requireKaraView} from '../../require-view'
import type {RollingTextProps} from '../../rolling'

export type {RollingTextProps, RollSpring} from '../../rolling'

/**
 * A formatted number whose characters roll when `value` changes, one Compose `Text` per character over the glyph boxes
 * of the whole string, at the trailing edge of its frame. It has no size of its own: lay it over a React Native text of
 * the same string (kara-components' `RollingText` does). Inside a Compose host.
 */
export const RollingText = requireKaraView<RollingTextProps>('RollingTextView')
