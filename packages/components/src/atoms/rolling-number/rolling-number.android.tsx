import {RollingNumber as NativeRollingNumber} from '@hzblj/kara-native/jetpack-compose'

import {NativeTextFrame, useRollingStyle} from '../native-text'
import type {RollingNumberComponent, RollingNumberProps} from './rolling-number.types'
import {widestNumber} from './widest-number'

/**
 * One Compose `Text` per digit, each rolling on its own, counted natively from `countFrom` to `value`, laid over an
 * invisible `RnText` of the widest number it shows, in its typeface, size and line box (see `NativeTextFrame`).
 */
export const RollingNumber: RollingNumberComponent = ({
  color = 'content.primary',
  countDuration = 0,
  countFrom,
  value,
  variant = 'body',
  ...props
}: RollingNumberProps) => {
  const style = useRollingStyle(variant, color)
  const target = Math.round(value)
  const origin = countFrom === undefined ? undefined : Math.round(countFrom)

  return (
    <NativeTextFrame label={String(target)} template={widestNumber(target, origin)} variant={variant} {...props}>
      <NativeRollingNumber
        {...style}
        countDuration={Math.max(0, Math.round(countDuration))}
        countFrom={origin}
        value={target}
      />
    </NativeTextFrame>
  )
}
