---
'@med-o/ui': minor
---

Improved: a `Button` with `type="submit"` is pending by itself while its `Form` saves (`onSave`). It works inside the form and for a button outside that names it with `form`, so the main action of a `Dialog` with `primaryAction.form` follows the form too, and closing the dialog meanwhile does not ask about unsaved changes. `isPending` set on the button still wins.

Docs pages affected: Form (guidelines, code), Dialog (guidelines), Button (code), Getting started.
