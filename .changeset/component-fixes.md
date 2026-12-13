---
'@med-o/ui': minor
---

Fixed: `Toast` sits at the bottom of the viewport again, and a fourth toast no longer throws.

- The region's distance to the bottom was invalid (`--medo-toast-offset: 0` without a unit), so it ended up at the end of the page.
- `--medo-toast-offset` is no longer declared on the region: set it on `:root` (or on `.medo-toast-region`) to the height of a bottom navigation.
- A toast is as wide as the longest message: from 400 px (`size-width-2xl`) up to 560 px (`size-width-4xl`), then it wraps. All visible toasts share that width.
- Closing the oldest toast and showing the new one run in one View Transition. Before, the second skipped the first, and newer browsers reported an uncaught `AbortError: Transition was skipped`. Closing a toast that is already gone does nothing.

Fixed: `Checkbox` and `Radio` keep their red border on hover while invalid.

Fixed: `TextField`, `Select` and `Combobox` keep the error border on hover, and a focused field shows the focus border on hover too. A focused read-only `TextField` shows the focus border.

Fixed: `Combobox` with `selectionMode="multiple"` looks like a single one when disabled, read-only or focused with the list closed.

Fixed: `Combobox` with `Option` and `ListBoxSection` elements as children works below 640 px. The Bottom Sheet threw “ListBoxItem cannot be rendered outside a collection”.

Fixed: `Select` and `Combobox` with several values: the name of the field holds what it shows, in its order – “Design, Code, 2 more: Research, Sales” (WCAG 2.5.3 Label in Name). The values behind “+N” follow it, so screen readers still hear every value. The first tag shrinks with an ellipsis when only one fits.

Fixed: `Switch` with `isLoading` is marked busy (`aria-busy`) for screen readers, and the pointer shows progress.

Fixed: `UploadField`, `FileTrigger` and `Dropzone` with `isRequired`: screen readers hear “required” with the button – before, only the hidden asterisk marked it. `Dropzone` takes `isRequired` too.

- `UploadField` with `layout="compact"` keeps its `aria-label`.
- With `maxFiles={1}` the message says “You can add up to 1 file.” (German “Höchstens 1 Datei.”).

**Breaking:** new built-in texts `common.moreValues` and `upload.required`.
Update: if you pass your own language to `MessagesProvider`, add them – TypeScript names the missing texts.
