---
'@med-o/ui': minor
---

New: `ListRowIcon` takes `size` (md 40 · lg 48) and `tone` (`neutral`, `brand`) and works outside a list – a feature grid, an empty state. In a ListRow it keeps the row's size; on its own it had no size before and shrank to the icon.

Fixed: a `Tab` with `href` is no longer underlined – it renders a link, which kept the browser's underline.
