import ExpoModulesCore

/**
 * The selected value of a `SegmentedControlView`, shared with JavaScript. A tap stores the tapped value here and the
 * control has already moved the pill, so the selection follows the finger however busy the JavaScript thread is.
 * JavaScript writes a value only when it changed elsewhere or the parent kept its own after a tap; the view then moves
 * the pill to it. JavaScript reads and writes on its own thread, hence the lock.
 */
public final class SegmentedSelection: SharedObject {
  weak var view: SegmentedControlView?

  private let lock = NSLock()
  private var storedValue: String

  init(value: String) {
    storedValue = value
    super.init()
  }

  var value: String {
    lock.lock()
    defer { lock.unlock() }
    return storedValue
  }

  /// A value from JavaScript: the view moves the pill to it on the main queue.
  func setFromJS(_ value: String) {
    store(value)
    DispatchQueue.main.async { [weak self] in
      self?.view?.applySelection()
    }
  }

  /// A tap: UIKit has already moved the pill there.
  func setFromTap(_ value: String) {
    store(value)
  }

  private func store(_ value: String) {
    lock.lock()
    storedValue = value
    lock.unlock()
  }
}
