import ExpoModulesCore
import ExpoUI
import SwiftUI

internal enum AppearCurveType: String, Enumerable {
  case spring
  case timing
}

/**
 How an appearing view moves: a spring (`response` in seconds and `dampingRatio`, what `springPhysics` makes of a kara
 spring token) or `duration` milliseconds along the cubic bézier `easing`. JS resolves the motion tokens into it, so
 nothing here knows their values. Without one a view moves on a spring without bounce.
 */
internal struct AppearCurve: Record {
  @Field var type: AppearCurveType = .spring
  @Field var response: Double = 0.3
  @Field var dampingRatio: Double = 1
  @Field var duration: Double = 250
  @Field var easing: [Double] = []

  var animation: Animation {
    switch type {
    case .spring:
      return .spring(response: response, dampingFraction: dampingRatio)
    case .timing:
      let seconds = duration / 1000

      guard easing.count == 4 else {
        return .easeOut(duration: seconds)
      }
      return .timingCurve(easing[0], easing[1], easing[2], easing[3], duration: seconds)
    }
  }
}

/**
 A one-shot enter: the view fades in from `fromScale` and `offsetY` points below its place (above it when negative),
 `delay` milliseconds after it first appears, on `curve`. It plays once per mount, never on a prop update, since the
 state lives in the modifier. Reduce Motion is JS's to apply (`nativeEntering` in `@hzblj/kara-sx` sends a plain fade),
 so `KaraProvider reduceMotion` holds here as everywhere else.

 Registered as `appear` (`ModifierRegistration`). kara's own SwiftUI views take the same record as a prop and apply its
 `motion`.
 */
internal struct AppearModifier: ViewModifier, Record {
  @Field var delay: Double = 0
  @Field var fromScale: Double = 1
  @Field var offsetY: Double = 0
  @Field var curve: AppearCurve?

  /** The record as plain values. A `Field` is a reference, so a copy of the record would share its values. */
  var motion: AppearMotion {
    AppearMotion(
      animation: (curve ?? AppearCurve()).animation,
      delay: delay,
      fromScale: CGFloat(fromScale),
      offsetY: CGFloat(offsetY)
    )
  }

  func body(content: Content) -> some View {
    content.modifier(motion)
  }
}

/** `AppearModifier` as values, which a view can offset for each part of a stagger. */
internal struct AppearMotion: ViewModifier {
  var animation: Animation
  /** Milliseconds. */
  var delay: Double
  var fromScale: CGFloat
  var offsetY: CGFloat

  /** The same motion, `extra` milliseconds later. */
  func delayed(by extra: Double) -> AppearMotion {
    var copy = self
    copy.delay += extra
    return copy
  }

  func body(content: Content) -> some View {
    content.modifier(
      AppearAnimation(animation: animation.delay(delay / 1000), fromScale: fromScale, offsetY: offsetY)
    )
  }
}

/** Kept apart from the records so the state lives in a plain modifier. */
private struct AppearAnimation: ViewModifier {
  let animation: Animation
  let fromScale: CGFloat
  let offsetY: CGFloat

  @State private var shown = false

  func body(content: Content) -> some View {
    content
      .opacity(shown ? 1 : 0)
      .scaleEffect(shown ? 1 : fromScale)
      .offset(y: shown ? 0 : offsetY)
      .onAppear {
        withAnimation(animation) {
          shown = true
        }
      }
  }
}
