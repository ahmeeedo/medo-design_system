---
'@med-o/ui': minor
---

Improved: `Carousel` with `variant="aesthetic"` has a design of its own. A single slide stands in the middle between smaller neighbors, and a row is a gallery of tall pictures with a line for the progress.

**Breaking:** The style sets the format of its pictures, 16:9 for a single slide (4:5 on a phone) and 3:4 in a row, and the default `itemSize` is `md`.
Update: put the text on the pictures with `overlay` of `Image`, and pass `itemSize="lg"` for the width it had before.
