import {nativeEntering} from '@hzblj/kara-sx'
import {duration} from '@hzblj/kara-theme'

/**
 * How the state arrives: the whole of it on `scale`, its title, description and action rising after it on `fadeUp`,
 * one `stagger` apart, as `Stagger` spaces React Native views. With motion reduced everything only fades.
 */
export const emptyStateEntering = (reduced: boolean) => ({
  block: nativeEntering('scale', reduced),
  interval: duration.stagger,
  parts: nativeEntering('fadeUp', reduced),
})
