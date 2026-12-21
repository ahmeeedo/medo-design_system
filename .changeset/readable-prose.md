---
'@med-o/ui': minor
---

Improved: text in `medo-prose` has a clearer scale and rhythm.

- Section headings (`h2`) use `heading-xl`, subsection headings (`h3`) `heading-md`. Below 640 px they keep `heading-lg` and `heading-sm`.
- A section starts 64 px below the text before it, 48 px below 640 px.
- A subsection heading stands 32 px below the text before it (`h4`: 24 px) and 8 px above its own text, so it reads as part of what follows. A heading right after a heading keeps the normal gap.
- Table cells in prose no longer break inside a word.
- A heading with a class keeps its own type, so the title of a `Card` in prose stays `heading-sm`.

Docs pages affected: Long content, Typography (guidelines).
