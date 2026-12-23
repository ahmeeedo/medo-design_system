---
'@med-o/ui': patch
---

Fixed: `BulkActionBar` returns the focus to the list after “Clear selection”, also when a screen reader jumped straight to the bar. Before, the focus was lost to the top of the page.
