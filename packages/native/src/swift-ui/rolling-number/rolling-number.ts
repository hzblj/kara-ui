import {requireKaraView} from '../../require-view'
import type {RollingNumberProps} from '../../rolling'

export type {RollingNumberProps} from '../../rolling'

/**
 * A whole number that counts to `value` and rolls each changed digit: SwiftUI `Text` with the `numericText` content
 * transition, set at the trailing edge of its frame. It has no size of its own: lay it over a React Native text of the
 * widest number it shows (kara-components' `RollingNumber` does). Inside a SwiftUI host.
 */
export const RollingNumber = requireKaraView<RollingNumberProps>('RollingNumberView')
