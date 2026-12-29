import type {TextVariant} from '@hzblj/kara-theme'

import {RnText} from '../rn-text'

type TemplateTextProps = {
  template: string
  variant: TextVariant
}

/**
 * The text a native view laid over it takes its size from: an `RnText` of the variant, on one line, in tabular figures
 * as the native view draws them, invisible and out of the accessibility tree.
 */
export const TemplateText = ({template, variant}: TemplateTextProps) => (
  <RnText
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    monospacedDigit
    numberOfLines={1}
    opacity="o0"
    variant={variant}
  >
    {template}
  </RnText>
)
