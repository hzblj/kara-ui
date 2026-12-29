import {createModifier} from '@expo/ui/swift-ui/modifiers'

import type {AppearParams} from '../../appear'

export type {AppearCurve, AppearParams} from '../../appear'

/**
 * A one-shot enter on any SwiftUI view: it fades in from `fromScale` and `offsetY`, `delay` after it first appears, on
 * `curve`, once per mount. Native, so it runs in a SwiftUI tree, which Reanimated's `entering` cannot reach.
 * `nativeEntering` (`@hzblj/kara-sx`) makes the params from kara's motion tokens and Reduce Motion.
 */
export const appear = (params: AppearParams) => createModifier('appear', params)
