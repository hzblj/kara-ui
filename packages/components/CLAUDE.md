# @hzblj/kara-components

The component library. Components render **real SwiftUI / Jetpack Compose views** through
`@expo/ui`, not styled `View`s — which is why almost everything here is split per platform. Sorted
by Atomic Design; consumers import it through `@hzblj/kara-ui`. Depends on `@hzblj/kara-theme`, `@hzblj/kara-sx`
and `@hzblj/kara-native` — through their entry points only.

## Map

| Path | What it is |
| --- | --- |
| `src/atoms/` | Primitives: Box, Text, Button, TextField, Switch, Checkbox, Slider, RangeSlider, Picker, Icon, Image, the stacks (`VStack`/`HStack`/`ZStack`), Divider, Spacer, Surface, Card, Badge, Progress, Fab, Island, List, ScrollView, RollingText, RollingNumber. |
| `src/atoms/skeleton/` | `Skeleton` and its hand-over pieces, timed by `useSkeletonReveal` and carried by `Skeleton.Scope` (a provider, no view); only the compound, the hook and the types are exported. The shimmer is one 20° band stream over the screen: each bone places a strip of bands from its `measureInWindow` frame and takes its phase from a shared clock (`shimmer.ts`, 150 ms grace, the band entering top left). A band is the tinted, stretched 256 × 1 `skeleton-band.png` (never a gradient view: a main-thread bitmap per bone on iOS), moved by a Reanimated CSS animation on `translateX` only. `animation="pulse"` (on a bone, or `Skeleton.Scope` / `Skeleton.Reveal` through `SkeletonAnimationContext`) swaps the highlight for transitions.dev's pulse: the bone's own opacity 1 → 0.5 → 1 over 1000 ms `ease-in-out`, a Reanimated CSS animation on the bone (no strip, no `measureInWindow`), in step through a shared clock like the shimmer's (`pulse.ts`, a negative delay); its own opacity is where the pulse stands when it mounts, because the animation attaches a commit late and a bone joining mid-pulse showed at full for that frame on Android. It runs on through the reveal under the skeleton's fade: stopping it would restyle every bone in the commit that mounts the content. A skeleton shows at once; the hand-over is a fade through over `slow` (`inOut`), the skeleton out over the first 60 % and the content in over the last 75 % (`skeleton-context.ts`), because a simultaneous crossfade left both near half for most of it and text lay over readable bars. `Skeleton.Placeholder` and `Skeleton.Content` fade by Reanimated CSS, not shared values: a transition on the placeholder (no duration outside the reveal, so a skeleton that comes back is opaque in its first commit; a shared value reset from an effect painted one empty frame) and a `both`-filled animation on content mounted by the reveal, whose own opacity is 0 because the animation attaches a commit after the mount and the frame in between showed the content whole. Both pass through a blur of at most 2 pt (`skeleton-blur.{ios,android}.tsx`): Android blurs each layer by 2 dp with kara-native's `LayerBlur` (API 31+, a zero-size child of a `collapsable={false}` box), iOS lays one 1.5 pt `RevealBlur` beside the leaving placeholder at its frame plus 4 pt, both lifted over the content by `zIndex`, which is why the leaving phase lasts the whole `slow`. The placeholder is one view, `sx` and fade on it and the bones right inside, so a background, border or `gap` on it fades with the bones and lays them out (with an inner fading view they stayed opaque over the content for the whole reveal on iOS, and `gap` never reached the bones); `isFilled` is ignored. A shimmer strip still fading in when its skeleton starts leaving keeps fading in (the fade out starts from full and would brighten it first). The blur views mount only while a reveal runs (the content's until `isRevealing` ends, a re-render that already happens). When its skeleton starts leaving (`SkeletonLeavingContext`) the highlight swaps its fade in for a `quick` fade out, which Reanimated applies without restarting the sweep (animations are matched by name; a paused band froze as a stripe), and a bone mounted already leaving gets none. `Skeleton.Crossfade`, `Skeleton.Fade` and the `Skeleton.Slot` copy keep shared values (they mount fresh) on the same timing, without the blur, to keep long lists cheap. With motion reduced there is no leaving phase: the content replaces the skeleton at once. A leaving placeholder goes absolute at its last frame, never `exiting` (CSS animations freeze on unmount). `Skeleton.Slot` copies lie on no plate: the slot's content fades in after its copy, as reveal content does (`contentEntering`, or `contentArriving` when it was mounted hidden), so the slot reads on any surface. An opaque plate needed the colour under the slot, which nothing knows: `surface.base` showed as dark boxes on a `surface.primary` card in dark mode, and no colour matches iOS's translucent sheet, so the scope's `surface` is ignored. Content mounted without a copy (already loaded, a recycled row, motion reduced) is a plain view. Copies are created during render, never in a layout effect; its morph is `medium` `smoothOut`. |
| `src/atoms/native-text/` | `NativeTextFrame` and `useRollingStyle`: a native text laid over an invisible `RnText`, behind `RollingText` and `RollingNumber`. Internal: not in `atoms/index.ts`. |
| `src/atoms/stagger/` | `Stagger`: a `Box` whose children arrive one after another. Only the children new in a render take turns (a first batch, the next page), a single one added later arrives at once. A motion component child is cloned with the props, any other is wrapped in a `Box`. |
| `src/atoms/rn-*` | The React Native tier — `RnView`, `RnText`, `RnIcon`, `RnScrollView`, `RnFlatList`, `RnSectionList`. Plain RN views with the same `sx` surface, for rows that host native views. |
| `src/atoms/glass-view/` | A React Native-tier atom over the native module: iOS 26 Liquid Glass around RN children (a translucent capsule elsewhere). |
| `src/atoms/glyph/` | `Glyph`, `RnGlyph`, `GlyphButton`: the few glyphs kara's own components draw. Internal: not in `atoms/index.ts`, so no story or docs page. |
| `src/molecules/` | Label, LabeledContent, ListItem (and `RnListItem`, its React Native-tier row for long lists), Link, SearchBar, Collapsible, Pager, RadioGroup, Stepper, Tooltip — and over the native module: EmptyState (kara-native's `ContentUnavailable`), NavigationBar, ScrollEdgeContainer, RnTooltip. |
| `src/organisms/` | Sheet (TrueSheet with a native header: `Sheet.Header`, `Sheet.ScrollView`, `useSheetScroll`), ActionSheet, Alert, Menu, Form, SwipeActions, Snackbar — and over the native module: ContextMenu (long-press on React Native content, with a custom preview on iOS), FabMenu. (`Tabs` lives in `@hzblj/kara-router`, behind the `@hzblj/kara-ui/router` entry, so the main entry never imports expo-router.) |
| `src/organisms/header/` | The `/header` entry, apart from `organisms/index.ts`: a native stack screen's header for React Navigation and Expo Router alike — `useHeader` / `useHeaderOptions` (titles, search and actions on both sides), `useHeroHeader`, `useHeaderSearch`, `useStackScreenOptions` and its presets, `HeaderInset`, `HeaderAnchor`, `useHeaderBarInset`, `useSearchHeaderInset`, `useHeaderScrollToTop`. Not in the main entry, which must not need `react-native-screens`. |
| `src/templates/screen/` | `Screen` — the full-bleed native host every screen starts with. |
| `src/hooks/` | Internal hooks. `compose-host.tsx`: `ComposeHost`, the host of every Compose tree kara draws on Android (import it only from `.android` files): the theme's appearance and Material seed, and `RippleConfiguration` with `fill.ripple`, so a Compose ripple matches the React Native ones (`Pressable`, `RnListItem`, the context menu trigger), which take the same token; a Compose `CompositionLocal` cannot be set once for the app, every host is its own composition. `host-context.tsx`: `HostBoundary` + `useHostGuard` (dev warning when a native atom renders outside `Screen`/`Island`) and `useInsideHost` (whether one already encloses it, for the atoms that otherwise bring their own). `use-refresh-state.ts`: SwiftUI's promise-driven `refreshable` and Compose's controlled `PullToRefreshBox` as one async `onRefresh`. `use-stack-modifiers.ts`: the Compose stacks' modifier order. |
| `src/utils/` | Internal helpers. `rn-line-height.ts` (`rnLineHeight`, the line height `RnText` sets, shared with the native texts laid over one), `ripple-clip.ts` (`splitForRipple`), `tap-modifiers.ts` (a SwiftUI stack's `onPress` over its whole frame), `story-decorators.tsx` (`insideIsland` / `insideIslandOfHeight`, the host a story mounts its subject in; never published). |

Nothing loose sits in `src/` besides `index.ts`: a component goes into its tier, a hook shared by several into
`hooks/`, a plain function into `utils/`. A helper only one component uses stays in that component's folder.

## Component shape

A split component is always four files, with **no fallback `.tsx`**:

```
button/
  button.types.ts     the shared contract (ButtonProps + ButtonComponent)
  button.ios.tsx      SwiftUI implementation
  button.android.tsx  Compose implementation
  contract.check.ts   assigns both to ButtonComponent — this is what keeps them honest
  index.ts            named re-exports
```

Single-implementation components (`chip`, `skeleton`, `image`, the `rn-*` tier) drop the split and
ship one `.tsx`. Tokens shared by both sides live in `*-tokens.ts`.

## Rules

**Never add a plain `x.tsx` next to a split pair** — resolution relies on `moduleSuffixes`, and a
fallback file would quietly win on both platforms. Run `yarn typecheck` (it checks the iOS and
Android configs separately); a mismatch surfaces in `contract.check.ts`.

**Native atoms need a host.** They only render inside `<Screen>` or `<Island>`.

**An atom that drops into React Native layout joins a host it finds itself in.** `Picker`, `SegmentedControl`,
`RangeSlider`, `ActivityIndicator`, `DatePicker` and `EmptyState` (an `Island` of its own, sized to its content or filling with `fill`) work without a `Screen` or `Island`, so each brings its own host or
is a plain React Native view. Each asks `useInsideHost()` and, inside one, renders straight into that host; a React
Native view (iOS's `SegmentedControl`, `RangeSlider` and `ActivityIndicator`, Android's `DatePicker` field) goes in
through `RNHostView`. A host
nested in another breaks the outer one: on Android it is a real view beside the outer host's `ComposeView`, in a
horizontal `LinearLayout` that measures the `ComposeView` in the width the nested host leaves (none, for a full-width
one), and on iOS it gets no height in the outer stack. A new atom of this kind does the same.

**A native text in React Native layout is laid over an `RnText`.** `RollingText` and `RollingNumber` draw SwiftUI and
Compose text, which React Native cannot measure in the first frame (a host matching its Compose content learns its size
only after Compose has laid it out). `NativeTextFrame` (`atoms/native-text/`) lays out an invisible `RnText` of the same
string, or of the widest number it shows, in tabular figures, and lays a host of its own over it (`absoluteFill`, no
touches). The native view draws at that frame's top trailing corner in the same face, size and line box:
`useRollingStyle` sends points already grown by the font scale on iOS and sp on Android, with the line height `RnText`
itself sets (`utils/rn-line-height.ts`), so a change to `RnText`'s line box moves both. The outer box carries the `sx`
(`align` defaults to `flex-start`, so the frame hugs the text) and the accessibility label, the native view none; inside
a host the whole frame goes in through `RNHostView`. Motion follows `useReducedMotion` through the views' `animated`
prop and rolls on the `snappy` spring.

**No raw style values.** Components take `sx` props resolved by `@hzblj/kara-sx` against `@hzblj/kara-theme`.
A component that owns its own `style` prop uses `useSplitSx` instead of the `sx()` wrapper.

**Two `sx` surfaces, and they are not interchangeable.** Native atoms take `ResponsiveSx` — only
what SwiftUI and Compose both honour. `Box` and the `Rn*` tier take `ResponsiveViewSx`, which adds
the React Native style keys (`flexDirection`, `gap`, margins, flex, per-corner radii). Reaching for
`gap` on a `VStack` does not compile; it wants `spacing`.

**Where `sx` goes: anything with a box to lay out.** Every container (the stacks, `Surface`, `Card`, the scroll
views, `GlassView`, `BlurView`, `Pressable`, `Sheet`, `ContextMenu`), `Text` and `RnText`, and the React Native views
that have to be sized in Yoga (`Image` is `sx(expo-image)`, `Island` takes `h`). Controls and glyphs — `Button`,
`Switch`, `Icon`, `Avatar`, `ActivityIndicator` — take none: their size is a token prop, the stack around them places
them, and their look is the design system's. A component sized by props uses the `sx` names (`Skeleton`'s `w`, `h`,
`borderRadius`).

## Stories

Every component here has a `*.stories.tsx` beside it, and Storybook is wired up in `apps/example`
(`.rnstorybook/main.ts` globs the three tiers of this package). It runs **on device**, because these
components are real SwiftUI and Compose views — there is nothing for a browser to render.

```
button/
  button.stories.tsx  title 'Atoms/Button', one export per state worth seeing
```

**A story mounts its subject in a host, or it shows nothing.** Native atoms take
`decorators: [insideIsland]` from `utils/story-decorators.tsx`; `insideIslandOfHeight(n)` is for a
subtree containing `RnView`, and for native views with no intrinsic height (`ScrollView`, `Pager`).
The React Native tier — `Box`, the `Rn*` atoms, `Chip`, `Avatar`, `Skeleton`, `Snackbar`,
`SearchBar`, `SegmentedControl`, `RangeSlider`, `Picker`, `DatePicker`, `RollingText`, `RollingNumber`, the lists — takes
**no** decorator.

**`templates/` has no stories, by design.** `Screen` is full-bleed and owns the viewport, so a story
frame would show nothing it can vary — and `main.ts` lists the tiers one by one to keep it that way.
`Tabs` is the other exception: it is an Expo Router layout and throws outside one, so its story
documents the contract rather than mounting it.

**Never put a React element in `args`.** Storybook walks args to serialise the Controls panel, and in a
dev build that walk reaches React's own element internals — where it finds cycles, and can reach a
context object whose default value throws by design (expo-router's `UnhandledLinkingContext` does). The
symptom is `Couldn't find an UnhandledLinkingContext context.` thrown out of `createPreparedStoryMapping`,
next to a pile of "We've detected a cycle in arg" warnings. Children belong in `render`; where the prop is
required, `args` carries `children: null` purely to satisfy the type.

**A controlled component writes its value back through `useArgs`**, not local state — that is what
keeps the Controls panel showing what is actually on screen.

**`RangeSlider` is controlled over a shared object.** kara-native's `RangeSliderSelection` holds the values and moves
the thumbs without a render; `use-range-slider-sync.ts` writes `value` into it only when it says something new: never
while a thumb is held, never back to a value the slider reported itself on its way (a parent's render behind the drag),
and once more after the release, so a parent that clamps or rejects still wins.

**Divergence goes in `parameters.notes`.** A platform's own implementation (`ColorPicker` on Android), SwiftUI-only
props (`buttonStyle`, `controlSize`), Android-only ones (`pageSpacing`) — the notes tab is where a
reader finds out before the other platform surprises them.

New components: obvious primitives go straight into `atoms/`; feature-specific UI stays in its
feature until a second call site needs it. See the atomic-design and component-architecture skills.

## Over the native module

Some components wrap views of the KaraUI Expo module (`@hzblj/kara-native` — Swift, Kotlin and raw bindings)
rather than `@expo/ui`. Same shape and rules; three things differ.

**`Rn*` means the React Native tier, not a duplicate.** `RnTooltip` takes a React Native anchor and needs no host;
`Tooltip` stays the native-tier version whose anchor is a native view inside a `Screen`/`Island`. Pick by what the
anchor is. `ContextMenu` has one implementation only — the native module's, on a React Native trigger — because it is
the better one: a real `UIContextMenuInteraction` with a lifted preview.

**Bindings live in `@hzblj/kara-native`, components never call `requireNativeView` themselves.** `requireKaraView`
registers a view lazily, so a view only one platform implements fails when rendered there, never on import —
which is what lets `index.ts` export everything on both platforms. `isLiquidGlassAvailable` and
`isScrollEdgeEffectAvailable` answer `false` on Android and below iOS 26.

**Never name a native prop after a React Native style key** (`width`, `backgroundColor`, `shadowColor`…):
Fabric reads it as layout or style. Prefix it (`bubbleWidth`). A new native view needs a pod install / Gradle
sync and a native rebuild of the app; a new `.ios.tsx`/`.android.tsx` caller needs Metro `--clear`.

## Accessibility

**Every native component that lays out a box takes `AccessibilityProps`** (`@hzblj/kara-sx`): split them off with
`splitAccessibility`, turn them into modifiers with `useAccessibilityModifiers(props, pressable)` and place those as
the engine's CLAUDE.md says (last on iOS, after the `clickable` on Android; `hooks/use-stack-modifiers.ts` does it for the
Compose stacks). A React Native tier component maps the same props with `accessibilityProps`. A pressable thing is a
`button` unless its props say otherwise, and reads its children as one element.

**An icon has no words.** `IconButton`, `Fab` and `FabMenu` require `accessibilityLabel`, carried by the icon inside, as
Material's own icon buttons carry it. `Icon`, `Glyph`, `Avatar` without a label, and `Skeleton` are hidden from screen
readers. Native controls (`Button`, `Switch`, `Slider`, `TextField`…) are read from their own labels; do not add one.

## Motion

**Durations, curves and springs are tokens, picked by what the motion does** (`timing(size, curve)` and
`spring(name)` from `@hzblj/kara-sx` for Reanimated): arriving `fast`, leaving `quick`, a touch `micro`, `smoothOut`
unless it is a swap, a small fade or a loop. What a finger drives is a spring, so it keeps its speed when interrupted:
`Pressable` scales down on `interactive` and back on `smooth`. No bounce in a control; `bouncy` is for an emphasised
moment. Both helpers pass `ReduceMotion.Never`, because the component has honoured the preference first.

**Motion props are the engine's, not each component's.** `Box` (and every `sx()` component), `RnText`, `Pressable` and
`Stagger` take `entering`, `exiting`, `layout` and `animate` and become Reanimated views by themselves; there is no
`ABox`. A component that owns its `style` and wants them uses `useSplitSxMotion`, passes `motion.entering` / `exiting` /
`layout` and `motion.style` to its Reanimated view, latches with `useAnimatedLatch` unless it is always animated, and
marks itself with `markMotionComponent` so `Stagger` hands it the props instead of wrapping it.

**Inside a native tree motion is native.** `entering` is Reanimated's and reaches React Native views only. A SwiftUI or
Compose subtree arrives through kara-native's `appear` modifier with params from `nativeEntering` (`@hzblj/kara-sx`),
the same presets and tokens, a fade with motion reduced. `EmptyState` passes its native view `block` (`scale`) and
`parts` (`fadeUp`, `duration.stagger` apart) and the view applies them itself.

**`Text` spans are nested `Text`, and `animate` eases their colours.** `spansOf` (`atoms/text/spans.ts`) reads the
children: strings and nested `Text` become runs, a span keeping only its `color`. iOS renders them as `@expo/ui` Text
children, which SwiftUI concatenates into one `Text`; with `animate`, `textColorTransition` (`@hzblj/kara-sx`) adds
`.contentTransition(.interpolate)` and `.animation(value:)` keyed on the colours and the text (`spansKey`), so SwiftUI
interpolates a colour that changes. Android renders them as `@expo/ui` Text spans, which animate nothing; with
`animate` it renders kara-native's `AnimatedText` instead, a Compose `Text` whose spans each run `animateColorAsState`
on the same timing (`smoothOut` a no-bounce spring over its duration, a spring token's physics, the other curves as
tweens along their béziers). Colours keep easing with Reduce Motion on, as `animate`'s colours do everywhere. A span
keeps its animation by position, so give a karaoke one span per word: regrouping words into runs would hand a run's
animation to different words.

**`monospaced` is a face, `monospacedDigit` a feature of whichever face is set.** `Text` and `RnText` read
`theme.monoTypography` for the first. The second is SwiftUI's `monospacedDigit()`, React Native's
`fontVariant: ['tabular-nums']`, and on Compose `fontFeatureSettings` `tnum`, which `@expo/ui`'s text cannot set, so a
`monospacedDigit` `Text` on Android draws kara-native's `AnimatedText` (no `animation` unless `animate` asks, so a colour
still switches). There is no `ios.monospacedDigit` in `sx` any more: the prop covers both platforms.

**`RnText` takes 0.01 pt off every line on iOS** (`LINE_HEIGHT_SLACK`). React Native draws a paragraph into the frame
Yoga rounded, which can come back a hair short of the exact height of fixed-height lines, and the last line vanished.

**Every animation answers `useReducedMotion()`.** With it on, nothing slides, scales, turns or loops; what needs a
transition to read fades (`Pressable` dims instead of scaling, `Snackbar` fades, `Skeleton` holds still). Compose and
SwiftUI follow the device's setting by themselves, but not `KaraProvider reduceMotion`, so a Compose or SwiftUI
animation kara drives (`Collapsible`'s turn, `Stepper`'s `numericText`) reads the hook too.

## Haptics

**A component plays a haptic only where the platform's own control would and ours does not.** Compose's Material
controls play none, so on Android `Switch` plays `toggleOn`/`toggleOff`, a stepped `Slider` ticks at every stop,
`SegmentedControl` plays `selection` for a new segment and `ContextMenu` its long press. On iOS `UISwitch` has none,
and iOS 26's slider and segmented control play their own — adding one would double it. `RangeSlider` plays none on
either platform: iOS's thumbs are continuous `UISlider`s, and a range of thousands of stops would buzz on Android. Every component haptic goes
through `haptics` from `@hzblj/expo-rich-haptics` (a package of its own, in its own repo, and a dependency here), so
`haptics.setEnabled(false)` silences it too; a `Pressable` with `haptic` prepares it on press-in. kara no longer
exports `haptics`, `useHapticFeedback` or the `Haptic` type: an app imports them from that package.

**Haptics are felt, not seen.** The simulator and the emulator play nothing; check a change on a device.

## Ripples

**An Android ripple only stops at rounded corners if a parent clips it.** `android_ripple` is drawn as the pressable's
foreground, which its own `overflow: hidden` does not clip. A shaped pressable splits its style with `splitForRipple`
(`src/utils/ripple-clip.ts`): the shape, background and outer layout on an outer clipping view, the padding and content layout
on the pressable inside. Compose stacks avoid the problem by ordering: `hooks/use-stack-modifiers.ts` puts `clickable` after
the clip and background and before the padding, so the ripple fills the shape edge to edge.

## Sheets

**`Sheet` is the React Native tier on TrueSheet** (`@lodev09/react-native-true-sheet`, a peer dependency): no host,
and never inside one — native atoms in its content go in an `Island`. `<Sheet.Header>` is a slot, not a view: it must
be a direct child, and `split-sheet-children.ts` lifts its props into TrueSheet's own `header`, built from
`NavigationBar` by `use-sheet-header.tsx`.

**On iOS 26 a scrollable sheet's header is laid over the content.** The scroll edge effect only blurs what scrolls
*under* the header, so the header is absolutely positioned and `Sheet.ScrollView` (or a scroll view of your own reading
`useSheetScroll`) pads its content by the header's measured height. Elsewhere the header sits above the content and
the inset is 0. A `large` title lives inside the scroll view and flips the bar's own title on once it has scrolled away.

**`systemBackground` leaves iOS its own sheet background.** TrueSheet draws the system's when it gets no
`backgroundColor`: untinted Liquid Glass on iOS 26, a material blur before it. The corner radius is already the
system's on iOS. Android keeps `bg`, since Material's sheet has no glass.

**Android's grabber is drawn in the app's theme.** TrueSheet's own picks black or white by the system's night mode, so
an app themed apart from the device drew it in the sheet's colour; `Sheet` passes Material's handle colour instead
(`content.secondary`, `onSurfaceVariant`, at 40 %; `content.on.accent` under an `inverted` header). It sits over the
content, 16 dp from the top, so a header without a bar starts 28 dp down there.

**`onDismiss` is the user's dismissal only.** `visible` going false dismisses without calling it, and a sheet
unmounted while presented dismisses itself — otherwise it would stay on screen over everything.

**`NavigationBar` places nothing.** Items go on the side and in the order the caller gives; the close-on-the-right
convention belongs to call sites, and so do glyphs: `back`, `close`, the search item and its cancel take one of the
app's icons (`icon`, `search.buttonIcon`, `search.cancelIcon`, `search.clearIcon`) and fall back to the system's, so
kara ships none. `search.voice` (`SearchFieldVoice`) gives the field a microphone, a clear button in its place once it
holds text and, while listening, a waveform of the app's transcription with a stop; `search.ref.setText` writes what
it hears without `onChangeText`.
`separated` (iOS 26 glass capsules) has no Material counterpart, and `search` is iOS-only for now: `stacked` adds a
52 pt row under the bar (`SEARCH_ROW_HEIGHT`, which `Sheet.Header` counts in its first estimate), `integratedButton`
keeps the bar's height. `search.buttonPlacement` puts the integrated button beside the trailing items (default) or after
the leading ones; on iOS 26 it grows into the field with the bar's own glass morph.

## Hosts and safe areas

**`ignoreSafeArea` is one exact type for every host** (`IgnoredSafeArea`: `none`, `keyboard`, `container`, `all`), on
`Island` and `Screen`, never a boolean or an `undefined` that means something. iOS hands it to the SwiftUI `Host`
(`none` is no modifier); Android's Compose `Host` can ignore only the keyboard, and reads it once, on mount. An
`Island` defaults to `keyboard`: it sits in a React Native layout that moves it for the keyboard itself, and SwiftUI
would lift its content inside it as well. A `Screen` defaults to `none`.

## Header

**`src/organisms/header/` imports no navigation library.** It builds native-stack options (`HeaderOptions`,
`StackScreenOptions`, structural copies of the native stack's own types) and the screen applies them: spread into
Expo Router's `<Stack.Screen options>` or a React Navigation screen's `options`, or through `useHeader(navigation, …)`,
which takes either library's `useNavigation()` and calls `setOptions` before the first paint. Expo Router's stack is a
fork of React Navigation's native stack with the same option shapes; `contract.check.ts` assigns kara's types to Expo
Router's, so a drift fails `yarn typecheck`.

**One action model, both sides.** `leadingActions` go to `unstable_headerLeftItems`, `trailingActions` to
`unstable_headerRightItems` on iOS — the navigation bar's own `UIBarButtonItem`s, so glass, press and the iOS 26
overflow menu are the system's — and to `headerLeft` / `headerRight` on Android, where each action is a Material
button in a host sized to it both ways (the toolbar gives custom content no width to fill). An unset side keeps what
the stack's options gave it; an empty array clears it. `separated` ends the capsule with a zero-width spacing item, as
the system's headers do. `back` and `close` fall back to kara's glyphs. On Android a trailing `close` on a screen
without its back button moves to the navigation icon's place (Material's full-screen dialog), and menu submenus are
listed in place, since its dropdown does not nest. The bar items are React Navigation's `unstable_` API: check them
after a native stack upgrade. On iOS a `custom` action's element sits in kara-native's `ScrollToTopGuard`: on iOS 27
(iPadOS 26) a tap anywhere in the bar also scrolls the screen to its top, native bar buttons swallow that tap and a
React Native `Pressable` does not, so the action ran and the list jumped. Drop it for react-native-screens' own guard
once kara is past 4.26.

**Titles.** `title` alone is the native title. `subtitle` puts title and subtitle on the leading side: on iOS 26 as the
navigation item's own (`NavigationItemSubtitle` from `headerBackground`, which sits in the screen's tree, with the
native title only once it is revealed), elsewhere as a title view kara draws (on iOS it asks for the window's width and
shrinks, because the bar centres a custom title view in what the items leave). `titleRevealProgress` (0..1) fades the
title in; past half iOS 26 switches its native title and subtitle on, through `useIsTitleRevealed`, the one place the
header crosses from the UI thread to JS, and `titleTransition` (handed to `NavigationItemSubtitle` as `transition`) says
how they come in and leave. `largeTitle` is UIKit's own on iOS;
the native stack has none on Android, so there it is the list's first row (`largeTitle` in the result) and the bar's
title fades in between half and all of that row's height scrolled away, from the `onScroll` worklet the screen feeds,
as Material's large top app bar collapses. An unset `largeTitle` leaves the stack's own setting alone.
`largeTitle: 'inline'` keeps the large title in the bar row next to the actions (iOS 17,
`UINavigationItem.LargeTitleDisplayMode.inline`, the Apple TV app's tabs): the stack still gets
`headerLargeTitleEnabled`, and the result's `inlineLargeTitle` is kara-native's `InlineLargeTitle`, which turns the
`.always` react-native-screens writes on every header update into `.inline`. The screen renders it itself, after the
list, never from `headerBackground`: the native stack mounts that before the content, so it would be the screen's first
view and UIKit would no longer find the list in the `subviews[0]` chain. Android shows the bar's plain title. Its
`scrollToTopRequest` (a counter in `HeaderParams`) scrolls the list to its very top natively, a stacked search that
has scrolled away shown again, which `scrollTo` (clamped to the inset) and `useHeaderScrollToTop` cannot reach.

**Hero header.** `useHeroHeader` runs the content under a transparent bar (`HERO_HEADER_SCREEN_OPTIONS`, static, so the
first frame has no large title) and fades the header in while 50 to 70 % of the hero's part under the bar scrolls
away: the title through `titleRevealProgress`, the items' tint (`content.on.accent` over a hero with `overHeroStyle`
`light`), and the background — iOS 26's scroll edge effect switched on once the reveal starts, below iOS 26 the bar's
chrome material (`BlurView` `ultraThick`) coming in by its `intensity`, the shared reveal value (the bar's own blur
cannot fade), the surface on Android. `revealedTrailingActions` join the bar with the title. The status bar follows the
hero for this screen alone: with view-controller-based appearance (Info.plist, read by kara-native's
`isViewControllerBasedStatusBarAppearance`) through the native stack's per-screen `statusBarStyle`, which
react-native-screens rejects otherwise; without it (Expo's default) and on Android through React Native's `StatusBar`
in `background`, rendered only while the screen is focused and over the hero, so its stack restores the previous style
on blur and once the header is revealed. That is why `useHeroHeader` takes a navigation object with `isFocused` and
`addListener`.

**Search.** `useHeaderSearch` gives iOS UIKit's search bar stacked under the title (title and items kept, nothing dimmed
by the system, so a list filters live) for `useHeader`'s `search`, and Android a row with kara-native's Material
`SearchField` to put under the top app bar, which has no field of its own. `scrim` washes the content out while the
field is focused and empty and ends the search on a tap; it starts under the bar on iOS (react-native-screens'
`SafeAreaView`) and under the row on Android. On iOS `scrim` always carries `HeaderSearchAccessory` too
(kara-native's `NavigationItemSearch`, which has to sit in the screen's tree): the app's clear and cancel glyphs
(`clearIcon`, `cancelIcon`), the voice, and the reset of a search the integrated search's system close ended without
telling react-native-screens. `placement: 'integratedButton'` puts the search behind a button in the bar's corner
(the bar hidden while it is open); its close stays the system's, since iOS gives it no other glyph. On
Android `integratedButton` is react-native-screens' toolbar search instead of the row (`searchBar` with the theme's text,
hint and icon colours, since `SearchView` otherwise follows the system night mode, and `onOpen`/`onClose`), and `scrim`
carries the Android `NavigationItemSearch`: the microphone in the toolbar field, the X kept in the corner with the
bar's icon ripple and the app's clear glyph; back closes it. `voice` (`SearchFieldVoice`) is optional and records
nothing: the app runs the dictation and writes it with `setText`; typed text that differs from the last `setText`, or
the end of the search, calls `voice.onCancel` while listening. A stacked Android row passes the same voice to its
Material `SearchField` (`BarSearchField`, shared with `NavigationBar`'s Android search).

**`NavigationBar` search on Android.** `stacked` is a `BarSearchField` row under the Material bar; `integratedButton` a
search item (`buttonIcon`, kara's magnifier unset) at the inner end of the trailing items or after the leading ones,
which turns on `TopAppBar`'s `searchActive` with the field in `TopAppBar.Search` (`autoFocus`). The Compose field's
cancel, `ref.clear()` or the field blurring while empty close it again. `ref.setText` keeps its iOS contract (no
`onChangeText`) by dropping the echo the Compose field sends for a programmatic text.

**`SheetGrabber`** (`/header`) shows the system grabber of a native-stack screen presented as a `modal` sheet, which
react-native-screens gives only `formSheet`; render it anywhere in the presented content. Android renders nothing.

**Actions a screen has when it is pushed belong in its static options.** iOS morphs the bar items between two screens
only when both exist at the push; set later from an effect, the outgoing screen's items slide away and the new ones
pop in. `useHeaderOptions` is what goes into static options.

**`useHeaderBarInset` and `HeaderInset` never measure.** The inset is the safe area plus the bar's known height (54pt
on iOS 26, 44 before, 0 on Android, where the bar sits above the content), so nothing laid out by it jumps once the
bar reports its size, as a measured header height does. `HeaderInset` is react-native-screens' `SafeAreaView`, which
follows the bar natively, a search field included. `useHeaderScrollToTop` hands the libraries' own `useScrollToTop` a
ref that scrolls to the expanded large title instead of to 0, which on iOS would leave the content under the bar.

**Content in a `HeaderInset` keeps its size while the bar animates.** The `SafeAreaView` moves inside UIKit's own bar
animation (search open and close). Content mounted into it mid-animation changes its height under the running position
animation, so it draws half that height off until the animation ends and then jumps. Hide it instead of unmounting it:
`HeaderLargeTitleFade` (kara-native `LargeTitleFade`, a fragment on Android) fades it with the large title and keeps it
mounted.

**`HeaderAnchor` and `ScrollEdgeContainer`'s `headerInset` follow the bar natively, in the same frame.** `HeaderInset`
gets the bar's height through a Fabric commit, which Yoga rounds to pixels and skips under 1 px, frames after UIKit moved
the bar. `HeaderAnchor` (kara-native `NavigationBarAnchor`, a fragment on Android) lays its content out from the top of
the screen and shifts it under the bar in the bar's own call, for native controls in a full-screen `box-none` overlay
(Yoga does not know the shift, so the parent must reach that far, and a `Pressable` measures the unshifted place).
`headerInset` (kara-native `navigationBarInset`) adds the header to the container's top bar and the list's inset
natively, unrounded, for a list with `contentInsetAdjustmentBehavior="never"` under the header: its top bar holds only
what sits under the header, and `initialTopBarHeight` is the expanded header (`useSearchHeaderInset()`: the bar inset
plus the 54pt stacked search bar, 0 on Android) plus that bar, never less, since the list is placed at its top natively.
The header finds no scroll view inside the container's SwiftUI host, so such a list also takes `topContentScrollView`
(the bar collapses its large title and hides its search with it) and `insetNudge={false}` (with the fractional
recycling nudge in its inset, the offset never equals the negative inset and the bar never expanded again).

**`ScrollEdgeContainer`'s `topBarOverhang` is for a title pinned under the top bar.** Content inside the scroll view
blurs under the bar's fog, so a pinned title is drawn by the top bar itself, absolutely placed below its own height (the
measured bar ignores it), and `topBarOverhang` stretches the fog under it once the list has scrolled past
`topBarOverhangStart`, natively, in the scroll's own frame; `topBarOverhangEffect="hard"` draws the system line under it.
Driven from React the fog grew a few frames late and the strip flashed white. `topEffect` styles the top edge apart from
`effect` (a `hard` top under a row of pills). All iOS 26 only; Android ignores them.

