import ExpoModulesCore
import UIKit

/// Keeps its screen's large title inline: on the leading side of the bar row, level with the bar items, the way the
/// Apple TV app's tabs have it (`UINavigationItem.LargeTitleDisplayMode.inline`, iOS 17). UIKit still collapses it
/// into the small title while the content scrolls under the bar.
///
/// react-native-screens knows only `.always` and `.never` and writes the mode on every header update, so the view
/// watches the property and turns each `.always` into `.inline` in the same call, before the bar lays out. The screen
/// needs `headerLargeTitleEnabled`, which sets `prefersLargeTitles` and the large title's font. A layout-less view
/// (`display: contents`) anywhere in the screen's tree; unmounting puts `.always` back. Earlier iOS ignores it.
///
/// A change of `scrollToTopRequest` scrolls the screen's top content scroll view to its very top. With a stacked search
/// that hides when scrolling (`hidesSearchBarWhenScrolling`) the view also keeps that search where the user left it:
/// it holds the flag off while the screen is away with the search shown, and `SearchBarScrollSnap` settles a
/// half-hidden search to shown or hidden. A search that stays put leaves both idle.
public final class InlineLargeTitleView: ExpoView, SearchPresentationListener {
  private static let attachAttempts = 10
  private static let heightTolerance: CGFloat = 0.5
  private static let dismissalFallbackDelay: TimeInterval = 3

  /// A counter: each change scrolls to the top with the search shown. The value the view mounts with does nothing.
  var scrollToTopRequest = 0 {
    didSet {
      guard scrollToTopRequest != oldValue, navigationItem != nil else {
        return
      }
      scrollToTop()
    }
  }

  private weak var navigationItem: UINavigationItem?
  private weak var searchRelay: SearchPresentationRelay?
  private weak var observedSearchBar: UISearchBar?
  private var observations: [NSKeyValueObservation] = []
  private var searchBarObservation: NSKeyValueObservation?
  private var isSearchPresented = false
  private var pendingDismissals = 0
  private var searchTransitions = 0
  private var isUpdateScheduled = false
  private var isHoldingSearchBar = false
  private var requestedHidesSearchBar = true
  private var searchBarHolds = 0
  private var fullBarHeight: CGFloat = 0

  private lazy var searchSnap: SearchBarScrollSnap = {
    let snap = SearchBarScrollSnap()
    snap.fullBarHeight = { [weak self] in self?.fullBarHeight ?? 0 }
    snap.onDragStart = { [weak self] in self?.releaseSearchBar() }
    return snap
  }()

  public override func didMoveToSuperview() {
    super.didMoveToSuperview()
    guard superview != nil else {
      reset()
      return
    }
    attach()
  }

  public override func didMoveToWindow() {
    super.didMoveToWindow()
    attach()
    guard window != nil else {
      holdShownSearchBar()
      return
    }
    scheduleSearchBarRelease()
    scheduleUpdate()
  }

