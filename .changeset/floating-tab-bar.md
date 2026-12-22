---
'@med-o/ui': minor
---

New: `BottomTabBar` has a floating variant and can hide while the page scrolls, and `TabBarButton` is an entry that opens a sheet instead of leading to a page.

- `variant="floating"`: a rounded bar above the content, with a gap to the edges, on the raised surface with a blur.
- `hideOnScroll`: the bar leaves downwards while the page scrolls down and returns when it scrolls up, at the top of the page and when it takes the focus. It stays while one of its sheets is open.
- `TabBarButton`: a button entry with an icon and a label, for the menu, the search or the sections of a page. Put it in a `DialogTrigger` with a `BottomSheet`, or open the layer from `onPress`. `isDisabled` keeps an entry in place that has nothing to open.
- `className` on `BottomTabBar`.
- `SiteHeader` has `compactMenu`: set it to `false` and the header shows no menu button below 768 px, for a site whose menu opens from the bar.

Docs pages affected: Navigation (guidelines, code, styling).
