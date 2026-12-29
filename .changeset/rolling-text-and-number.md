---
'@hzblj/kara-native': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

New `RollingText` and `RollingNumber`. `RollingText` shows a formatted number (a price, a total) whose digits roll to the next value: up while `value` grows, down while it falls, with the first value and a new text for the same value shown at once, and an optional `strikethrough`. `RollingNumber` counts a whole number up to its value: from `countFrom` when it mounts, over `countDuration`, and on from the number on screen whenever `value` changes, with the ones digit kept in place. Both render anywhere, take their size from React Native layout like an `RnText` of the same text, take `Box`'s `sx`, join a `Screen` or `Island` they sit in, and show a new value at once with motion reduced. kara-native adds the views behind them, `RollingText` and `RollingNumber` in `/swift-ui` and `/jetpack-compose`.
