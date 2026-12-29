import ExpoModulesCore

extension RangeSliderSelection {
  static func definition() -> ClassDefinition {
    Class(RangeSliderSelection.self) {
      Constructor { (lower: Double, upper: Double) -> RangeSliderSelection in
        RangeSliderSelection(lower: lower, upper: upper)
      }

      Property("lower") { (selection: RangeSliderSelection) -> Double in
        selection.range.lower
      }
      .set { (selection: RangeSliderSelection, lower: Double) in
        selection.setFromJS(lower: lower)
      }

      Property("upper") { (selection: RangeSliderSelection) -> Double in
        selection.range.upper
      }
      .set { (selection: RangeSliderSelection, upper: Double) in
        selection.setFromJS(upper: upper)
      }

      // Both in one write, so the view never brings a half-updated range within its bounds.
      Function("setRange") { (selection: RangeSliderSelection, lower: Double, upper: Double) in
        selection.setFromJS(lower: lower, upper: upper)
      }
    }
  }
}
