---
'@med-o/ui': minor
---

New: every component module has its own import path, named after it – `@med-o/ui/button`, `@med-o/ui/date-picker`, `@med-o/ui/quick-search` (56 in all, listed in the package's `exports`). Use them to load one component on demand: `import('@med-o/ui/date-picker')` loads the date picker, `import('@med-o/ui')` would load every component. Static imports from `@med-o/ui` stay as they are and bundle the same. The utilities (`Highlight`, `useMediaQuery`) and the date helpers are on `@med-o/ui` only.

- The component manifest names each component's path and export: `import: { path: '@med-o/ui/date-picker', name: 'DatePicker' }`.
- `Dialog` loads the toast queue with its first background result (`backgroundToast`), not with the dialog: about 0.7 kB less JavaScript on a page with a dialog that never reports one.
