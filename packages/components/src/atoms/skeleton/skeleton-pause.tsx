import {useContext} from 'react'

import type {SkeletonPauseProps} from './skeleton.types'
import {SkeletonPauseContext} from './skeleton-context'

/** A provider only. Nothing may loop for ever where an end-to-end run waits for the screen to settle. */
export const SkeletonPause = ({children, isPaused}: SkeletonPauseProps) => {
  const isPausedAbove = useContext(SkeletonPauseContext)

  return <SkeletonPauseContext.Provider value={isPaused || isPausedAbove}>{children}</SkeletonPauseContext.Provider>
}
