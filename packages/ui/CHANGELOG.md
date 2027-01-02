# @med-o/ui

## 0.42.0

_Released 2027-01-02_

### Minor Changes

- e4289f2: Improved: `Card` has `titleAction` for an info button or a `Badge` right after the title, outside of the heading.
- e4289f2: Improved: In a `CodeField` with boxes or lines the arrow keys and a press on a place move to that character, so people can correct a digit in the middle.
- e4289f2: Improved: `ColorField` takes `rgb(113 57 191)`, `rgb(113 57 191 / 50%)`, `hsl(265 54% 49%)` and a copied line of CSS such as `color: #112233;`.
- e4289f2: Improved: Every component hands `id`, `ref` and data attributes such as `data-testid` to its outermost element, and TypeScript knows the `ref`.

  - So far `Card`, `Avatar`, `Pagination`, `Dialog` and more than 50 others dropped them without a word.
  - For an item of a collection, such as a tab, a menu item or a row, `id` stays its key.

- e4289f2: Improved: Each status of `Avatar` and `Person` has a shape of its own: a full dot, a crescent, a dot with a bar and a ring, so it does not depend on the color.
- e4289f2: Improved: `ThemeSwitch` as the group of three weighs 38 kB instead of 80 (gzip). The menu and the select are loaded when a page shows them.

### Patch Changes

- e4289f2: Fixed: The title of `AppHeader` stands in line with the content of a `Container` at every width; from 1024 px it was 8 px off.
- e4289f2: Fixed: The “+3” of an `AvatarGroup` has the text size of its group again. It was too small from size md on.
- e4289f2: Fixed: `Calendar` and `RangeCalendar` fit a narrow place at every window width, such as a card of 280 px.
- e4289f2: Improved: A `Calendar` without a date keeps the height of six weeks, so nothing below it moves when the month changes.
- e4289f2: Fixed: The `headerActions` of a narrow `Card` stand below the title instead of breaking its words.
- e4289f2: Fixed: A reset of the form that brings back a complete code in a `CodeField` no longer checks the code or sends the form.
- e4289f2: Fixed: `CodeField` says the message of a wrong code aloud, whether the check or the server found it.
- e4289f2: Fixed: `ColorField` shows the messages of the server by its `name`, and a disabled one is left out of the data of the form.
- e4289f2: Fixed: `ColorField` takes a color of three digits only when the field is left or with Enter, so a half typed `#12345` no longer becomes `#112233`.
- e4289f2: Fixed: A page with `DatePicker`, `DateRangePicker`, `DateField`, `TimeField`, `Calendar` or `RangeCalendar` builds in Next.js with `cacheComponents` and without Suspense, and today is the day where people are.
- e4289f2: Fixed: A `Form` with an `action` keeps what people typed, and every message, when the action comes back with `validationErrors` or a `formError`.
- e4289f2: Fixed: `Form` counts a group of radio buttons as one field when it says how many fields need attention.
- e4289f2: Improved: `CategoryBar` keeps its colors in the high contrast mode of the system, so the legend still belongs to the parts.
- e4289f2: Fixed: In the high contrast mode of the system, the description of a highlighted `Option` and the shortcut of a `MenuItem` are readable.
- e4289f2: Fixed: In the high contrast mode of the system, one focus has one ring. `Tabs`, `Select`, `DatePicker`, `ChoiceCard`, `Card` and `BarList` drew a second one around or inside it.
- e4289f2: Fixed: Long words in `Stat`, `Note`, `Meter`, `Key`, `Tracker` and `SiteFooter` wrap inside their place.
- e4289f2: Fixed: One value that is not a number no longer removes every bar of a `BarList` or a `CategoryBar`; its row says that there is no data yet.
- e4289f2: Fixed: The number of a `Stat` gets smaller in a narrow place instead of breaking in two.
- e4289f2: Fixed: The `Option` under the keyboard has a focus ring in `Select`, `Combobox`, `ListBox` and `QuickSearch`, as in a `Menu`.
- e4289f2: Fixed: The titles of a `RangeCalendar` with two months name the months below them, also after a press in the second month.
- e4289f2: Fixed: `RatingField` rounds a value such as 4.5 to a whole star, so the field sends what it shows.
- e4289f2: Fixed: From right to left, the sign in a `Stat` and the “#” in a `ColorSwatch` stay in front, and the line of a `Sparkline` runs the same way as its bars.
- e4289f2: Fixed: The selected segment of a `ToggleButtonGroup` and of a `ThemeSwitch` shows its focus ring, which the fill covered before.
- e4289f2: Improved: A `Skeleton` shows on every surface, also in a filled `Card`, where it was invisible before.
- e4289f2: Improved: The track of `ProgressBar`, `Meter` and the compact `Stepper` shows on every surface, also in a filled `Card`, where it was invisible before.
- @med-o/design-tokens@0.42.0

## 0.41.0

_Released 2027-01-01_

### Minor Changes

- 4b92560: New: The tokens `action-control` and `text-on-control` color what is on or chosen, such as a checkbox, a switch or a slider, apart from the main button. They follow `action-primary`, so nothing changes until you set them.

### Patch Changes

- Updated dependencies [4b92560]
  - @med-o/design-tokens@0.41.0

## 0.40.2

_Released 2027-01-01_

### Patch Changes

- 0eee69a: Fixed: The rows of a plain `ListView` in a `Card` start and end in line with the title of the card, without an indent of their own.
- @med-o/design-tokens@0.40.2

## 0.40.1

_Released 2026-12-31_

### Patch Changes

- 5077f53: Fixed: `CodeField` takes the focus with a press on one of its places, not only on the gaps between them.
- 5077f53: Fixed: The panel of `ColorField` shows no scrollbars when a thumb stands at the edge of the color area or at the end of a slider.
- @med-o/design-tokens@0.40.1

## 0.40.0

_Released 2026-12-31_

### Minor Changes

- 12e46cf: New: `BarList` ranks a few names by one number, each row with a bar as long as its share, and rows can be links.
- 3887f64: New: `CategoryBar` shows the parts of a number side by side in one bar, in the colors for data, with a legend and a tooltip for each part.
- 66f5e20: New: `ChoiceCard` shows a choice as a card with a title, a description, an icon and a value, inside a `RadioGroup` or a `CheckboxGroup`.
- 0a6432e: Improved: `CodeBlock` says “Not copied” on its button when the browser refuses the copy.
- 42e06c3: New: `CodeField` takes a short code with one place per character, checks it in the background and sends the form when it is right.
- 66f5e20: New: `ColorField` takes any color as a hex value, typed or chosen by eye in a panel with an area, a hue slider and fields for Hex, RGB or HSL.
- 037acfa: New: `ColorSwatchPicker` lets people choose one of a few given colors, with a ring and a check on the chosen one.
- 971bbbc: New: `ColorSwatch` shows a sample of one color, alone or with its name and value, and can copy the value on a press.
- 0a6432e: New: `CopyButton` copies a value and shows a check for two seconds, and `CopyValue` is a value that copies itself.
- 722fdb4: Improved: `DescriptionList` has `variant="sums"` for amounts that add up to a total, with `isTotal`, `hint` and `note` on `DescriptionItem`.
- 0a6432e: New: `Key` names a key of the keyboard, and `Shortcut` shows several with the words of the device, such as the Command key on a Mac and Ctrl everywhere else.
- 722fdb4: Improved: `ListRow` shows a line item with `amount` at the end of the title line and `controls` in a line below the text, for a cart or the positions of an order.
- a4617ee: Improved: `MenuItem` shows a check when it is chosen in a `Menu` with `selectionMode`.
- 9b588cd: New: `Meter` shows a measured value in a range as a bar or as a ring, with a mark for a target and a tone the product sets.
- 0a6432e: New: `Note` sets a tip or a warning apart from running text, in the four kinds note, tip, warning and caution.
- 0a6432e: New: `Person` shows the picture, the name and a second line of a person in one line of a table, a menu or a byline.
- 722fdb4: New: `PreviousNext` links to the page before and the page after by their names, plain or as cards, for docs, articles and the steps of a guide.
- a4617ee: New: `Rating` shows a value from 0 to 5 as stars, and `RatingField` asks for a rating of one to five stars in a form.
- a4617ee: New: `SiteFooter` ends every page of a website in one of three sizes, with `FooterGroup` and `FooterLink` for its links.
- 44850c7: New: `Sparkline` is a small picture of how a number moved, as a line or as bars, for the place beside a Stat.
- 7fc20b6: New: `Stat` shows one number with its label, its change and a free area below, and `StatGroup` puts several into one row with dividers.
- 42e06c3: Improved: `TextField` with `type="password"` brings a button that shows the password and says when Caps Lock is on.
- a4617ee: New: `ThemeSwitch` lets people choose the theme of the device, Light or Dark and keeps the choice, and `ThemeScript` applies it before the first paint.
- 0a6432e: Improved: `Tooltip` and `QuickSearchTrigger` show a shortcut as keys, and Shift and Alt are words on Windows and symbols on Apple devices.
- 08b362e: New: `Tracker` shows the state of something over time as a row of blocks, each with its label and state in words as a tooltip.

### Patch Changes

