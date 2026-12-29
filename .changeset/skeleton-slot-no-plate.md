---
'@hzblj/kara-components': patch
'@hzblj/kara-ui': patch
---

`Skeleton.Slot` no longer shows dark boxes while it reveals on a card in dark mode. Its skeleton used to fade out over a plate of the page's colour; now it fades out before the content fades in, the way `Skeleton.Content` does, so it reads on a page, a card or a sheet alike. `Skeleton.Scope surface` is no longer needed and is ignored.
