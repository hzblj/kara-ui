import {requireNativeModule, type SharedObject} from 'expo'
import {useState} from 'react'

import {KARA_UI_MODULE} from './require-view'

/** A range slider's two values, `lower` never above `upper`. */
export type RangeSliderValue = {lower: number; upper: number}

/**
 * The values of a native range slider, shared with it: a drag writes them before it reports, and a write here moves
 * the thumbs without a render. A write while a thumb is held is ignored on iOS, where the finger wins; one that breaks
 * the slider's bounds is brought within them.
 */
export type RangeSliderSelection = InstanceType<SharedObject> & {
  lower: number
  upper: number
  /** Both values in one write, so the slider never clamps one against the other's old value. */
  setRange: (lower: number, upper: number) => void
}

type KaraUIModule = {RangeSliderSelection: new (lower: number, upper: number) => RangeSliderSelection}

/** A native `fractionDigits` that rounds nothing. */
const NO_FRACTION_DIGITS = -1

/**
 * A selection for one range slider, created once from the first `initialValue` (later ones are ignored: write the
 * selection instead). Freed with the component, when JavaScript collects it.
 */
export const useRangeSliderSelection = (initialValue: RangeSliderValue): RangeSliderSelection => {
  const [selection] = useState(() => {
    const module = requireNativeModule<KaraUIModule>(KARA_UI_MODULE)
    return new module.RangeSliderSelection(initialValue.lower, initialValue.upper)
  })

  return selection
}

/** The digits of a step written out: `1` → 0, `0.25` → 2, `5e-7` → 7. No step rounds nothing. */
const stepFractionDigits = (step: number) => {
  if (!Number.isFinite(step) || step <= 0) {
    return NO_FRACTION_DIGITS
  }

  const [mantissa = '', exponent = '0'] = step.toExponential().split('e')
  const mantissaDigits = mantissa.split('.')[1]?.length ?? 0

  return Math.max(0, mantissaDigits - Number(exponent))
}

/** The digits a range slider rounds to: the ones given, or as many as its step has. */
export const rangeSliderFractionDigits = (step: number, fractionDigits?: number) => {
  if (fractionDigits === undefined) {
    return stepFractionDigits(step)
  }

  return Math.max(0, Math.floor(fractionDigits))
}
