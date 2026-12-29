import {useCallback} from 'react'

import {requireKaraView} from '../../require-view'
import type {ContentUnavailableProps} from './content-unavailable.types'

const NativeContentUnavailable = requireKaraView<ContentUnavailableProps>('ContentUnavailableView')

/**
 * The empty or error state as iOS draws it, SwiftUI's `ContentUnavailableView` (a `VStack` of the same pieces on iOS
 * 16), with an app icon, the theme's fonts and colours, an underlined link as the action or a spinner in its place, and
 * native children under it. It takes its content's height, or with `fill` all it is offered, centred in the safe
 * area. Inside a SwiftUI host.
 */
export const ContentUnavailable = ({onAction, ...props}: ContentUnavailableProps) => {
  const handleAction = useCallback(() => onAction?.(), [onAction])

  return <NativeContentUnavailable {...props} onAction={handleAction} />
}
