---
'@med-o/ui': minor
'@med-o/design-tokens': minor
---

Improved: every breakpoint follows the font size of the browser. Whoever sets a larger font gets the layout for smaller screens earlier, before texts and controls run out of room.

At the default font size nothing changes. The media queries of `styles.css` and `tokens.css` are written in em, and the breakpoints of the Tailwind theme in rem.

**Breaking:** `MOBILE_QUERY` is `(max-width: 39.99875em)` instead of `(max-width: 639.98px)`.
Update: a test that replaces `matchMedia` compares with `MOBILE_QUERY` instead of the text.
