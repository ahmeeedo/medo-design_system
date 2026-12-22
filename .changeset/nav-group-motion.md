---
'@med-o/ui': minor
---

Improved: a `NavGroup` opens and closes with motion. In the sidebar, the drawer and the sheet its list grows with the smooth spring of the Accordion and fades in; closing is quicker. In the site header its dropdown grows from the button, like a Popover. With reduced motion both appear with a short fade.

A closed list now stays in the page (it is hidden for the keyboard and for screen readers), so it can move. The list is wrapped in `medo-nav-group__fold`.

**Breaking:** the list of a closed group no longer has the `hidden` attribute.
Update: a test or a style that looks for `[hidden]` on `medo-nav-group__list` or `medo-nav-group__panel` checks `aria-expanded` on the group button instead.

Docs pages affected: Navigation (guidelines, styling).
