---
'@med-o/ui': minor
---

Improved: On a phone every `Button`, field, `Checkbox`, `Radio` and `Switch` has one size, the large one: 48 px high with 16 px text. The variant shows what matters, not the size.

**Breaking:** Below 640 px, `sm` and `md` look like `lg`.
Update: nothing in most apps. Put the class `medo-keep-size` on a control that has to stay small, such as a select in a header.
