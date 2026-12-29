import ExpoModulesCore
import UIKit

/**
 A soft blur that comes and goes once over what lies behind it: a skeleton handing over to its content. iOS has no
 public way to blur a view's own layer, so this sits on top of both and blurs its backdrop, from nothing up to `radius`
 at the middle of `duration` and back to nothing, along `easing`.

 It plays once, timed from the moment it is created, which is when the reveal's fades start too: a view that reaches
 a window late (a screen coming back) picks the run up where the fades are, and one whose run already ended plays
 nothing over settled content. It owns nothing afterwards: the display link stops, the paused animator is released and
 the effect is cleared, so a view left mounted after its run is a plain empty view.

 UIKit has no blur radius either. The radius is a fraction of `systemUltraThinMaterial` held by a paused
 `UIViewPropertyAnimator`, the way `BlurView` sets its intensity. Measured on iOS 27, that material blurs by about
 22.8 pt of standard deviation per unit of fraction, linearly, so 2 pt is about 0.09, where its tint and saturation
 still move the backdrop by less than 1/255. Never inside a translucent ancestor: under group opacity UIKit draws
 the effect half blended over the sharp backdrop.
 */
public final class RevealBlurView: ExpoView {
  private static let pointsPerFraction: CGFloat = 22.8

  private let effectView = UIVisualEffectView(effect: nil)
  private var animator: UIViewPropertyAnimator?
  private var displayLink: CADisplayLink?
  private let createdAt = CACurrentMediaTime()
  private var isFinished = false

  /** The standard deviation at the peak, in points. */
  var radius: CGFloat = 0

  /** In milliseconds. */
  var duration: Double = 400

  /** In milliseconds, before it starts. */
  var delay: Double = 0

  var easing = NavigationTitleEasing.easeInOut

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    isUserInteractionEnabled = false
    effectView.isUserInteractionEnabled = false
    addSubview(effectView)
  }

  deinit {
    displayLink?.invalidate()
    animator?.stopAnimation(true)
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    effectView.frame = bounds
  }

  public override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil {
      start()
    } else {
      finish()
    }
  }

  private func start() {
    guard !isFinished, displayLink == nil, radius > 0, duration > 0 else {
      return
    }
    guard (CACurrentMediaTime() - createdAt) * 1000 < delay + duration else {
      isFinished = true
      return
    }
    let effect = UIBlurEffect(style: .systemUltraThinMaterial)
    let animator = UIViewPropertyAnimator(duration: 1, curve: .linear) { [weak effectView] in
      effectView?.effect = effect
    }
    animator.pausesOnCompletion = true
    animator.fractionComplete = 0
    self.animator = animator

    let link = CADisplayLink(target: RevealBlurDisplayLinkTarget(owner: self), selector: #selector(RevealBlurDisplayLinkTarget.tick))
    link.add(to: .main, forMode: .common)
    displayLink = link
  }

  fileprivate func tick() {
    let elapsed = (CACurrentMediaTime() - createdAt) * 1000 - delay
    let progress = CGFloat(min(max(elapsed / duration, 0), 1))
    guard progress < 1 else {
      finish()
      return
    }
    let eased = easing.value(at: progress)
    let peak = radius / RevealBlurView.pointsPerFraction
    animator?.fractionComplete = peak * (1 - abs(2 * eased - 1))
  }

  private func finish() {
    isFinished = true
    displayLink?.invalidate()
    displayLink = nil
    animator?.stopAnimation(true)
    animator = nil
    effectView.effect = nil
  }
}

/** Holds the view weakly: a display link retains its target until it is invalidated. */
private final class RevealBlurDisplayLinkTarget {
  weak var owner: RevealBlurView?

  init(owner: RevealBlurView) {
    self.owner = owner
  }

  @objc func tick() {
    owner?.tick()
  }
}
