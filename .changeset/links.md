---
'@med-o/ui': patch
---

Fixed: `href` drops addresses that run code, such as `javascript:`, in `ListRow`, `ListCard`, `Row`, `Tag`, `Card` and `SearchResult`. Links that open a new tab get a safe `rel`.
