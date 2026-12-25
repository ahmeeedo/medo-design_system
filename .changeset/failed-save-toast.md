---
'@med-o/ui': minor
---

Improved: `Form` reports a failed save as a Toast with Retry. It stays until people close it or try again.

**Breaking:** Without field errors, a rejected `onSave` no longer shows an Alert above the fields when the app has a `ToastRegion`.
Update: remove your own Toast for this case. In a Dialog, and without a `ToastRegion`, the Alert stays.
