import ExpoModulesCore
import SwiftUI
import UIKit

internal final class RollingTextProps: ExpoSwiftUI.ViewProps {
  @Field var text: String = ""
  @Field var value: Double = 0
  @Field var fontFamily: String?
  @Field var fontWeight: String?
  @Field var fontSize: Double = 17
  @Field var lineHeight: Double = 0
  @Field var textColor: Color?
  @Field var strikethrough: Bool = false
  @Field var animated: Bool = true
  @Field var spring: RollSpringRecord?
}

/**
 A formatted string (a price, a total) whose digits roll when `value` changes: a SwiftUI `Text` with
 `contentTransition(.numericText(value:))` (`countsDown:` below iOS 17), the new text set inside the spring from
 `onChange`. The direction comes from `value`, not from the text, so "1 299 Kč" after "999 Kč" rolls up.

 The text it mounts with shows without animation (the shown text is `@State` seeded in `init`), and so do a change
 away from an empty text, a change of the text alone (same `value`) and any change while `animated` is off (motion
 reduced, read in JS so `KaraProvider reduceMotion` counts too).

 It draws at the trailing edge of the React Native text it is laid over (`NativeTextFrame` in kara-components), with
 that text's face, size, tabular figures and line box, so a gained digit appears in its own place and the last one
 never moves. The frame carries the accessibility label; this view is hidden from VoiceOver.
 */
internal struct RollingTextView: ExpoSwiftUI.View {
  @ObservedObject var props: RollingTextProps

  var body: some View {
    RollingTextLabel(
      current: RollingTextContent(text: props.text, value: props.value),
      style: RollingTextStyle(props: props),
      roll: props.animated ? (props.spring ?? RollSpringRecord()).animation : nil
    )
  }
}

private struct RollingTextContent: Equatable {
  let text: String
  let value: Double
}

private struct RollingTextStyle {
  let font: UIFont
  let color: Color
  let line: TextLine
  let strikethrough: Bool

  init(props: RollingTextProps) {
    font = .tabular(family: props.fontFamily, weight: props.fontWeight, size: CGFloat(props.fontSize))
    color = props.textColor ?? .primary
    line = TextLine(font: font, lineHeight: props.lineHeight)
    strikethrough = props.strikethrough
  }
}

private struct RollingTextLabel: View {
  let current: RollingTextContent
  let style: RollingTextStyle
  /// The spring a change rolls on; `nil` while motion is reduced.
  let roll: Animation?

  @State private var shown: RollingTextContent
  @State private var countsDown = false

  init(current: RollingTextContent, style: RollingTextStyle, roll: Animation?) {
    self.current = current
    self.style = style
    self.roll = roll
    _shown = State(initialValue: current)
  }

  var body: some View {
    Text(shown.text)
      .font(Font(style.font))
      .strikethrough(style.strikethrough, color: style.color)
      .foregroundStyle(style.color)
      .lineLimit(1)
      .rollingTextTransition(value: shown.value, countsDown: countsDown, isEnabled: roll != nil)
      .fixedSize()
      .frame(height: style.line.height, alignment: style.line.alignment)
      .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
      .accessibilityHidden(true)
      .modifier(RollingTextChange(current: current, action: show))
  }

  private func show(_ next: RollingTextContent) {
    guard let roll, !shown.text.isEmpty, next.value != shown.value else {
      shown = next
      return
    }

    countsDown = next.value < shown.value
    withAnimation(roll) {
      shown = next
    }
  }
}

/// `onChange(of:)` in the form each iOS version takes: the two-value closure from iOS 17, the one-value one before.
private struct RollingTextChange: ViewModifier {
  let current: RollingTextContent
  let action: (RollingTextContent) -> Void

  @ViewBuilder
  func body(content: Content) -> some View {
    if #available(iOS 17.0, *) {
      content.onChange(of: current) { _, next in action(next) }
    } else {
      content.onChange(of: current) { next in action(next) }
    }
  }
}

private extension View {
  /// `numericText(value:)` takes the direction from the value on iOS 17; before it, `countsDown` says which way.
  @ViewBuilder
  func rollingTextTransition(value: Double, countsDown: Bool, isEnabled: Bool) -> some View {
    if !isEnabled {
      contentTransition(.identity)
    } else if #available(iOS 17.0, *) {
      contentTransition(.numericText(value: value))
    } else {
      contentTransition(.numericText(countsDown: countsDown))
    }
  }
}
