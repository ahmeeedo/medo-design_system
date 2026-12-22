---
'@med-o/ui': minor
---

Improved: a `Tag` that is removed, an `Alert` that is dismissed and a file taken out of the list of `UploadField` leave with motion. They fade and give up their space, so what follows moves up instead of jumping. A tile in the upload grid only fades. With reduced motion they are gone at once.

**Breaking:** `onRemove` of `TagGroup` and `UploadField` and `onDismiss` of `Alert` run after the leaving motion (about a quarter of a second), no longer in the same moment as the press.
Update: a test that expects the handler or the removed element right after the click waits for it (`waitFor`, `findBy…`). Your handlers stay as they are.

Docs pages affected: Tag (guidelines), Alert (guidelines), Upload (guidelines).
