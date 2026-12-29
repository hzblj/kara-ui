---
'@hzblj/kara-native': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

Loaded content takes over from its skeleton the way transitions.dev's skeleton reveal does. The hand-over takes `slow` (400 ms), eased in and out, and fades through: the skeleton fades out over the first 60 % while the content fades in over the last 75 %, so loaded text no longer lies over bars you can still read. In `Skeleton.Reveal` and `Skeleton.Content` both pass through a light blur, at most 2 pt, on iOS and Android 12+. The highlight fades away when the reveal starts instead of sweeping on over the leaving skeleton.

A skeleton that comes back while loading starts again shows in the same frame: on both platforms one empty frame used to show between the content and its skeleton. With Reduce Motion on, the content now replaces the skeleton at once.

`Skeleton.Crossfade`, `Skeleton.Fade` and `Skeleton.Slot` follow the same timing, without the blur.

`Skeleton.Placeholder` is one view now, the bones right inside it: its `sx` lays them out (`gap`, alignment) and its background and border fade with them. `isFilled` is no longer needed and is ignored.
