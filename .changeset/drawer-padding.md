---
'@med-o/ui': minor
---

Improved: the content of a `Drawer` stands in line with its title and its footer.

The body has 24 px of padding at the sides instead of 16. A `NavList` directly in it starts earlier by itself, so its icons stand on the same line.

**Breaking:** content that added 8 px of its own to meet the title now starts 8 px too far in.
Update: remove that padding.