- 814fb47: Improved: `Option` centers a leading part that is smaller than its place, such as a `ColorSwatch` of 16 px.
- 3f61b7d: Improved: the usage rules of `Select` allow two to four options for a setting in a narrow panel, where a Radio would take too much room.
- Updated dependencies [971bbbc]
- Updated dependencies [250e3f2]
- Updated dependencies [a4617ee]
- Updated dependencies [cb391a8]
- Updated dependencies [3f61b7d]
- Updated dependencies [971bbbc]
  - @med-o/design-tokens@0.40.0

## 0.39.1

_Released 2026-12-29_

### Patch Changes

- 2e61a84: Fixed: `TextField` and every other field have 16 px text on all touch screens, so an iPhone in landscape no longer zooms in.
- 2e61a84: Fixed: `NumberField` keeps the number between minus and plus readable in a narrow place, such as an order on a phone.
- @med-o/design-tokens@0.39.1

## 0.39.0

_Released 2026-12-28_

### Minor Changes

- 4e0b024: Improved: On a phone every `Button`, field, `Checkbox`, `Radio` and `Switch` has one size, the large one: 48 px high with 16 px text. The variant shows what matters, not the size.

  **Breaking:** Below 640 px, `sm` and `md` look like `lg`.
  Update: nothing in most apps. Put the class `medo-keep-size` on a control that has to stay small, such as a select in a header.

- 4e0b024: Improved: Small parts react on 44 px on touch screens, such as the x of a `Tag`, a standalone `Link` and the clear button of a `SearchField`. They look the same.

### Patch Changes

- 4e0b024: Fixed: The list of a `Combobox` or `Select` stays inside the window when the field goes from edge to edge. In Firefox it could close while people typed.
- @med-o/design-tokens@0.39.0

## 0.38.0

_Released 2026-12-28_

### Minor Changes

- 2fcebb2: New: `EmbedConsent` takes a `sandbox`, so you can limit what an embed may do in your page.
- 2fcebb2: New: `Slider`, `SliderField` and `ToggleButtonGroup` send their value with a form when they have a `name`.
- 2fcebb2: New: The built-in texts have entries for messages that were missing: a required switch, half-filled dates, limits of a time, file names and the size limit of `UploadField`, and the names of keys.

  **Breaking:** An own `Messages` object needs the new entries.
  Update: start from `en` or `de` and replace only your own texts, or add `common.required`, `keys.delete`, `validation.requiredSwitch`, `validation.incompleteDate`, `datePicker.timeBeforeMin`, `datePicker.timeAfterMax`, `upload.quote` and `upload.maxSizeHint`.

- 2fcebb2: Improved: `Alert`, `Tag`, field errors and uploads move only when they are added. What is there when the page opens stands still.

  **Breaking:** An `Alert` that you add later moves only with `announce`.
  Update: set `announce` on alerts that appear after an action.

- 2fcebb2: New: `NavItem` takes `keywords`, other words the filter of a menu finds it by, such as “dropdown” for Select.
- 2fcebb2: Improved: The classes work better in plain HTML. Focus is visible without React, and `hidden` hides every component.
- 2fcebb2: New: Pages print well. Paper always gets the light theme, and toasts and the tab bar stay off it.
- 2fcebb2: New: `.medo-prose` styles pictures, videos, tables, code, quotes and lines from a CMS and keeps them inside the column.
- 2fcebb2: Improved: `ToggleButton` and `Tabs` show the selected state with an edge as well, so it does not depend on a light tint.
- 2fcebb2: New: `SiteHeader` lines up with a `Container` through `contentSize`.
- 2fcebb2: Improved: `Stepper` picks its form by the room it has, not by the width of the window. It also works with steps from a server component.
- 2fcebb2: New: `Switch` and `SearchField` show an `errorMessage`. A required `Switch` says why the form does not go out.
- 2fcebb2: New: `Table` has `isLoading`, which tells screen readers that its rows are being loaded.

### Patch Changes

- 2fcebb2: Fixed: `Accordion` no longer breaks the page when the address ends with a broken `#` part, and an item opened by a link is announced as open.
- 2fcebb2: Fixed: `Carousel` moves on smoothly when people press Next again before it has arrived.
- 2fcebb2: Fixed: `Combobox` shows the chosen option after a search on the server, resets with its form and opens all options with Alt and the down arrow.
- 2fcebb2: Fixed: `DatePicker`, `DateRangePicker`, `DateField` and `TimeField` do not accept half a date. Their messages are in the language of the app and name the time, and a range with times fits on a phone.
- 2fcebb2: Fixed: `Dialog`, `AlertDialog`, `Drawer` and `BottomSheet` run an action once, also when people press twice while they close.
- 2fcebb2: Fixed: An error in `Combobox`, `DatePicker` and `NumberField` goes as soon as the value is right, so the layout does not jump under the next press.
- 2fcebb2: Fixed: Focus is visible in every component when the system uses its own colors, such as contrast themes in Windows.
- 2fcebb2: Fixed: `Form` keeps what people typed when its dialog closes while it saves. A toast offers Retry with the same data, and a redirect after saving no longer shows an error.
- 2fcebb2: Fixed: `Image` keeps the text on a picture readable on any photo. Its title and badge are part of the server HTML.
- 2fcebb2: Fixed: `href` drops addresses that run code, such as `javascript:`, in `ListRow`, `ListCard`, `Row`, `Tag`, `Card` and `SearchResult`. Links that open a new tab get a safe `rel`.
- 2fcebb2: Fixed: `Menu` opens with its first view on a phone, also when a submenu was open before. Items with a link are not underlined.
- 2fcebb2: Fixed: Long words, `Calendar`, `NumberField` and `BulkActionBar` stay inside narrow columns and small phones.
- 2fcebb2: Fixed: Components no longer crash when an optional value is `null`, as it often comes from a database.
- 2fcebb2: Fixed: Fields have 16 px text on phones in every size, so the browser does not zoom into the page.
- 2fcebb2: Fixed: `ProgressBar` keeps moving while the app is busy.
- 2fcebb2: Fixed: `Dialog`, `Drawer` and `BottomSheet` close at once when people prefer reduced motion.
- 2fcebb2: Fixed: `Breadcrumbs` points its arrows along the reading direction in right-to-left languages.
- 2fcebb2: Fixed: `Select` sends its default value after a form reset, clears an error from the server on phones and says that it is required.
- 2fcebb2: Fixed: `SiteHeader`, `AppHeader` and `BottomTabBar` no longer cover the element that has the focus, and toasts stay above the tab bar.
- 2fcebb2: Fixed: `BottomSheet` and `Drawer` close in one movement after a swipe.
- 2fcebb2: Fixed: `Table` names the column when it announces a new sort order.
- 2fcebb2: Fixed: `TagGroup` removes both tags when people remove two in quick succession.
- 2fcebb2: Fixed: Component tests in jsdom run without a stand-in for `ResizeObserver` or `matchMedia`.
- 2fcebb2: Fixed: Built-in texts write numbers as people do (“12,500”), use the quotation marks of the language and name keys in German.
- 2fcebb2: Fixed: `toast()` no longer blocks the page while it comes in or leaves. Errors stay when newer messages arrive, and each deletion keeps its own Undo.
- 2fcebb2: Fixed: `Combobox` and `QuickSearch` find “Müller” when people type “muller”, in every language.
- 2fcebb2: Improved: The usage rules of `Dialog`, `Drawer`, `Stepper`, `Card` and `Container` agree with each other on steps, `Tabs`, fields and widths.
- Updated dependencies [2fcebb2]
  - @med-o/design-tokens@0.38.0

## 0.37.1

_Released 2026-12-28_

### Patch Changes

- Updated dependencies [1c77854]
  - @med-o/design-tokens@0.37.1

## 0.37.0

_Released 2026-12-27_

### Minor Changes

- a97d183: New: `NumberField` shows minus and plus beside the field with `showButtons`, for small amounts such as guests or items in a cart.

### Patch Changes

- a97d183: Fixed: `ListView` keeps the focus when people remove the last row. It goes to the empty state instead of the start of the page.
- a97d183: Fixed: `Option` and `ListBoxSection` have their types when you import them from `@med-o/ui/select` or `@med-o/ui/combobox`.
- @med-o/design-tokens@0.37.0

## 0.36.0

_Released 2026-12-26_

### Minor Changes

- a60fff3: Improved: `Carousel` fades out the item that an edge cuts, so the row looks meant at every width. Items in full view stay as they are.
- a60fff3: New: `Divider` draws a thin line between two areas, or between items in a row. It has no margin: the gap around it sets the distance.

### Patch Changes

- a60fff3: Improved: `NumberField` has a page of its own in Storybook and in the manifest, with formats, states and steps for screen reader tests.
- @med-o/design-tokens@0.36.0

## 0.35.0

_Released 2026-12-25_

### Minor Changes

- d0ae252: Improved: `Carousel` with `variant="aesthetic"` has a design of its own. A single slide stands in the middle between smaller neighbors, and a row is a gallery of tall pictures with a line for the progress.

  **Breaking:** The style sets the format of its pictures, 16:9 for a single slide (4:5 on a phone) and 3:4 in a row, and the default `itemSize` is `md`.
  Update: put the text on the pictures with `overlay` of `Image`, and pass `itemSize="lg"` for the width it had before.

