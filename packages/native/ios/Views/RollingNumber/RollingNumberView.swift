import ExpoModulesCore
import SwiftUI
import UIKit

internal final class RollingNumberProps: ExpoSwiftUI.ViewProps {
  @Field var value: Int = 0
  @Field var countFrom: Int?
  @Field var countDuration: Double = 0
  @Field var fontFamily: String?
  @Field var fontWeight: String?
  @Field var fontSize: Double = 17
  @Field var lineHeight: Double = 0
  @Field var textColor: Color?
  @Field var animated: Bool = true
  @Field var spring: RollSpringRecord?
}

/**
 An integer that counts to `value` natively and rolls each changed digit (`contentTransition(.numericText(value:))`,
 `countsDown:` below iOS 17). On mount it counts from `countFrom` over `countDuration` ms (ease-out cubic); a later
 `value` counts from the number on screen. The number is stepped from a `.task` every 16 ms, so JS renders nothing
 while it counts. With `animated` off (motion reduced) it shows `value` at once.

 Like `RollingTextView` it draws at the trailing edge of the React Native text it is laid over, the widest number it
 shows, so the ones digit never moves and a new leading digit appears in its own place.
 */
internal struct RollingNumberView: ExpoSwiftUI.View {
  @ObservedObject var props: RollingNumberProps

  var body: some View {
    RollingNumberCounter(
      target: props.value,
      origin: props.countFrom ?? props.value,
      duration: props.countDuration / 1000,
      style: RollingNumberStyle(props: props),
      roll: props.animated ? (props.spring ?? RollSpringRecord()).animation : nil
    )
  }
}

private struct RollingNumberStyle {
  let font: UIFont
  let color: Color
  let line: TextLine

  init(props: RollingNumberProps) {
    font = .tabular(family: props.fontFamily, weight: props.fontWeight, size: CGFloat(props.fontSize))
    color = props.textColor ?? .primary
    line = TextLine(font: font, lineHeight: props.lineHeight)
  }
}

private struct RollingNumberCounter: View {
  let target: Int
  /// Read on mount only: the number the first count starts from.
  let origin: Int
  let duration: TimeInterval
  let style: RollingNumberStyle
  /// The spring a digit rolls on; `nil` while motion is reduced.
  let roll: Animation?

  @State private var shown: Int?

  private static let stepNanoseconds: UInt64 = 16_000_000

  var body: some View {
    let number = shown ?? origin

    Text(String(number))
      .font(Font(style.font))
      .foregroundStyle(style.color)
      .lineLimit(1)
      .rollingNumberTransition(value: number, isEnabled: roll != nil)
      .animation(roll, value: number)
      .fixedSize()
      .frame(height: style.line.height, alignment: style.line.alignment)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
      .accessibilityHidden(true)
      .task(id: target) {
        await count(from: shown ?? origin)
      }
  }

  @MainActor
  private func count(from start: Int) async {
    guard start != target, duration > 0, roll != nil else {
      shown = target
      return
    }

    let begin = Date()

    while !Task.isCancelled {
      let progress = min(1, Date().timeIntervalSince(begin) / duration)
      let next = start + Int((Double(target - start) * Self.easeOut(progress)).rounded())

      if next != shown {
        shown = next
      }
      if progress >= 1 {
        return
      }
      try? await Task.sleep(nanoseconds: Self.stepNanoseconds)
    }
  }

  /// Ease-out cubic: fast at first, settling on the target.
  private static func easeOut(_ progress: Double) -> Double {
    1 - pow(1 - progress, 3)
  }
}

private extension View {
  /// `numericText(value:)` takes the direction from the value on iOS 17; before it every digit rolls up.
  @ViewBuilder
  func rollingNumberTransition(value: Int, isEnabled: Bool) -> some View {
    if !isEnabled {
      contentTransition(.identity)
    } else if #available(iOS 17.0, *) {
      contentTransition(.numericText(value: Double(value)))
    } else {
      contentTransition(.numericText(countsDown: false))
    }
  }
}
