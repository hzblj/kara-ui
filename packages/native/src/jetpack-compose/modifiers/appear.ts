import {createModifier, type ModifierConfig} from '@expo/ui/jetpack-compose/modifiers'

import type {AppearParams} from '../../appear'

export type {AppearCurve, AppearParams} from '../../appear'

/**
 * A one-shot enter on any composable: it fades in from `fromScale` and `offsetY`, `delay` after it is attached, on
 * `curve`, once per attach. Native, so it runs in a Compose tree, which Reanimated's `entering` cannot reach.
 * `nativeEntering` (`@hzblj/kara-sx`) makes the params from kara's motion tokens and Reduce Motion.
 */
export const appear = (params: AppearParams): ModifierConfig => createModifier('appear', params)
