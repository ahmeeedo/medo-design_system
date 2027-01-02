# @med-o/design-tokens

## 0.42.0

_Released 2027-01-02_

No changes in this release.

## 0.41.0

_Released 2027-01-01_

### Minor Changes

- 4b92560: New: The tokens `action-control` and `text-on-control` color what is on or chosen, such as a checkbox, a switch or a slider, apart from the main button. They follow `action-primary`, so nothing changes until you set them.

## 0.40.2

_Released 2027-01-01_

No changes in this release.

## 0.40.1

_Released 2026-12-31_

No changes in this release.

## 0.40.0

_Released 2026-12-31_

### Minor Changes

- 971bbbc: New: `color-border-swatch` is the edge of a color sample, so a light color stands out from a light surface and a dark color from a dark one; it has 3 : 1 or more against every content surface.
- 250e3f2: New: `color-data-1` to `color-data-8` tell data series apart in a fixed order, with the new palettes `orange`, `yellow`, `emerald` and `rose` behind them.
- a4617ee: New: `color-data-rating` is the color of the filled stars of a rating, with a contrast of 3 : 1 or more against every content surface.
- cb391a8: New: `color-data-success`, `color-data-warning`, `color-data-danger` and `color-data-neutral` stand for a state in data, and `color-data-muted` with `color-data-strong` lets one mark stand out; each has 3 : 1 or more against every content surface.
- 3f61b7d: New: `font-family-heading` is the font of the display and heading text styles, and it follows `font-family-sans` until you set it.
- 971bbbc: New: `color-text-on-dark` and `color-text-on-light` are for text and icons on a color the product does not choose; the one with the higher contrast always has 4.5 : 1 or more.

## 0.39.1

_Released 2026-12-29_

No changes in this release.

## 0.39.0

_Released 2026-12-28_

No changes in this release.

## 0.38.0

_Released 2026-12-28_

### Minor Changes

- 2fcebb2: Improved: The dark values apply to screens only, so a page in Dark prints with the light colors.

## 0.37.1

_Released 2026-12-28_

### Patch Changes

- 1c77854: Improved: The descriptions of all tokens are plain sentences, the same in the packages and in the Figma library.

## 0.37.0

_Released 2026-12-27_

No changes in this release.

## 0.36.0

_Released 2026-12-26_

No changes in this release.

## 0.35.0

_Released 2026-12-25_

### Patch Changes

- d0ae252: Fixed: A phone no longer enlarges the text of a `CodeBlock` and of other wide blocks.

## 0.34.2

_Released 2026-12-24_

No changes in this release.

## 0.34.1

_Released 2026-12-24_

No changes in this release.

## 0.34.0

_Released 2026-12-24_

No changes in this release.

## 0.33.0

_Released 2026-12-23_

### Minor Changes

- 99362b9: Improved: every breakpoint follows the font size of the browser. Whoever sets a larger font gets the layout for smaller screens earlier, before texts and controls run out of room.

  At the default font size nothing changes. The media queries of `styles.css` and `tokens.css` are written in em, and the breakpoints of the Tailwind theme in rem.

  **Breaking:** `MOBILE_QUERY` is `(max-width: 39.99875em)` instead of `(max-width: 639.98px)`.
  Update: a test that replaces `matchMedia` compares with `MOBILE_QUERY` instead of the text.

## 0.32.0

_Released 2026-12-23_

No changes in this release.

## 0.31.0

_Released 2026-12-22_

### Minor Changes

- af45e2d: Improved: no initials smaller than 11 px. The text styles `avatar/xs` (was 9 px) and `avatar/sm` (was 10 px) are 11 px, and an `Avatar` in size `xs` shows the first letter only.

  Docs pages affected: Avatar (guidelines, styling), Typography (tokens).

## 0.30.0

_Released 2026-12-22_

No changes in this release.

## 0.29.0

_Released 2026-12-22_

No changes in this release.

## 0.28.0

_Released 2026-12-21_

No changes in this release.

## 0.27.0

_Released 2026-12-21_

No changes in this release.

## 0.26.1

_Released 2026-12-19_

