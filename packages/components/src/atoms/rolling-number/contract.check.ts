import {RollingNumber as Android} from './rolling-number.android'
import {RollingNumber as Ios} from './rolling-number.ios'
import type {RollingNumberComponent} from './rolling-number.types'

export const _ios: RollingNumberComponent = Ios
export const _android: RollingNumberComponent = Android
