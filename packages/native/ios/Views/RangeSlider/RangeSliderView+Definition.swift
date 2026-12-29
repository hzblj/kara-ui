import ExpoModulesCore

extension RangeSliderView {
  static func definition() -> ViewDefinition<RangeSliderView> {
    View(RangeSliderView.self) {
      Events("onValueChange", "onValueChangeFinished")

      Prop("selection") { (view: RangeSliderView, selection: RangeSliderSelection) in
        view.setSelection(selection)
      }
      Prop("minimumValue") { (view: RangeSliderView, value: Double) in
        view.setMinimumValue(value)
      }
      Prop("maximumValue") { (view: RangeSliderView, value: Double) in
        view.setMaximumValue(value)
      }
      Prop("step") { (view: RangeSliderView, value: Double) in
        view.setStep(value)
      }
      Prop("minimumDistance") { (view: RangeSliderView, value: Double) in
        view.setMinimumDistance(value)
      }
      Prop("fractionDigits") { (view: RangeSliderView, value: Int) in
        view.setFractionDigits(value)
      }
      Prop("disabled") { (view: RangeSliderView, disabled: Bool?) in
        view.setDisabled(disabled ?? false)
      }
      Prop("activeTrackColor") { (view: RangeSliderView, color: UIColor?) in
        view.setActiveTrackColor(color)
      }
      Prop("inactiveTrackColor") { (view: RangeSliderView, color: UIColor?) in
        view.setInactiveTrackColor(color)
      }
      Prop("thumbColor") { (view: RangeSliderView, color: UIColor?) in
        view.setThumbColor(color)
      }
      Prop("lowerAccessibilityLabel") { (view: RangeSliderView, label: String?) in
        view.setLowerAccessibilityLabel(label)
      }
      Prop("upperAccessibilityLabel") { (view: RangeSliderView, label: String?) in
        view.setUpperAccessibilityLabel(label)
      }

      OnViewDidUpdateProps { (view: RangeSliderView) in
        view.applySelection()
      }
    }
  }
}
