---
'@med-o/ui': minor
---

Improved: `StaticTable` is its own module, `@med-o/ui/static-table`. A page that shows only a StaticTable no longer loads the React Aria table grid, even when another page of the app uses `Table` (measured on the docs site: 20 kB less JavaScript on every page with a table).

**Breaking:** `@med-o/ui/table` no longer exports `StaticTable` and `StaticTableProps`. Import them from `@med-o/ui/static-table` or from `@med-o/ui`.
