import {useRangeSliderSelection} from '@hzblj/kara-native'
import {useCallback, useEffect, useRef} from 'react'

import type {RangeSliderValue} from './range-slider.types'

type Echoes = {lower: Set<number>; upper: Set<number>}

type RangeSliderSyncOptions = {
  onValueChange?: (value: RangeSliderValue) => void
  onValueChangeEnd?: (value: RangeSliderValue) => void
  value: RangeSliderValue
}

/**
 * A value the slider reported itself and the prop brings back late keeps the thumb where it is; anything else moves
 * it. Once the prop has caught up with the thumb, the remembered values are forgotten.
 */
const resolve = (echoes: Set<number>, incoming: number, current: number) => {
  if (!echoes.has(incoming)) {
    echoes.clear()
    return incoming
  }

  if (incoming === current) {
    echoes.clear()
  }

  return current
}

/**
 * Drives the native slider's shared values from a controlled `value`. The thumbs move without a render; `value` only
 * moves them when it says something new: never while a thumb is held, and never back to a value the slider reported
 * itself on its way to where the finger is now (a parent's render behind the drag). After the release the latest
 * `value` is checked again, so a parent that changes what it is given (clamps, rounds, rejects) still wins.
 */
export const useRangeSliderSync = ({onValueChange, onValueChangeEnd, value}: RangeSliderSyncOptions) => {
  const selection = useRangeSliderSelection(value)
  const dragging = useRef(false)
  const echoes = useRef<Echoes>({lower: new Set(), upper: new Set()})
  const latest = useRef(value)
  const {lower, upper} = value

  const sync = useCallback(() => {
    if (dragging.current) {
      return
    }

    const current = {lower: selection.lower, upper: selection.upper}
    const nextLower = resolve(echoes.current.lower, latest.current.lower, current.lower)
    const nextUpper = resolve(echoes.current.upper, latest.current.upper, current.upper)

    if (nextLower !== current.lower || nextUpper !== current.upper) {
      selection.setRange(nextLower, nextUpper)
    }
  }, [selection])

  useEffect(() => {
    latest.current = {lower, upper}
    sync()
  }, [lower, sync, upper])

  const remember = useCallback((reported: RangeSliderValue) => {
    echoes.current.lower.add(reported.lower)
    echoes.current.upper.add(reported.upper)
  }, [])

  const handleValueChange = useCallback(
    (next: RangeSliderValue) => {
      dragging.current = true
      remember(next)
      onValueChange?.(next)
    },
    [onValueChange, remember]
  )

  const handleValueChangeEnd = useCallback(
    (final: RangeSliderValue) => {
      dragging.current = false
      remember(final)
      onValueChangeEnd?.(final)
      sync()
    },
    [onValueChangeEnd, remember, sync]
  )

  return {onValueChange: handleValueChange, onValueChangeEnd: handleValueChangeEnd, selection}
}
