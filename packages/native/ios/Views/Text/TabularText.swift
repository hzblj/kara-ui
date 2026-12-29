import CoreText
import ExpoModulesCore
import SwiftUI
import UIKit

/**
 How a rolling text or number moves to its next value: one of kara's spring tokens as JS resolves it (`springPhysics`),
 mass 1. SwiftUI takes it as a response and a damping fraction.
 */
internal final class RollSpringRecord: Record {
  @Field var dampingRatio: Double = 0.85
  @Field var stiffness: Double = 304.6

  required init() {}

  var animation: Animation {
    .spring(response: 2 * .pi / max(stiffness, 1).squareRoot(), dampingFraction: dampingRatio)
  }
}

internal extension UIFont {
  /// The same face with digits of one width (`kMonospacedNumbersSelector`), what React Native's `tabular-nums` asks for.
  func withTabularDigits() -> UIFont {
    let feature: [UIFontDescriptor.FeatureKey: Int] = [
      .type: kNumberSpacingType,
      .selector: kMonospacedNumbersSelector,
    ]
    let descriptor = fontDescriptor.addingAttributes([.featureSettings: [feature]])
    return UIFont(descriptor: descriptor, size: pointSize)
  }

  /**
   The face a React Native text of the same style draws, in tabular figures: the app's own by name, else the system
   face at the numeric weight React Native was given. A view laid over that text then matches it glyph for glyph.
   */
  static func tabular(family: String?, weight: String?, size: CGFloat) -> UIFont {
    let base = family.flatMap { UIFont(name: $0, size: size) } ?? .systemFont(ofSize: size, weight: systemWeight(weight))
    return base.withTabularDigits()
  }

  /// React Native's own map from a CSS weight to the system face's.
  private static func systemWeight(_ weight: String?) -> UIFont.Weight {
    switch weight {
    case "100": .ultraLight
    case "200": .thin
    case "300": .light
    case "500": .medium
    case "600": .semibold
    case "700", "bold": .bold
    case "800": .heavy
    case "900": .black
    default: .regular
    }
  }
}

/**
 Where one line of text sits in a React Native line box of `lineHeight`, as TextKit sets it: a box taller than the
 font centres the line, a shorter one keeps the descender and cuts the top (React Native only adds a baseline offset in
 the taller case). Without a line height the line is the font's own.
 */
internal struct TextLine {
  let height: CGFloat?
  let alignment: Alignment

  init(font: UIFont, lineHeight: Double) {
    height = lineHeight > 0 ? CGFloat(lineHeight) : nil
    alignment = (height ?? font.lineHeight) < font.lineHeight ? .bottom : .center
  }
}
