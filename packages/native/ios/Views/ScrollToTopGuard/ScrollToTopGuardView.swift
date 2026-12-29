import ExpoModulesCore
import UIKit

/// Keeps a tap on its React Native children from also scrolling the screen to its top. On iOS 27 for iPhone (iPadOS
/// since 26) a tap anywhere in the navigation bar scrolls the screen to the top, like a status bar tap: the window
/// scene's `_UIDoubleTapInteraction` calls `UIStatusBarManager handleTapAction:`. Native bar buttons swallow that tap,
/// a `Pressable` in a custom header item does not, so pressing it ran its action and jumped the list underneath.
///
/// Wrap the custom item's content in it: its gesture recognizer never recognizes, but every `UITapGestureRecognizer`
/// outside its own subtree has to wait for it to fail, so the header's scroll to top does not fire. Elsewhere it is a
/// plain view. A port of react-native-screens' experimental `ScrollToTopGuard` (4.27+); swap to theirs once kara is
/// past react-native-screens 4.26.
public final class ScrollToTopGuardView: ExpoView {
  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    if ScrollToTopGuardGestureRecognizer.isHeaderTapScrollingToTop {
      addGestureRecognizer(ScrollToTopGuardGestureRecognizer())
    }
  }
}

private final class ScrollToTopGuardGestureRecognizer: UIGestureRecognizer, UIGestureRecognizerDelegate {
  /// Where a tap in the navigation bar scrolls to the top: iOS 27 on every device, iOS 26 on iPad.
  static var isHeaderTapScrollingToTop: Bool {
    if #available(iOS 27.0, *) {
      return true
    }
    if #available(iOS 26.0, *) {
      return UIDevice.current.userInterfaceIdiom == .pad
    }
    return false
  }

  init() {
    super.init(target: nil, action: nil)
    cancelsTouchesInView = false
    delegate = self
  }

  func gestureRecognizer(
    _ gestureRecognizer: UIGestureRecognizer,
    shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer
  ) -> Bool {
    true
  }

  /// Every tap outside the guarded content waits for this one; the content's own taps (React Native's) do not.
  func gestureRecognizer(
    _ gestureRecognizer: UIGestureRecognizer,
    shouldBeRequiredToFailBy otherGestureRecognizer: UIGestureRecognizer
  ) -> Bool {
    guard otherGestureRecognizer is UITapGestureRecognizer, let guardView = gestureRecognizer.view else {
      return false
    }
    guard let otherView = otherGestureRecognizer.view else {
      return true
    }
    return !otherView.isDescendant(of: guardView)
  }
}
