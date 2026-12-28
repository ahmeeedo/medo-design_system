---
'@med-o/ui': minor
---

New: The built-in texts have entries for messages that were missing: a required switch, half-filled dates, limits of a time, file names and the size limit of `UploadField`, and the names of keys.

**Breaking:** An own `Messages` object needs the new entries.
Update: start from `en` or `de` and replace only your own texts, or add `common.required`, `keys.delete`, `validation.requiredSwitch`, `validation.incompleteDate`, `datePicker.timeBeforeMin`, `datePicker.timeAfterMax`, `upload.quote` and `upload.maxSizeHint`.
