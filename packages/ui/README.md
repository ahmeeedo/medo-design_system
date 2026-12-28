# @med-o/ui

Accessible React components of the med.o Design System. Behavior comes from [React Aria Components](https://react-spectrum.adobe.com/react-aria/) (keyboard, focus, screen readers, touch), the look from plain CSS on top of [`@med-o/design-tokens`](https://www.npmjs.com/package/@med-o/design-tokens). Target: WCAG 2.2 AA, Light and Dark.

Documentation, playground and all components: **[design.med-o.de](https://design.med-o.de)**

## Install

```bash
npm install @med-o/ui @med-o/design-tokens
```

Requires React 19.

## Use

Import the styles once, for example in your app entry:

```tsx
import '@med-o/design-tokens/css/tokens.css';
import '@med-o/ui/styles.css';
```

Then use the components:

```tsx
import { Button, TextField } from '@med-o/ui';

<TextField label="Email" type="email" isRequired />
<Button onPress={save}>Save</Button>
```

React Aria naming: `onPress` instead of `onClick`, `isDisabled` instead of `disabled`, `isInvalid`, `isRequired`, `isReadOnly`.

The package is ESM only, one module per component. Modules that need the browser are marked `"use client"`; `Stack`, `Grid`, `Container`, `Badge` and `Code` render in React Server Components, so they add no JavaScript there.

Every component module also has its own import path, named after it: `@med-o/ui/button`, `@med-o/ui/date-picker`, `@med-o/ui/quick-search`. A static import from `@med-o/ui` bundles the same, so use the paths where only one module may load, such as a component that loads on demand:

```tsx
const DatePicker = lazy(() => import('@med-o/ui/date-picker').then((m) => ({ default: m.DatePicker })));
```

`import('@med-o/ui')` would load every component. The utilities (`Highlight`, `useMediaQuery`) and the date helpers are on `@med-o/ui` only; the component manifest names each component's path (`import.path`).

## Layout

`Container`, `Stack` and `Grid` apply the spacing rules of `@med-o/design-tokens`, so no spacing value is chosen by hand:

```tsx
import { Card, Container, Grid, Stack } from '@med-o/ui';

<Container as="main">
  <Stack gap="section">
    <Stack as="section">
      <h2>Projects</h2>
      <Grid>
        <Card title="Roadmap 2027">Shared with 4 people.</Card>
        <Card title="Q4 budget">Shared with 2 people.</Card>
      </Grid>
    </Stack>
  </Stack>
</Container>
```

`Container` sets the content width and the page margin, `Stack` the space between blocks (`content`, or any rule with `gap`), `Grid` as many columns as fit with the gap `items`.

## Phones

Below 640 px every button and field is 48 px high with 16 px text, whatever its `size`, and the browser does not zoom into a field. Smaller parts, such as the x of a Tag, react on 44 px. There is nothing to set up, except one line that lets the components keep the room of the home bar free:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

Put `medo-keep-size` on an element that keeps its size on a phone, such as a select in the header.

## Component manifest

`@med-o/ui/manifest.json` describes every component with a docs page, for documentation sites and tools: status, Storybook id, Figma link, import path, everything you import for it (`parts`: components and functions, each with its props, type, default and description, and the fields of object props), the Playground controls with their labels, and the usage, accessibility and styling notes. `sizes` has the bundle sizes of a few typical imports in bytes (minified, gzip).

```ts
import manifest from '@med-o/ui/manifest.json' with { type: 'json' };

const button = manifest.components.find((c) => c.name === 'Button');
```

## Support and versions

| Chrome, Edge | Safari (macOS, iOS) | Firefox | Samsung Internet |
| --- | --- | --- | --- |
| 117 | 17.5 | 129 | 24 |

Supported: the last two major versions; the table shows the minimum versions. Tested automatically in Chromium, WebKit and Firefox. Requires React 19; ESM only. Accessibility target WCAG 2.2 AA. Report a violation as a GitHub issue.

While the package is 0.x, a patch only fixes bugs and a minor may contain breaking changes, each marked **Breaking:** in the changelog, with how to update. `@med-o/ui` and `@med-o/design-tokens` are always released together with the same version.

[What's new](https://design.med-o.de/?path=/docs/what-s-new--docs), [Versioning & support](https://design.med-o.de/?path=/docs/guides-versioning-support--docs)

## License

MIT
