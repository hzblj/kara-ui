---
'@hzblj/kara-native': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

`RangeSlider`: two thumbs on one track, for a range such as a price filter. iOS draws two system thumbs (Liquid Glass on iOS 26) over kara's own track, since neither UIKit nor SwiftUI has a range slider; Android is Material 3's `RangeSlider`. It takes a controlled `value: {lower, upper}` with `min`, `max`, `step`, `minimumDistance`, `fractionDigits` and `disabled`, and reports `onValueChange` while a thumb moves and `onValueChangeEnd` once on release. Values snap to `step` in double precision, so a range of thousands reports exact numbers and never draws ticks. While a thumb is held it ignores `value`, and a late `value` it reported itself does not pull it back, so fields or chips can drive it without fighting the finger. It needs no `Screen` or `Island`. kara-native adds the `RangeSlider` views and `useRangeSliderSelection`, the values as a shared object that moves the thumbs without a render.
