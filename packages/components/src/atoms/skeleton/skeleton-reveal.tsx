import {Box} from '../box'
import type {SkeletonRevealProps} from './skeleton.types'
import {SkeletonContent} from './skeleton-content'
import {SkeletonPlaceholder} from './skeleton-placeholder'
import {SkeletonScope} from './skeleton-scope'
import {useSkeletonReveal} from './use-skeleton-reveal'

/** One slot: the placeholder while loading, then the content crossfading over it. The box holds both. */
export const SkeletonReveal = ({animation, children, isLoading, placeholder, testID, ...sx}: SkeletonRevealProps) => {
  const reveal = useSkeletonReveal(isLoading)

  return (
    <SkeletonScope animation={animation} reveal={reveal}>
      <Box {...sx} testID={testID}>
        <SkeletonPlaceholder>{placeholder}</SkeletonPlaceholder>
        <SkeletonContent>{children}</SkeletonContent>
      </Box>
    </SkeletonScope>
  )
}
