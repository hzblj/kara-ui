import ExpoModulesCore
import UIKit

/**
 * A slider with two thumbs, which neither UIKit, SwiftUI nor `@expo/ui` has. Two real `UISlider`s lie over each other
 * with clear tracks, so both thumbs are the system's (Liquid Glass on iOS 26), and the track under them is drawn here
 * from the sliders' own `trackRect(forBounds:)` and `thumbRect`. A plain view in React Native layout: it needs no host,
 * and takes its size from layout.
 *
 * The values live in a `RangeSliderSelection`: a drag writes it and sends `onValueChange`, the release sends
 * `onValueChangeFinished`, and a write from JavaScript moves the thumbs unless one is held, where the finger wins. A
 * range that breaks the bounds is brought within them and written back without an event. The sliders hold positions
 * from 0 to 1; `RangeSliderScale` turns them into values.
 */
public final class RangeSliderView: ExpoView {
  let onValueChange = EventDispatcher()
  let onValueChangeFinished = EventDispatcher()

  private let trackView = RangeSliderTrackView()
  private let lowerSlider = RangeSliderThumbSlider()
  private let upperSlider = RangeSliderThumbSlider()

  private var selection: RangeSliderSelection?
  private var scale = RangeSliderScale()

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    addSubview(trackView)

    for slider in [lowerSlider, upperSlider] {
      slider.minimumValue = 0
      slider.maximumValue = 1
      slider.minimumTrackTintColor = .clear
      slider.maximumTrackTintColor = .clear
      slider.addTarget(self, action: #selector(sliderDidChange(_:)), for: .valueChanged)
      slider.addTarget(self, action: #selector(sliderDidEnd), for: [.touchUpInside, .touchUpOutside, .touchCancel])
      slider.onAccessibilityAdjust = { [weak self] in
        self?.sliderDidEnd()
      }
      addSubview(slider)
    }
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    lowerSlider.frame = bounds
    upperSlider.frame = bounds
    layoutTrack()
  }

  /// Both sliders cover the whole view, so the touch goes to the thumb it is nearer to, not to whichever lies on top.
  public override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
    guard isUserInteractionEnabled, !isHidden, alpha > 0.01, self.point(inside: point, with: event) else {
      return nil
    }

    return slider(forTouchAt: point)
  }

  func setSelection(_ selection: RangeSliderSelection) {
    guard selection !== self.selection else {
      return
    }

    self.selection?.view = nil
    self.selection = selection
    selection.view = self
  }

  func setMinimumValue(_ value: Double) {
    scale.minimum = value
  }

  func setMaximumValue(_ value: Double) {
    scale.maximum = value
  }

  func setStep(_ value: Double) {
    scale.step = max(value, 0)
  }

  func setMinimumDistance(_ value: Double) {
    scale.minimumDistance = max(value, 0)
  }

  func setFractionDigits(_ value: Int) {
    scale.fractionDigits = value >= 0 ? value : RangeSliderScale.noFractionDigits
  }

  /// UIKit dims a disabled slider's thumb and stops it tracking; the track takes whatever colours it is given.
  func setDisabled(_ disabled: Bool) {
    lowerSlider.isEnabled = !disabled
    upperSlider.isEnabled = !disabled
  }

  func setActiveTrackColor(_ color: UIColor?) {
    trackView.activeColor = color ?? tintColor
  }

  func setInactiveTrackColor(_ color: UIColor?) {
    trackView.inactiveColor = color ?? .systemFill
  }

  /// The system's thumb when unset: white, or Liquid Glass on iOS 26.
  func setThumbColor(_ color: UIColor?) {
    lowerSlider.thumbTintColor = color
    upperSlider.thumbTintColor = color
  }

  func setLowerAccessibilityLabel(_ label: String?) {
    lowerSlider.accessibilityLabel = label
  }

  func setUpperAccessibilityLabel(_ label: String?) {
    upperSlider.accessibilityLabel = label
  }

  /// Shows the selection's range, brought within the bounds (and written back if it was not). Not while a thumb is
  /// held: the finger wins, and the next move or the release reports where it is.
  func applySelection() {
    guard let selection, !lowerSlider.isTracking, !upperSlider.isTracking else {
      return
    }

    let stored = selection.range
    let range = scale.sanitized(stored)

    if range != stored {
      selection.setFromView(range)
    }

    show(range)
  }

