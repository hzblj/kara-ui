import UIKit

/**
 Tells the container whether its scroll child has scrolled past `topBarOverhangStart`
 (`contentOffset.y + contentInset.top` more than 0.5 pt beyond it), so the top bar's overhang and its style show in the
 scroll view's own call, with no React commit. KVO on the offset; an inset change is read a main-queue turn later, once
 UIKit and `ScrollEdgeTopPin` have moved the offset to match. `onChange` runs on every update and the container writes
 only a flip. One observer per scroll view (an associated object), replaced by each setup and detached when the scroll
 view leaves the container, since React Native recycles it. Without a start it reports `false` and observes nothing.
 */
@MainActor
final class ScrollEdgeOverhangObserver {
  private static var observerKey: UInt8 = 0
  private static let startTolerance: CGFloat = 0.5

  private var observations: [NSKeyValueObservation] = []
  private let start: Double
  private let onChange: (Bool) -> Void

  private init(start: Double, onChange: @escaping (Bool) -> Void) {
    self.start = start
    self.onChange = onChange
  }

  static func apply(to scrollView: UIScrollView, start: Double?, onChange: @escaping (Bool) -> Void) {
    guard let start else {
      detach(from: scrollView)
      onChange(false)
      return
    }
    let observer = ScrollEdgeOverhangObserver(start: start, onChange: onChange)
    observer.observations = [
      scrollView.observe(\.contentOffset) { [weak observer] scrollView, _ in
        MainActor.assumeIsolated {
          observer?.update(scrollView)
        }
      },
      scrollView.observe(\.contentInset, options: [.old, .new]) { [weak observer] scrollView, change in
        guard change.oldValue?.top != change.newValue?.top else {
          return
        }
        DispatchQueue.main.async { [weak observer, weak scrollView] in
          guard let observer, let scrollView else {
            return
          }
          observer.update(scrollView)
        }
      },
    ]
    objc_setAssociatedObject(scrollView, &observerKey, observer, .OBJC_ASSOCIATION_RETAIN_NONATOMIC)
    observer.update(scrollView)
  }

  static func detach(from scrollView: UIScrollView) {
    objc_setAssociatedObject(scrollView, &observerKey, nil, .OBJC_ASSOCIATION_RETAIN_NONATOMIC)
  }

  private func update(_ scrollView: UIScrollView) {
    onChange(scrollView.contentOffset.y + scrollView.contentInset.top > start + Self.startTolerance)
  }
}