No changes in this release.

## 0.26.0

_Released 2026-12-19_

### Patch Changes

- 2b6ea23: New: `StaticTable` stacks below 640 px: one block per row, each value under its column header. It goes by the width of the table's container, so a table in a narrow column stacks too. On by default for `variant="content"`; `stack={false}` keeps a comparison table as a grid that scrolls sideways, and `stack` turns it on for `variant="data"`.

  - The labels come from the header row while rendering, so the server HTML has them and nothing shifts after hydration. A table without a header row stacks without labels.
  - It stays a table for screen readers: each cell is announced with its column header once, as in the grid.
  - The interactive `Table` does not stack; show records as List view cards on phones.

  Fixed: disabled `ListView` rows and cards, `Slider`, `Dropzone` and `Accordion` sections use the disabled colors (`text-disabled`, `action-disabled`, `border-default`) instead of 50 % opacity, so their contrast no longer depends on the background.

  Fixed: `Image` is visible in the server HTML. An image that loaded before hydration showed only once scripts ran, which delayed the Largest Contentful Paint. Only an image the browser is still loading fades in; the blur-up preview and the Skeleton stay for it. The state attribute has a new first value, `data-state="pending"`, until the client knows the state.

  - The blur-up preview uses `blur/image` instead of `space/6` (both 24 px).

  Fixed: the focus ring of an `Accordion` header uses `shadow/focus/ring-inset` – with the halo, like other inset rings.

  Improved: every token has a description – font, text styles, space, radius, sizes, borders, breakpoints, containers, layout, shadows, layers, opacity, palette and avatar colors. The token tables in the documentation show it as Usage.

## 0.25.0

_Released 2026-12-13_

No changes in this release.

## 0.24.0

_Released 2026-12-12_

No changes in this release.

## 0.23.0

_Released 2026-11-30_

No changes in this release.

## 0.22.0

_Released 2026-11-30_

No changes in this release.

## 0.21.1

_Released 2026-11-21_

No changes in this release.

## 0.21.0

_Released 2026-11-21_

### Minor Changes

- ac3b787: New: `gradient/aurora` – a backdrop for a hero or a page head: four soft radial washes from the palette (primary, sky, violet, pink), a tint on Light and a glow on Dark. `background: var(--medo-gradient-aurora), var(--medo-color-surface-default)`; in Tailwind `bg-aurora`. Documented under Foundations → Elevation & motion → Backdrop.

## 0.20.0

_Released 2026-11-20_

No changes in this release.

## 0.19.0

_Released 2026-11-14_

No changes in this release.

## 0.18.0

_Released 2026-11-13_

No changes in this release.

## 0.17.0

_Released 2026-11-13_

### Minor Changes

- 949bb49: New: text color classes and `medo-prose` for long text.

  - `@med-o/design-tokens`: one class per `text/*` color token in `css/typography.css`, such as `medo-text-secondary` or `medo-text-brand`. Combine it with a text style: `class="medo-text-body-sm medo-text-secondary"`. Hover and pressed tones get no class.
  - `@med-o/ui`: `medo-prose` styles long text from plain HTML or MDX – docs pages, legal texts, help articles. Headings, paragraphs and lists get their text styles and the spacing rules; plain lists, links and inline code look like List, Link and Code. Elements with a class keep their own look.

## 0.16.0

_Released 2026-11-13_

No changes in this release.

## 0.15.0

_Released 2026-11-11_

No changes in this release.

## 0.14.0

_Released 2026-11-11_

No changes in this release.

## 0.13.1

_Released 2026-11-11_

No changes in this release.

## 0.13.0

_Released 2026-11-10_

No changes in this release.

## 0.12.0

_Released 2026-11-10_

No changes in this release.

## 0.11.0

_Released 2026-11-10_

### Minor Changes

- 68e203d: New: `css/base.css` sets up the page for apps without Tailwind.

  - Removes the browser margins and sizes every box with its padding and border (`border-box`).
  - Gives `body` the canvas color, the primary text color and the text style body/md, in Light and Dark.
  - Sits in the cascade layer `base`, so component styles, Tailwind utilities and your own CSS always win.
  - Import it after `tokens.css`: `@import "@med-o/design-tokens/css/base.css";`