## Icons

**The library has no icon set; apps bring SVGs.** `IconName` is `NativeIconName` from `@hzblj/expo-native-icons`: the
keys of the global `NativeIcons`, which the config plugin writes into the app's `native-icons.d.ts` from its icon
folder, any string until it exists. Every icon prop (`Icon`, `RnIcon`, `IconButton`, `Fab`, `ListItem`, `Label`,
`LabeledContent`, `Link`, `EmptyState`, `FabMenu`, menu actions, `Tabs`) takes one, and resolves it through that
package's `iconResourceName` to the native asset the plugin generated (`native_icon_<name>`): an asset-catalog template
image on iOS, a vector drawable on Android.

**`Icon` lives in a host, `RnIcon` anywhere.** `Icon` is SwiftUI `Image(assetName)` / Compose `Icon(painterResource)`;
`RnIcon` is `@hzblj/expo-native-icons`' `NativeIcon` (a `UIImageView`, one Android view drawing the drawable), what a
list row wants rather than a host per row. Same props, same asset, same size. An Android `RnGlyph` draws its drawable
through the same package's `NativeIconView`; an iOS one is kara's own `IconView` (an SF Symbol).

**`src/atoms/glyph/` is internal.** The handful of glyphs kara's own chrome draws — a search field's magnifier, a row's
chevron, a stepper's plus and minus, a bar's back and close — come from `GLYPHS` in `@hzblj/kara-native`: SF Symbols
on iOS, Material Symbols drawables the module ships on Android. `Glyph`, `RnGlyph` and `GlyphButton` are not
exported; a component that needs a new glyph adds it to `packages/native/glyphs.json`. App-facing props never take a
glyph.

