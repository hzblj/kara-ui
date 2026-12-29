import type {ReactNode} from 'react'

export type NativeInlineLargeTitleProps = {
  /** iOS: each change scrolls the screen's list to its very top, a stacked search that hides when scrolling shown. */
  scrollToTopRequest?: number
}

export type NativeInlineLargeTitleComponent = (props: NativeInlineLargeTitleProps) => ReactNode
