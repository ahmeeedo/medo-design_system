---
'@med-o/ui': minor
---

New: built-in texts for the rules of a field. A field without an `errorMessage` says which rule it breaks and what to do, in the language of the app: required, email, web address, too short, too long, out of range, wrong format. Before, the text came from the browser, in the browser's language. An `errorMessage`, a `validate` function and messages from the server still come first.

The range texts apply to a `NumberField` with `commitBehavior="validate"`; date fields keep their own texts for the range.

**Breaking:** new built-in texts `validation` (`required`, `requiredChoice`, `requiredCheck`, `email`, `url`, `format`, `minLength`, `maxLength`, `min`, `max`).
Update: if you pass your own language to `MessagesProvider`, add `validation`. TypeScript names the missing texts.

Docs pages affected: Languages, Getting started, Form (guidelines), Text Field (guidelines), Content.
