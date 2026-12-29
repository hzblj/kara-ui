import {RNHostView} from '@expo/ui/jetpack-compose'
import {accessibilityProps, splitAccessibility} from '@hzblj/kara-sx'
import {StyleSheet} from 'react-native'

import {ComposeHost} from '../../hooks/compose-host'
import {useInsideHost} from '../../hooks/host-context'
import {Box} from '../box'
import type {NativeTextFrameComponent, NativeTextFrameProps} from './native-text-frame.types'
import {TemplateText} from './template-text'

/**
 * A Compose text that takes its size from React Native layout: an invisible `RnText` of `template` lays out the box,
 * and a host of its own the size of that text draws the native view over it, out of the way of touches. A host sized
 * by React Native has its size in the first frame; one matching its Compose content learns it only after Compose has
 * laid it out, and a text mounting in a list drew at zero size over the line above, then jumped. The outer box carries
 * the `sx` and is read as one text. Inside a `Screen` or `Island` it goes into that host through `RNHostView`, sized
 * to it.
 */
export const NativeTextFrame: NativeTextFrameComponent = ({
  children,
  label,
  template,
  testID,
  variant,
  ...props
}: NativeTextFrameProps) => {
  const insideHost = useInsideHost()
  const [accessibility, sx] = splitAccessibility(props)
  const a11y = accessibilityProps({accessibilityLabel: label, accessible: true, ...accessibility}, 'text')

  const frame = (
    <Box align="flex-start" {...sx} {...a11y} testID={testID}>
      <Box>
        <TemplateText template={template} variant={variant} />
        <ComposeHost pointerEvents="none" style={StyleSheet.absoluteFill}>
          {children}
        </ComposeHost>
      </Box>
    </Box>
  )

  return insideHost ? <RNHostView matchContents>{frame}</RNHostView> : frame
}