- d0ae252: Improved: `Form` reports a failed save as a Toast with Retry. It stays until people close it or try again.

  **Breaking:** Without field errors, a rejected `onSave` no longer shows an Alert above the fields when the app has a `ToastRegion`.
  Update: remove your own Toast for this case. In a Dialog, and without a `ToastRegion`, the Alert stays.

- d0ae252: Improved: `UploadField` with `layout="auto"` or `"grid"` shows only the button in a place narrower than 320 px, such as a sidebar.

### Patch Changes

- d0ae252: Fixed: A press on a `Button` counts when an error appears above it and moves it away from under the pointer.
- d0ae252: Fixed: The groups of a `NavList` in a sidebar go in by 12 px per level instead of 28 px, so long names keep one line.
- d0ae252: Fixed: A phone no longer enlarges the text of a `CodeBlock` and of other wide blocks.
- d0ae252: Improved: The texts of all components, such as `Search` and `Slider`, use the same words: people, press, 64% and ⌘ K.
- Updated dependencies [d0ae252]
  - @med-o/design-tokens@0.35.0

## 0.34.2

_Released 2026-12-24_

### Patch Changes

- 2daa7bd: Fixed: A read-only `DateField`, `TimeField`, `DatePicker` and `DateRangePicker` has the gray surface of a read-only `TextField`.
- 2daa7bd: Fixed: An `Image` whose file fails shows only the icon, no longer the broken image of the browser behind it.
- 2daa7bd: Improved: The usage rules of all components, such as `Button`, are written in plain words and hold design rules only.
- @med-o/design-tokens@0.34.2

## 0.34.1

_Released 2026-12-24_

### Patch Changes

- 8d4edd9: Improved: The usage rules of `Button`, `Link` and `IconButton` say that a button also leads to the next important step on another page, such as a request form or a checkout.
- @med-o/design-tokens@0.34.1

## 0.34.0

_Released 2026-12-24_

### Minor Changes

- b379d98: Improved: headings in `medo-prose` show the levels of a text more clearly. An h3 stands 40 px below what comes before it instead of 32, and on a phone a section stands 64 px apart instead of 48.
- b379d98: New: `manifest.json` has the steps of a screen reader test for every component. Before, 16 had them.

  The docs show them on the Accessibility tab of each component, with the keys and gestures for NVDA, VoiceOver and TalkBack.

### Patch Changes

- b379d98: Fixed: `BulkActionBar` returns the focus to the list after “Clear selection”, also when a screen reader jumped straight to the bar. Before, the focus was lost to the top of the page.
- b379d98: Improved: the description of `placement` on `Tooltip` says that it changes to the opposite side by itself when it has no room.
- @med-o/design-tokens@0.34.0

## 0.33.0

_Released 2026-12-23_

### Minor Changes

- 99362b9: Improved: every breakpoint follows the font size of the browser. Whoever sets a larger font gets the layout for smaller screens earlier, before texts and controls run out of room.

  At the default font size nothing changes. The media queries of `styles.css` and `tokens.css` are written in em, and the breakpoints of the Tailwind theme in rem.

  **Breaking:** `MOBILE_QUERY` is `(max-width: 39.99875em)` instead of `(max-width: 639.98px)`.
  Update: a test that replaces `matchMedia` compares with `MOBILE_QUERY` instead of the text.

- 99362b9: Improved: the content of a `Drawer` stands in line with its title and its footer.

  The body has 24 px of padding at the sides instead of 16. A `NavList` directly in it starts earlier by itself, so its icons stand on the same line.

  **Breaking:** content that added 8 px of its own to meet the title now starts 8 px too far in.
  Update: remove that padding.

- 99362b9: New: Enter in the filter of a `NavList` or `SideNav` opens the first match.

  The filter clears when the current page changes, so the whole tree is back on the new page.

### Patch Changes

- 99362b9: Fixed: `Form` without `onSave` no longer keeps the number of errors for screen readers after a submit that went through.
- 99362b9: Fixed: `OnThisPage` marks the last section at the end of the page, also when the section is too short to reach the top.
- 99362b9: Fixed: `BottomSheet`, `Drawer`, `Dialog` and `QuickSearch` end above the on-screen keyboard of a phone. Before, the last lines were behind it and could not be scrolled into view, such as the matches of a filter.
- Updated dependencies [99362b9]
  - @med-o/design-tokens@0.33.0

## 0.32.0

_Released 2026-12-23_

### Minor Changes

- 4f9d3b4: Improved: `manifest.json` lists everything you import for a component, functions such as `toast()` included, with the props that come from React Aria, the fields of object props and the bundle sizes.

### Patch Changes

- 4f9d3b4: Improved: the prop descriptions in your editor read as whole sentences, and more than 40 props without a description have one now, such as `icon` on `TabBarItem`.
- @med-o/design-tokens@0.32.0

## 0.31.0

_Released 2026-12-22_

### Minor Changes

- af45e2d: Improved: no initials smaller than 11 px. The text styles `avatar/xs` (was 9 px) and `avatar/sm` (was 10 px) are 11 px, and an `Avatar` in size `xs` shows the first letter only.

  Docs pages affected: Avatar (guidelines, styling), Typography (tokens).

- af45e2d: New: the component manifest lists the `parts` of every import path, for example `MenuTrigger`, `MenuButton`, `Menu`, `MenuItem`, `MenuSection` and `Submenu` for `@med-o/ui/menu`. Each part has a description and its props with type, default and required flag. The Playground controls have a readable `label` and `optionLabels`, and every overlay and layout control starts at `auto`.

  Docs pages affected: the Code tab and the Playground of every component.

- af45e2d: Improved: `Option` and `ListBoxSection` are also exported from `@med-o/ui/select` and `@med-o/ui/combobox`, so a field and its options come from one import.

  Docs pages affected: Select, Combobox (code).

- af45e2d: Improved: a `Button` with `type="submit"` is pending by itself while its `Form` saves (`onSave`). It works inside the form and for a button outside that names it with `form`, so the main action of a `Dialog` with `primaryAction.form` follows the form too, and closing the dialog meanwhile does not ask about unsaved changes. `isPending` set on the button still wins.

  Docs pages affected: Form (guidelines, code), Dialog (guidelines), Button (code), Getting started.

- af45e2d: Improved: `Checkbox`, `Radio` and `Switch` in size `lg` have a hit area of at least 44 × 44 px. Their look stays. The options of a `CheckboxGroup` and a `RadioGroup` in `lg` stand 20 px apart instead of 8, so the areas meet and do not overlap.

  Docs pages affected: Checkbox, Radio, Switch (guidelines, styling), Accessibility.

- af45e2d: New: built-in texts for the rules of a field. A field without an `errorMessage` says which rule it breaks and what to do, in the language of the app: required, email, web address, too short, too long, out of range, wrong format. Before, the text came from the browser, in the browser's language. An `errorMessage`, a `validate` function and messages from the server still come first.

  The range texts apply to a `NumberField` with `commitBehavior="validate"`; date fields keep their own texts for the range.

  **Breaking:** new built-in texts `validation` (`required`, `requiredChoice`, `requiredCheck`, `email`, `url`, `format`, `minLength`, `maxLength`, `min`, `max`).
  Update: if you pass your own language to `MessagesProvider`, add `validation`. TypeScript names the missing texts.

  Docs pages affected: Languages, Getting started, Form (guidelines), Text Field (guidelines), Content.

### Patch Changes

- af45e2d: Fixed: an elevated `Card` stands out in Dark. It lies on `surface/raised` there, as a shadow hardly shows on a dark page. Light stays the same.

  Docs pages affected: Card (styling), Elevation & motion.

- af45e2d: Fixed: code selected and copied by hand from a `CodeBlock` keeps its blank lines. Every line ends with a real line break.

  Docs pages affected: none.

- af45e2d: Fixed: in the high contrast mode of the operating system (forced colors) a `Button` and an `IconButton` show a border, and the selected segment of a segmented `ToggleButtonGroup` keeps its color.

  Docs pages affected: Accessibility.

- af45e2d: Fixed: the hidden announcement of a `Form` (“2 fields need attention”) is cleared once every field is valid and the form saves.

  Docs pages affected: none.

- af45e2d: Fixed: after Esc in the menu of a `ListRow` the focus returns to the menu button. Before, it went to the row.

  Docs pages affected: none.

- af45e2d: Fixed: sentences in the component manifest that did not match the components: `Link` (`external` only shows the icon), `Drawer` (where the focus starts), `Checkbox` (what can be pressed), `BulkActionBar` (actions on phones), `Tag`, `Card`, `Breadcrumbs` and `Avatar`. The names are written Code Block, Inline Code and On This Page.

  Docs pages affected: the same components, and every link to Code Block, Inline Code and On This Page.

- Updated dependencies [af45e2d]
  - @med-o/design-tokens@0.31.0

## 0.30.0

_Released 2026-12-22_

### Minor Changes

- b3df03d: Improved: a `Button` gives way a little while it is pressed (it scales to 97 %) and springs back on release. This also applies to `IconButton` and to links in the button look. Not for the `text` variant, and not with reduced motion.

  Docs pages affected: Button (guidelines), Icon Button (guidelines).

