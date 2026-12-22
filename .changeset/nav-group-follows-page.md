---
'@med-o/ui': patch
---

Fixed: a `NavGroup` opens when the current page moves into it. Before, a page reached from outside the tree (a link in the content, Previous and next, the search) marked its group but left it closed. A group that the page leaves stays as it is.

Docs pages affected: Navigation (guidelines).
