---
'@med-o/ui': minor
---

Improved: a stacked `StaticTable` shows each column header beside its value.

- Before, the header stood above the value. A row now takes about half the height on a phone.
- The label takes the first third of the row in `label-md`. A long value wraps under itself, a long header wraps inside its third.
- A column with an empty header has no label: its value takes the full width, e.g. as the title of the row.
- A content table whose columns cannot be counted (rows that are components) stacks as before.
- A header cell with `rowSpan` keeps its column. Before, the labels of the columns after it were shifted.
- The table has the attribute `data-labeled` when it shows labels.

**Breaking:** a content table (`variant="content"`) with two columns no longer stacks by default.
Update: set `stack` on a two-column content table that should still stack below 640 px.

Docs pages affected: Table (guidelines, code, styling).
