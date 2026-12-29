import {useAppTheme, useFontScale} from '@hzblj/kara-theme'
import {memo} from 'react'

import {Box} from '../box'
import type {SkeletonTextProps} from './skeleton.types'
import {SkeletonBone} from './skeleton-bone'

/** A bar stands for the glyphs, not the line: about the height of a capital with its descender. */
const BAR_TO_FONT_SIZE = 0.8

/**
 * Each line is the variant's line height scaled by the user's text size, as `RnText` scales it, so the skeleton is as
 * tall as the text it stands for and the content arrives without a jump.
 */
export const SkeletonText = memo(
  ({
    align = 'start',
    animation,
    borderRadius = 'small',
    isPaused,
    lines = ['100%'],
    testID,
    tone,
    variant = 'body',
  }: SkeletonTextProps) => {
    const theme = useAppTheme()
    const fontScale = useFontScale()
    const {fontSize, lineHeight} = theme.typography[variant]
    const lineBox = lineHeight * fontScale
    const bar = Math.round(fontSize * fontScale * BAR_TO_FONT_SIZE)

    return (
      <Box aria-hidden testID={testID}>
        {lines.map((width, index) => (
          <Box align={align === 'center' ? 'center' : undefined} h={lineBox} justify="center" key={index}>
            <SkeletonBone
              animation={animation}
              borderRadius={borderRadius}
              h={bar}
              isPaused={isPaused}
              tone={tone}
              w={width}
            />
          </Box>
        ))}
      </Box>
    )
  }
)

SkeletonText.displayName = 'Skeleton.Text'
