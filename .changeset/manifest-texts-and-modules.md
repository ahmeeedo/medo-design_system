---
'@med-o/ui': minor
---

Improved: the app navigation and `AlertDialog` have their own modules, so a website shell loads less JavaScript: `@med-o/ui/app-header` (`AppHeader`), `@med-o/ui/side-nav` (`SideNav`), `@med-o/ui/bottom-tab-bar` (`BottomTabBar`, `TabBarItem`, `TabBarMore`) and `@med-o/ui/alert-dialog` (`AlertDialog`).

Bundlers drop unused exports per module across an app. While they shared a module, one `SideNav` or tab bar anywhere in an app put the Drawer and the Bottom Sheet into every page with a `SiteHeader` or a `NavList`, and one `Dialog` put itself into every page with a Popover or a Drawer.

- Fixed: the `Slider` thumb has the documented 44 × 44 px hit area. It was 40 × 40: the area counted from inside the thumb's border.
- Improved: the screen reader steps of Checkbox, Combobox, Date & Time, Dialog, Listbox, Radio, Search, Select, Slider, Switch, Tabs, Text Field, Toast and Upload lead through the Playground and its controls only, so the same steps work in Storybook and on the docs site.
- Fixed: notes, class lists and prop descriptions that did not match the code – the Drawer width (never wider than the viewport − 56 px, at every width), where the focus starts in a Dialog and a Popover shown as a Bottom Sheet, the Dialog description in the sheet, the Popover size `fit`, the button group of the Alert dialog, the states of the Text Field, `wrap` of Stack, `isLoading` of Combobox, `showTicks` of Slider and `overlay` of Dialog. The Search keyboard table names where each Enter applies.
- Improved: the texts of the docs write “for example” and “such as” instead of abbreviations, and name components as they are called (a List View, a Button group, a Skeleton as part of Progress, the Popover's `Toggletip`).

**Breaking:** `@med-o/ui/navigation` no longer exports `AppHeader`, `SideNav`, `BottomTabBar`, `TabBarItem`, `TabBarMore` and their types `AppHeaderProps`, `SideNavProps`, `SideNavUser`, `BottomTabBarProps`, `TabBarItemProps`, `TabBarMoreProps`; `@med-o/ui/dialog` no longer exports `AlertDialog`, `AlertDialogProps` and `AlertDialogTone`.
Update: import them from `@med-o/ui/app-header`, `@med-o/ui/side-nav`, `@med-o/ui/bottom-tab-bar` and `@med-o/ui/alert-dialog`, or from `@med-o/ui`.
