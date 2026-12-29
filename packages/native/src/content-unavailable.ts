import type {AppearParams} from './appear'

/**
 * How an empty state arrives: the whole of it with `block`, then the title, the message and the action with `parts`,
 * each one `interval` after the one before. Left out, it appears at once.
 */
export type ContentUnavailableEntering = {
  /** The whole state: a `scale`, say. */
  block?: AppearParams
  /** Milliseconds between one part and the next. */
  interval: number
  /** Each part, the title first. `delay` is the title's; the rest add `interval` per step. */
  parts?: AppearParams
}
