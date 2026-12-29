import ExpoModulesCore

extension RevealBlurView {
  static func definition() -> ViewDefinition<RevealBlurView> {
    View(RevealBlurView.self) {
      Prop("radius") { (view: RevealBlurView, radius: Double?) in
        view.radius = CGFloat(max(radius ?? 0, 0))
      }
      Prop("duration") { (view: RevealBlurView, duration: Double?) in
        view.duration = max(duration ?? 400, 0)
      }
      Prop("delay") { (view: RevealBlurView, delay: Double?) in
        view.delay = max(delay ?? 0, 0)
      }
      Prop("easing") { (view: RevealBlurView, points: [Double]?) in
        guard let points, points.count == 4 else {
          view.easing = .easeInOut
          return
        }
        view.easing = NavigationTitleEasing(
          x1: CGFloat(points[0]),
          y1: CGFloat(points[1]),
          x2: CGFloat(points[2]),
          y2: CGFloat(points[3])
        )
      }
    }
  }
}
