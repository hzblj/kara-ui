import {useMemo} from 'react'

import type {SkeletonScopeProps} from './skeleton.types'
import {SkeletonScopeContext, scopeStateOf, useSkeletonScope} from './skeleton-context'

/** A provider only: the reveal, and the surface a fading copy lies on, for every piece below. */
export const SkeletonScope = ({children, reveal, surface}: SkeletonScopeProps) => {
  const parent = useSkeletonScope()
  const plate = surface ?? parent?.surface
  const value = useMemo(() => scopeStateOf(reveal, plate), [plate, reveal])

  return <SkeletonScopeContext.Provider value={value}>{children}</SkeletonScopeContext.Provider>
}
