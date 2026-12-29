import {requireKaraView} from '../../require-view'
import type {RollingTextProps} from '../../rolling'

export type {RollingTextProps, RollSpring} from '../../rolling'

/**
 * A formatted number whose digits roll when `value` changes: SwiftUI `Text` with the `numericText` content transition,
 * set at the trailing edge of its frame. It has no size of its own: lay it over a React Native text of the same string
 * (kara-components' `RollingText` does). Inside a SwiftUI host.
 */
export const RollingText = requireKaraView<RollingTextProps>('RollingTextView')
