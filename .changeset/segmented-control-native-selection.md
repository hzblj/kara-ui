---
'@hzblj/kara-native': patch
'@hzblj/kara-components': patch
'@hzblj/kara-ui': patch
---

On iOS a `SegmentedControl` tap keeps the pill where the finger left it while the app is busy. The pill used to go back to the old segment if the new `selectedIndex` took longer than half a second to render, then jump forward once it arrived, and quick taps could make it jump between segments. The control now holds the selection itself and goes back only if the parent keeps its own index, so pass back what `onChange` reports in the same render (not inside `startTransition`). An image segment loaded at an earlier `iconSize` can no longer replace the one at the new size, and an image segment ignores an `icon`.
