---
"@med-o/ui": minor
---

Improved: Every component hands `id`, `ref` and data attributes such as `data-testid` to its outermost element, and TypeScript knows the `ref`.

- So far `Card`, `Avatar`, `Pagination`, `Dialog` and more than 50 others dropped them without a word.
- For an item of a collection, such as a tab, a menu item or a row, `id` stays its key.
