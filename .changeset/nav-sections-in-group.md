---
'@med-o/ui': patch
---

Fixed: a `NavGroup` opens by itself when the current page stands in a `NavSection` inside it.

Before, only items and nested groups counted, so a long group whose parts have section titles stayed closed on its own pages and did not show the current mark while closed.

Docs pages affected: Navigation (guidelines).
