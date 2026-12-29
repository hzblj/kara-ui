---
'@hzblj/kara-native': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

`ScrollEdgeContainer` takes more control over its top edge on iOS, all opt-in. `topEffect` styles the top edge apart from `effect`, say `hard` under a row of pills over a soft bottom. `topContentScrollView` makes a native header follow the container's scroll view, so its large title collapses and its search field hides as the list scrolls. `insetNudge={false}` drops the fractional recycling offset from the inset of such a list, so the header expands again once it is back at the top. `topBarOverhang`, `topBarOverhangStart` and `topBarOverhangEffect` stretch the top blur under a title pinned below the top bar once the list scrolls past it, with an optional hard line under it, in the same frame as the scroll.
