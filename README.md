# med.o Design System

[![Storybook tests](https://github.com/ahmeeedo/medo-design_system/actions/workflows/storybook-tests.yml/badge.svg)](https://github.com/ahmeeedo/medo-design_system/actions/workflows/storybook-tests.yml)

An open-source design system for digital products: tokens, styles and React components.
Light and Dark, responsive, WCAG 2.2 AA.

**Documentation: [design.med-o.de](https://design.med-o.de)**, with guidelines, live examples and patterns. **Every variant with its code: [storybook.med-o.de](https://storybook.med-o.de)**.

| Package | Contents |
| --- | --- |
| [`@med-o/design-tokens`](packages/tokens) | CSS variables (`--medo-*`), text style classes, Tailwind v4 theme, JavaScript values. Works with any framework and plain HTML. |
| [`@med-o/ui`](packages/ui) | React components. Behavior from React Aria Components, look from plain CSS on top of the tokens, icons from Lucide. |

## Contents

- [Getting started](#getting-started)
- [Components](#components)
- [Accessibility](#accessibility)
- [Support and versioning](#support-and-versioning)
- [Develop locally](#develop-locally)
- [Contributing](#contributing)
- [Maintaining](#maintaining)
- [License](#license)

## Getting started

### Install

```bash
npm install @med-o/design-tokens            # tokens only, any framework
npm install @med-o/design-tokens @med-o/ui   # tokens + React components (React 19)
```

### Design tokens in CSS

```css
@import "@med-o/design-tokens/css/tokens.css";    /* variables, Light + Dark */
@import "@med-o/design-tokens/css/typography.css"; /* optional: .medo-text-* classes */
@import "@med-o/design-tokens/css/base.css";       /* optional: page reset and body styles, without Tailwind */

.card {
  background: var(--medo-color-surface-raised);
  color: var(--medo-color-text-primary);
  padding: var(--medo-space-6);
  border-radius: var(--medo-radius-lg);
  box-shadow: var(--medo-shadow-elevation-2);
}
```

Use the semantic tokens (`surface`, `text`, `border`, `action`, `feedback` …). They switch between Light and Dark and keep the contrast.

### Tailwind CSS v4

Tailwind CSS v3 is not supported: it processes `@layer` itself, so the styles of the components would go missing.

```css
@import "tailwindcss";
@import "@med-o/design-tokens/css/tokens.css";
@import "@med-o/design-tokens/tailwind/theme.css";
```

```html
<div class="bg-surface-raised text-text-primary p-6 rounded-lg shadow-elevation-2">
  <h2 class="text-heading-md">Title</h2>
  <p class="text-body-sm text-text-secondary">Text</p>
</div>
```

Only system values exist: Tailwind's own colors, text sizes, shadows, radii and widths are removed, and a removed class creates no CSS. All classes, what replaces the defaults and the rules: [Styling](https://design.med-o.de/docs/guides/styling).

### React components

```tsx
// once, e.g. in your app entry
import '@med-o/design-tokens/css/tokens.css';
import '@med-o/ui/styles.css';
```

```tsx
import { Button, TextField } from '@med-o/ui';

<TextField label="Email" type="email" isRequired />
<Button onPress={save}>Save</Button>
```

- React Aria naming: `onPress` instead of `onClick`, `isDisabled` instead of `disabled`, `isInvalid`, `isRequired`, `isReadOnly`.
- ESM only, one module per component, `"use client"` where a component needs the browser: works in Vite, Next.js (App Router) and other modern bundlers.
- Each component module has its own import path (`@med-o/ui/button`, `@med-o/ui/date-picker`) for loading one component on demand; `import('@med-o/ui')` would load all of them.
- Every component takes an `id`, a `ref` and data attributes such as `data-testid`, and hands them to its outermost element. For an item of a collection (a tab, a menu item, a row) `id` is its key.
- Dates use [`@internationalized/date`](https://react-spectrum.adobe.com/internationalized/date/). Its helpers (`parseDate`, `today` …) are re-exported from `@med-o/ui`.
- The date components never read the clock on the server, so a page with them can be stored as HTML (Next.js with `cacheComponents`), and “today” is the day where people are. `today()`, `now()` and `parseZonedDateTime()` do read it: call them in the browser, in an effect or an event.

#### Language

The built-in texts (close buttons, screen-reader names, announcements, validation messages) are English and German. The language comes from React Aria, the same source as date and number formats: `I18nProvider`, else the browser. Pin it once at the root:

```tsx
import { I18nProvider } from 'react-aria-components';

<I18nProvider locale="de-DE">{app}</I18nProvider>
```

Regional variants use their language (`de-AT` and `de-CH` are German); other languages fall back to English. A prop of a single component (`closeLabel`, `texts` …) always wins. For another language or a different tone, pass your own texts. TypeScript checks that none is missing:

```tsx
import { MessagesProvider, enMessages, type Messages } from '@med-o/ui';

const fr: Messages = { ...enMessages, common: { ...enMessages.common, close: 'Fermer' /* … */ } };
<MessagesProvider messages={fr}>{app}</MessagesProvider>
```

#### Overriding styles

All component styles sit in the cascade layer `components`. Your own CSS without a layer always wins over it, whatever the specificity, with no `!important`:

```css
.medo-button { border-radius: 0; } /* wins, even though it comes from a single class */
```

With Tailwind v4 the utilities win as well (`<Button className="mt-4">`). The layer order is the one of Tailwind: `theme, base, components, utilities`.

#### Without a bundler

`@med-o/ui/styles.min.css` is all component CSS in one minified file (about 27 kB gzip), e.g. for a CDN link. With a bundler import `@med-o/ui/styles.css`; it inlines and minifies the files itself.

### Light and Dark

The tokens follow the operating system. Force a theme with `data-theme` on `<html>` or on any element:

```html
<html data-theme="dark">  <!-- "light" | "dark" | no attribute = system -->
```

With “Increase contrast” in the system settings (`prefers-contrast: more`) secondary text and borders get stronger on content surfaces; the token build checks the allowed text / background pairs in this mode too. Nothing to set up. Values: [Theming](https://design.med-o.de/docs/guides/theming).

### Responsive layout tokens

`--medo-layout-columns`, `--medo-layout-gutter`, `--medo-layout-margin` and `--medo-layout-section` change automatically:
Mobile (default), Tablet (≥ 640 px), Desktop (≥ 1024 px).

### Spacing rules

The space between elements always comes from one of six rules, never from a free number. The values follow the layout mode:

| Rule | Use for | Mobile, tablet, desktop |
| --- | --- | --- |
| `inline` | side by side in one group: buttons, tags, filters | 8 |
| `content` | inside one block: heading, text, actions | 16 |
| `fields` | form fields below each other | 16, 24, 24 |
| `items` | cards and tiles in a grid or list (= gutter) | 16, 24, 24 |
| `group` | groups inside a section: sub-sections, fieldsets | 32, 40, 48 |
| `section` | sections of a page | 48, 64, 96 |

Use them through the layout components (`<Stack gap="fields">`, `<Grid>` uses `items`), as CSS variables (`--medo-layout-gap-items`),
as classes (`medo-gap-items`) or in Tailwind (`gap-items`, `space-y-fields`, `py-section`).
The padding inside components uses the 4 px scale.

### Fonts

DM Sans and DM Mono (SIL Open Font License). Self-host them, for example with `@fontsource/dm-sans` and `@fontsource/dm-mono` (weights 400, 500, 600, 700).

### Other frameworks

The component CSS reads states only from data attributes: `data-hovered`, `data-pressed`, `data-focus-visible`,
`data-selected`, `data-indeterminate`, `data-invalid`, `data-disabled`, `data-readonly`, `data-pending`, `data-allows-removing`.
React Aria sets them. A Vue, Angular or plain HTML implementation can set the same attributes and reuse `@med-o/ui/styles.css` unchanged.
Buttons also work as plain HTML (`:hover`, `:active`, `:focus-visible`, `:disabled` as fallback).

## Components

Guidelines and live examples: [design.med-o.de](https://design.med-o.de/docs/components). All props and variants: [storybook.med-o.de](https://storybook.med-o.de).

Status: **Experimental** means that the API may still change. **Beta** is complete and tested automatically, the manual checks are open. **Stable** passes the whole checklist, including real screen readers. **Deprecated** will be removed. Levels and checklist: [Component status](https://design.med-o.de/docs/overview/component-status).

| Component | Status | Notes |
| --- | --- | --- |
| `Stack`, `Grid`, `GridItem`, `Container` | Beta | layout with the spacing rules; Stack: vertical (`content`) or horizontal (`inline`), wrap, align; Grid: as many columns as fit (`minItemSize`), fixed columns or the layout grid with 4, 8 and 12 columns, gap `items`; Container: prose / md / lg / xl / full plus the page margin; `as` for the right element (`ul`, `section`, `main`, `form`) |
| `Divider` | Beta | a line between areas or in a row; no margin, the gap around it is the distance; `isDecorative` hides it from screen readers |
| `Button`, `ButtonGroup` | Stable | primary, secondary, ghost, danger, text, ghost-danger; sm/md/lg; `isPending`; group: footer/header/content, stacks on mobile |
| `IconButton` | Beta | `aria-label` required, shown as tooltip; `shortcut`; `media` / `media-ghost` on images and video (Media icon button, sm 28 with 44 hit area) |
| `TextField` (+ `InputAction`) | Beta | label, helper, error, icons, character counter, `multiline` = Textarea; `type="password"` brings a button that shows the password, hides it again when the form is sent, and says when Caps Lock is on |
| `Form`, `FieldErrors` | Experimental | React Aria Form; `onSave` runs when valid, pending while it saves; server messages at the field (reject with `FieldErrors`) or above it (`formError`); focus on the first error, error count announced; input always kept |
| `Checkbox`, `CheckboxGroup` | Beta | indeterminate, description; group without visible label via `aria-label` |
| `Radio`, `RadioGroup` | Beta | 2–4 options, horizontal or vertical; group without visible label via `aria-label` |
| `ChoiceCard` | Beta | a choice as a card inside a `RadioGroup` (one) or a `CheckboxGroup` (several): title, description, icon, Badge and a value at the end; a chosen card has a thicker edge in the action color and a tinted surface; `showControl={false}` hides the circle or the box; side by side with `orientation="horizontal"`, on a phone always one column |
| `Switch` | Beta | label start/end, loading state |
| `Tag`, `TagGroup` | Beta | removable values or selectable filters; sm/md; labels over 200 px in full as a tooltip on hover and focus |
| `Tooltip`, `TooltipTrigger` | Beta | 500 ms delay, instant on focus, shortcut |
| `ToggleButton`, `ToggleButtonGroup`, `Toolbar` | Beta | stays pressed (`aria-pressed`); segmented (single, `fullWidth`) or toolbar (multiple); groups with divider |
| `ListBox`, `Option`, `ListBoxSection` | Beta | list behind Select / Combobox; check (single) or checkbox (multi); groups, descriptions, wrapping |
| `Select` | Beta | hidden native select (forms, autofill); single or multiple (tags + “+N”); clearable, read-only; sm/md/lg; mobile: system picker (single) or Bottom Sheet (multi); without visible label via `aria-label` (filter bars) |
| `Combobox` | Beta | type to filter (contains, case and accent insensitive, match bold); single or multiple (removable tags + “+N”); “Add …” for tags; server search (`isLoading`) |
| `BottomSheet` | Beta | modal sheet from the bottom; swipe, scrim, Esc, close button; max 90%; Select / Combobox use it below 640 px (commit live or on close) |
| `MenuTrigger`, `Menu`, `MenuItem`, `MenuSection`, `Submenu`, `MenuButton` | Beta | actions from a trigger; icon required; shortcuts (`Mod`); danger last; one submenu level; mobile: Bottom Sheet with second view |
| `DialogTrigger`, `Dialog`, `AlertDialog` | Beta | sm/md/lg; only the body scrolls; `primaryAction` (form submit, promise = pending); `isDirty` asks “Discard changes?”; background saving with `backgroundToast` (Retry, “Open again” for `FieldErrors`); `blocking`; Alert dialog: danger/warning/info, focus on Cancel; mobile: fullscreen (forms) or Bottom Sheet |
| `Drawer` | Beta | modal panel from the side; right (account, filters, details) or left (navigation); sm/md/lg; free footer (`close`, `cancel`); `isDirty`; mobile viewport − 56, swipe to close; SideNav uses it on tablets |
| `Badge`, `BadgeCount`, `BadgeDot` | Beta | 6 tones; dot or icon; counts “99+” |
| `Spinner`, `ProgressBar`, `Skeleton` | Beta | reduced motion: slower / static |
| `List`, `ListItem`, `DescriptionList`, `DescriptionItem` | Beta | real ul/ol/dl; bullet, number (tabular, `start`), check with `excluded`; level 2; follows the text size; DL stacks below 360 px (container query); `variant="sums"` for amounts with a total (`isTotal`, `hint`, `note`) |
| `Avatar`, `AvatarGroup` | Beta | image, then initials, then icon; color from id; status; max 4 + “+N” |
| `ListView`, `ListRow`, `ListRowIcon`, `ListCard` | Beta | React Aria GridList: up and down arrow keys move between rows, Tab into row controls; 1–3 lines; leading (avatar auto-sized); meta, menu, chevron, switch or buttons; `unread`; selection with checkboxes; plain / card; `isLoading` skeleton rows; `variant="cards"` with ListCard (Table cards on mobile, checkbox lg); `swipeActions` on touch: left Delete, right Archive, snaps open from 88 px, full swipe ≥ 50 % or flick, Toast “Undo”, same actions in the “…” menu; line items with `amount` and `controls` (a cart, the positions of an order) |
| `EmptyState` | Beta | 5 types (first use, no results, error, no access, all done) with icon and tone; page / section / inline; structured `action` (primary only for first use) and `secondaryAction` (text button or Link); illustration slot; `section` named by its heading; “no results” in `role="status"`; used by List view and Table |
| `Pagination`, `PreviousNext` | Beta | navigation region; full: summary (live region), rows per page (Select sm), ‹ 1 … 4 5 6 … 19 › (max 7, first and last always); compact below 640 px: ‹ Page 5 of 19 › 48 px; buttons (`onChange`) or real links (`getPageHref`); current page `aria-current`, action/selected; one page: hidden; “Load more” is a Button pattern; `PreviousNext`: the page before and the page after by their names, plain or as cards |
| `SearchField`, `SearchResult`, `QuickSearch`, `Highlight` | Beta | search field (Esc clears, Enter submits, label or `aria-label`); result: page, document, person, media; base / aesthetic; every match bold; Quick search Cmd/Ctrl+K: React Aria Autocomplete, recent and suggested, groups, “All results”, full screen on mobile; search page pattern (tabs, filters, tags, sort, list/grid) |
| `Breadcrumbs` | Beta | React Aria Breadcrumbs: nav “Breadcrumb”, ordered list, current page last (`aria-current`); home icon; sm / md; from 5 levels “…” with a Menu; labels over 200 px with Tooltip; mobile: back link to the parent page |
| `Accordion`, `AccordionItem` | Beta | React Aria DisclosureGroup; contained group md / lg; header button in a real heading; icon, description, badge; several open by default (or one at a time); closed panels findable (`until-found`); “Expand all” from 7 sections; deep link via `#id`; Search: sidebar filters and mobile filter sheet |
| `NumberField` | Beta | Input look, Intl format (currency, percent, unit); clamps to min and max and rounds to the step on blur; the arrow keys change by one step; minus and plus with `showButtons` |
| `CodeField` | Beta | a short code from an email, a text message or an app: one place per character, four by default, six or eight when set; three looks (`boxes`, `field`, `lines`); digits, letters or hidden as dots; one text field underneath, so paste and the code from a text message work; `onComplete` can check the code in the background, and a right code sends the form without a press |
| `Key`, `Shortcut` | Beta | a key of the keyboard as text, and several keys as a shortcut: `keys="Mod+K"` shows the Command key on Apple devices and Ctrl elsewhere, a list of keys is a sequence with “then” between; three looks (`boxed`, `plain`, `inverse`), two sizes |
| `CopyButton`, `CopyValue` | Beta | copies a value and says so: the icon is a check for two seconds and screen readers hear “Copied”; an icon button, or a button with a label that keeps its width; `CopyValue` is a value that copies itself, with `isCode` for names from code; Code Block and Color Swatch copy the same way |
| `Person` | Beta | the Avatar with a name and, from `md` on, a second line; `sm`, `md`, `lg` (24, 32, 40 px); name and line are cut off when the place is narrow; `status` is read with the name; with `href` the whole person is one link |
| `Note` | Beta | a tip or a warning inside running text: `kind` `note`, `tip`, `warning` or `caution`; the kind is the title unless `title` is set; no close button and no actions, a state of the app is an `Alert` |
| `Rating`, `RatingField` | Beta | `Rating` shows a value from 0 to 5 as stars, to the nearest half star, in 16, 24 or 32 px, with `showValue` for the number and `isCompact` for one star and the number; `RatingField` asks for one to five whole stars: a radio group with label, helper text and error, the stars fill up to the pointer, 44 px per star on touch screens |
| `ThemeSwitch`, `ThemeScript` | Beta | the choice between the theme of the device, Light and Dark, as a group of three (`segmented`), a button with a menu (`menu`) or a select (`select`); sets `data-theme` on the page, keeps the choice in the browser and follows other tabs; `ThemeScript` in the head applies the choice before the first paint; `useTheme` and `setTheme` for your own code; `value` and `onChange` when the app keeps the choice |
| `SiteFooter`, `FooterGroup`, `FooterLink` | Beta | the end of every page of a website: the copyright and the legal links in one line, with a logo and `links` a row above it, with `FooterGroup`s as children the navigation in groups; `actions` for the Theme Switch and the language; `contentSize` lines it up with a Container; on a phone one column and groups that open and close |
| `Slider`, `SliderField` | Beta | React Aria Slider: single or range, thumbs never cross; value always shown and read in the same format (Intl); halo, value tooltip while dragging; ticks (≤ 10 steps), min/max; Slider field with number inputs (sync, clamp on blur) |
| `UploadField`, `Dropzone`, `FileTrigger`, `FileItem`, `FileTile` | Beta | React Aria DropZone + FileTrigger: button always there, drag and drop a shortcut, paste on focus; controlled list (app uploads, `loaded`, `error`, `previewUrl`); type, size and count checked before upload, messages that fix; progress per file, Retry and Remove at the file; names truncate in the middle; List; Grid; Compact (auto below 640 px); polite announcements, focus kept on remove |
| `DatePicker`, `DateRangePicker`, `DateField`, `TimeField`, `Calendar`, `RangeCalendar` | Beta | React Aria + `@internationalized/date` (helpers re-exported); typing first: segments, digits only, auto-advance, locale order, 24 × 24 targets; calendar as helper: month and year grids, ISO week numbers; range: two months, presets (default list or own); date + time with a time field in the panel; time slots behind a clock button, booked ones with reason; Bottom Sheet lg below 640 px; messages that name the rule |
| `Image`, `Figure`, `MediaPlayButton`, `EmbedConsent` | Beta | Image: ratios reserve the space (1:1, 3:4, 4:3, 3:2, 16:9, 21:9, original), `alt` required, blur-up or Skeleton, fade-in, error keeps the space; cover / contain; lazy by default, `priority` for the hero; overlays: text on a dark layer, one badge, play (states from the surrounding link); Figure with caption and credit; Embed consent: two-click (GDPR), nothing loads before the click, Compact below 480 px, iframe takes the focus |
| `Card` | Beta | outlined, elevated, filled, brand, plain; compact; horizontal; whole card as link (`href`) |
| `Stat`, `StatGroup` | Beta | one number with label, change (arrow with a word for screen readers, tone apart from the direction) and comparison; sm/md/lg; plain, outlined, filled; icon; number first; inline rows; loading, no data, error; free area below; group: row with dividers, two columns or one with less room |
| `Meter` | Beta | a measured value in a known range (role meter): bar sm/md like the Progress Bar, with a mark for a target that is written out below; ring sm/md/lg with round ends and the value in the middle; tones brand, success, warning, danger set by the product |
| `BarList` | Beta | a ranking as a list: name, number and a bar as long as the share of the largest number, all bars on one length; largest first, smallest first or the order given; `maxValue` for shares of a whole; rows can be links that cover the row; loading, no data, error |
| `CategoryBar` | Beta | the parts of a number in one bar, in the colors for data, with a gap between neighbors; a list for screen readers, each part a picture with name and number; tooltip per part on hover, on focus and on a tap, one Tab stop and arrow keys; legend with share or number; eight colors, a ninth part in the neutral color, more as one part “Other” |
| `Tracker` | Beta | the state of something over time as a row of blocks, each with a label and its state in words; states success, warning, danger, neutral set by the product, each as a color for data and as a height; a list for screen readers; tooltip per block on hover, on focus and under a finger that moves along the row; one Tab stop and arrow keys; texts below the first and the last block |
| `Sparkline` | Beta | a small picture of how a number moved, without axes: a line that keeps its thickness at every size, or bars of which the newest or the highest stands out in `color-data-strong` before the others in `color-data-muted`; 96 by 32 px or the size of its place; a picture with `aria-label`, hidden from screen readers without one |
| `ColorSwatch` | Beta | a sample of one color in four sizes (16, 24, 32, 40 px), square or circle; any CSS color, also a token variable; an edge in `color-border-swatch` keeps a light color apart from a light surface; a color with transparency shows a pattern behind it, a color without opacity shows as no color; `label` and `value` beside the sample or, with `layout="stacked"`, below a sample that fills its place; `allowsCopying` makes it a button that copies the value, with a copy icon on hover and focus and a check after the copy; a picture with a name made from the color in the language of the page, or `colorName` |
| `ColorSwatchPicker`, `ColorSwatchPickerItem` | Beta | choose one of a few given colors: a list of samples in three sizes (24, 32, 40 px; on a phone always 40 px), square or circle; a ring and a check mark the chosen color, the check white or black by the color; any CSS color, also a token variable, and `transparent` as “no color”; `label` or `aria-label`, `description`, `name` for a form; arrow keys move, Enter or Space chooses; 44 px for a finger on touch screens |
| `ColorField` | Beta | any color as a hex value: people type it, also as `rgb()` or `hsl()`, or choose it in a panel with an area, a hue slider and fields for Hex, RGB or HSL; `allowsTransparency` adds a slider and a field, `swatches` offers colors to pick from; a Popover on a computer, a Bottom Sheet with “Done” on a phone |
| `Alert` | Beta | info, success, warning, danger; inline or banner; actions, dismiss, `announce` |
| `ToastRegion`, `toast()` | Beta | region once at the root, `toast(message, { action, persistent })` from anywhere; 5 s / 8 s with action / errors until closed; pauses on hover, focus, hidden tab; max 3; F6, Esc |
| `Tabs`, `TabList`, `Tab`, `TabPanel` | Beta | track with sliding thumb; md/lg, `fullWidth`; icon, count; panels stay mounted (`keepMounted`); mobile: lg, up to 3 fill, more scroll with fade; URL via `selectedKey` |
| `PopoverTrigger`, `Popover`, `Toggletip` | Beta | click only, bottom start, 8 px; sm/md/lg/auto; `title` (header + close), `primaryAction` (footer); mobile: Bottom Sheet; Toggletip: info button + text + link |
| `NavItem`, `NavGroup`, `NavSection`, `NavList`, `SkipLink`, `SiteHeader`, `AppHeader`, `SideNav`, `BottomTabBar`, `TabBarItem`, `TabBarMore` | Beta | links with `aria-current`, any router via `RouterProvider`; website header with dropdown (disclosure) and fullscreen menu < 768 px; side navigation 256 / rail 64 (tooltips), overlay 640–1023 px; bottom tab bar + Nav sheet < 640 px |
| `StaticTable`, `Table` (+ `TableHeader`, `Column`, `TableBody`, `Row`, `Cell`) | Beta | native table or interactive grid; sorting, selection, compact; numbers right; IDs and dates on one line (`Cell wrap={false}`); `toolbar` and `footer` in one frame; `ColumnsMenu` (show/hide, locked columns) |
| `BulkActionBar` | Beta | appears with ≥ 1 selected; desktop: floating inverse bar with Toast buttons; mobile: full-width bar, ghost lg, safe area; max 3 actions + “…” menu; count announced; Esc / × clears, focus returns; Table and List view |
| `Link` | Beta | inline (always underlined) or standalone; external icon; new-tab hint |
| `CodeBlock`, `CodeBlockTabs` | Experimental | code to read and copy; title (`figcaption`) or tabs for variants; copy button with label, “Copied” announced; line numbers and highlighted lines (CSS, not copied); long lines scroll as a focusable region; syntax colors from `highlight()` in `@med-o/ui/highlight` (Shiki, at build time) with the code/* tokens |
| `Stepper`, `Step` | Experimental | 3–5 steps of one task; done steps are links back, current `aria-current="step"`, no skipping ahead; optional description; with little room (a phone, a narrow column) “Step 2 of 4” with one bar segment per step |

A video player and ready-made marketing sections (hero, pricing) are not part of the library.

## Accessibility

- Target: WCAG 2.2 AA in Light and Dark. Which text goes on which background is fixed in `packages/tokens/contrast-pairs.json`; the token build fails when a pair drops below 4.5 : 1.
- Behavior, keyboard and screen reader support come from React Aria Components.
- Focus is always visible (`:focus-visible`), with a fallback for the high contrast mode of the operating system (`forced-colors`).
- Motion uses interruptible spring transitions (`--medo-motion-spring-*`). With `prefers-reduced-motion` only cross-fades remain.
- Every story is checked with axe (Chromium, Light and Dark), and every interactive component has an interaction test (keyboard, focus, pointer) that runs in Chromium, WebKit and Firefox. All run in CI.
- Not yet tested systematically: screen readers and real mobile devices. Test status: [Accessibility](https://design.med-o.de/docs/foundations/accessibility).

## Support and versioning

Details and examples: [Versioning and support](https://design.med-o.de/docs/guides/versioning-and-support).

**Browsers.** Three separate promises:

- **Supported:** the last two major versions of Chrome, Edge, Firefox, Safari (macOS and iOS) and Samsung Internet. A bug there is fixed.
- **Minimum:** everything works, including every enhancement, from these versions on:

  | Chrome, Edge | Safari (macOS, iOS) | Firefox | Samsung Internet |
  | --- | --- | --- | --- |
  | 117 | 17.5 | 129 | 24 |

- **Tested:** every story automatically in Chromium (Light and Dark), WebKit and Firefox, in CI. Not tested: real mobile devices.

Older versions are not supported, but the components still work there, without a few enhancements: entry animations (`@starting-style`), text areas that grow with their text (`field-sizing`) and finding text in closed accordions (`hidden="until-found"`).

**Versions.** While the packages are 0.x, a patch only fixes bugs and a minor may contain breaking changes. Every breaking change is marked **Breaking:** in the changelog, with how to update. From 1.0 on strict [semantic versioning](https://semver.org) applies: breaking changes only in a major version. Fixes go into the latest version only.

**Deprecations.** A deprecated prop, component or token is marked `@deprecated` with its replacement (your editor strikes it through) and listed in the changelog. It stays for at least one more minor version (before 1.0) or until the next major version (from 1.0). A renamed token keeps its old name as an alias for that time.

**Requirements.** React 19, ESM only. Accessibility target WCAG 2.2 AA in Light and Dark. Report a violation as an issue, it is treated as a bug.

## Develop locally

Requirements: [Node.js](https://nodejs.org) 24 LTS (22 or newer works).

```bash
git clone https://github.com/ahmeeedo/medo-design_system.git
cd medo-design_system
npm install
npm run storybook   # http://localhost:6006
```

| Command | What it does |
| --- | --- |
| `npm run storybook` | Builds the tokens and starts Storybook with hot reload |
| `npm run check:docs` | Builds the docs and checks the built pages: every prop in a Playground table has a description. Once before: `npx playwright install chromium` |
| `npm run lint` | Token rules: Stylelint for the CSS, `scripts/lint-tokens.mjs` for TSX, TS and MDX: no fixed colors or sizes, every `var(--medo-…)` exists |
| `npm test` | Runs every story in a headless browser, in Light and Dark: rendering, axe (WCAG 2.2 AA) and the interaction tests. Form stories (tag `locale-de`) once more in German. Test-only stories (responsive checks, contracts) live in `apps/storybook/src/tests` and are hidden from the sidebar (tag `!dev`). Once before: `npx playwright install chromium` |
| `npm run test:webkit` | The same tests in WebKit (Safari's engine), Light, without screenshots. Once before: `npx playwright install webkit` |
| `npm run test:firefox` | The same tests in Firefox, Light, without screenshots. Once before: `npx playwright install firefox` |
| `npm run test:visual` | Screenshot of every documented story, Light and Dark, against the references. Meaningful in CI only (fonts render differently on every OS) |
| `npm run test:consumers` | Packs both packages like npm and builds a fresh Vite app and a fresh Next.js app with the code in `scripts/consumers`. Needs network access. |
| `npm run build:packages` | Builds `@med-o/design-tokens` and `@med-o/ui` for npm |
| `npm run build-storybook` | Builds Storybook as a static site (`apps/storybook/storybook-static`) |
| `npm run changeset` | Describes a change for the next release (see [Contributing](#contributing)) |

Project structure:

```
packages/tokens     @med-o/design-tokens: DTCG source tokens (src/) and the Style Dictionary build (build.mjs)
packages/ui         @med-o/ui: one folder per component: React component, CSS and stories
apps/storybook      Storybook: the components with their variants, and the test configuration
```

## Contributing

Everything starts with an [issue](https://github.com/ahmeeedo/medo-design_system/issues), so nobody works for nothing: a change to the design, the code or the docs always touches the other two. If we agree on a change there, a pull request is welcome. Please follow these rules:

- **Reuse before you build.** Use the existing components and tokens. Add something new only when nothing fits, and explain why.
- **Proven libraries for behavior.** Interactive behavior and accessibility come from React Aria Components, not from own implementations.
- **Only tokens.** No hard-coded colors or sizes (px, rem) in components, stories and docs pages. Components take the width of their container; only floating layers, text limits and app regions have a width, from `size/width/*`. `npm run lint` checks it (also in CI). An exception needs a reason in a comment: `stylelint-disable` in CSS, `lint-tokens-ignore:` in TSX and MDX.
- **State contract.** CSS reads states only from data attributes (`data-hovered`, `data-pressed`, `data-focus-visible`, `data-selected`, `data-invalid`, `data-disabled` …), so other frameworks can reuse it.
- **Attributes.** A component hands the rest of its props to its outermost element, so `id`, `ref` and data attributes arrive (`RootProps` in `packages/ui/src/utils/rootProps.ts`). `npm test` goes through everything that is exported.
- **Accessibility.** WCAG 2.2 AA, visible `:focus-visible`, `forced-colors` fallback, `prefers-reduced-motion`.
- **Stories.** Every component has stories for its variants, sizes and states, Light and Dark, and an interaction test for interactive behavior. The playground renders from its args, and every control must change what you see.
- **Docs.** Every component has a Playground in Storybook and brings its texts for the docs site in its story file (`parameters.medo`: usage, a11y, styling); every prop has a description: JSDoc in the component, React Aria props shared in `apps/storybook/.storybook/prop-docs.ts`. `npm test` checks the texts and interaction tests, `npm run check:docs` the descriptions.
- **Tests pass.** Run `npm test` before you open a pull request. CI runs one job per question: `test` (token rules, then the same tests; red means a bug), `visual` (screenshots; red means the look changed), `webkit` and `firefox` (the other engines; one retry, flaky stories are listed in the summary) `build` (packages, size limits, a fresh Vite and Next.js app) and `docs` (the docs build; every prop described). `main` changes only through pull requests with all checks green.
- **Visual check.** CI compares a screenshot of every documented story, Light and Dark, with its reference in `apps/storybook/__screenshots__/`. On a mismatch the workflow run has the actual and diff images as artifact `screenshot-diffs`. If the change is intended, run the workflow **Update screenshots** on your branch (Actions, Update screenshots, Run workflow); it commits the new references. References are made in CI only, because fonts render differently on every OS. Stories that cannot be stable (live timers) set `tags: ['!visual']`.
- **Changesets.** If your change affects a published package, run `npm run changeset` and commit the generated file. It sets the version bump (patch, minor, major) and the changelog entry. One changeset per change, written like this:

  ```md
  ---
  '@med-o/ui': minor
  ---

  New: `Stepper` and `Step` show where someone is in a task of several steps.

  - Done steps are links back (`href` or `onPress`).
  - Below 640 px: “Step 2 of 4” and one bar segment per step.

  **Breaking:** new built-in texts `stepper.label` and `stepper.count`.
  Update: if you pass your own language to `MessagesProvider`, add them.
  ```

  - The first line starts with `New:`, `Improved:` or `Fixed:` and names the component in backticks (`` `Stepper` ``). The [changelog](https://design.med-o.de/docs/overview/changelog) groups the entry and links the component's page from it. Keep it to one short sentence.
  - Then the details: short paragraphs or a list.
  - A breaking change ends with `**Breaking:**` (what changed) and `Update:` (what to do). A note in brackets is fine: `**Breaking (types only):**`. The changelog lists it first, under “Before you update”; `npm test` fails on any other spelling.
- **Status.** A new component starts as `status:experimental` (tag in the meta of its stories). It becomes Stable only when it passes the checklist on [Component status](https://design.med-o.de/docs/overview/component-status). The pull request template lists the same points. Change the status in the tag and in the table above; the test “Status” compares them.
- **Deprecate before you remove.** Mark the old API `@deprecated` with its replacement, keep it working for the time given in [Support and versioning](#support-and-versioning), and remove it in a later release.

Token values come from the design library and are generated (see [Maintaining](#maintaining)). To propose a token change, open an issue.

## Maintaining

### Token pipeline

The token values are maintained in the internal design library. Its export is versioned in this repository:

```
figma/variables.json          export of the design library (variables, text and effect styles)
   │  npm run tokens:from-figma   (scripts/figma-to-dtcg.mjs)
   ▼
packages/tokens/src/*.json    DTCG format (W3C Design Tokens Community Group)
   │  npm run build:tokens        (Style Dictionary)
   ▼
CSS variables, Tailwind theme, JS, docs JSON
```

`scripts/figma-export.js` runs inside the design tool (Plugin API) and produces `figma/variables.json`.
Never edit generated files by hand: `figma/variables.json`, `packages/tokens/src/**` and every `dist/` folder.

### Releasing

Versions and changelogs are managed with [Changesets](https://github.com/changesets/changesets). Both packages always share one version.

1. Pull requests add changesets (`npm run changeset`).
2. When all checks are green on `main`, the Release workflow opens a “Version Packages” pull request with the new versions and changelogs, each version with its release date (`npm run version-packages`). It collects every changeset until you merge it, so there is one release for several changes.
3. Merging it publishes both packages to npm with provenance (npm trusted publishing, no token stored in GitHub), then deploys Storybook and tells the docs site, which updates itself.

### Deploy Storybook

storybook.med-o.de shows the released version. The docs site, design.med-o.de, has its own repository: [ahmeeedo/design.med-o.de](https://github.com/ahmeeedo/design.med-o.de). The workflow **Deploy docs** builds the `Dockerfile` into the image `ghcr.io/ahmeeedo/medo-design-system-docs` (tags: version, `sha-<commit>`, `latest`) and starts the deploy on the server through a webhook, after every release, and after pushes without pending changesets (docs and CI changes). While changesets wait for a release, Storybook stays on the released version. Rollback: run an earlier version tag on the server.

Locally, the `Dockerfile` builds Storybook and serves it with nginx on port 80:

```bash
docker build -t medo-storybook .
docker run -p 8080:80 medo-storybook   # http://localhost:8080
```

Version 1 of the design system (own component library with a documentation portal) is kept under the Git tag `v1.0.0`.

## License

[MIT](LICENSE). The fonts DM Sans and DM Mono are licensed under the SIL Open Font License.
