---
'@hzblj/kara-native': minor
'@hzblj/kara-components': minor
'@hzblj/kara-ui': minor
---

A header with `largeTitle: 'inline'` takes `scrollToTopRequest`, a counter: each change scrolls the list back to its very top on iOS, bringing back a stacked search field that has scrolled away. With a search that hides when scrolling, the inline large title also settles a half-hidden field to shown or hidden when the list stops, and a field that was shown stays shown after a push or a tab switch.

Fixes on iOS: pressing a `custom` header action no longer also scrolls the screen to its top on iOS 27 and iPadOS 26 (new `ScrollToTopGuard` in kara-native, which `/header` wraps every custom element in). The search field's own cancel glyph replaces the system cross without a cross-fade. `symbolStyle` without a `color` keeps the colour it inherits, such as a button label's, instead of turning the primary label colour.