  @objc private func sliderDidChange(_ slider: UISlider) {
    guard let selection else {
      return
    }

    let current = selection.range
    let value = scale.value(at: slider.value)
    let range =
      slider === lowerSlider
      ? scale.movingLower(to: value, in: current)
      : scale.movingUpper(to: value, in: current)

    // Snaps the moved thumb back onto the grid even when the value did not change.
    show(range)

    guard range != current else {
      return
    }

    selection.setFromView(range)
    onValueChange(range.payload)
  }

  @objc private func sliderDidEnd() {
    guard let selection else {
      return
    }

    onValueChangeFinished(selection.range.payload)
  }

  private func show(_ range: RangeSliderRange) {
    lowerSlider.value = scale.position(of: range.lower)
    upperSlider.value = scale.position(of: range.upper)
    lowerSlider.formattedValue = scale.format(range.lower)
    upperSlider.formattedValue = scale.format(range.upper)
    layoutTrack()
  }

  private func layoutTrack() {
    let trackRect = upperSlider.trackRect(forBounds: bounds)
    trackView.frame = trackRect
    trackView.setActiveRange(
      from: thumbCenterX(of: lowerSlider, trackRect: trackRect) - trackRect.minX,
      to: thumbCenterX(of: upperSlider, trackRect: trackRect) - trackRect.minX
    )
  }

  private func thumbCenterX(of slider: UISlider, trackRect: CGRect) -> CGFloat {
    slider.thumbRect(forBounds: bounds, trackRect: trackRect, value: slider.value).midX
  }

  /// The nearer thumb, except where the thumbs sit against each other at an end: there only one of them can move,
  /// and about half the touches took the other one.
  private func slider(forTouchAt point: CGPoint) -> RangeSliderThumbSlider {
    if let selection, scale.isLowerBlockedAtMaximum(selection.range) {
      return lowerSlider
    }
    if let selection, scale.isUpperBlockedAtMinimum(selection.range) {
      return upperSlider
    }

    let trackRect = upperSlider.trackRect(forBounds: bounds)
    let lowerX = thumbCenterX(of: lowerSlider, trackRect: trackRect)
    let upperX = thumbCenterX(of: upperSlider, trackRect: trackRect)

    return point.x < (lowerX + upperX) / 2 ? lowerSlider : upperSlider
  }
}

/// One thumb. VoiceOver reads the value, not the 0…1 position the slider holds, and a swipe up or down ends the change
/// like a released finger.
private final class RangeSliderThumbSlider: UISlider {
  var onAccessibilityAdjust: (() -> Void)?
  var formattedValue: String?

  override var accessibilityValue: String? {
    get { formattedValue }
    set {}
  }

  override func accessibilityIncrement() {
    super.accessibilityIncrement()
    onAccessibilityAdjust?()
  }

  override func accessibilityDecrement() {
    super.accessibilityDecrement()
    onAccessibilityAdjust?()
  }
}

/// The track under the thumbs. The whole track and the active part between the thumbs both have round ends: the iOS 26
/// glass thumb turns into a clear lens while it is dragged, and showed square ends through it.
private final class RangeSliderTrackView: UIView {
  private let activeView = UIView()

  var activeColor: UIColor = .tintColor {
    didSet { activeView.backgroundColor = activeColor }
  }

  var inactiveColor: UIColor = .systemFill {
    didSet { backgroundColor = inactiveColor }
  }

  override init(frame: CGRect) {
    super.init(frame: frame)
    isUserInteractionEnabled = false
    clipsToBounds = true
    backgroundColor = inactiveColor
    activeView.backgroundColor = activeColor
    addSubview(activeView)
  }

  required init?(coder: NSCoder) {
    nil
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    layer.cornerRadius = bounds.height / 2
    activeView.layer.cornerRadius = bounds.height / 2
  }

  func setActiveRange(from start: CGFloat, to end: CGFloat) {
    activeView.frame = CGRect(x: start, y: 0, width: max(end - start, 0), height: bounds.height)
  }
}
