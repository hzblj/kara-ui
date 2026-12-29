# @hzblj/kara-sx

## 0.35.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.35.0
  - @hzblj/kara-native@0.35.0

## 0.34.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.34.1
  - @hzblj/kara-native@0.34.1

## 0.34.0

### Patch Changes

- Updated dependencies [[`5208090`](https://github.com/hzblj/kara-ui/commit/5208090ce9f34b2ba3f858fdadbf4f8136b9fe17)]:
  - @hzblj/kara-native@0.34.0
  - @hzblj/kara-theme@0.34.0

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.33.1
  - @hzblj/kara-native@0.33.1

## 0.33.0

### Minor Changes

- [#129](https://github.com/hzblj/kara-ui/pull/129) [`608eac7`](https://github.com/hzblj/kara-ui/commit/608eac73d513a48bdb7a155d10079718fd9b4ce6) Thanks [@hzblj](https://github.com/hzblj)! - `EmptyState` is now drawn by the platform: SwiftUI's `ContentUnavailableView` on iOS, and a Material column in its shape on Android. It keeps its props and adds a retry: `actionLabel` with `onAction` is an underlined link in the accent colour, `actionTestID` names it for UI tests, and `loading` swaps it for a spinner while the retry runs. It renders anywhere now: outside a `Screen` or `Island` it brings its own host sized to its content, and `fill` takes the space it is given and centres the content in it, on iOS below a native header from the first frame. It arrives natively, growing in with its lines rising after it one `stagger` apart, and only fades with motion reduced. Its icon takes the secondary colour, as the platform's own empty states do.

  Native views can arrive the way `entering` brings in React Native ones. kara-native's new `appear` modifier (`/swift-ui` and `/jetpack-compose`) fades a SwiftUI or Compose view in from a scale and an offset, once per mount. `nativeEntering(preset, reduced)` and `useNativeEntering(preset)` turn a kara preset into its params from the motion tokens: `fadeUp` from `s12`, `scale` from 92 %, `fast` on `smoothOut` or a spring token.

### Patch Changes

- Updated dependencies [[`294ca1a`](https://github.com/hzblj/kara-ui/commit/294ca1afbb4ac25829820bbdb2d511411c225ca0), [`c69bae8`](https://github.com/hzblj/kara-ui/commit/c69bae849b3abd682a35f7b7e3c81fe0f7886c49), [`6edf086`](https://github.com/hzblj/kara-ui/commit/6edf086e01e578cc1bf1a349e465374d310eb502), [`608eac7`](https://github.com/hzblj/kara-ui/commit/608eac73d513a48bdb7a155d10079718fd9b4ce6), [`46fc22f`](https://github.com/hzblj/kara-ui/commit/46fc22f555957edeae5d765657a651b17aea64a6), [`223d032`](https://github.com/hzblj/kara-ui/commit/223d032489364464f051e42416b030c248451338), [`75a7c55`](https://github.com/hzblj/kara-ui/commit/75a7c55135c953adcb764a60b0d8a584557c2965), [`0e91447`](https://github.com/hzblj/kara-ui/commit/0e91447dd9882956c5bba186a37e2668abe4a64c), [`3655670`](https://github.com/hzblj/kara-ui/commit/36556702c97cc8c9d7be8158655c1220cf7f68c5)]:
  - @hzblj/kara-native@0.33.0
  - @hzblj/kara-theme@0.33.0

## 0.32.2

### Patch Changes

- Updated dependencies [[`65ba6fd`](https://github.com/hzblj/kara-ui/commit/65ba6fd2899c2c0e82d0c0b38c2b208503c197d9), [`65ba6fd`](https://github.com/hzblj/kara-ui/commit/65ba6fd2899c2c0e82d0c0b38c2b208503c197d9)]:
  - @hzblj/kara-native@0.32.2
  - @hzblj/kara-theme@0.32.2

## 0.32.1

### Patch Changes

- Updated dependencies [[`0107dc9`](https://github.com/hzblj/kara-ui/commit/0107dc9d61f3dd685f578a070939861c0e096b3f)]:
  - @hzblj/kara-native@0.32.1
  - @hzblj/kara-theme@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies [[`b3a7902`](https://github.com/hzblj/kara-ui/commit/b3a7902a6336fb2e903f5e79c8dce825e134f4c3)]:
  - @hzblj/kara-native@0.32.0
  - @hzblj/kara-theme@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies [[`0c84bda`](https://github.com/hzblj/kara-ui/commit/0c84bda0fb2bed3d68e2f5be1a214b2346e7b1d1), [`0619638`](https://github.com/hzblj/kara-ui/commit/061963822a842256d504365af3683a5bd27dae33), [`2e685bb`](https://github.com/hzblj/kara-ui/commit/2e685bb03243555daa43e750f2d2cc6ca3b8f22a)]:
  - @hzblj/kara-native@0.31.1
  - @hzblj/kara-theme@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies [[`0b7c0b5`](https://github.com/hzblj/kara-ui/commit/0b7c0b543e48fc3cdba3515cfea54453cdf5c622), [`abbf241`](https://github.com/hzblj/kara-ui/commit/abbf2416fc973b160764a94654b452f7297cf2a2)]:
  - @hzblj/kara-native@0.31.0
  - @hzblj/kara-theme@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies [[`b003352`](https://github.com/hzblj/kara-ui/commit/b003352aac0aec745493905d0a7d0234e255b0f4)]:
  - @hzblj/kara-native@0.30.0
  - @hzblj/kara-theme@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies [[`5403ad1`](https://github.com/hzblj/kara-ui/commit/5403ad1b7019810a06e9fe9306a2337a1a4edaa1)]:
  - @hzblj/kara-theme@0.29.0
  - @hzblj/kara-native@0.29.0

## 0.28.0

### Patch Changes

- Updated dependencies [[`2323d8e`](https://github.com/hzblj/kara-ui/commit/2323d8e4df8f60bc18555a32a2ae6c8c59c258d8), [`eb223d7`](https://github.com/hzblj/kara-ui/commit/eb223d7d831715c4f08b14898d9883fe7f1195d8), [`4f723ab`](https://github.com/hzblj/kara-ui/commit/4f723ab183fcef56641dd76c42937cb01447b6e4)]:
  - @hzblj/kara-native@0.28.0
  - @hzblj/kara-theme@0.28.0

## 0.27.2

### Patch Changes

- Updated dependencies [[`6c2a322`](https://github.com/hzblj/kara-ui/commit/6c2a322e6a59d7b4311e8f9b227e8c2d7f458807), [`9e225a3`](https://github.com/hzblj/kara-ui/commit/9e225a32fea6cc85920750e7705acb480313251f)]:
  - @hzblj/kara-native@0.27.2
  - @hzblj/kara-theme@0.27.2

## 0.27.1

### Patch Changes

- Updated dependencies [[`2ca91cf`](https://github.com/hzblj/kara-ui/commit/2ca91cf797ebf8471ca027131ec9362be516c1d5), [`4b04a5c`](https://github.com/hzblj/kara-ui/commit/4b04a5c1ed207a6a4a809f4d1e63abafb71aa6d5)]:
  - @hzblj/kara-native@0.27.1
  - @hzblj/kara-theme@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies [[`31cb3e0`](https://github.com/hzblj/kara-ui/commit/31cb3e0d3562b5030e6e8221e790f3078e96950e)]:
  - @hzblj/kara-theme@0.27.0
  - @hzblj/kara-native@0.27.0

## 0.26.2

### Patch Changes

- Updated dependencies [[`a42700c`](https://github.com/hzblj/kara-ui/commit/a42700c6897c9102f24faa52ef5117516f021cc6)]:
  - @hzblj/kara-native@0.26.2
  - @hzblj/kara-theme@0.26.2

## 0.26.1

### Patch Changes

- Updated dependencies [[`53fdb98`](https://github.com/hzblj/kara-ui/commit/53fdb986c6cb5850b24dd3c70238f5aeb6d85e9d)]:
  - @hzblj/kara-native@0.26.1
  - @hzblj/kara-theme@0.26.1

## 0.26.0

### Patch Changes

- Updated dependencies [[`598b21c`](https://github.com/hzblj/kara-ui/commit/598b21c815b20ed3a85dfd00abfbdc18deccd767)]:
  - @hzblj/kara-native@0.26.0
  - @hzblj/kara-theme@0.26.0

## 0.25.1

### Patch Changes

- Updated dependencies [[`ac467e2`](https://github.com/hzblj/kara-ui/commit/ac467e2395360710f0745ccd49f21434eb101afe)]:
  - @hzblj/kara-native@0.25.1
  - @hzblj/kara-theme@0.25.1

## 0.25.0

### Patch Changes

- Updated dependencies [[`e9d4c23`](https://github.com/hzblj/kara-ui/commit/e9d4c23328a2e72e0fb124621cc4f491b3f86335)]:
  - @hzblj/kara-native@0.25.0
  - @hzblj/kara-theme@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies [[`f13e538`](https://github.com/hzblj/kara-ui/commit/f13e538dec32f9a0ce21d86a64a0ad708dc9335e)]:
  - @hzblj/kara-native@0.24.0
  - @hzblj/kara-theme@0.24.0

## 0.23.1

### Patch Changes

- Updated dependencies [[`595f958`](https://github.com/hzblj/kara-ui/commit/595f958186491d4e4da658ea4d209354d2ba372b)]:
  - @hzblj/kara-native@0.23.1
  - @hzblj/kara-theme@0.23.1

## 0.23.0

### Patch Changes

- Updated dependencies [[`874778c`](https://github.com/hzblj/kara-ui/commit/874778c94b9757942e7466aff6e00bc791cb2481), [`71631d9`](https://github.com/hzblj/kara-ui/commit/71631d98ca18a4793773df8b8ca974e8e58b90e1), [`83e36b8`](https://github.com/hzblj/kara-ui/commit/83e36b82e136e450303a34ca47df3fe2732133ae)]:
  - @hzblj/kara-native@0.23.0
  - @hzblj/kara-theme@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [[`877e43c`](https://github.com/hzblj/kara-ui/commit/877e43cc26be5029af3c3b7c2f4cb9059c14f202)]:
  - @hzblj/kara-native@0.22.0
  - @hzblj/kara-theme@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies [[`901c6b2`](https://github.com/hzblj/kara-ui/commit/901c6b2324cbd1be9f1eb391252bae8821b79ea8), [`901c6b2`](https://github.com/hzblj/kara-ui/commit/901c6b2324cbd1be9f1eb391252bae8821b79ea8), [`440665e`](https://github.com/hzblj/kara-ui/commit/440665e72c1cd2e21cae06d297dddfaf3111ec13), [`79154b5`](https://github.com/hzblj/kara-ui/commit/79154b503ffec1a48116c22d607b9289bdaabf56)]:
  - @hzblj/kara-native@0.21.0
  - @hzblj/kara-theme@0.21.0

## 0.20.1

### Patch Changes

- Updated dependencies [[`0c62a1f`](https://github.com/hzblj/kara-ui/commit/0c62a1f5950d679d2d87a0351081f78154c54704)]:
  - @hzblj/kara-native@0.20.1
  - @hzblj/kara-theme@0.20.1

## 0.20.0

### Patch Changes

- Updated dependencies [[`a93a723`](https://github.com/hzblj/kara-ui/commit/a93a72369a166f22d7aed19b99d5c889b61739aa)]:
  - @hzblj/kara-native@0.20.0
  - @hzblj/kara-theme@0.20.0

## 0.19.0

### Patch Changes

- Updated dependencies [[`024f36b`](https://github.com/hzblj/kara-ui/commit/024f36b58b3ceca20f04889b876eb7905ed7b540)]:
  - @hzblj/kara-native@0.19.0
  - @hzblj/kara-theme@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`262bf11`](https://github.com/hzblj/kara-ui/commit/262bf1130730001da9390df0671bc2c16f7026a7), [`262bf11`](https://github.com/hzblj/kara-ui/commit/262bf1130730001da9390df0671bc2c16f7026a7)]:
  - @hzblj/kara-native@0.18.0
  - @hzblj/kara-theme@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.17.0
  - @hzblj/kara-native@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies [[`1b82690`](https://github.com/hzblj/kara-ui/commit/1b826908a729399b4b9ef8038836b60539d1fa41)]:
  - @hzblj/kara-native@0.16.0
  - @hzblj/kara-theme@0.16.0

## 0.15.4

### Patch Changes

- Updated dependencies [[`15aa9db`](https://github.com/hzblj/kara-ui/commit/15aa9db0b1c22dd4a55cb301982643449ad28dd0)]:
  - @hzblj/kara-native@0.15.4
  - @hzblj/kara-theme@0.15.4

## 0.15.3

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.15.3
  - @hzblj/kara-native@0.15.3

## 0.15.2

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.15.2
  - @hzblj/kara-native@0.15.2

## 0.15.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.15.1
  - @hzblj/kara-native@0.15.1

## 0.15.0

### Minor Changes

- [#43](https://github.com/hzblj/kara-ui/pull/43) [`2ff941d`](https://github.com/hzblj/kara-ui/commit/2ff941d989cef86f8cdea39483945e760153a90f) Thanks [@hzblj](https://github.com/hzblj)! - `Text` and `RnText` take `monospaced` and `monospacedDigit`. `monospaced` sets the text in the theme's fixed-width face at its variant's size and weight: a new `fonts.mono` role in `ThemeConfig` for a face of the app's own (JetBrains Mono beside Inter, say), else Menlo on iOS and `monospace` on Android, the same face in both tiers. `monospacedDigit` keeps whatever face the text has and asks it for tabular figures, so a price or a counter does not shift as it changes: SwiftUI's `monospacedDigit()`, React Native's `fontVariant: ['tabular-nums']`, and `tnum` on Compose. `theme.monoTypography` is the scale `monospaced` reads. `ios.monospacedDigit` is gone from `sx`: use the `monospacedDigit` prop, which now works on Android too. Rebuild the native app.

### Patch Changes

- Updated dependencies [[`2ff941d`](https://github.com/hzblj/kara-ui/commit/2ff941d989cef86f8cdea39483945e760153a90f)]:
  - @hzblj/kara-native@0.15.0
  - @hzblj/kara-theme@0.15.0

## 0.14.2

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.14.2
  - @hzblj/kara-native@0.14.2

## 0.14.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.14.1
  - @hzblj/kara-native@0.14.1

## 0.14.0

### Minor Changes

- [#38](https://github.com/hzblj/kara-ui/pull/38) [`40ddb25`](https://github.com/hzblj/kara-ui/commit/40ddb254b85e95c4e86d79f5ce71c3c004598a59) Thanks [@hzblj](https://github.com/hzblj)! - `Text` takes spans and eases their colours. Nested `Text` children are runs of one paragraph, each in a `color` of its own (`<Text>Box, box. <Text color="content.accent">Box this lap</Text></Text>`), and with `animate` a colour that changes, the text's or a span's, eases to its new value on the motion tokens instead of switching: a word lit as it is said, a phrase brought forward. SwiftUI interpolates the text; on Android each span animates its colour natively. Colours keep easing with Reduce Motion on. Rebuild the native app.

### Patch Changes

- Updated dependencies [[`40ddb25`](https://github.com/hzblj/kara-ui/commit/40ddb254b85e95c4e86d79f5ce71c3c004598a59)]:
  - @hzblj/kara-native@0.14.0
  - @hzblj/kara-theme@0.14.0

## 0.13.2

### Patch Changes

- Updated dependencies [[`cef8ad3`](https://github.com/hzblj/kara-ui/commit/cef8ad3f70d2dbf598c31a91bc524dde8f85a761)]:
  - @hzblj/kara-native@0.13.2
  - @hzblj/kara-theme@0.13.2

## 0.13.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.13.1
  - @hzblj/kara-native@0.13.1

## 0.13.0

### Patch Changes

- Updated dependencies [[`5d5265a`](https://github.com/hzblj/kara-ui/commit/5d5265a5da215c3e5559ba5144b27d53d1e3690f), [`4b20462`](https://github.com/hzblj/kara-ui/commit/4b204621670b6f640fc04bffa527007dda9e06a8)]:
  - @hzblj/kara-native@0.13.0
  - @hzblj/kara-theme@0.13.0

## 0.12.0

### Minor Changes

- [#28](https://github.com/hzblj/kara-ui/pull/28) [`84ddbac`](https://github.com/hzblj/kara-ui/commit/84ddbacba9f35d578fa7dfce3e9f696ae09771f8) Thanks [@hzblj](https://github.com/hzblj)! - Motion in the engine. Every `sx` view (`Box`, `Image`, anything wrapped with `sx()`), `RnText` and `Pressable` take `entering`, `exiting`, `layout` and `animate`, and become a Reanimated view by themselves when they do, or when their `style` comes from `useAnimatedStyle`. Without them a `Box` stays a plain `View` and costs nothing more. `ABox` is gone: use `Box`, and pass `animated` to one whose animated style only arrives after it mounts.

  - `entering` and `exiting` take a preset named by the way the view moves (`fade`, `fadeUp`, `fadeDown`, `scale`), a preset adjusted (`{preset: 'scale', duration: 'slow', delay: 120}`, or with a `spring`), or Reanimated's own builder. Arriving takes `fast` and leaving `quick`; with motion reduced every preset fades.
  - `animate` carries a change of the colours, `opacity` and the transform over to the new value on the UI thread, through Reanimated's CSS transitions: `animate`, `animate="slow"`, `animate="snappy"` or a config whose `keys` can add sizes, radii and blur. On iOS the UIKit colours a transition cannot read are resolved to the values UIKit draws (`resolveSystemColor` in `@hzblj/kara-native`, a native rebuild picks it up), so a selected row blends on both platforms.
  - `layout` moves a view into its new place on the `smooth` spring, or a spring token, a timed config or Reanimated's own transition. It snaps with motion reduced.
  - The native views take `animate` too: SwiftUI's `.animation(_:value:)` on iOS, animated `graphicsLayer` values, a `background` animation spec and `animateContentSize` on Android, on the same tokens.

  New `Stagger`: a `Box` whose children arrive one after another, a step (`interval`, `stagger` by default) apart. Only the children that arrive together take turns, so the next page of a list staggers while an item added on its own appears at once. A `Box`, `RnText` or `Pressable` child takes the motion directly; any other is wrapped in a `Box`.

  Springs as tokens: `springs` in `@hzblj/kara-theme` holds SwiftUI's set (`interactive`, `smooth`, `snappy`, `bouncy`), a perceptual duration and a bounce each, and `springPhysics` turns one into the physics every platform runs, so a token is one curve in Reanimated, in a CSS transition, in SwiftUI and in Compose. `spring(name)` and `timing(size, curve)` (moved here from the components) give `withSpring` and `withTiming` configs, and `useEntering`, `useExiting` and `useLayoutTransition` hand kara's presets to a Reanimated view of your own.

  `Pressable` presses on springs, down on `interactive` and back on `smooth`, so a press let go halfway eases back instead of turning on the spot. `Snackbar`'s `entering` and `exiting` take the presets too.

- [#28](https://github.com/hzblj/kara-ui/pull/28) [`84ddbac`](https://github.com/hzblj/kara-ui/commit/84ddbacba9f35d578fa7dfce3e9f696ae09771f8) Thanks [@hzblj](https://github.com/hzblj)! - Layout shorthands on the React Native `sx`: `row`, `center`, `fill` (`flex: 1`), `absolute` (out of the flow and over the parent, all four edges at 0) and `size` (width and height at once), and `wrap`, `grow` and `shrink` take `true`. Each gives way to the key it stands for, so `flexDirection`, `align`, `flex`, `position`, a side of its own or `w` and `h` beside one win. All of them take a value per breakpoint.

### Patch Changes

- [#28](https://github.com/hzblj/kara-ui/pull/28) [`84ddbac`](https://github.com/hzblj/kara-ui/commit/84ddbacba9f35d578fa7dfce3e9f696ae09771f8) Thanks [@hzblj](https://github.com/hzblj)! - Faster styling. A resolved React Native style carries only the keys a call site set, where it used to carry forty-odd more as `undefined`, each walked on every mount. Views with the same native `sx` share one resolved modifier array, as they already shared a style, and `sx()` splits its props, the motion props included, in a single walk. `RnText` reads the user's text size from one subscription at the root (`useFontScale`, provided with the breakpoint) instead of one per text, and shares its text style the way `sx` shares its own.

  `RnText` no longer loses its last line on iOS when React Native lays the paragraph out a hair shorter than its lines need, which happened depending on where the text sat on the page.

- Updated dependencies [[`84ddbac`](https://github.com/hzblj/kara-ui/commit/84ddbacba9f35d578fa7dfce3e9f696ae09771f8), [`84ddbac`](https://github.com/hzblj/kara-ui/commit/84ddbacba9f35d578fa7dfce3e9f696ae09771f8)]:
  - @hzblj/kara-theme@0.12.0
  - @hzblj/kara-native@0.12.0

## 0.11.0

### Minor Changes

- [#25](https://github.com/hzblj/kara-ui/pull/25) [`6828522`](https://github.com/hzblj/kara-ui/commit/68285220a725ccfcd2c2bd9a4bcc7eb3a7f8a047) Thanks [@hzblj](https://github.com/hzblj)! - Accessibility props in the engine: `accessibilityLabel`, `accessibilityHint`, `accessibilityRole` (`button`, `header`, `image`, `link`, `text`), `accessibilityValue`, `accessibilityHidden` and `accessible`, one set for both platforms. `@hzblj/kara-sx` turns them into SwiftUI's accessibility modifiers on iOS and into Compose semantics on Android, through a new `karaAccessibility` modifier in `@hzblj/kara-native` (a native rebuild picks it up). The stacks, `Text`, `Card`, `Surface`, `ListItem`, `RnListItem`, `LabeledContent`, `Link` and `Pressable` take all of them; `Button` takes a hint, and `Avatar`, `Progress` and `ActivityIndicator` a label.

  What the components do by themselves: a stack with `onPress` is read as one button, `Pressable` is a button, list rows and a `LabeledContent` with a value are read as one element, `Link` is a link, and `Skeleton` and an `Avatar` without a label are hidden. `IconButton`, `Fab` and `FabMenu` now require an `accessibilityLabel`, since an icon has nothing of its own for VoiceOver or TalkBack to say; `Snackbar`'s close button is labelled.

  Reduce Motion: `useReducedMotion()` follows the device's Reduce Motion (iOS) or Remove animations (Android) setting live, and `KaraProvider reduceMotion` can force it (`always`) or ignore it (`never`). With motion reduced, `Pressable` dims instead of scaling, `Snackbar` only fades, `Skeleton` holds still, Android's `Collapsible` fades and snaps its chevron, and iOS's `Stepper` cross-fades its value.

### Patch Changes

- Updated dependencies [[`6828522`](https://github.com/hzblj/kara-ui/commit/68285220a725ccfcd2c2bd9a4bcc7eb3a7f8a047), [`6828522`](https://github.com/hzblj/kara-ui/commit/68285220a725ccfcd2c2bd9a4bcc7eb3a7f8a047)]:
  - @hzblj/kara-native@0.11.0
  - @hzblj/kara-theme@0.11.0

## 0.10.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.10.0

## 0.9.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.9.0

## 0.8.0

### Minor Changes

- [#17](https://github.com/hzblj/kara-ui/pull/17) [`4c7eaa0`](https://github.com/hzblj/kara-ui/commit/4c7eaa021ee4a4b0475e1dfb420fa5803c21ba29) Thanks [@hzblj](https://github.com/hzblj)! - `sx` reaches the components that still took raw styles or none:

  - `Text` takes the native `sx` surface: padding, a background, a frame (`wide` puts the text on the side `align` names) and the `ios` bucket. `ios.contentTransition` with the new `ios.animation` rolls a number to its next value, and `ios.monospacedDigit` keeps it from shifting what follows. `Stepper` on iOS is built on it.
  - `RnText` takes `Box`'s `sx` props for its own box (margins, `flex`, padding), all but `align`, which still aligns its lines.
  - `Image` is `sx(expo-image)`, the way `Box` is `sx(View)`: `w`, `h`, `aspectRatio`, `borderRadius`, `position`… instead of a `style` object. Its props are exported as `ImageProps`.
  - `Island` takes the same `sx` props for where it sits in React Native layout: `<Island h={240} matchContents={false}>`. An explicit `style` still wins.
  - `Skeleton` is sized with the `sx` names, `h` and `w` (was `height` and `width`), and `w` takes a percentage: `<Skeleton h={12} w="60%" />` for a line that ends early.
  - The React Native surface gains `inset`, all four edges at once: `position="absolute" inset={0}` fills the parent.

### Patch Changes

- Updated dependencies [[`4c7eaa0`](https://github.com/hzblj/kara-ui/commit/4c7eaa021ee4a4b0475e1dfb420fa5803c21ba29)]:
  - @hzblj/kara-theme@0.8.0

## 0.7.0

### Patch Changes

- [#12](https://github.com/hzblj/kara-ui/pull/12) [`2a6595f`](https://github.com/hzblj/kara-ui/commit/2a6595f79176a3450610d361a02001aac9530490) Thanks [@hzblj](https://github.com/hzblj)! - `sx` costs less on every render. The style cache, the responsive flattening and the key behind `useSxModifiers` used to go through every key the surface has, about seventy for a `Box`, even when a component set two or three of them. Now they go through only the props that are set, and the theme's part of the cache key is worked out once per theme rather than on every render. Without a JIT, as on Hermes, an `sx()` view resolves its style 2.5–5× faster and a native atom 2–4.5× faster.

- Updated dependencies []:
  - @hzblj/kara-theme@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [[`3b0a6fb`](https://github.com/hzblj/kara-ui/commit/3b0a6fbc49559720023fece2b5c6189ad4d88bc8)]:
  - @hzblj/kara-theme@0.5.0

## 0.4.1

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.4.1

## 0.4.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.4.0

## 0.3.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.3.0

## 0.2.1

### Patch Changes

- [`be5be81`](https://github.com/hzblj/kara-ui/commit/be5be81a3764dfbd199c3c3cf90deadc6e53d268) Thanks [@hzblj](https://github.com/hzblj)! - Installable again: 0.2.0 was published with `workspace:^` ranges between the kara packages, which no package manager outside this repository resolves. The packages now go out through Yarn, which writes the real version ranges.

- Updated dependencies [[`be5be81`](https://github.com/hzblj/kara-ui/commit/be5be81a3764dfbd199c3c3cf90deadc6e53d268)]:
  - @hzblj/kara-theme@0.2.1

## 0.2.0

### Patch Changes

- Updated dependencies []:
  - @hzblj/kara-theme@0.2.0

## 0.1.0

### Minor Changes

- [`f919c7b`](https://github.com/hzblj/kara-ui/commit/f919c7b06f3798cebd58eef1581076bf1ee61cd1) Thanks [@hzblj](https://github.com/hzblj)! - First release of the kara-ui design system: theme and tokens, the `sx` engine, atoms, molecules, organisms and `Screen`, native tabs (`@hzblj/kara-ui/router`), the KaraUI native module (Liquid Glass, scroll edge effect, native countdown, context menu with preview, rich tooltip, FAB menu), and `KaraProvider` with theme overrides (colours, the app's own fonts, the Material seed, and Material You dynamic colour on Android). Text uses the platform's face by default. Install `@hzblj/kara-ui`; the scoped packages are its building blocks.

### Patch Changes

- Updated dependencies [[`f919c7b`](https://github.com/hzblj/kara-ui/commit/f919c7b06f3798cebd58eef1581076bf1ee61cd1)]:
  - @hzblj/kara-theme@0.1.0
