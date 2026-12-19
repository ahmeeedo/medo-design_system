---
'@med-o/ui': minor
'@med-o/design-tokens': patch
---

New: `StaticTable` stacks below 640 px: one block per row, each value under its column header. It goes by the width of the table's container, so a table in a narrow column stacks too. On by default for `variant="content"`; `stack={false}` keeps a comparison table as a grid that scrolls sideways, and `stack` turns it on for `variant="data"`.

- The labels come from the header row while rendering, so the server HTML has them and nothing shifts after hydration. A table without a header row stacks without labels.
- It stays a table for screen readers: each cell is announced with its column header once, as in the grid.
- The interactive `Table` does not stack; show records as List view cards on phones.

Fixed: disabled `ListView` rows and cards, `Slider`, `Dropzone` and `Accordion` sections use the disabled colors (`text-disabled`, `action-disabled`, `border-default`) instead of 50 % opacity, so their contrast no longer depends on the background.

Fixed: `Image` is visible in the server HTML. An image that loaded before hydration showed only once scripts ran, which delayed the Largest Contentful Paint. Only an image the browser is still loading fades in; the blur-up preview and the Skeleton stay for it. The state attribute has a new first value, `data-state="pending"`, until the client knows the state.

- The blur-up preview uses `blur/image` instead of `space/6` (both 24 px).

Fixed: the focus ring of an `Accordion` header uses `shadow/focus/ring-inset` – with the halo, like other inset rings.

Improved: every token has a description – font, text styles, space, radius, sizes, borders, breakpoints, containers, layout, shadows, layers, opacity, palette and avatar colors. The token tables in the documentation show it as Usage.
