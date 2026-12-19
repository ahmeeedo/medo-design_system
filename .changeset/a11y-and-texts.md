---
'@med-o/ui': minor
---

New: `AlertDialog` shows what failed when the promise of `onAction` rejects.

- The dialog stays open and shows the message under the text, announced at once (`role="alert"`). The focus stays on the action, so Enter tries again. The message goes away when the action runs again or the dialog closes.
- The text is the message of the Error, else a built-in text (“Could not complete the action. Try again.”). `errorMessage` replaces it – a text, or a function that gets the rejection.

New: `@med-o/ui/tooltip` exports `formatShortcut`, which writes a shortcut the way people see it (`Mod+C` → “⌘ C” on Apple devices, “Ctrl C” elsewhere) for the `shortcut` of a Tooltip.

Fixed: `Combobox` with `isLoading` marks its list busy (`aria-busy`), in the popover and in the Bottom Sheet. `ListBox` takes `isLoading` for the same.

Fixed: `Dialog` as a Bottom Sheet (`mobile="sheet"`, `overlay="sheet"`) links its description (`aria-describedby`), as the centered and the fullscreen dialog do: screen readers read it after the title. `BottomSheet` takes `aria-describedby` and `aria-labelledby`.

Fixed: `DateField`, `TimeField`, `DatePicker` and `DateRangePicker` with 12-hour times (en-US) hydrate after server rendering. Node writes a narrow no-break space before “AM”/“PM” and some browsers a plain space; the field now always renders a plain space. Screen readers hear the same.

Fixed: `UploadField`, `FileItem` and `FileTile` write the percentage in the format of the language: “64%” in English, “64 %” in German.

Fixed: `QuickSearch` and `QuickSearchTrigger` write their English texts without a space before the ellipsis (“Search…”, “Search pages, files, people…”), like the other texts. German keeps the space and now uses it in the placeholders of `Select` and `Combobox` too (“Auswählen …”, “Suchen …”).

Fixed: the docs of `Stepper` no longer list a prop `descriptions`: it is a control of the Playground only.

**Breaking:** new built-in text `alertDialog.actionFailed`; `upload.progress` gets the percentage as formatted text (“64%”) instead of a number.
Update: if you pass your own language to `MessagesProvider`, add `alertDialog.actionFailed` – TypeScript names it – and write `${percent}` in `upload.progress` without a “%” after it. The same applies to `texts.progress` of the upload components.
