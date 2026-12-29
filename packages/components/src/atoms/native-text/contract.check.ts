import {NativeTextFrame as Android} from './native-text-frame.android'
import {NativeTextFrame as Ios} from './native-text-frame.ios'
import type {NativeTextFrameComponent} from './native-text-frame.types'

export const _ios: NativeTextFrameComponent = Ios
export const _android: NativeTextFrameComponent = Android
