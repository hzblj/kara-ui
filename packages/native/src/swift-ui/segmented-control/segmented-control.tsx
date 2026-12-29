import {useCallback} from 'react'
import type {NativeSyntheticEvent} from 'react-native'

import {requireKaraView} from '../../require-view'
import {sharedObjectId} from '../../search-voice'
import type {SegmentedControlProps} from './segmented-control.types'
import {useSegmentedSelection} from './use-segmented-selection'

type NativeSegmentedControlProps = Omit<SegmentedControlProps, 'onValueChange' | 'selectedValue'> & {
  onValueChange: (event: NativeSyntheticEvent<{value: string}>) => void
  selection: number | null
}

const NativeSegmentedControl = requireKaraView<NativeSegmentedControlProps>('SegmentedControlView')

/**
 * A `UISegmentedControl` with every colour set from outside — the selected pill, both labels, the track — which the
 * system control and SwiftUI's segmented picker do not allow. A plain `UIView`: it needs no host. The selection is
 * shared with the view, which moves the pill itself on a tap; `selectedValue` corrects it (see `useSegmentedSelection`).
 */
export const SegmentedControl = ({onValueChange, selectedValue, ...props}: SegmentedControlProps) => {
  const {handleValueChange, selection} = useSegmentedSelection(selectedValue, onValueChange)

  const handleNativeValueChange = useCallback(
    (event: NativeSyntheticEvent<{value: string}>) => handleValueChange(event.nativeEvent.value),
    [handleValueChange]
  )

  return (
    <NativeSegmentedControl {...props} onValueChange={handleNativeValueChange} selection={sharedObjectId(selection)} />
  )
}