- b3df03d: New: `BottomTabBar` has a floating variant and can hide while the page scrolls, and `TabBarButton` is an entry that opens a sheet instead of leading to a page.

  - `variant="floating"`: a rounded bar above the content, with a gap to the edges, on the raised surface with a blur.
  - `hideOnScroll`: the bar leaves downwards while the page scrolls down and returns when it scrolls up, at the top of the page and when it takes the focus. It stays while one of its sheets is open.
  - `TabBarButton`: a button entry with an icon and a label, for the menu, the search or the sections of a page. Put it in a `DialogTrigger` with a `BottomSheet`, or open the layer from `onPress`. `isDisabled` keeps an entry in place that has nothing to open.
  - `className` on `BottomTabBar`.
  - `SiteHeader` has `compactMenu`: set it to `false` and the header shows no menu button below 768 px, for a site whose menu opens from the bar.

  Docs pages affected: Navigation (guidelines, code, styling).

- b3df03d: Improved: a `Tag` that is removed, an `Alert` that is dismissed and a file taken out of the list of `UploadField` leave with motion. They fade and give up their space, so what follows moves up instead of jumping. A tile in the upload grid only fades. With reduced motion they are gone at once.

  **Breaking:** `onRemove` of `TagGroup` and `UploadField` and `onDismiss` of `Alert` run after the leaving motion (about a quarter of a second), no longer in the same moment as the press.
  Update: a test that expects the handler or the removed element right after the click waits for it (`waitFor`, `findBy…`). Your handlers stay as they are.

  Docs pages affected: Tag (guidelines), Alert (guidelines), Upload (guidelines).

- b3df03d: Improved: a `NavGroup` opens and closes with motion. In the sidebar, the drawer and the sheet its list grows with the smooth spring of the Accordion and fades in; closing is quicker. In the site header its dropdown grows from the button, like a Popover. With reduced motion both appear with a short fade.

  A closed list now stays in the page (it is hidden for the keyboard and for screen readers), so it can move. The list is wrapped in `medo-nav-group__fold`.

  **Breaking:** the list of a closed group no longer has the `hidden` attribute.
  Update: a test or a style that looks for `[hidden]` on `medo-nav-group__list` or `medo-nav-group__panel` checks `aria-expanded` on the group button instead.

  Docs pages affected: Navigation (guidelines, styling).

- b3df03d: Improved: the bar that marks the current section in the rail of `OnThisPage` slides to the next section instead of jumping. With reduced motion it changes place at once.

  Docs pages affected: On this page (guidelines, styling).

- b3df03d: Improved: when a step of the `Stepper` is completed, its marker fills, the check sets itself and the line to the next step fills. Below 640 px the segment of the step fades in. With reduced motion the colors change with a short fade.

  The marker now always holds the check (`medo-stepper__check`) and the number (`medo-stepper__number`), and the state shows one of them.

  Docs pages affected: Stepper (guidelines, styling).

### Patch Changes

- b3df03d: Fixed: on a phone the `BulkActionBar` no longer lies on a `BottomTabBar`. While rows are selected, the bulk action bar takes the place at the bottom edge and the tab bar steps back.

  Docs pages affected: Bulk Action Bar (guidelines), Navigation (guidelines).

- b3df03d: Fixed: a `NavGroup` opens when the current page moves into it. Before, a page reached from outside the tree (a link in the content, Previous and next, the search) marked its group but left it closed. A group that the page leaves stays as it is.

  Docs pages affected: Navigation (guidelines).

- @med-o/design-tokens@0.30.0

## 0.29.0

_Released 2026-12-22_

### Minor Changes

- bb2f818: Improved: the built-in texts of `Form`, `Upload` and the calendar of the date fields no longer use a dash or a middle dot as a separator.

  - `form.saveFailed`: “Could not save. Your input is kept. Try again.”
  - `upload.progress`: “1.6 of 2.4 MB (64%)”
  - `upload.tooLarge`: “File is 14 MB, max. 10 MB allowed”
  - The default hint of `Dropzone`, `FileTrigger` and `UploadField`: “PDF or JPG, max. 10 MB each”
  - `calendar.chooseMonth` and `calendar.chooseYear`, the names of the buttons in the calendar header: “October 2026, choose month and year”

  The German texts change the same way.

  **Breaking:** these five built-in texts and the default upload hint read differently.
  Update: nothing to do in your code. A test that looks for one of the old texts needs the new one; your own texts in `MessagesProvider` stay as they are.

  Docs pages affected: Form (guidelines), Upload (guidelines, accessibility), Date and time (accessibility), Content.

### Patch Changes

- bb2f818: Improved: the descriptions, usage rules, accessibility notes and prop descriptions of the components are written with plain punctuation: a comma, a colon or a new sentence instead of a dash, a comma or a semicolon instead of a middle dot, and key names in words (“Left arrow / Right arrow”) instead of arrow characters.

  The screen reader test form on GitHub offers “Passed, every step worked” and “Issues, see the steps”, and asks for the versions as “NVDA 2026.3, Chrome 156, Windows 11”.

  Docs pages affected: every component page (guidelines, code, accessibility), Screen reader testing.

- @med-o/design-tokens@0.29.0

## 0.28.0

_Released 2026-12-21_

### Minor Changes

- 43a1c84: Improved: inline `Code` in a table cell shows in code type without the gray chip.

  It has the look of a code cell (`medo-table__cell--code`), so a token name reads the same alone in its cell and inside a sentence. Outside tables inline code keeps its chip.

  Docs pages affected: Table (guidelines, styling), Inline Code (guidelines).

### Patch Changes

- @med-o/design-tokens@0.28.0

## 0.27.0

_Released 2026-12-21_

### Minor Changes

- c1316e3: Improved: `CodeBlock` shows code in `code-md` (14 px).

  Code cells in tables (`medo-table__cell--code`) use it too. Before, both used `code-sm` and looked smaller than the inline code next to them.

  Docs pages affected: Code Block (guidelines, styling), Table (styling).

- c1316e3: New: `List` has the type `cross` for what to avoid.

  Use it next to a `check` list for do and don’t rules. Each item shows a cross in the danger color; the class is `medo-list--cross`. The icons are hidden from screen readers: put a heading above each list and name the list by it with `aria-labelledby`.

  Docs pages affected: List (guidelines, code, styling, accessibility).

- c1316e3: Improved: text in `medo-prose` has a clearer scale and rhythm.

  - Section headings (`h2`) use `heading-xl`, subsection headings (`h3`) `heading-md`. Below 640 px they keep `heading-lg` and `heading-sm`.
  - A section starts 64 px below the text before it, 48 px below 640 px.
  - A subsection heading stands 32 px below the text before it (`h4`: 24 px) and 8 px above its own text, so it reads as part of what follows. A heading right after a heading keeps the normal gap.
  - Table cells in prose no longer break inside a word.
  - A heading with a class keeps its own type, so the title of a `Card` in prose stays `heading-sm`.

  Docs pages affected: Long content, Typography (guidelines).

- c1316e3: Improved: a stacked `StaticTable` shows each column header beside its value.

  - Before, the header stood above the value. A row now takes about half the height on a phone.
  - The label takes the first third of the row in `label-md`. A long value wraps under itself, a long header wraps inside its third.
  - A column with an empty header has no label: its value takes the full width, e.g. as the title of the row.
  - A content table whose columns cannot be counted (rows that are components) stacks as before.
  - A header cell with `rowSpan` keeps its column. Before, the labels of the columns after it were shifted.
  - The table has the attribute `data-labeled` when it shows labels.

  **Breaking:** a content table (`variant="content"`) with two columns no longer stacks by default.
  Update: set `stack` on a two-column content table that should still stack below 640 px.

  Docs pages affected: Table (guidelines, code, styling).

### Patch Changes

- c1316e3: Fixed: a `List` beside a taller neighbor keeps the height of its rows.

  In a grid or flex row its items were stretched to fill the row.

- c1316e3: Fixed: a `NavGroup` opens by itself when the current page stands in a `NavSection` inside it.

  Before, only items and nested groups counted, so a long group whose parts have section titles stayed closed on its own pages and did not show the current mark while closed.

  Docs pages affected: Navigation (guidelines).

- @med-o/design-tokens@0.27.0

## 0.26.1

_Released 2026-12-19_

### Patch Changes

- b5e91bf: Fixed: `StaticTable` can be reached with the keyboard before scripts run. The server HTML gives the table frame a tab stop and its name (the caption, or “Table”), in case it scrolls; once measured in the browser, the tab stop goes away where nothing scrolls. Before, a wide data table on a phone failed the axe rule `scrollable-region-focusable` until hydration – the same fix as for `CodeBlock` in 0.26.
- @med-o/design-tokens@0.26.1

## 0.26.0

_Released 2026-12-19_

### Minor Changes

