import type {ViewStyle} from 'react-native'

import {requireKaraView} from '../../require-view'

type NativeInlineLargeTitleProps = {
  disableForceFlatten: boolean
  scrollToTopRequest?: number
  style: ViewStyle
}

export type InlineLargeTitleProps = {
  /**
   * Change it (a counter) to scroll the screen's list to its very top, a stacked search that hides when scrolling shown
   * again. The value it mounts with does nothing.
   */
  scrollToTopRequest?: number
}

const CONTENTS_STYLE: ViewStyle = {display: 'contents'}

const NativeInlineLargeTitle = requireKaraView<NativeInlineLargeTitleProps>('InlineLargeTitleView')

/**
 * iOS 17: the screen's large title on the leading side of the bar row, level with the bar items, as in the Apple TV
 * app, instead of in a row of its own under the bar. The screen needs `headerLargeTitleEnabled`. Mount it anywhere in
 * the screen's tree outside a SwiftUI host; it takes no room (`display: contents`). Earlier iOS ignores it. With a
 * stacked search that hides when scrolling, it also settles a half-hidden search and keeps a shown one shown when the
 * screen comes back.
 */
export const InlineLargeTitle = ({scrollToTopRequest}: InlineLargeTitleProps) => (
  <NativeInlineLargeTitle disableForceFlatten scrollToTopRequest={scrollToTopRequest} style={CONTENTS_STYLE} />
)
