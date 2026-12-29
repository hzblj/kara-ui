---
'@hzblj/kara-native': minor
'@hzblj/kara-sx': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

`EmptyState` is now drawn by the platform: SwiftUI's `ContentUnavailableView` on iOS, and a Material column in its shape on Android. It keeps its props and adds a retry: `actionLabel` with `onAction` is an underlined link in the accent colour, `actionTestID` names it for UI tests, and `loading` swaps it for a spinner while the retry runs. It renders anywhere now: outside a `Screen` or `Island` it brings its own host sized to its content, and `fill` takes the space it is given and centres the content in it, on iOS below a native header from the first frame. It arrives natively, growing in with its lines rising after it one `stagger` apart, and only fades with motion reduced. Its icon takes the secondary colour, as the platform's own empty states do.

Native views can arrive the way `entering` brings in React Native ones. kara-native's new `appear` modifier (`/swift-ui` and `/jetpack-compose`) fades a SwiftUI or Compose view in from a scale and an offset, once per mount. `nativeEntering(preset, reduced)` and `useNativeEntering(preset)` turn a kara preset into its params from the motion tokens: `fadeUp` from `s12`, `scale` from 92 %, `fast` on `smoothOut` or a spring token.
