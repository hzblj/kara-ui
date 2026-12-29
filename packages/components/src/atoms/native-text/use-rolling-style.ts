import type {RollingStyleProps, RollSpring} from '@hzblj/kara-native'
import {
  type ColorToken,
  springPhysics,
  type TextVariant,
  useAppTheme,
  useFontScale,
  useReducedMotion,
} from '@hzblj/kara-theme'
import {useMemo} from 'react'
import {Platform} from 'react-native'

import {rnLineHeight} from '../../utils/rn-line-height'

const {dampingRatio, stiffness} = springPhysics('snappy')

/** A price or a count changing in place is a quick, decided change: kara's `snappy` spring. */
const ROLL_SPRING: RollSpring = {dampingRatio, stiffness}

/**
 * What a rolling view needs to match the `RnText` it is laid over glyph for glyph: the variant's face, size and line
 * height, and how it moves. React Native grows that text's size and line height by the user's text size; on iOS the
 * native view gets both already grown, in points, while Compose takes sp and grows them itself. The line height is the
 * one `RnText` sets (`rnLineHeight`), so the two cannot drift apart. With motion reduced a new value shows at once.
 */
export const useRollingStyle = (variant: TextVariant, color: ColorToken): RollingStyleProps => {
  const theme = useAppTheme()
  const fontScale = useFontScale()
  const reduced = useReducedMotion()

  return useMemo(() => {
    const style = theme.typography[variant]
    const scale = Platform.OS === 'ios' ? fontScale : 1

    return {
      animated: !reduced,
      fontFamily: style.fontFamily,
      fontSize: style.fontSize * scale,
      fontWeight: style.fontWeight,
      lineHeight: rnLineHeight(style.lineHeight, fontScale) * scale,
      spring: ROLL_SPRING,
      textColor: theme.color(color),
    }
  }, [color, fontScale, reduced, theme, variant])
}
