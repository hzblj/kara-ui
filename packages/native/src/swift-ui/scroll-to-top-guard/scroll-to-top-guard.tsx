import type {ReactNode} from 'react'

import {requireKaraView} from '../../require-view'

export type ScrollToTopGuardProps = {
  children?: ReactNode
}

/**
 * Wraps a React Native element in a native header item so that pressing it does not also scroll the screen to the top,
 * which a tap anywhere in the navigation bar does on iOS 27 (iPadOS 26). Native bar buttons need none. iOS only.
 */
export const ScrollToTopGuard = requireKaraView<ScrollToTopGuardProps>('ScrollToTopGuardView')
