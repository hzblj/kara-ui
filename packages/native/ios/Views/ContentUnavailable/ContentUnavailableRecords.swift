import ExpoModulesCore
import SwiftUI

/** One of the state's texts, as the theme's variant: the face, its exact size and the Dynamic Type curve it follows. */
internal final class ContentUnavailableTextStyleRecord: Record {
  @Field var fontFamily: String?
  @Field var fontSize: Double = 17
  @Field var fontWeight: TextWeight = .regular
  @Field var lineHeight: Double = 22
  @Field var textStyle: ScaledFontTextStyle = .body

  required init() {}
}

/**
 How the state arrives: `block` for the whole of it, `parts` for the title, the message and the action, each one
 `interval` milliseconds after the one before.
 */
internal final class ContentUnavailableEnteringRecord: Record {
  @Field var block: AppearModifier?
  @Field var parts: AppearModifier?
  @Field var interval: Double = 0

  required init() {}

  /** The part at `index`, or nothing without `parts`. */
  func part(_ index: Int) -> AppearMotion? {
    parts?.motion.delayed(by: Double(index) * interval)
  }
}

/** A text style's font and line spacing; nothing without a style, so `ContentUnavailableView`'s own stay. */
internal struct ContentUnavailableFont: ViewModifier {
  let style: ContentUnavailableTextStyleRecord?

  func body(content: Content) -> some View {
    if let style {
      content
        .modifier(
          ScaledFont(
            family: style.fontFamily,
            size: CGFloat(style.fontSize),
            weight: style.fontWeight.swiftUI,
            textStyle: style.textStyle
          )
        )
        .lineSpacing(CGFloat(max(style.lineHeight - style.fontSize, 0)))
    } else {
      content
    }
  }
}

/** An `AppearMotion` when there is one. */
internal struct OptionalAppear: ViewModifier {
  let motion: AppearMotion?

  func body(content: Content) -> some View {
    if let motion {
      content.modifier(motion)
    } else {
      content
    }
  }
}

/** An accessibility identifier when there is one: an empty one would still be set. */
internal struct OptionalIdentifier: ViewModifier {
  let identifier: String?

  func body(content: Content) -> some View {
    if let identifier, !identifier.isEmpty {
      content.accessibilityIdentifier(identifier)
    } else {
      content
    }
  }
}
