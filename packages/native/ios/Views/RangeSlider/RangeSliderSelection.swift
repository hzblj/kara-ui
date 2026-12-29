import ExpoModulesCore

/// A range slider's two values.
struct RangeSliderRange: Equatable {
  var lower: Double
  var upper: Double

  var payload: [String: Any] {
    ["lower": lower, "upper": upper]
  }
}

/**
 * The values of a `RangeSliderView`, shared with JavaScript. A drag writes them here before it sends `onValueChange`,
 * so JavaScript reads `lower` / `upper` without waiting for a render, and a write from JavaScript moves the thumbs with
 * no React commit and no echo of the view's own values. JavaScript reads and writes on its own thread, hence the lock;
 * the view applies a write on the main queue.
 */
public final class RangeSliderSelection: SharedObject {
  weak var view: RangeSliderView?

  private let lock = NSLock()
  private var storedRange: RangeSliderRange

  init(lower: Double, upper: Double) {
    storedRange = RangeSliderRange(lower: lower, upper: upper)
    super.init()
  }

  var range: RangeSliderRange {
    lock.lock()
    defer { lock.unlock() }
    return storedRange
  }

  /// A write from JavaScript: either value, or both. The view brings it within its bounds unless a thumb is held.
  func setFromJS(lower: Double? = nil, upper: Double? = nil) {
    lock.lock()
    storedRange = RangeSliderRange(lower: lower ?? storedRange.lower, upper: upper ?? storedRange.upper)
    lock.unlock()
    DispatchQueue.main.async { [weak self] in
      self?.view?.applySelection()
    }
  }

  /// A write from the view itself: a drag, or a range it had to bring within its bounds.
  func setFromView(_ range: RangeSliderRange) {
    lock.lock()
    storedRange = range
    lock.unlock()
  }
}
