import ExpoModulesCore

public class KaraUIModule: Module {
  public func definition() -> ModuleDefinition {
    Name("KaraUI")

    // The scroll edge effect and Liquid Glass arrived together in iOS 26, so one check answers both.
    Function("isScrollEdgeEffectAvailable") { () -> Bool in
      if #available(iOS 26.0, *) {
        return true
      }
      return false
    }

    // Whether UIKit takes the status bar style from each screen's view controller (the key's default) or from the app.
    Function("isViewControllerBasedStatusBarAppearance") { () -> Bool in
      Bundle.main.object(forInfoDictionaryKey: "UIViewControllerBasedStatusBarAppearance") as? Bool ?? true
    }

    // Synchronous: a transition asks while it builds its style, once per name and appearance (cached in JS).
    Function("resolveSystemColor") { (names: [String], dark: Bool) -> String? in
      SystemColors.hex(names, dark: dark)
    }

    // Colours every list swipe action from then on; the views are wrapped once per process, on the main queue.
    Function("configureSwipeActionAppearance") { (record: SwipeActionAppearanceRecord) in
      DispatchQueue.main.async {
        SwipeActionAppearance.configure(record)
      }
    }

    // Runs once per runtime, and runtimes can start concurrently: both install once per process, thread-safely, and
    // nothing is undone in `OnDestroy` (see `ModifierRegistration`).
    OnCreate {
      OpacityVisibilitySync.install()
      ModifierRegistration.install()
    }

    BlurView.definition()
    ContentUnavailableView.definition()
    ContextMenuView.definition()
    ContextMenuPreviewView.definition()
    ContextMenuExclusionView.definition()
    GlassView.definition()
    IconView.definition()
    InlineLargeTitleView.definition()
    LargeTitleFadeView.definition()
    NavigationBarAnchorView.definition()
    NavigationBarView.definition()
    NavigationItemMorphView.definition()
    NavigationItemSearchView.definition()
    NavigationItemSubtitleView.definition()
    RangeSliderView.definition()
    RangeSliderSelection.definition()
    RevealBlurView.definition()
    RollingNumberView.definition()
    RollingTextView.definition()
    ScrollEdgeContainerView.definition()
    ScrollEdgeScrollableView.definition()
    ScrollEdgeTopBarView.definition()
    ScrollToTopGuardView.definition()
    SegmentedSelection.definition()
    SegmentedControlView.definition()
    SheetGrabberView.definition()
    TabBarExpandOnScrollUpView.definition()
    TooltipView.definition()
  }
}
