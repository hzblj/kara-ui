import {RollingText as NativeRollingText} from '@hzblj/kara-native/jetpack-compose'

import {NativeTextFrame, useRollingStyle} from '../native-text'
import type {RollingTextComponent, RollingTextProps} from './rolling-text.types'

/**
 * One Compose `Text` per character, each rolling on its own, laid over an invisible `RnText` of the same string, in
 * its typeface, size and line box (see `NativeTextFrame`).
 */
export const RollingText: RollingTextComponent = ({
  color = 'content.primary',
  strikethrough = false,
  text,
  value,
  variant = 'body',
  ...props
}: RollingTextProps) => {
  const style = useRollingStyle(variant, color)

  return (
    <NativeTextFrame label={text} template={text} variant={variant} {...props}>
      <NativeRollingText {...style} strikethrough={strikethrough} text={text} value={value} />
    </NativeTextFrame>
  )
}
