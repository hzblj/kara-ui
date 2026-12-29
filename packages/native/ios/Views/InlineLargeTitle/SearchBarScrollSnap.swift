import UIKit

/**
 Settles a stacked search that hides when scrolling (`hidesSearchBarWhenScrolling`) to shown or hidden, as UIKit does
 for its own lists, so it never rests half scrolled away under the bar.

 It listens to the React Native scroll view through its component view's `addScrollListener:` (the `UIScrollView`'s
 own delegate belongs to React Native). A drag whose target would leave the bar partly shown goes to shown or hidden
 instead: by the velocity, else by whether more than half of the bar is still visible. An animated `setContentOffset`
 can still stop half way, so a drag, deceleration, scroll animation or scroll to top that ends partly shown animates
 to the nearer end, at most twice in a row.
 */
@MainActor
final class SearchBarScrollSnap: NSObject, UIScrollViewDelegate {
  private static let addListenerSelector = NSSelectorFromString("addScrollListener:")
  private static let removeListenerSelector = NSSelectorFromString("removeScrollListener:")
  private static let velocityThreshold: CGFloat = 0.2
  private static let tolerance: CGFloat = 0.5
  private static let maxSettleAttempts = 2

  /// The search bar's height while fully shown; 0 until it has been seen, which keeps the snap idle.
  var fullBarHeight: () -> CGFloat = { 0 }
  /// A drag has started on the list.
  var onDragStart: () -> Void = {}

  private weak var searchBar: UISearchBar?
  private weak var scrollView: UIScrollView?
  private weak var listenerHost: NSObject?
  private var isSettleScheduled = false
  private var settleAttempts = 0

  func attach(searchBar: UISearchBar?, scrollView: UIScrollView?) {
    self.searchBar = searchBar
    guard self.scrollView !== scrollView else {
      return
    }
    detachScrollView()
    guard let scrollView, let host = listenerHost(of: scrollView) else {
      return
    }
    host.perform(Self.addListenerSelector, with: self)
    self.scrollView = scrollView
    listenerHost = host
  }

  func detach() {
    detachScrollView()
    searchBar = nil
  }

  func scrollViewWillBeginDragging(_ scrollView: UIScrollView) {
    guard scrollView === self.scrollView else {
      return
    }
    settleAttempts = 0
    onDragStart()
  }

  func scrollViewWillEndDragging(
    _ scrollView: UIScrollView,
    withVelocity velocity: CGPoint,
    targetContentOffset: UnsafeMutablePointer<CGPoint>
  ) {
    guard scrollView === self.scrollView, let bar = partialBar() else {
      return
    }
    let offset = scrollView.contentOffset.y
    let shownOffset = offset - (bar.full - bar.visible)
    let hiddenOffset = offset + bar.visible
    let target = targetContentOffset.pointee.y
    guard target > shownOffset + Self.tolerance, target < hiddenOffset - Self.tolerance else {
      return
    }
    targetContentOffset.pointee.y = shouldHide(bar, velocity: velocity.y) ? hiddenOffset : shownOffset
  }

  func scrollViewDidEndDragging(_ scrollView: UIScrollView, willDecelerate decelerate: Bool) {
    guard scrollView === self.scrollView, !decelerate else {
      return
    }
    scheduleSettle()
  }

  func scrollViewDidEndDecelerating(_ scrollView: UIScrollView) {
    guard scrollView === self.scrollView else {
      return
    }
    scheduleSettle()
  }

  func scrollViewDidEndScrollingAnimation(_ scrollView: UIScrollView) {
    guard scrollView === self.scrollView else {
      return
    }
    scheduleSettle()
  }

  func scrollViewDidScrollToTop(_ scrollView: UIScrollView) {
    guard scrollView === self.scrollView else {
      return
    }
    scheduleSettle()
  }

  private func shouldHide(_ bar: (full: CGFloat, visible: CGFloat), velocity: CGFloat) -> Bool {
    guard abs(velocity) > Self.velocityThreshold else {
      return bar.visible < bar.full / 2
    }
    return velocity > 0
  }

  private func scheduleSettle() {
    guard !isSettleScheduled else {
      return
    }
    isSettleScheduled = true
    DispatchQueue.main.async { [weak self] in
      self?.settle()
    }
  }

  private func settle() {
    isSettleScheduled = false
    guard let scrollView, !scrollView.isTracking, !scrollView.isDecelerating else {
      return
    }
    guard let bar = partialBar() else {
      settleAttempts = 0
      return
    }
    let offset = scrollView.contentOffset
    let target = bar.visible < bar.full / 2 ? offset.y + bar.visible : offset.y - (bar.full - bar.visible)
    guard settleAttempts < Self.maxSettleAttempts, abs(target - offset.y) > Self.tolerance else {
      return
    }
    settleAttempts += 1
    scrollView.setContentOffset(CGPoint(x: offset.x, y: target), animated: true)
  }

  /// The bar's full and visible height while it is partly shown, `nil` while it is fully shown or hidden.
  private func partialBar() -> (full: CGFloat, visible: CGFloat)? {
    guard let searchBar, searchBar.window != nil else {
      return nil
    }
    let full = fullBarHeight()
    let visible = searchBar.bounds.height
    guard full > 0, visible > Self.tolerance, visible < full - Self.tolerance else {
      return nil
    }
    return (full, visible)
  }

  private func detachScrollView() {
    listenerHost?.perform(Self.removeListenerSelector, with: self)
    listenerHost = nil
    scrollView = nil
  }

  /// React Native's `RCTScrollViewComponentView`, the first ancestor of the `UIScrollView` that takes scroll listeners.
  private func listenerHost(of scrollView: UIScrollView) -> NSObject? {
    var ancestor = scrollView.superview
    while let view = ancestor {
      if view.responds(to: Self.addListenerSelector) {
        return view
      }
      ancestor = view.superview
    }
    return nil
  }
}
