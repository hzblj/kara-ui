import {RollingText as Android} from './rolling-text.android'
import {RollingText as Ios} from './rolling-text.ios'
import type {RollingTextComponent} from './rolling-text.types'

export const _ios: RollingTextComponent = Ios
export const _android: RollingTextComponent = Android