- 2b6ea23: New: `AlertDialog` shows what failed when the promise of `onAction` rejects.

  - The dialog stays open and shows the message under the text, announced at once (`role="alert"`). The focus stays on the action, so Enter tries again. The message goes away when the action runs again or the dialog closes.
  - The text is the message of the Error, else a built-in text (“Could not complete the action. Try again.”). `errorMessage` replaces it – a text, or a function that gets the rejection.

  New: `@med-o/ui/tooltip` exports `formatShortcut`, which writes a shortcut the way people see it (`Mod+C` → “⌘ C” on Apple devices, “Ctrl C” elsewhere) for the `shortcut` of a Tooltip.

  Fixed: `Combobox` with `isLoading` marks its list busy (`aria-busy`), in the popover and in the Bottom Sheet. `ListBox` takes `isLoading` for the same.

  Fixed: `Dialog` as a Bottom Sheet (`mobile="sheet"`, `overlay="sheet"`) links its description (`aria-describedby`), as the centered and the fullscreen dialog do: screen readers read it after the title. `BottomSheet` takes `aria-describedby` and `aria-labelledby`.

  Fixed: `DateField`, `TimeField`, `DatePicker` and `DateRangePicker` with 12-hour times (en-US) hydrate after server rendering. Node writes a narrow no-break space before “AM”/“PM” and some browsers a plain space; the field now always renders a plain space. Screen readers hear the same.

  Fixed: `UploadField`, `FileItem` and `FileTile` write the percentage in the format of the language: “64%” in English, “64 %” in German.

  Fixed: `QuickSearch` and `QuickSearchTrigger` write their English texts without a space before the ellipsis (“Search…”, “Search pages, files, people…”), like the other texts. German keeps the space and now uses it in the placeholders of `Select` and `Combobox` too (“Auswählen …”, “Suchen …”).

  Fixed: the docs of `Stepper` no longer list a prop `descriptions`: it is a control of the Playground only.

  **Breaking:** new built-in text `alertDialog.actionFailed`; `upload.progress` gets the percentage as formatted text (“64%”) instead of a number.
  Update: if you pass your own language to `MessagesProvider`, add `alertDialog.actionFailed` – TypeScript names it – and write `${percent}` in `upload.progress` without a “%” after it. The same applies to `texts.progress` of the upload components.

- 2b6ea23: Fixed: `CodeBlock` and `Carousel` can be reached with the keyboard before scripts run. The server HTML already gives the code area and the row of slides a tab stop and their name (a region “app/layout.tsx”, a group “Slides”); once measured in the browser, the tab stop goes away where nothing scrolls or the items hold links and buttons. Before, a long code block or a row of images failed the axe rule `scrollable-region-focusable` until hydration.

  Fixed: `Carousel` with `autoplay` and “Reduce motion” in the system settings: Play starts the slides instead of doing nothing. They still do not start by themselves and change without animation. Play on the last slide starts again from the first, with or without reduced motion.

  Fixed: `Combobox` writes its loading row with the ellipsis of the language: “Loading…” in English, “Wird geladen …” in German.

  Fixed: the Playground of `Carousel` starts with item size md and the one of `Stepper` with `layout="auto"` – the defaults of the components. The accessibility notes of `Carousel` give the hit area of the dots as it is: 24 × 24 px, the current dot 32 × 24.

  **Breaking:** new built-in text `combobox.loading`.
  Update: if you pass your own language to `MessagesProvider`, add `combobox.loading` with its ellipsis (“Loading…”) – TypeScript names it.

- 2b6ea23: New: `StaticTable` stacks below 640 px: one block per row, each value under its column header. It goes by the width of the table's container, so a table in a narrow column stacks too. On by default for `variant="content"`; `stack={false}` keeps a comparison table as a grid that scrolls sideways, and `stack` turns it on for `variant="data"`.

  - The labels come from the header row while rendering, so the server HTML has them and nothing shifts after hydration. A table without a header row stacks without labels.
  - It stays a table for screen readers: each cell is announced with its column header once, as in the grid.
  - The interactive `Table` does not stack; show records as List view cards on phones.

  Fixed: disabled `ListView` rows and cards, `Slider`, `Dropzone` and `Accordion` sections use the disabled colors (`text-disabled`, `action-disabled`, `border-default`) instead of 50 % opacity, so their contrast no longer depends on the background.

  Fixed: `Image` is visible in the server HTML. An image that loaded before hydration showed only once scripts ran, which delayed the Largest Contentful Paint. Only an image the browser is still loading fades in; the blur-up preview and the Skeleton stay for it. The state attribute has a new first value, `data-state="pending"`, until the client knows the state.

  - The blur-up preview uses `blur/image` instead of `space/6` (both 24 px).

  Fixed: the focus ring of an `Accordion` header uses `shadow/focus/ring-inset` – with the halo, like other inset rings.

  Improved: every token has a description – font, text styles, space, radius, sizes, borders, breakpoints, containers, layout, shadows, layers, opacity, palette and avatar colors. The token tables in the documentation show it as Usage.

### Patch Changes

- Updated dependencies [2b6ea23]
  - @med-o/design-tokens@0.26.0

## 0.25.0

_Released 2026-12-13_

### Minor Changes

- f83b58f: Fixed: `Toast` sits at the bottom of the viewport again, and a fourth toast no longer throws.

  - The region's distance to the bottom was invalid (`--medo-toast-offset: 0` without a unit), so it ended up at the end of the page.
  - `--medo-toast-offset` is no longer declared on the region: set it on `:root` (or on `.medo-toast-region`) to the height of a bottom navigation.
  - A toast is as wide as the longest message: from 400 px (`size-width-2xl`) up to 560 px (`size-width-4xl`), then it wraps. All visible toasts share that width.
  - Closing the oldest toast and showing the new one run in one View Transition. Before, the second skipped the first, and newer browsers reported an uncaught `AbortError: Transition was skipped`. Closing a toast that is already gone does nothing.

  Fixed: `Checkbox` and `Radio` keep their red border on hover while invalid.

  Fixed: `TextField`, `Select` and `Combobox` keep the error border on hover, and a focused field shows the focus border on hover too. A focused read-only `TextField` shows the focus border.

  Fixed: `Combobox` with `selectionMode="multiple"` looks like a single one when disabled, read-only or focused with the list closed.

  Fixed: `Combobox` with `Option` and `ListBoxSection` elements as children works below 640 px. The Bottom Sheet threw “ListBoxItem cannot be rendered outside a collection”.

  Fixed: `Select` and `Combobox` with several values: the name of the field holds what it shows, in its order – “Design, Code, 2 more: Research, Sales” (WCAG 2.5.3 Label in Name). The values behind “+N” follow it, so screen readers still hear every value. The first tag shrinks with an ellipsis when only one fits.

  Fixed: `Switch` with `isLoading` is marked busy (`aria-busy`) for screen readers, and the pointer shows progress.

  Fixed: `UploadField`, `FileTrigger` and `Dropzone` with `isRequired`: screen readers hear “required” with the button – before, only the hidden asterisk marked it. `Dropzone` takes `isRequired` too.

  - `UploadField` with `layout="compact"` keeps its `aria-label`.
  - With `maxFiles={1}` the message says “You can add up to 1 file.” (German “Höchstens 1 Datei.”).

  **Breaking:** new built-in texts `common.moreValues` and `upload.required`.
  Update: if you pass your own language to `MessagesProvider`, add them – TypeScript names the missing texts.

