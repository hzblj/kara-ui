---
'@hzblj/kara-native': minor
'@hzblj/kara-ui': minor
---

`SearchField` (Android) can tuck its field away under a search header's title. `fieldCollapsed` slides the field up under the title, and it comes back on its own once it is focused, holds text or `focusField` is called. With `appBarSize="small"`, `collapsedTitleFontSize` shrinks the title meanwhile and moves it to the centre of the bar row. `stopContainerColor` fills the voice's stop button, and a new `containerColor` now eases in instead of switching.

Fixes on Android: the microphone and stop button of a search field (the `useHeaderSearch` row, `NavigationBar` and `Sheet.Header` search) now reach `voice.onStart` and `voice.onStop`; they were never sent. `focusField` shows the keyboard too, and a `blurField` right after it wins. A sheet bar's fade under its search and the toggle FAB's rotation no longer freeze when you come back to a screen that was covered mid-animation.
