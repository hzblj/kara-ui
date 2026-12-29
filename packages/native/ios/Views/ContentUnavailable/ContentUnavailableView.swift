import ExpoModulesCore
import SwiftUI

internal final class ContentUnavailableProps: ExpoSwiftUI.ViewProps {
  @Field var title: String = ""
  @Field var message: String?
  @Field var iconName: String?
  @Field var actionLabel: String?
  @Field var actionTestID: String?
  @Field var loading: Bool = false
  @Field var fill: Bool = false
  @Field var titleStyle: ContentUnavailableTextStyleRecord?
  @Field var messageStyle: ContentUnavailableTextStyleRecord?
  @Field var actionStyle: ContentUnavailableTextStyleRecord?
  @Field var titleColor: Color?
  @Field var messageColor: Color?
  @Field var actionColor: Color?
  @Field var iconColor: Color?
  @Field var progressColor: Color?
  @Field var entering: ContentUnavailableEnteringRecord?
  @Field var testID: String?
  var onAction = EventDispatcher()
}

private enum ContentUnavailableMetrics {
  static let fallbackIconSize: CGFloat = 48
  static let fallbackSpacing: CGFloat = 8
  static let fallbackActionSpacing: CGFloat = 16
  static let actionHitOutset: CGFloat = 8
}

/**
 The empty or error state as iOS draws it: SwiftUI's `ContentUnavailableView` (iOS 17; the same pieces in a `VStack`
 on 16) with the app's icon, the theme's fonts and colours, an underlined link as the action (`onAction`) or a spinner
 in its place while `loading`, and any React children (native views, a `Button`) under it. `@expo/ui`'s own
 `ContentUnavailableView` takes neither actions nor fonts.

 It takes its content's height (`fixedSize`), since `ContentUnavailableView` otherwise grows to whatever it is offered,
 so a host sized to its content fits it. With `fill` it takes all it is given instead, and SwiftUI centres the content
 in the host's safe area: under a native header that is below the bar, from the first frame.

 With `entering` the whole state arrives with `block` and the title, the message and the action follow with `parts`,
 one `interval` apart (the action takes the message's turn when there is none).
 */
internal struct ContentUnavailableView: ExpoSwiftUI.View {
  @ObservedObject var props: ContentUnavailableProps

  var body: some View {
    content
      .modifier(OptionalAppear(motion: props.entering?.block?.motion))
      .fixedSize(horizontal: false, vertical: !props.fill)
      .frame(maxWidth: .infinity, maxHeight: props.fill ? .infinity : nil)
      .modifier(OptionalIdentifier(identifier: props.testID))
  }

  private var hasMessage: Bool {
    !(props.message ?? "").isEmpty
  }

  private func part(_ index: Int) -> AppearMotion? {
    props.entering?.part(index)
  }

  @ViewBuilder
  private var content: some View {
    if #available(iOS 17.0, *) {
      SwiftUI.ContentUnavailableView {
        Label {
          titleText
        } icon: {
          icon
        }
      } description: {
        messageText
      } actions: {
        actions
      }
    } else {
      VStack(spacing: ContentUnavailableMetrics.fallbackSpacing) {
        icon
          .font(.system(size: ContentUnavailableMetrics.fallbackIconSize))
        titleText
        messageText
        actions
          .padding(.top, ContentUnavailableMetrics.fallbackActionSpacing)
      }
      .multilineTextAlignment(.center)
      .padding()
      .frame(maxWidth: .infinity)
    }
  }

  @ViewBuilder
  private var icon: some View {
    if let iconName = props.iconName, !iconName.isEmpty {
      Image(iconName)
        .foregroundStyle(props.iconColor ?? Color.secondary)
        .accessibilityHidden(true)
    }
  }

  private var titleText: some View {
    styledText(props.title, style: props.titleStyle, color: props.titleColor ?? Color.primary)
      .accessibilityAddTraits(.isHeader)
      .modifier(OptionalAppear(motion: part(0)))
  }

  @ViewBuilder
  private var messageText: some View {
    if let message = props.message, !message.isEmpty {
      styledText(message, style: props.messageStyle, color: props.messageColor ?? Color.secondary)
        .modifier(OptionalAppear(motion: part(1)))
    }
  }

  /** The link or the spinner, then the React children; each arrives on the same turn. */
  private var actions: some View {
    Group {
      if props.loading {
        ProgressView()
          .tint(props.progressColor)
      } else {
        link
        Children()
      }
    }
    .modifier(OptionalAppear(motion: part(hasMessage ? 2 : 1)))
  }

  @ViewBuilder
  private var link: some View {
    if let label = props.actionLabel, !label.isEmpty {
      let color = props.actionColor ?? Color.accentColor

      Button {
        props.onAction()
      } label: {
        Text(label)
          .underline(true, color: color)
          .modifier(ContentUnavailableFont(style: props.actionStyle))
          .foregroundStyle(color)
          .padding(ContentUnavailableMetrics.actionHitOutset)
          .contentShape(Rectangle())
      }
      .buttonStyle(.plain)
      .modifier(OptionalIdentifier(identifier: props.actionTestID))
      .padding(-ContentUnavailableMetrics.actionHitOutset)
    }
  }

  private func styledText(_ text: String, style: ContentUnavailableTextStyleRecord?, color: Color) -> some View {
    Text(text)
      .modifier(ContentUnavailableFont(style: style))
      .foregroundStyle(color)
      .multilineTextAlignment(.center)
      .fixedSize(horizontal: false, vertical: true)
  }
}
