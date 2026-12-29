import ExpoModulesCore

extension InlineLargeTitleView {
  static func definition() -> ViewDefinition<InlineLargeTitleView> {
    View(InlineLargeTitleView.self) {
      Prop("disableForceFlatten") { (_: InlineLargeTitleView, _: Bool) in }

      Prop("scrollToTopRequest") { (view: InlineLargeTitleView, request: Int?) in
        if let request {
          view.scrollToTopRequest = request
        }
      }
    }
  }
}