### Patch Changes

- 171a142: Fixed: both packages include their `CHANGELOG.md`.

  What changed in each version now ships with the code you install, in `node_modules/@med-o/ui/CHANGELOG.md` and `node_modules/@med-o/design-tokens/CHANGELOG.md`.

## 0.10.0

_Released 2026-11-09_

### Minor Changes

- b2bbbb4: New: code/* tokens color the syntax in `CodeBlock`.

  - `code/keyword`, `code/string`, `code/function`, `code/constant`, `code/comment` and `code/punctuation`, each for Light and Dark.
  - Every color reaches at least 4.5 : 1 on surface/subtle, surface/default and surface/brand-muted. The token build checks these pairs.

## 0.9.0

_Released 2026-11-08_

No changes in this release.

## 0.8.1

_Released 2026-11-08_

No changes in this release.

## 0.8.0

_Released 2026-11-07_

### Minor Changes

- ef97ec8: New: width tokens `size/width/3xs` to `size/width/6xl` (80 to 720 px).

  - For what has a width of its own: floating layers, limits that cut long text and app regions. Components in the page take the width of their container.
  - CSS `--medo-size-width-*`, JS and Figma variables; in Tailwind `max-w-(--medo-size-width-xl)`.
  - Size tokens carry their Figma description.

## 0.7.2

_Released 2026-11-07_

No changes in this release.

## 0.7.1

_Released 2026-11-07_

No changes in this release.

## 0.7.0

_Released 2026-11-03_

No changes in this release.

## 0.6.0

_Released 2026-11-01_

### Patch Changes

- 3653bdb: Improved: the contrast check of the token build also covers higher contrast (`prefers-contrast: more`).

  - Every allowed text / background pair is checked in that mode too.
  - `docs/contrast.json` gets the values per mode (`light-more`, `dark-more`) and `higherContrast` – the lowest contrast of secondary text and borders on content surfaces.

## 0.5.1

_Released 2026-11-01_

No changes in this release.

## 0.5.0

_Released 2026-11-01_

### Minor Changes

- 2151054: New: fixed text / background pairs, checked in every build.

  - `@med-o/design-tokens/docs/contrast.json` lists every allowed pair with its contrast in Light and Dark; the build fails below 4.5 : 1.
  - The descriptions of `text/primary`, `text/secondary` and `border/strong` name the surfaces they are made for instead of “all surfaces”.

- 2151054: New: token `font/size/2xs` (11 px), used by `label/xs`.

  For short metadata only.

## 0.4.2

_Released 2026-11-01_

### Patch Changes

- 49f8981: Improved: the package README on npm covers the spacing rules and layout components.

  Also supported browsers, versions and where to find the changelog.

## 0.4.1

_Released 2026-10-31_

## 0.4.0

_Released 2026-10-31_

### Minor Changes

- d1ca3a6: New: six spacing rules for the space between elements.

  - `inline`, `content`, `fields`, `items`, `group`, `section` – as tokens `--medo-layout-gap-*` that follow the layout mode (mobile · tablet · desktop).
  - As Tailwind utilities (`gap-items`, `space-y-fields`, `py-section` …) and as classes (`medo-gap-items`).
  - `ButtonGroup` uses the rule `inline` (same value as before).

## 0.3.0

_Released 2026-10-30_

## 0.2.0

_Released 2026-10-28_

### Minor Changes

- be1add2: Improved: the overline text style is no longer uppercase.

  Sentence case with normal tracking (`.medo-text-overline`, `--medo-typography-overline`); navigation section titles follow. Capitals are harder to read – write the text in the case you want to show.

- 23fbda6: Improved: higher contrast for “Increase contrast” in the system settings (`prefers-contrast: more`).

  - `text/secondary` becomes neutral 700 (Light) or 300 (Dark): at least 9.4 : 1 on every surface.
  - `border/default` becomes `border/strong`: at least 4.3 : 1.
  - Works with `data-theme` on any element.
