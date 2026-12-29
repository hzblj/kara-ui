import {EmptyState as Android} from './empty-state.android'
import {EmptyState as Ios} from './empty-state.ios'
import type {EmptyStateComponent} from './empty-state.types'

export const _ios: EmptyStateComponent = Ios
export const _android: EmptyStateComponent = Android
