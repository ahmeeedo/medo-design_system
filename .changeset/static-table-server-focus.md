---
'@med-o/ui': patch
---

Fixed: `StaticTable` can be reached with the keyboard before scripts run. The server HTML gives the table frame a tab stop and its name (the caption, or “Table”), in case it scrolls; once measured in the browser, the tab stop goes away where nothing scrolls. Before, a wide data table on a phone failed the axe rule `scrollable-region-focusable` until hydration – the same fix as for `CodeBlock` in 0.26.
