import ExpoModulesCore

extension SegmentedSelection {
  static func definition() -> ClassDefinition {
    Class(SegmentedSelection.self) {
      Constructor { (value: String) -> SegmentedSelection in
        SegmentedSelection(value: value)
      }

      Property("value") { (selection: SegmentedSelection) -> String in
        selection.value
      }
      .set { (selection: SegmentedSelection, value: String) in
        selection.setFromJS(value)
      }
    }
  }
}