  /// The screen's controller is the first one up the responder chain, which reaches it only once Fabric has mounted
  /// the whole branch, so the first attach is retried for a moment.
  private func attach(attempt: Int = 0) {
    guard #available(iOS 17.0, *), superview != nil else {
      return
    }
    guard let item = owningViewController()?.navigationItem else {
      guard attempt < Self.attachAttempts else {
        return
      }
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.05 * Double(attempt + 1)) { [weak self] in
        self?.attach(attempt: attempt + 1)
      }
      return
    }
    guard item !== navigationItem else {
      return
    }
    reset()
    navigationItem = item
    Self.makeInline(item)
    observe(item)
    observeSearchBar(of: item)
  }

  private func observe(_ item: UINavigationItem) {
    observations.append(
      item.observe(\.largeTitleDisplayMode) { item, _ in
        MainActor.assumeIsolated {
          Self.makeInline(item)
        }
      }
    )
    observations.append(
      item.observe(\.searchController) { [weak self] item, _ in
        MainActor.assumeIsolated {
          self?.observeSearchBar(of: item)
        }
      }
    )
    observations.append(
      item.observe(\.hidesSearchBarWhenScrolling) { [weak self] item, _ in
        MainActor.assumeIsolated {
          self?.keepSearchBarHeld(item)
          self?.scheduleUpdate()
        }
      }
    )
  }

  /// Leaves `.never` alone: a screen that turns its large title off keeps it off.
  private static func makeInline(_ item: UINavigationItem) {
    guard #available(iOS 17.0, *), item.largeTitleDisplayMode == .always else {
      return
    }
    item.largeTitleDisplayMode = .inline
  }

  // MARK: Scroll to top

  /// `setContentOffset` past the inset by the search's hidden part: React Native's `scrollTo` clamps to the inset,
  /// which leaves a scrolled-away search out. UIKit brings the search back as the content moves down.
  private func scrollToTop() {
    guard let scrollView = topScrollView() else {
      return
    }
    let hiddenSearch = navigationItem?.searchController.map { searchController -> CGFloat in
      let visible = searchController.searchBar.bounds.height
      return max(fullBarHeight - visible, 0)
    } ?? 0
    let top = -(scrollView.adjustedContentInset.top + hiddenSearch)
    guard scrollView.contentOffset.y > top + Self.heightTolerance else {
      return
    }
    scrollView.setContentOffset(CGPoint(x: scrollView.contentOffset.x, y: top), animated: true)
  }

  /// The scroll view the bar follows: the one set for the top edge, else the first in the screen's `subviews[0]` chain,
  /// where UIKit looks for it itself.
  private func topScrollView() -> UIScrollView? {
    guard let controller = owningViewController() else {
      return nil
    }
    if let scrollView = controller.contentScrollView(for: .top) {
      return scrollView
    }
    var view = controller.viewIfLoaded?.subviews.first
    while let current = view {
      if let scrollView = current as? UIScrollView {
        return scrollView
      }
      view = current.subviews.first
    }
    return nil
  }

  // MARK: A search that hides when scrolling

  /// On coming back to the window `UINavigationController` recomputes the bar from the content scroll view, and with
  /// `hidesSearchBarWhenScrolling` it hid a search that was shown when the screen left (after a pushed screen closed,
  /// or a tab switch). So the flag stays off from leaving the window, only while the search is shown and not active,
  /// until a main-queue turn after it is back (the controller runs after its subviews' `didMoveToWindow`), a drag, a
  /// search presentation or an unmount. Not longer: with the flag off a later bar layout drew the field white with a
  /// border. A screen that leaves with the search hidden keeps the flag and comes back at the same offset.
  private func holdShownSearchBar() {
    guard let item = navigationItem, let searchBar = item.searchController?.searchBar, !isSearchPresented,
      item.hidesSearchBarWhenScrolling || isHoldingSearchBar, searchBar.bounds.height >= Self.heightTolerance
    else {
      return
    }
    if !isHoldingSearchBar {
      requestedHidesSearchBar = item.hidesSearchBarWhenScrolling
    }
    isHoldingSearchBar = true
    searchBarHolds += 1
    item.hidesSearchBarWhenScrolling = false
  }

  /// react-native-screens writes the flag back on every header update; while held, that is what it asked for.
  private func keepSearchBarHeld(_ item: UINavigationItem) {
    guard isHoldingSearchBar, item.hidesSearchBarWhenScrolling else {
      return
    }
    requestedHidesSearchBar = true
    item.hidesSearchBarWhenScrolling = false
  }

  private func scheduleSearchBarRelease() {
    guard isHoldingSearchBar else {
      return
    }
    searchBarHolds += 1
    let hold = searchBarHolds
    DispatchQueue.main.async { [weak self] in
      guard let self, hold == self.searchBarHolds else {
        return
      }
      self.releaseSearchBar()
    }
  }

  private func releaseSearchBar() {
    guard isHoldingSearchBar else {
      return
    }
    isHoldingSearchBar = false
    searchBarHolds += 1
    navigationItem?.hidesSearchBarWhenScrolling = requestedHidesSearchBar
  }

  private var hidesSearchBar: Bool {
    isHoldingSearchBar ? requestedHidesSearchBar : navigationItem?.hidesSearchBarWhenScrolling == true
  }

  private func observeSearchBar(of item: UINavigationItem) {
    guard let searchController = item.searchController else {
      stopObservingSearchBar()
      stopListeningToPresentation()
      searchSnap.detach()
      return
    }
    listenToPresentation(of: searchController)
    let searchBar = searchController.searchBar
    guard searchBar !== observedSearchBar else {
      return
    }
    stopObservingSearchBar()
    observedSearchBar = searchBar
    searchBarObservation = searchBar.layer.observe(\.bounds) { [weak self] _, _ in
      MainActor.assumeIsolated {
        self?.scheduleUpdate()
      }
    }
    scheduleUpdate()
  }

  private func stopObservingSearchBar() {
    searchBarObservation = nil
    observedSearchBar = nil
    fullBarHeight = 0
  }

  /// One pass a main-queue turn after a change, with the values the change settled on.
  private func scheduleUpdate() {
    guard !isUpdateScheduled else {
      return
    }
    isUpdateScheduled = true
    DispatchQueue.main.async { [weak self] in
      self?.update()
    }
  }

  private func update() {
    isUpdateScheduled = false
    guard let item = navigationItem else {
      return
    }
    guard let searchController = item.searchController, hidesSearchBar else {
      searchSnap.detach()
      return
    }
    searchSnap.attach(searchBar: searchController.searchBar, scrollView: topScrollView())
    guard window != nil, !isSearchPresented, !searchController.isActive, !isContentOverscrolled() else {
      return
    }
    fullBarHeight = max(fullBarHeight, searchController.searchBar.bounds.height)
  }

  /// A list pulled past its top stretches the search bar, which is not its full height.
  private func isContentOverscrolled() -> Bool {
    guard let scrollView = topScrollView() else {
      return false
    }
    return scrollView.contentOffset.y < -scrollView.adjustedContentInset.top - Self.heightTolerance
  }

  // MARK: Search presentation

  private func listenToPresentation(of searchController: UISearchController) {
    let relay = SearchPresentationRelay.relay(for: searchController)
    guard relay !== searchRelay else {
      return
    }
    stopListeningToPresentation()
    relay.add(self)
    searchRelay = relay
    isSearchPresented = searchController.isActive
  }

  private func stopListeningToPresentation() {
    searchRelay?.remove(self)
    searchRelay = nil
    isSearchPresented = false
    pendingDismissals = 0
    searchTransitions += 1
  }

  func searchWillPresent() {
    releaseSearchBar()
    isSearchPresented = true
    searchTransitions += 1
  }

  /// Until `didDismiss`, 1.1 to 1.2 s later, the bar reports the search at full height even over a scrolled list, so
  /// nothing is measured or held until a turn after the last one. Counted, with a fallback, since a presentation in
  /// between can swallow a `didDismiss`.
  func searchWillDismiss() {
    isSearchPresented = true
    pendingDismissals += 1
    searchTransitions += 1
    let transition = searchTransitions
    DispatchQueue.main.asyncAfter(deadline: .now() + Self.dismissalFallbackDelay) { [weak self] in
      self?.abandonDismissal(after: transition)
    }
  }

  func searchDidDismiss() {
    pendingDismissals = max(pendingDismissals - 1, 0)
    guard pendingDismissals == 0 else {
      return
    }
    let transition = searchTransitions
    DispatchQueue.main.async { [weak self] in
      self?.finishSearchDismissal(after: transition)
    }
  }

  private func abandonDismissal(after transition: Int) {
    guard transition == searchTransitions, pendingDismissals > 0 else {
      return
    }
    pendingDismissals = 0
    finishSearchDismissal(after: transition)
  }

  private func finishSearchDismissal(after transition: Int) {
    guard transition == searchTransitions, pendingDismissals == 0,
      navigationItem?.searchController?.isActive != true
    else {
      return
    }
    isSearchPresented = false
    scheduleUpdate()
  }

  // MARK: Lifecycle

  private func reset() {
    releaseSearchBar()
    searchSnap.detach()
    stopListeningToPresentation()
    stopObservingSearchBar()
    observations = []
    guard #available(iOS 17.0, *), let item = navigationItem else {
      return
    }
    navigationItem = nil
    if item.largeTitleDisplayMode == .inline {
      item.largeTitleDisplayMode = .always
    }
  }

  private func owningViewController() -> UIViewController? {
    var responder: UIResponder? = self
    while let current = responder {
      if let controller = current as? UIViewController {
        return controller
      }
      responder = current.next
    }
    return nil
  }
}
