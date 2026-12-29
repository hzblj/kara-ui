import {Host, RNHostView} from '@expo/ui/swift-ui'
import {accessibilityProps, splitAccessibility} from '@hzblj/kara-sx'
import {useAppTheme} from '@hzblj/kara-theme'
import {StyleSheet} from 'react-native'

import {useInsideHost} from '../../hooks/host-context'
import {Box} from '../box'
import type {NativeTextFrameComponent, NativeTextFrameProps} from './native-text-frame.types'
import {TemplateText} from './template-text'

/**
 * A SwiftUI text that takes its size from React Native layout: an invisible `RnText` of `template` lays out the box,
 * and a host of its own the size of that text draws the native view over it, out of the way of touches and the safe
 * area. The outer box carries the `sx` and is read as one text. Inside a `Screen` or `Island` it goes into that host
 * through `RNHostView`, sized to it.
 */
export const NativeTextFrame: NativeTextFrameComponent = ({
  children,
  label,
  template,
  testID,
  variant,
  ...props
}: NativeTextFrameProps) => {
  const theme = useAppTheme()
  const insideHost = useInsideHost()
  const [accessibility, sx] = splitAccessibility(props)
  const a11y = accessibilityProps({accessibilityLabel: label, accessible: true, ...accessibility}, 'text')

  const frame = (
    <Box align="flex-start" {...sx} {...a11y} testID={testID}>
      <Box>
        <TemplateText template={template} variant={variant} />
        <Host
          colorScheme={theme.dark ? 'dark' : 'light'}
          ignoreSafeArea="all"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        >
          {children}
        </Host>
      </Box>
    </Box>
  )

  return insideHost ? <RNHostView matchContents>{frame}</RNHostView> : frame
}
