/**
 * How an appearing native view moves: a spring, or a duration along a cubic bézier. Plain numbers, so this package
 * knows no motion token: `nativeEntering` in `@hzblj/kara-sx` makes one from kara's `duration`, `easing` and `springs`.
 */
export type AppearCurve =
  | {
      /** Compose's damping ratio: 1 for no bounce. */
      dampingRatio: number
      /** SwiftUI's response, in seconds. */
      response: number
      /** Compose's stiffness. */
      stiffness: number
      type: 'spring'
    }
  | {
      /** In milliseconds. */
      duration: number
      /** Cubic bézier control points, `x1, y1, x2, y2`. */
      easing: readonly [number, number, number, number]
      type: 'timing'
    }

/**
 * A one-shot native enter for an `@expo/ui` SwiftUI or Compose view: it fades in from `fromScale` and `offsetY` below
 * its place, once per mount, never on a prop update. Every field left out keeps the view where it ends.
 */
export type AppearParams = {
  /** How it moves. A spring without bounce by default. */
  curve?: AppearCurve
  /** Milliseconds after the view first appears. */
  delay?: number
  /** The scale it grows from. 1 by default. */
  fromScale?: number
  /** Points (dp on Android) below its place it rises from; negative settles from above. 0 by default. */
  offsetY?: number
}
