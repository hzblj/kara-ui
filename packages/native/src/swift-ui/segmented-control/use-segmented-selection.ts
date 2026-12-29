import {requireNativeModule, type SharedObject} from 'expo'
import {useCallback, useLayoutEffect, useRef, useState} from 'react'

import {KARA_UI_MODULE} from '../../require-view'

/** The selected value, shared with the native control: a tap stores the tapped value there itself. */
type SegmentedSelection = InstanceType<SharedObject> & {value: string}

type SegmentedSelectionModule = {SegmentedSelection: new (value: string) => SegmentedSelection}

/**
 * Created once per control. Nothing releases it early: it holds one string, and it goes when JavaScript collects it.
 */
const createSelection = (value: string) => {
  const {SegmentedSelection} = requireNativeModule<SegmentedSelectionModule>(KARA_UI_MODULE)
  return new SegmentedSelection(value)
}

/**
 * Keeps a controlled `selectedValue` and the native control's own selection in step. A tap moves the pill natively and
 * stores its value in the shared selection, so the pill follows the finger however busy JavaScript is. `selectedValue`
 * is written back only when it changed elsewhere or the parent kept its own value after a tap, never as the value just
 * tapped: with quick taps the render for an earlier tap lands after the pill has moved on, and writing that value back
 * jumped the pill and could leave UIKit's indicator off its index. The parent must take a tap in the same render: one
 * set inside `startTransition` commits after this hook's own update, reads as kept, and the pill goes back for a moment.
 */
export const useSegmentedSelection = (selectedValue: string, onValueChange: (value: string) => void) => {
  const [selection] = useState(() => createSelection(selectedValue))
  const tappedValueRef = useRef<string | null>(null)
  const [tapCount, setTapCount] = useState(0)

  // biome-ignore lint/correctness/useExhaustiveDependencies: `tapCount` makes the render after a tap check whether the parent took it
  useLayoutEffect(() => {
    const tappedValue = tappedValueRef.current
    tappedValueRef.current = null

    if (tappedValue === selectedValue || selection.value === selectedValue) {
      return
    }

    selection.value = selectedValue
  }, [selectedValue, selection, tapCount])

  const handleValueChange = useCallback(
    (value: string) => {
      tappedValueRef.current = value
      setTapCount(count => count + 1)
      onValueChange(value)
    },
    [onValueChange]
  )

  return {handleValueChange, selection}
}
