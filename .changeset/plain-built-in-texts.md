---
'@med-o/ui': minor
---

Improved: the built-in texts of `Form`, `Upload` and the calendar of the date fields no longer use a dash or a middle dot as a separator.

- `form.saveFailed`: “Could not save. Your input is kept. Try again.”
- `upload.progress`: “1.6 of 2.4 MB (64%)”
- `upload.tooLarge`: “File is 14 MB, max. 10 MB allowed”
- The default hint of `Dropzone`, `FileTrigger` and `UploadField`: “PDF or JPG, max. 10 MB each”
- `calendar.chooseMonth` and `calendar.chooseYear`, the names of the buttons in the calendar header: “October 2026, choose month and year”

The German texts change the same way.

**Breaking:** these five built-in texts and the default upload hint read differently.
Update: nothing to do in your code. A test that looks for one of the old texts needs the new one; your own texts in `MessagesProvider` stay as they are.

Docs pages affected: Form (guidelines), Upload (guidelines, accessibility), Date and time (accessibility), Content.