- f83b58f: Improved: the app navigation and `AlertDialog` have their own modules, so a website shell loads less JavaScript: `@med-o/ui/app-header` (`AppHeader`), `@med-o/ui/side-nav` (`SideNav`), `@med-o/ui/bottom-tab-bar` (`BottomTabBar`, `TabBarItem`, `TabBarMore`) and `@med-o/ui/alert-dialog` (`AlertDialog`).

  Bundlers drop unused exports per module across an app. While they shared a module, one `SideNav` or tab bar anywhere in an app put the Drawer and the Bottom Sheet into every page with a `SiteHeader` or a `NavList`, and one `Dialog` put itself into every page with a Popover or a Drawer.

  - Fixed: the `Slider` thumb has the documented 44 × 44 px hit area. It was 40 × 40: the area counted from inside the thumb's border.
  - Improved: the screen reader steps of Checkbox, Combobox, Date & Time, Dialog, Listbox, Radio, Search, Select, Slider, Switch, Tabs, Text Field, Toast and Upload lead through the Playground and its controls only, so the same steps work in Storybook and on the docs site.
  - Fixed: notes, class lists and prop descriptions that did not match the code – the Drawer width (never wider than the viewport − 56 px, at every width), where the focus starts in a Dialog and a Popover shown as a Bottom Sheet, the Dialog description in the sheet, the Popover size `fit`, the button group of the Alert dialog, the states of the Text Field, `wrap` of Stack, `isLoading` of Combobox, `showTicks` of Slider and `overlay` of Dialog. The Search keyboard table names where each Enter applies.
  - Improved: the texts of the docs write “for example” and “such as” instead of abbreviations, and name components as they are called (a List View, a Button group, a Skeleton as part of Progress, the Popover's `Toggletip`).

  **Breaking:** `@med-o/ui/navigation` no longer exports `AppHeader`, `SideNav`, `BottomTabBar`, `TabBarItem`, `TabBarMore` and their types `AppHeaderProps`, `SideNavProps`, `SideNavUser`, `BottomTabBarProps`, `TabBarItemProps`, `TabBarMoreProps`; `@med-o/ui/dialog` no longer exports `AlertDialog`, `AlertDialogProps` and `AlertDialogTone`.
  Update: import them from `@med-o/ui/app-header`, `@med-o/ui/side-nav`, `@med-o/ui/bottom-tab-bar` and `@med-o/ui/alert-dialog`, or from `@med-o/ui`.

### Patch Changes

- @med-o/design-tokens@0.25.0

## 0.24.0

_Released 2026-12-12_

### Minor Changes

- 324d305: Improved: `StaticTable` is its own module, `@med-o/ui/static-table`. A page that shows only a StaticTable no longer loads the React Aria table grid, even when another page of the app uses `Table` (measured on the docs site: 20 kB less JavaScript on every page with a table).

  **Breaking:** `@med-o/ui/table` no longer exports `StaticTable` and `StaticTableProps`. Import them from `@med-o/ui/static-table` or from `@med-o/ui`.

### Patch Changes

- 324d305: Improved: the texts of the docs and the prop descriptions use US English spelling.
- @med-o/design-tokens@0.24.0

## 0.23.0

_Released 2026-11-30_

### Minor Changes

- f47c46f: New: `ListRowIcon` takes `size` (md 40 · lg 48) and `tone` (`neutral`, `brand`) and works outside a list – a feature grid, an empty state. In a ListRow it keeps the row's size; on its own it had no size before and shrank to the icon.

  Fixed: a `Tab` with `href` is no longer underlined – it renders a link, which kept the browser's underline.

### Patch Changes

- @med-o/design-tokens@0.23.0

## 0.22.0

_Released 2026-11-30_

### Minor Changes

- b9dfcc8: New: every component module has its own import path, named after it – `@med-o/ui/button`, `@med-o/ui/date-picker`, `@med-o/ui/quick-search` (56 in all, listed in the package's `exports`). Use them to load one component on demand: `import('@med-o/ui/date-picker')` loads the date picker, `import('@med-o/ui')` would load every component. Static imports from `@med-o/ui` stay as they are and bundle the same. The utilities (`Highlight`, `useMediaQuery`) and the date helpers are on `@med-o/ui` only.

  - The component manifest names each component's path and export: `import: { path: '@med-o/ui/date-picker', name: 'DatePicker' }`.
  - `Dialog` loads the toast queue with its first background result (`backgroundToast`), not with the dialog: about 0.7 kB less JavaScript on a page with a dialog that never reports one.

### Patch Changes

- @med-o/design-tokens@0.22.0

## 0.21.1

_Released 2026-11-21_

### Patch Changes

- dfe5542: Fixed: an `Image` in a `Card`'s media keeps no radius of its own. The card rounds the outer corners, and the edge towards the content stays square, whatever the image's `radius` prop says – before, the default radius/md rounded the image's bottom corners above the title.
- @med-o/design-tokens@0.21.1

## 0.21.0

_Released 2026-11-21_

### Minor Changes

- ac3b787: New: `SiteHeader` takes `translucent` – no background at the top of the page, so a backdrop (`gradient/aurora`) or a hero image runs through the header; once the page scrolls, the surface at 80 % with a blur.

### Patch Changes

- ac3b787: Fixed: `Carousel` moves smoothly. Arrows, dots and the end of a mouse drag animate the row themselves, with an ease-out of 300 to 600 ms; the browser's smooth scrolling fought the snapping on the way and jumped at the end. A drag is thrown with the speed of the last moves and lands on the item nearest to where the throw ends, at most one viewport width away. Positions are read from the row itself, so a carousel further down a page no longer lands beside its items.
- Updated dependencies [ac3b787]
  - @med-o/design-tokens@0.21.0

## 0.20.0

_Released 2026-11-20_

### Minor Changes

- 3b05ee2: Improved: `Carousel` – a mouse drags the row. Snapping settles the position on release, and a drag does not open the card under it. Controls inside (sliders, fields) keep their pointer.
- 3b05ee2: New: `Carousel` takes `bleed` – in a full-width area with the page margin as its padding, the row runs to the edge of the screen and the screen cuts the items; header and footer keep the page container width.
- 3b05ee2: New: `IconButton` takes `href`, `target`, `rel` and `newTabLabel`, like Button – a link in the icon button look, with the tooltip; a new tab is part of its name.
- 3b05ee2: New: `Container` takes `align="start"` – the content sits at the page margin instead of the middle, like a page next to a sidebar.

### Patch Changes

- @med-o/design-tokens@0.20.0

## 0.19.0

_Released 2026-11-14_

### Minor Changes

- d053fb0: New: `Carousel` (experimental), the code side of the Figma Carousel.

  - `layout="single"` shows one slide at a time (media), `layout="row"` a row of items with the next one peeking in (cards, editorial, portrait). `variant` base or aesthetic, `itemSize` sm, md, lg, an optional title and “View all” link.
  - W3C carousel pattern on native scroll snapping: Previous and Next disabled at the ends (no loop), dots up to 7 slides and a counter above, items out of view are inert, changes by the user are announced.
  - `autoplay` only for heroes: at least 5 s per slide, with Pause; it pauses on hover, focus and in a hidden tab, stops on the last slide and stays off with reduced motion.
  - Touch screens get no arrows: swipe; dots keep a 24 px hit area.
  - New messages `carousel.*` (en, de).
  - The style budget grows from 23 to 24 kB (Carousel and the content table).

- d053fb0: New: tables for documentation and running text, and a code cell.

  - `StaticTable` takes `variant="content"`: no frame and no header fill, a line below each row, flush with the text, rows as high as their content. The header row is optional.
  - Class `medo-table__cell--code` for token names, IDs and keys: code type, one line. Works in both tables.

- 8a9bab1: Smaller bundles and server rendering: the package ships one module per component instead of one file.

  - `"use client"` sits only on the modules that need the browser. `Stack`, `Grid`, `GridItem`, `Container`, `Badge` and `Code` render in React Server Components and add no JavaScript there.
  - Bundlers keep less unused code: on design.med-o.de a page loads 16 kB (gzip) less JavaScript.
  - Nothing changes for imports: `import { Button } from '@med-o/ui'` stays the same.
  - New size checks for a server layout (`Stack`, `Container`) and a typical client set (`Button`, `Select`, `QuickSearch`).

### Patch Changes

- @med-o/design-tokens@0.19.0

## 0.18.0

_Released 2026-11-13_

### Minor Changes

- 96a276d: New: `@med-o/ui/manifest.json`, a description of every component with a docs page, for documentation sites and tools.

  - Per component: status, Storybook id, Figma link, props with type, default and description, the Playground controls, and the usage, accessibility and styling notes of its docs page.
  - The descriptions are the ones Storybook shows: JSDoc first, then the shared texts for React Aria props.
  - `Popover`: `cancelLabel` has a description.

### Patch Changes

- @med-o/design-tokens@0.18.0

## 0.17.0

_Released 2026-11-13_

### Minor Changes

- 76e67c4: New: a label beside the Select, a Popover that fits its content, and a Drawer without a visible header.

  - `Select` takes `labelPosition="start"`: the label sits in a 64 px column next to the field, for compact settings such as a theme select. Helper and error text stay below the field. The layout class `medo-field--label-start` works on the other fields later too.
  - `Popover` takes `size="fit"`: as wide as its content, with the padding of the other sizes, at most 400 px – for a short list of links.
  - `Drawer` takes `hideHeader`: the content starts at the top, as in a navigation drawer. The title stays the dialog's name; Esc, a tap on the scrim and a swipe close it. Keep the header when the drawer holds a form.

- c8693cd: New: a status badge for nav items and a filter field for long navigation trees.

  - `NavItem` takes `badge`: a Badge (size sm) after the label in the sidebar and the sheet, for example the status of a page that is not Stable. It is part of the link's name ("Slider, Beta") and hidden in the rail and the header.
  - `NavList` and `SideNav` take `filter`: a field above the tree ("Filter this menu"). Typing hides items that do not match – case and accents do not count –, opens groups with a match and shows a whole group when its own label matches. When nothing matches, a status says "No pages match". Esc or × clears the field.
  - `SearchField` takes `icon` for another icon than the magnifier, such as the funnel of a filter.
  - New messages `navigation.filter` and `navigation.noMatch` (en, de).

- 949bb49: New: text color classes and `medo-prose` for long text.

  - `@med-o/design-tokens`: one class per `text/*` color token in `css/typography.css`, such as `medo-text-secondary` or `medo-text-brand`. Combine it with a text style: `class="medo-text-body-sm medo-text-secondary"`. Hover and pressed tones get no class.
  - `@med-o/ui`: `medo-prose` styles long text from plain HTML or MDX – docs pages, legal texts, help articles. Headings, paragraphs and lists get their text styles and the spacing rules; plain lists, links and inline code look like List, Link and Code. Elements with a class keep their own look.

### Patch Changes

- Updated dependencies [949bb49]
  - @med-o/design-tokens@0.17.0

## 0.16.0

_Released 2026-11-13_

### Minor Changes

- add2867: Improved: the fullscreen menu of `SiteHeader` closes when you choose a link, and takes free pinned actions and its own icon.

  - **Fixed:** choosing a page, a link in `menuContent` or an action closes the menu. With a client-side router (Next.js) it stayed open after the page changed.
  - `menuActions` pins free content at the bottom of the menu, after the actions of a list: a theme select, a feedback button.
  - `menuIcon` sets the icon of the menu button below 768 px. Default: the menu (hamburger) icon.

### Patch Changes

- @med-o/design-tokens@0.16.0

## 0.15.0

_Released 2026-11-11_

### Minor Changes

- 4f0c310: New: `QuickSearchTrigger`, a loading state for `QuickSearch`, and Esc always closes it.

  - `QuickSearchTrigger` is a button in the Input look that opens Quick search: search icon, placeholder and the shortcut hint (⌘ K on Apple, Ctrl K elsewhere). The shortcut is on the button as `aria-keyshortcuts`. Status: experimental.
  - `QuickSearch` takes `isLoading` and `loadingLabel`. A loading row shows below the list, earlier results stay, and the result region is `aria-busy`. “No results” never shows while it loads.
  - Esc closes `QuickSearch` at once, also with text in the field, as the footer hint says. The × in the field clears the text.
  - `ListBoxMessage` takes `loading` and shows the Spinner before the text. `Combobox` uses it for its loading row.

### Patch Changes

- @med-o/design-tokens@0.15.0

## 0.14.0

_Released 2026-11-11_

### Minor Changes

- f5cd685: New: `SiteHeader` takes centered links, free actions and extra menu sections. `Button` and `NavItem` link to other sites.

  - `SiteHeader` switches to the menu button in CSS at 768 px. Static pages no longer jump from the desktop header to the mobile one when JavaScript loads. `layout="desktop" | "mobile"` still forces one, for previews.
  - `SiteHeader`: `align="center"` puts the links in the middle. `actions` takes any content as well as a list. `compactActions` stay next to the menu button below 768 px. `menuContent` adds sections to the fullscreen menu.
  - `useScrolled` is exported, for your own sticky header.
  - `Button` with `href` renders a link in the button look. With `target="_blank"` it adds `rel="noopener noreferrer"` and a hidden “(opens in a new tab)”.
  - `NavItem` takes an `endIcon` after the label, next to `icon` before it. With `target="_blank"` it adds the same rel and hidden text.
  - New message `common.newTab` (en, de). `Link` uses it too, so its hidden new-tab text is now translated.

### Patch Changes

- @med-o/design-tokens@0.14.0

## 0.13.1

_Released 2026-11-11_

### Patch Changes

- fe26504: Fixed: three accessibility bugs, and a note in the Listbox docs.

  - `IconButton` and `ToggleButton` render `aria-keyshortcuts` again. React Aria dropped it, so screen readers never heard the shortcut.
  - `Option` with a description: label and description form the name together (“Team, Everyone in the design team”). The name now holds all visible text (WCAG 2.5.3), and axe no longer reports `label-content-name-mismatch`. Typeahead and the `Select` field still use the label alone.
  - `QuickSearch` with an empty field and no suggestions no longer renders an empty, nameless `role="option"`.
  - Listbox and Quick search docs: give each section and option a `key` equal to its `id`, and different ids to sections that replace each other.

- @med-o/design-tokens@0.13.1

## 0.13.0

_Released 2026-11-10_

### Minor Changes

- e6c5e77: New: `Code` and the class `medo-code` mark a short piece of code inside running text.

  - The size follows the text around it (0.875em), so one class fits every text size.
  - `translate="no"` keeps browser translation away from the code. `CodeBlock` sets it as well now.
  - Long values break anywhere, so they never widen the page.
  - Status: experimental.

### Patch Changes

- @med-o/design-tokens@0.13.0

## 0.12.0

_Released 2026-11-10_

### Minor Changes

- 387b411: New: `NavGroup` takes a second level in the sidebar and the sheet.

  - A `NavGroup` inside a `NavGroup` indents one more step, like Components › Actions › Button.
  - Both levels open by themselves when they hold the current page; a closed group shows “current”.
  - Never deeper: a third level, or a nested group in the header, logs a warning in development. Header and rail stay one level.

- d2be8b3: New: `OnThisPage` links to the sections of a long page.

  - `variant="rail"` sits next to the content and marks the section in view with `aria-current="location"`.
  - `variant="disclosure"` is the same list behind a button for small screens. It closes after a jump.
  - Links are plain `#id` anchors. A jump scrolls smoothly (unless reduced motion is on), moves focus to the section and updates the address.
  - Status: experimental.

### Patch Changes

- @med-o/design-tokens@0.12.0

## 0.11.0

_Released 2026-11-10_

### Patch Changes

- 171a142: Fixed: both packages include their `CHANGELOG.md`.

  What changed in each version now ships with the code you install, in `node_modules/@med-o/ui/CHANGELOG.md` and `node_modules/@med-o/design-tokens/CHANGELOG.md`.

- Updated dependencies [68e203d]
- Updated dependencies [171a142]
  - @med-o/design-tokens@0.11.0

## 0.10.0

_Released 2026-11-09_

### Minor Changes

- b2bbbb4: New: `CodeBlock` and `CodeBlockTabs` show code to read and copy.

  - Optional title (file name or language) as `figcaption`, or tabs for variants such as npm, pnpm and yarn.
  - Copy button with a visible label. “Copied” is announced; if the browser blocks the clipboard, the message says how to copy by hand.
  - Line numbers and highlighted lines are CSS – they are not copied and not read.
  - Long lines scroll. The code area then becomes a focusable, named region.
  - Syntax colors: `highlight(code, language)` from the new entry `@med-o/ui/highlight`. It uses Shiki (optional peer dependency) and runs at build time or in a server component, so no highlighting code reaches the browser.

  **Breaking:** new built-in texts `codeBlock.copy`, `codeBlock.copied`, `codeBlock.copyFailed` and `codeBlock.label`.
  Update: if you pass your own language to `MessagesProvider`, add them.

### Patch Changes

- Updated dependencies [b2bbbb4]
  - @med-o/design-tokens@0.10.0

## 0.9.0

_Released 2026-11-08_

### Minor Changes

- 09348da: Improved: `TextField` with `multiline` takes only the sizes `md` and `lg`.

  A small box is too tight to write in. It already rendered as `md`; now TypeScript says so.

  **Breaking (types only):** `<TextField multiline size="sm" />` no longer compiles.
  Update: use `size="md"` – the field looks the same as before.

### Patch Changes

- @med-o/design-tokens@0.9.0

## 0.8.1

_Released 2026-11-08_

### Patch Changes

- 85616ce: Improved: every prop has a description – on the docs pages and in your editor.

  - Texts such as `cancelLabel`, `moreLabel`, `pageSizeOptions`, `density` or the `Upload` callbacks are described in the types.
  - Card and Side navigation describe their current widths (200 px media, 280 px).

- @med-o/design-tokens@0.8.1

## 0.8.0

_Released 2026-11-07_

### Minor Changes

- ef97ec8: Improved: components take the width of their container; fixed widths come from the width tokens.

  - `DateField`, `DateRangePicker`, `TimeField` and `Calendar` fill their container (before a minimum width per variant). Date presets size to their text.
  - `EmptyState` and the text of `EmbedConsent` use the full width; illustrations keep their shape with an aspect ratio.
  - `DescriptionList`: the term column takes a third.
  - Rounded to the scale: Side navigation 280 px (before 256), toasts at least 280 px (288), `Menu` at least 200 px (180), Quick search up to 560 px high (576), search thumbnails 120 px (128), horizontal `Card` media 200 px (180), `Grid` columns at least 240 px (256), `Slider` and `Pagination` number fields 80 px.

  Check: a date field or empty state inside a wide container is now as wide as it. Put it in a narrower container (`Container`, `Grid`, a form column) where it should be smaller.

### Patch Changes

- Updated dependencies [ef97ec8]
  - @med-o/design-tokens@0.8.0

## 0.7.2

_Released 2026-11-07_

### Patch Changes

- d62706f: Improved: `Button` is Stable.

  It passes the whole checklist, including the manual test with NVDA, VoiceOver and TalkBack – the results are in the Accessibility section of its page.

- @med-o/design-tokens@0.7.2

## 0.7.1

_Released 2026-11-07_

### Patch Changes

- 370e2cd: Improved: `TextField` follows the state contract – other frameworks and static previews set `data-hovered` and `data-focused` on `medo-input`.

  - `aria-invalid="true"` on the control shows the invalid border too, like `data-invalid`.
  - `Button`, `Checkbox` and `TextField` describe every prop in the docs.
  - The focus outline in high contrast mode (`forced-colors`) uses the spacing token `space/0-5` as offset instead of a fixed 2 px – same look.

- @med-o/design-tokens@0.7.1

## 0.7.0

_Released 2026-11-03_

### Minor Changes

- 89039dd: New: `Form` and `FieldErrors` – forms with the error rules of the system.

  - `onSave` runs only when every field is valid and keeps the form pending while it saves.
  - Reject it with `FieldErrors` and the server's messages show at their fields: `new FieldErrors({ email: 'Already registered. Sign in instead.' })`.
  - A problem of the whole form (`formError`, or the second argument of `FieldErrors`) shows as an Alert above the fields and takes the focus.
  - Any other failure shows “Could not save” – the input always stays.
  - On submit with errors the focus goes to the first invalid field; screen readers hear how many fields need attention.
  - Messages passed as `validationErrors` (e.g. from a server action) are treated the same way.

  **Breaking:** new built-in texts `form.errorCount` and `form.saveFailed`.
  Update: if you pass your own language to `MessagesProvider`, add them – TypeScript names the missing texts.

- 1cef34e: New: `Stepper` and `Step` show where someone is in a task of several steps (checkout, sign-up).

  - Done steps are links back (`href` or `onPress`); the current step has `aria-current="step"`; upcoming steps cannot be reached yet.
  - Optional `description` per step.
  - Below 640 px (`layout="auto"`): “Step 2 of 4”, the current step and one bar segment per step.

  **Breaking:** new built-in texts `stepper.label`, `stepper.count` and `stepper.completed`.
  Update: if you pass your own language to `MessagesProvider`, add them – TypeScript names the missing texts.

- 1b1c95b: New: `useMediaQuery` and `MOBILE_QUERY` (below 640 px) – the same switch the components use.

  For app layouts that change with the components, e.g. a side navigation that becomes a bottom tab bar.

- 9d5c08f: Improved: `Dialog`, `AlertDialog` and `Popover` have a clear contract for a main action that returns a promise.

  - The dialog can be closed while it saves – without “Discard changes?”; the saving goes on.
  - New `primaryAction.backgroundToast: { success, error }`: when the result arrives after the dialog was closed, a Toast reports it. The error Toast stays and offers Retry, which runs `onAction` again.

- 89039dd: Improved: `Dialog` shows the server's messages at its fields, and can block closing while it saves.

  - `primaryAction.onAction` can reject with `FieldErrors`. While the dialog is open, the messages show at the fields and the focus goes to the first.
  - Closed while saving: the error Toast offers “Open again” instead of Retry. The dialog opens with the messages at the fields – keep the values in your app (controlled fields).
  - New `primaryAction.blocking`: the dialog cannot be closed while the action runs (Cancel and × disabled, Esc and the scrim do nothing) – for results people must see before they go on.

  **Breaking:** new built-in text `dialog.reopen`.
  Update: if you pass your own language to `MessagesProvider`, add it.

- c2d7774: Improved: `NavItem` and `MenuItem` wrap long labels instead of cutting them.

  Side navigation and Menu: the whole name stays readable.

- c2d7774: Improved: `Tag` shows a label cut at 200 px in full in a tooltip.

  On hover and keyboard focus; a tap focuses the tag; Esc hides it.

- c2d7774: Improved: `Cell` keeps IDs, dates and codes on one line with `wrap={false}`.

  The table scrolls instead. For `StaticTable` use the class `medo-table__cell--nowrap`.

- 9d5c08f: Fixed: `Dialog` results that arrive late no longer close a dialog that was opened again in the meantime.

- 9d5c08f: Fixed: `Dialog` no longer leaves an unhandled error in the console when the promise rejects while it is open.

  The dialog stays open, as before.

- 89039dd: Fixed: `TextField` shows a message from `validate` or the server instead of its general `errorMessage`.

  Before, “Enter a valid email address” hid “This email address is already registered”.

- c2d7774: Fixed: `Alert` keeps several paragraphs or a list in the description 8 px apart.

  Before it was the browser's 1 em, or nothing under a CSS reset.

- c2d7774: Fixed: `Container` fills the width up to its size also as a grid or flex item.

  Inside a `Stack` it shrank to its content.

- c2d7774: Fixed: `SkipLink` stays hidden until focused, also inside a transformed parent.

  With page transitions it peeked out before.

### Patch Changes

- 89039dd: Fixed: `Toast` messages wrap instead of being cut.

- 89039dd: Fixed: `Alert`, `TextField` and `Stepper` break long words instead of widening the page at 320 px.

  Field labels, help texts and error messages break German compounds and email addresses.

- 89039dd: Fixed: hidden texts in a `StaticTable` cell (`medo-visually-hidden`) no longer make the page scroll sideways.

- 1b1c95b: Fixed: `Dialog` keeps what was typed when the window crosses 640 px.

  Rotating a phone or resizing a window switches between the centered and the fullscreen dialog. Before, the form inside was rebuilt and lost the input.

- 1b1c95b: Fixed: `Combobox` below 640 px (Bottom Sheet) behaves like the popover in a form.

  - `isRequired` is checked on submit: message, focus on the field.
  - A form reset restores the default value.

- 1b1c95b: Fixed: `Upload` names its German retry button “Hochladen von … wiederholen”.

  The name contains the visible “Wiederholen” (WCAG 2.5.3).

- @med-o/design-tokens@0.7.0

## 0.6.0

_Released 2026-11-01_

### Minor Changes

- 3653bdb: Improved: `Combobox` and `Select` say “Loading…” and “read only” in the app's language.

  Both come from the built-in texts now: German “Wird geladen…” and “schreibgeschützt”. Also in the Bottom Sheet on mobile.

  **Breaking:** new built-in text `common.readOnly`.
  Update: if you pass your own language to `MessagesProvider`, add it, e.g. `readOnly: 'lecture seule'` – TypeScript names the missing text.

### Patch Changes

- Updated dependencies [3653bdb]
  - @med-o/design-tokens@0.6.0

## 0.5.1

_Released 2026-11-01_

### Patch Changes

- 725776a: Fixed: `EmbedConsent` hands the focus to the loaded iframe in Firefox too.

  After “Load”, keyboard users land in the content instead of at the top of the page – like in the other browsers.

- @med-o/design-tokens@0.5.1

## 0.5.0

_Released 2026-11-01_

### Minor Changes

- 2151054: Improved: `TextField` and the other fields never show an empty error.

  - Without an error message an invalid field keeps its helper text instead of an icon alone.
  - In development a warning names the missing `errorMessage`.

- 2151054: New: `Checkbox` gets `errorMessage` for a single checkbox.

  E.g. “Accept the terms to continue.” In a `CheckboxGroup` the group has the message.

### Patch Changes

- Updated dependencies [2151054]
  - @med-o/design-tokens@0.5.0

## 0.4.2

_Released 2026-11-01_

### Patch Changes

- 49f8981: Improved: the package README on npm covers the spacing rules and layout components.

  Also supported browsers, versions and where to find the changelog.

- Updated dependencies [49f8981]
  - @med-o/design-tokens@0.4.2

## 0.4.1

_Released 2026-10-31_

### Patch Changes

- 3db301f: Fixed: `ListView` cards follow the spacing rule `items`.

  With `variant="cards"`: 16 · 24 · 24 px apart (before 12 px).

- 3db301f: Fixed: the buttons of `EmbedConsent` are `inline` apart.

  8 px (before 16 px horizontal).

- @med-o/design-tokens@0.4.1

## 0.4.0

_Released 2026-10-31_

### Minor Changes

- d1ca3a6: New: six spacing rules for the space between elements.

  - `inline`, `content`, `fields`, `items`, `group`, `section` – as tokens `--medo-layout-gap-*` that follow the layout mode (mobile · tablet · desktop).
  - As Tailwind utilities (`gap-items`, `space-y-fields`, `py-section` …) and as classes (`medo-gap-items`).
  - `ButtonGroup` uses the rule `inline` (same value as before).

- d1ca3a6: New: layout components `Stack`, `Grid`, `GridItem` and `Container`.

  - `Stack`: vertical with the rule `content`, horizontal with `inline`.
  - `Grid`: as many columns as fit, fixed columns or the 4 · 8 · 12 layout grid; gap `items`.
  - `Container`: content width plus page margin.

### Patch Changes

- Updated dependencies [d1ca3a6]
  - @med-o/design-tokens@0.4.0

## 0.3.0

_Released 2026-10-30_

### Minor Changes

- e4a8577: Improved: a wide `StaticTable` can be scrolled with the keyboard.

  When the table is wider than its container, the container becomes a focusable region named by the caption (or “Table”). Keyboard users scroll it with the arrow keys; it shows the focus ring.

  **Breaking:** new built-in text `table.scrollRegion`.
  Update: if you pass your own language to `MessagesProvider`, add it.

### Patch Changes

- 5f6b6e9: Fixed: `BulkActionBar` fits a 375 px screen with 3 or more actions.

  On mobile it shows 2 actions; with more, the first stays and “…” holds the rest.

- @med-o/design-tokens@0.3.0

## 0.2.0

_Released 2026-10-28_

### Minor Changes

- f15fff2: New: built-in texts in English and German.

  - Close buttons, screen-reader names, announcements and validation messages follow the language of React Aria (`I18nProvider`, else the browser) – the same source as dates and numbers.
  - Props like `closeLabel` or `texts` still win.
  - New: `MessagesProvider` for own texts or other languages, `useMessages`, `enMessages`, `deMessages`, type `Messages`.
  - `formatShortcut(keys, control)` takes the name of the Control key (“Strg” in German).
  - English fixes: “Show 1 more level”, “1 character left”. The exported `default…Texts` stay English.

  **Breaking:** without an `I18nProvider`, users with a German browser now see German texts.
  Update: if your app is English only, pin the language with `<I18nProvider locale="en-US">`.

- 893e4d2: Improved: component styles sit in the cascade layer `components`.

  - Layer order `theme, base, components, utilities`, as in Tailwind v4.
  - Your own CSS without a layer now always wins over the component styles, whatever its specificity; with Tailwind the utilities win too.
  - If you overrode component styles with a higher specificity or `!important`, you can simplify those rules.
  - New export `@med-o/ui/styles.min.css`: all component CSS in one minified file for pages without a bundler.

- be1add2: Improved: the overline text style is no longer uppercase.

  Sentence case with normal tracking (`.medo-text-overline`, `--medo-typography-overline`); navigation section titles follow. Capitals are harder to read – write the text in the case you want to show.

- 1299ff7: Improved: `TextField` works without a visible `label`.

  Then set `aria-label` – only where the context names the field (a table row, a filter bar), like `Select` and `NumberField`.

### Patch Changes

- Updated dependencies [be1add2]
- Updated dependencies [23fbda6]
  - @med-o/design-tokens@0.2.0
