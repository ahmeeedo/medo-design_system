---
'@med-o/ui': minor
---

Fixed: `CodeBlock` and `Carousel` can be reached with the keyboard before scripts run. The server HTML already gives the code area and the row of slides a tab stop and their name (a region “app/layout.tsx”, a group “Slides”); once measured in the browser, the tab stop goes away where nothing scrolls or the items hold links and buttons. Before, a long code block or a row of images failed the axe rule `scrollable-region-focusable` until hydration.

Fixed: `Carousel` with `autoplay` and “Reduce motion” in the system settings: Play starts the slides instead of doing nothing. They still do not start by themselves and change without animation. Play on the last slide starts again from the first, with or without reduced motion.

Fixed: `Combobox` writes its loading row with the ellipsis of the language: “Loading…” in English, “Wird geladen …” in German.

Fixed: the Playground of `Carousel` starts with item size md and the one of `Stepper` with `layout="auto"` – the defaults of the components. The accessibility notes of `Carousel` give the hit area of the dots as it is: 24 × 24 px, the current dot 32 × 24.

**Breaking:** new built-in text `combobox.loading`.
Update: if you pass your own language to `MessagesProvider`, add `combobox.loading` with its ellipsis (“Loading…”) – TypeScript names it.
