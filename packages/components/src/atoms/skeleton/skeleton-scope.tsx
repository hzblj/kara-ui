import {useContext, useMemo} from 'react'

import type {SkeletonScopeProps} from './skeleton.types'
import {SkeletonAnimationContext, SkeletonScopeContext, scopeStateOf} from './skeleton-context'

/** A provider only: the reveal, and how the bones show that they are loading, for every piece below. */
export const SkeletonScope = ({animation, children, reveal, surface: _surface}: SkeletonScopeProps) => {
  const animationAbove = useContext(SkeletonAnimationContext)
  const value = useMemo(() => scopeStateOf(reveal), [reveal])

  return (
    <SkeletonAnimationContext.Provider value={animation ?? animationAbove}>
      <SkeletonScopeContext.Provider value={value}>{children}</SkeletonScopeContext.Provider>
    </SkeletonAnimationContext.Provider>
  )
}
