import {useMemo} from 'react'

import type {SkeletonScopeProps} from './skeleton.types'
import {SkeletonScopeContext, scopeStateOf} from './skeleton-context'

/** A provider only: the reveal, for every piece below. */
export const SkeletonScope = ({children, reveal, surface: _surface}: SkeletonScopeProps) => {
  const value = useMemo(() => scopeStateOf(reveal), [reveal])

  return <SkeletonScopeContext.Provider value={value}>{children}</SkeletonScopeContext.Provider>
}
