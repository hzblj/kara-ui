import type {SkeletonComponent} from './skeleton.types'
import {SkeletonBone} from './skeleton-bone'
import {SkeletonContent} from './skeleton-content'
import {SkeletonCrossfade} from './skeleton-crossfade'
import {SkeletonFade} from './skeleton-fade'
import {SkeletonPause} from './skeleton-pause'
import {SkeletonPlaceholder} from './skeleton-placeholder'
import {SkeletonReveal} from './skeleton-reveal'
import {SkeletonScope} from './skeleton-scope'
import {SkeletonSlot} from './skeleton-slot'
import {SkeletonText} from './skeleton-text'

/**
 * Loading states shaped like the UI they stand for. `Skeleton` is a bone and `Skeleton.Text` lines of text; the rest
 * hands a screen over from its skeleton to its content, timed by `useSkeletonReveal`: `Skeleton.Reveal` for one slot,
 * `Skeleton.Scope` with `Skeleton.Placeholder` and `Skeleton.Content` to crossfade, `Skeleton.Slot` to morph,
 * `Skeleton.Crossfade` and `Skeleton.Fade` for list rows. `Skeleton.Pause` holds every bone below it still.
 */
export const Skeleton: SkeletonComponent = Object.assign(SkeletonBone, {
  Content: SkeletonContent,
  Crossfade: SkeletonCrossfade,
  Fade: SkeletonFade,
  Pause: SkeletonPause,
  Placeholder: SkeletonPlaceholder,
  Reveal: SkeletonReveal,
  Scope: SkeletonScope,
  Slot: SkeletonSlot,
  Text: SkeletonText,
})
