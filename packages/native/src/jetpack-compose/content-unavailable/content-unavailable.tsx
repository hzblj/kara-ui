import {useCallback} from 'react'

import {requireKaraView} from '../../require-view'
import type {ContentUnavailableProps} from './content-unavailable.types'

const NativeContentUnavailable = requireKaraView<ContentUnavailableProps>('ContentUnavailableView')

/**
 * The empty or error state Material 3 has no component for, in the shape of iOS's `ContentUnavailableView`: a centred
 * column of an app icon, the title, the message, a `TextButton` with an underlined label as the action or a loading
 * indicator in its place, and composables under it. It spans the width and takes its content's height, or with `fill`
 * all it is offered. Inside a Compose host.
 */
export const ContentUnavailable = ({onAction, ...props}: ContentUnavailableProps) => {
  const handleAction = useCallback(() => onAction?.(), [onAction])

  return <NativeContentUnavailable {...props} onAction={handleAction} />
}
