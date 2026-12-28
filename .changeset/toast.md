---
'@med-o/ui': patch
---

Fixed: `toast()` no longer blocks the page while it comes in or leaves. Errors stay when newer messages arrive, and each deletion keeps its own Undo.
