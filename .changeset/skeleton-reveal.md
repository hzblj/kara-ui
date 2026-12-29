---
'@hzblj/kara-theme': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

Skeletons shimmer instead of pulsing: one slanted highlight sweeps across every bone on screen in a single stream, however late a bone mounts. A bone takes `tone` (`default`, `strong`, `inverse`), `aspectRatio` and `flex`, wraps children, and `h` is optional. `Skeleton.Text` draws lines exactly as tall as the text they stand for, at the user's text size.

Loaded content now takes over from its skeleton. `useSkeletonReveal(isLoading)` times it: the skeleton shows at once, and the content always crossfades in. `Skeleton.Reveal` does it for one slot; `Skeleton.Scope` carries it to `Skeleton.Placeholder` and `Skeleton.Content` (a crossfade, or a `cascade` in screen order), to `Skeleton.Slot`, which morphs a section from its skeleton's height to its content's, and to `Skeleton.Crossfade` and `Skeleton.Fade` for list rows. `Skeleton.Pause` holds every bone below it still, for a screen that is not focused or an end-to-end run. A new Loading states guide shows which to use where.

New colour tokens: `fill.secondary`, `fill.inverse`, `fill.shimmer.base` and `fill.shimmer.inverse`.
