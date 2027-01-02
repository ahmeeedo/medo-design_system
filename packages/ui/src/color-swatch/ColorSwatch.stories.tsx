import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { I18nProvider, parseColor } from 'react-aria-components';
import { ColorSwatch, ColorSwatchPicker, ColorSwatchPickerItem } from './ColorSwatch';
import { Button } from '../button/Button';
import { Grid } from '../layout/Layout';
import { Option } from '../listbox/ListBox';
import { Select } from '../select/Select';
import { TextField } from '../text-field/TextField';
import { Example, Examples, StateGrid, interactionTest, overlaysSettled, row, stack, tokenColor } from '../story-helpers';

// lint-tokens-disable: the colors in this file are what the samples show, not colors of the UI.
const meta = {
  title: 'Components/Data display/Color Swatch',
  component: ColorSwatch,
  subcomponents: { ColorSwatchPicker: ColorSwatchPicker as React.ComponentType<unknown>, ColorSwatchPickerItem: ColorSwatchPickerItem as React.ComponentType<unknown> },
  tags: ['autodocs', 'status:beta'],
  args: { color: '#005F54', size: 'md', shape: 'square', layout: 'inline', allowsCopying: false },
  argTypes: {
    color: { control: 'text' },
    colorName: { control: 'text' },
    label: { control: 'text' },
    value: { control: 'text' },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
    shape: { control: 'inline-radio', options: ['square', 'circle'] },
    layout: { control: 'inline-radio', options: ['inline', 'stacked'] },
    copyValue: { control: 'text' },
    onCopied: { control: false },
  },
  parameters: {
    medo: {
      figma: '763:174',
      subtitle: 'A sample of one color, alone or with its name and value, and a picker to choose one of a few colors.',
      usage: {
        when: [
          'To show which color something has: a theme, a label, a series in a legend.',
          'To show the colors of a palette or the value of a token.',
          'To let people copy the value of a color.',
          'To let people choose one of a few given colors, such as the color of a label: with a Color Swatch Picker.',
        ],
        whenNot: [
          'To let people enter any color at all: a picker offers only the colors you give it.',
          'As the only sign of a state, such as red for an error: use a Badge or an Alert, which say it in words.',
        ],
        do: [
          'Give the color a name people know beside the sample, such as “Brand”. Add the value where people work with it.',
          'Show the steps of one color family as stacked samples in a Grid.',
          'Show a token in Light and in Dark as two samples side by side, each in its theme.',
          'Give a token its name in `colorName` or `label`: a name cannot be made from a variable.',
          'Give a picker a label that says what the color is for, such as “Label color”.',
          'Use the smallest size only to show a color beside its name, such as in a Select of themes or in a legend. It is for display and is never pressed on its own.',
        ],
        dont: [
          'Let a sample alone carry a meaning. A color without a name says nothing to people who cannot tell it apart.',
          'Use the smallest size where people should press it. It has no area for a finger.',
          'Offer more colors in a picker than people take in at a glance. Up to twelve work well.',
        ],
      },
      a11y: {
        notes: [
          'A sample alone is a picture with a name. The name is made from the color in the language of the page, such as “dark cyan”, or is the one you give.',
          'Beside a name the sample is hidden from screen readers, so they read the name and the value once.',
          'The edge of the sample has a contrast of 3 : 1 or more against every content surface, also around white in Light and around black in Dark.',
          'A sample that copies is a button. Its name says what a press copies. After the copy screen readers hear “Copied”.',
          'The copy icon shows for the pointer and for the keyboard focus. It is white on a dark color and black on a light one, whichever reads better, so it has a contrast of 4.5 : 1 or more on every color.',
          'On touch screens a sample that copies has an area of 44 px for the finger.',
          'A picker is a list with one choice. Tab enters it once, on the chosen color. The arrow keys move between the colors, Enter or Space chooses.',
          'Each color of a picker has a name: the one you give, or one made from the color in the language of the page.',
          'A ring and a check mark the chosen color, so the choice does not depend on telling colors apart. The check is white or black, whichever reads better on the color.',
          'On touch screens each color of a picker has 44 px for the finger, and on a phone every color is 40 px.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then on with the next element.', 'A picture with the name of the color, such as “dark cyan”.'],
            ['Go to the section With its name and read the first sample.', '“Brand”, then “#005F54”. The sample itself is not read again.'],
            ['Go to the section Copying the value, move to the first button and press it.', 'A button with the name of the color and “copy #7F22FE”, then “Copied”.'],
            ['Go to the section Choosing a color and move into the list with Tab.', '“Label color”, a list, then “Violet”, selected, 1 of 6.'],
            ['Move on with the arrow key and press Space.', '“Orange”, not selected, then “selected”.'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-color-swatch', 'The sample with its texts.'],
          ['medo-color-swatch--{size}', '`xs`, `sm`, `md`, `lg`: the sample is 16, 24, 32 or 40 px.'],
          ['medo-color-swatch--square, medo-color-swatch--circle', 'Round corners or a circle.'],
          ['medo-color-swatch--stacked', 'The texts stand below a sample that fills its place.'],
          ['medo-color-swatch--none', 'No color: a surface with a slash.'],
          ['medo-color-swatch--copy', 'The swatch is a button that copies its value.'],
          ['medo-color-swatch__sample', 'The color. It takes its value from `--_color`.'],
          ['medo-color-swatch__text', 'Name and value; `medo-color-swatch__label` and `medo-color-swatch__value`.'],
          ['medo-color-swatch__icon, medo-color-swatch__action', 'The copy icon on the sample, or after the texts.'],
          ['medo-color-swatch--on-light', 'The color is a light ground: the icon on the sample is black, not white. On the swatch, or on the sample of a color in a picker.'],
          ['medo-color-swatch-picker', 'The list of colors to choose from. `--sm`, `--md`, `--lg` name the size of its colors.'],
          ['medo-color-swatch-picker__item', 'One color of the list, together with the classes of a swatch. React Aria sets `data-selected`, `data-hovered`, `data-focus-visible` and `data-disabled`.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Color Swatch shows one color. Alone it is a small picture with a name for screen readers. With `label` and `value` the texts stand beside it, in a line of text, a table or a legend. With `layout="stacked"` the sample fills its place and the texts stand below, as in a palette. It takes any CSS color, also a token variable. `allowsCopying` makes it a button that copies the value. Styles: `medo-color-swatch`.',
      },
    },
  },
} satisfies Meta<typeof ColorSwatch>;

export default meta;
type Story = StoryObj<typeof meta>;

const narrow = { inlineSize: 'var(--medo-size-width-xs)', maxInlineSize: '100%' };
const PRIMARY: [step: string, value: string][] = [
  ['50', '#F1F6F5'],
  ['100', '#E1ECEA'],
  ['200', '#C0D6D1'],
  ['300', '#96BBB3'],
  ['400', '#5D988D'],
  ['500', '#007265'],
  ['600', '#005F54'],
  ['700', '#004D44'],
  ['800', '#003B34'],
  ['900', '#002B25'],
  ['950', '#001612'],
];

export const Playground: Story = {};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Four sizes: 16 px to show a color beside its name, 24 px for lists and legends, 32 px as the usual size, 40 px for tables with room. The smallest size is for display only: it is never pressed on its own and has no place in a picker. A circle suits a round product, a square is the usual shape.' } } },
  render: () => (
    <Examples>
      <Example label="Square">
        <div style={row}>
          <ColorSwatch color="#005F54" size="xs" />
          <ColorSwatch color="#005F54" size="sm" />
          <ColorSwatch color="#005F54" size="md" />
          <ColorSwatch color="#005F54" size="lg" />
        </div>
      </Example>
      <Example label="Circle">
        <div style={row}>
          <ColorSwatch color="#005F54" shape="circle" size="xs" />
          <ColorSwatch color="#005F54" shape="circle" size="sm" />
          <ColorSwatch color="#005F54" shape="circle" size="md" />
          <ColorSwatch color="#005F54" shape="circle" size="lg" />
        </div>
      </Example>
    </Examples>
  ),
};

export const Kinds: Story = {
  name: 'What it shows',
  parameters: { docs: { description: { story: 'Every sample has an edge, so white stays visible on a white surface. A color with transparency shows a pattern behind it. A color without any opacity, such as `transparent`, shows as no color.' } } },
  render: () => (
    <Examples>
      <Example label="A color">
        <div style={row}>
          <ColorSwatch color="#005F54" />
          <ColorSwatch color="#7F22FE" />
          <ColorSwatch color="#F54900" />
          <ColorSwatch color="#0084D1" />
          <ColorSwatch color="#E60076" />
        </div>
      </Example>
      <Example label="Light and dark colors keep their edge">
        <div style={row}>
          <ColorSwatch color="#FFFFFF" />
          <ColorSwatch color="#F8FAFC" />
          <ColorSwatch color="#FEF9C2" />
          <ColorSwatch color="#0F172B" />
          <ColorSwatch color="#000000" />
        </div>
      </Example>
      <Example label="With transparency">
        <div style={row}>
          <ColorSwatch color="rgb(127 34 254 / 0.6)" />
          <ColorSwatch color="rgb(127 34 254 / 0.3)" />
          <ColorSwatch color="rgb(0 132 209 / 0.3)" shape="circle" />
        </div>
      </Example>
      <Example label="No color">
        <div style={row}>
          <ColorSwatch color="transparent" />
          <ColorSwatch color="transparent" shape="circle" />
          <ColorSwatch color="transparent" size="sm" label="None" />
        </div>
      </Example>
    </Examples>
  ),
};

export const WithText: Story = {
  name: 'With its name',
  parameters: { docs: { description: { story: 'The name tells people which color it is, the value is for those who work with it. Beside the sample for lists, tables and legends; below a sample that fills its place for a palette.' } } },
  render: () => (
    <Examples>
      <Example label="Name beside it">
        <div className="medo-stack medo-gap-inline">
          <ColorSwatch color="#005F54" size="sm" label="Brand" />
          <ColorSwatch color="#7F22FE" size="sm" label="Violet" />
          <ColorSwatch color="#F54900" size="sm" label="Orange" />
        </div>
      </Example>
      <Example label="Name and value beside it">
        <div className="medo-stack medo-gap-inline">
          <ColorSwatch color="#005F54" size="sm" label="Brand" value="#005F54" />
          <ColorSwatch color="#7F22FE" size="sm" label="Violet" value="#7F22FE" />
          <ColorSwatch color="#F54900" size="sm" label="Orange" value="#F54900" />
        </div>
      </Example>
      <Example label="A legend">
        <div style={row}>
          <ColorSwatch color="var(--medo-color-data-1)" size="xs" shape="circle" label="Direct" />
          <ColorSwatch color="var(--medo-color-data-2)" size="xs" shape="circle" label="Search" />
          <ColorSwatch color="var(--medo-color-data-3)" size="xs" shape="circle" label="Social" />
        </div>
      </Example>
      <Example label="Name and value below it">
        <Grid minItemSize="var(--medo-size-width-3xs)" gap="inline" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
          <ColorSwatch layout="stacked" color="#005F54" label="Brand" value="#005F54" />
          <ColorSwatch layout="stacked" color="#7F22FE" label="Violet" value="#7F22FE" />
          <ColorSwatch layout="stacked" color="#F54900" label="Orange" value="#F54900" />
        </Grid>
      </Example>
    </Examples>
  ),
};

export const Palette: Story = {
  name: 'A row of steps',
  parameters: { docs: { description: { story: 'The steps of one color family are stacked samples in a `Grid`. With less room the row breaks into several.' } } },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-3xs)" gap="inline">
      {PRIMARY.map(([step, value]) => (
        <ColorSwatch key={step} layout="stacked" color={`var(--medo-color-primary-${step})`} label={step} value={value} />
      ))}
    </Grid>
  ),
};

export const LightAndDark: Story = {
  name: 'A token in Light and Dark',
  parameters: { docs: { description: { story: 'A token has a value for each theme. Show both as a pair: each sample stands in an element with its theme, so it takes the value of that theme.' } } },
  render: () => (
    <div className="medo-stack medo-gap-inline">
      {['data-1', 'data-warning', 'text-secondary'].map((token) => (
        <div key={token} style={row}>
          <span style={{ display: 'inline-flex', gap: 'var(--medo-space-1)' }}>
            <span data-theme="light">
              <ColorSwatch color={`var(--medo-color-${token})`} colorName={`${token}, Light`} />
            </span>
            <span data-theme="dark">
              <ColorSwatch color={`var(--medo-color-${token})`} colorName={`${token}, Dark`} />
            </span>
          </span>
          <code className="medo-text-code-sm">{`color-${token}`}</code>
        </div>
      ))}
    </div>
  ),
};

export const Copying: Story = {
  name: 'Copying the value',
  parameters: { docs: { description: { story: 'With `allowsCopying` the swatch is a button. The pointer or the keyboard focus shows a copy icon, a press copies the value, and a check confirms it for two seconds. On a touch screen one tap copies. `copyValue` copies something else than the value shown, such as the CSS variable of a token.' } } },
  render: () => (
    <Examples>
      <Example label="On the sample">
        <div style={row}>
          <ColorSwatch allowsCopying color="#7F22FE" size="lg" />
          <ColorSwatch allowsCopying color="#F54900" />
          <ColorSwatch allowsCopying color="#FEF9C2" shape="circle" />
          <ColorSwatch allowsCopying color="#0F172B" size="sm" />
        </div>
      </Example>
      <Example label="On a sample that fills its place">
        <Grid minItemSize="var(--medo-size-width-3xs)" gap="inline" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
          <ColorSwatch allowsCopying layout="stacked" color="#005F54" label="Brand" value="#005F54" />
          <ColorSwatch allowsCopying layout="stacked" color="#7F22FE" label="Violet" value="#7F22FE" />
          <ColorSwatch allowsCopying layout="stacked" color="#F54900" label="Orange" value="#F54900" />
        </Grid>
      </Example>
      <Example label="Beside the name and the value">
        <div className="medo-stack medo-gap-inline" style={{ alignItems: 'start' }}>
          <ColorSwatch allowsCopying color="#7F22FE" size="sm" label="Violet" value="#7F22FE" />
          <ColorSwatch allowsCopying color="var(--medo-color-data-1)" size="xs" label="color-data-1" copyValue="var(--medo-color-data-1)" />
        </div>
      </Example>
    </Examples>
  ),
};

const THEMES: [id: string, name: string, color: string][] = [
  ['teal', 'Teal', '#005F54'],
  ['violet', 'Violet', '#7F22FE'],
  ['orange', 'Orange', '#F54900'],
  ['sky', 'Sky', '#0084D1'],
  ['pink', 'Pink', '#E60076'],
];

function ThemeSelect() {
  const [theme, setTheme] = useState('violet');
  const dot = (color: string) => <ColorSwatch color={color} size="xs" shape="circle" />;
  return (
    <div style={{ maxInlineSize: 'var(--medo-size-width-md)' }}>
      <Select label="Theme" value={theme} onChange={(key) => setTheme(String(key))} leadingIcon={dot(THEMES.find(([id]) => id === theme)![2])}>
        {THEMES.map(([id, name, color]) => (
          <Option key={id} id={id} icon={dot(color)}>
            {name}
          </Option>
        ))}
      </Select>
    </div>
  );
}

export const BesideAName: Story = {
  name: 'Beside a name in a Select',
  parameters: {
    docs: {
      description: {
        story:
          'The smallest sample shows the color of each option, and the chosen one in the field. Here it is decoration: the name says the color, the sample is hidden from screen readers, and a press goes to the option, not to the sample.',
      },
    },
  },
  render: () => <ThemeSelect />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('button', { name: /Theme/ });
    const sampleIn = (el: Element) => el.querySelector('.medo-color-swatch__sample')!;
    // The field shows the chosen color at 16 px, hidden from screen readers.
    await expect(Math.round(sampleIn(field).getBoundingClientRect().width)).toBe(16);
    await expect(getComputedStyle(sampleIn(field)).color).toBe('rgb(127, 34, 254)');
    await expect(sampleIn(field).closest('[aria-hidden="true"]')).not.toBeNull();
    // On a touch screen the Select opens the list of the system, which shows names only.
    if (canvasElement.querySelector('.medo-select__native')) return;
    await userEvent.click(field);
    const options = within(await within(document.body).findByRole('listbox')).getAllByRole('option');
    await overlaysSettled();
    // Every option is named by its text alone, and its sample is no control.
    await expect(options.map((option) => option.textContent?.trim())).toEqual(['Teal', 'Violet', 'Orange', 'Sky', 'Pink']);
    await expect(options.every((option) => sampleIn(option).closest('[aria-hidden="true"]') !== null && option.querySelector('button') === null)).toBe(true);
    await userEvent.click(options[2]);
    await waitFor(() => expect(getComputedStyle(sampleIn(canvas.getByRole('button', { name: /Theme/ }))).color).toBe('rgb(245, 73, 0)'));
  },
};

const LABEL_COLORS: [color: string, name: string][] = [
  ['#7F22FE', 'Violet'],
  ['#F54900', 'Orange'],
  ['#0084D1', 'Sky'],
  ['#E60076', 'Pink'],
  ['#009966', 'Emerald'],
  ['#FFDF20', 'Yellow'],
];
const labelColors = LABEL_COLORS.map(([color, name]) => <ColorSwatchPickerItem key={color} color={color} colorName={name} />);

export const Picker: Story = {
  name: 'Choosing a color',
  parameters: {
    docs: {
      description: {
        story:
          'A Color Swatch Picker offers a few given colors, and people choose one. A ring and a check mark the chosen color. `value` and `onChange` work with the `color` of the items, written the same way. A choice cannot be removed again, so offer `transparent` as an item where no color is a valid answer.',
      },
    },
  },
  render: () => (
    <ColorSwatchPicker label="Label color" description="Shows in lists and on the calendar." defaultValue="#7F22FE">
      {labelColors}
    </ColorSwatchPicker>
  ),
};

export const PickerSizes: Story = {
  name: 'Sizes and shapes of a picker',
  parameters: { docs: { description: { story: 'Three sizes: 24, 32 and 40 px. The smallest sample of 16 px is left out, because it is too small to press. On a phone every color is 40 px, whatever size is set.' } } },
  render: () => (
    <Examples>
      <Example label="Square: sm, md, lg">
        <div className="medo-stack medo-gap-group">
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <ColorSwatchPicker key={size} aria-label={`Label color, ${size}`} size={size} defaultValue="#0084D1">
              {labelColors}
            </ColorSwatchPicker>
          ))}
        </div>
      </Example>
      <Example label="Circle: sm, md, lg">
        <div className="medo-stack medo-gap-group">
          {(['sm', 'md', 'lg'] as const).map((size) => (
            <ColorSwatchPicker key={size} aria-label={`Label color, round, ${size}`} size={size} shape="circle" defaultValue="#0084D1">
              {labelColors}
            </ColorSwatchPicker>
          ))}
        </div>
      </Example>
    </Examples>
  ),
};

export const PickerKinds: Story = {
  name: 'Light colors, tokens and no color',
  parameters: {
    docs: {
      description: {
        story:
          'The check is white on a dark color and black on a light one, so it reads on every color. An item with `transparent` stands for no color: its slash makes room for the check. A token works too and needs its name in `colorName`.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="A light color is chosen">
        <ColorSwatchPicker aria-label="Note color" defaultValue="#FEF9C2">
          <ColorSwatchPickerItem color="transparent" />
          <ColorSwatchPickerItem color="#FFFFFF" colorName="White" />
          <ColorSwatchPickerItem color="#FEF9C2" colorName="Light yellow" />
          <ColorSwatchPickerItem color="#DBEAFE" colorName="Light blue" />
          <ColorSwatchPickerItem color="#0F172B" colorName="Night" />
        </ColorSwatchPicker>
      </Example>
      <Example label="No color is chosen">
        <ColorSwatchPicker aria-label="Highlight color" shape="circle" defaultValue="transparent">
          <ColorSwatchPickerItem color="transparent" />
          <ColorSwatchPickerItem color="#FFDF20" colorName="Yellow" />
          <ColorSwatchPickerItem color="#E60076" colorName="Pink" />
          <ColorSwatchPickerItem color="#0084D1" colorName="Sky" />
        </ColorSwatchPicker>
      </Example>
      <Example label="Tokens">
        <ColorSwatchPicker aria-label="Color of the series" defaultValue="var(--medo-color-data-3)">
          {[1, 2, 3, 4, 5].map((step) => (
            <ColorSwatchPickerItem key={step} color={`var(--medo-color-data-${step})`} colorName={`Data ${step}`} />
          ))}
        </ColorSwatchPicker>
      </Example>
    </Examples>
  ),
};

const pickerItem = (state: Record<string, string>, shape: 'square' | 'circle', color = '#005F54', ground = '') => (
  <div className={`medo-color-swatch medo-color-swatch--md medo-color-swatch--${shape} medo-color-swatch-picker__item`} {...state}>
    <span className={`medo-color-swatch__sample ${ground}`} style={{ '--_color': color } as React.CSSProperties}>
      <span className="medo-color-swatch__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
    </span>
  </div>
);

export const PickerStates: Story = {
  name: 'States of a color in a picker',
  parameters: { docs: { description: { story: 'The ring is gray under the pointer and takes the color of the text on the chosen color. The focus ring takes the place of the gray ring, and stands around the ring of a chosen color. A color that cannot be chosen is pale.' } } },
  render: () => (
    <StateGrid
      states={(
        [
          ['Default', {}],
          ['Hover', { 'data-hovered': '' }],
          ['Focus', { 'data-focus-visible': '' }],
          ['Chosen', { 'data-selected': '' }],
          ['Chosen and focus', { 'data-selected': '', 'data-focus-visible': '' }],
          ['Disabled', { 'data-disabled': '' }],
          ['Chosen and disabled', { 'data-selected': '', 'data-disabled': '' }],
        ] as [string, Record<string, string>][]
      ).map(([label, state]) => [
        label,
        <>
          {pickerItem(state, 'square')}
          {pickerItem(state, 'circle')}
          {pickerItem(state, 'square', '#FEF9C2', 'medo-color-swatch--on-light')}
        </>,
      ])}
    />
  ),
};

function NewLabel() {
  const [color, setColor] = useState('#009966');
  const [name, setName] = useState('Follow-up');
  return (
    <form style={stack} onSubmit={(event) => event.preventDefault()}>
      <TextField label="Name" value={name} onChange={setName} />
      <ColorSwatchPicker label="Color" name="color" shape="circle" value={color} onChange={setColor}>
        {labelColors}
      </ColorSwatchPicker>
      <ColorSwatch color={color} size="xs" shape="circle" label={name || 'New label'} />
      <div>
        <Button type="submit">Create label</Button>
      </div>
    </form>
  );
}

export const PickerInAForm: Story = {
  name: 'In a form',
  parameters: { docs: { description: { story: 'With `name` the picker sends the chosen color with the form. Here the app holds the value and shows the new label below the colors.' } } },
  render: () => <NewLabel />,
};

const hexOf = (color: string) => parseColor(color).toString('hex').toUpperCase();
/** The relative luminance and the contrast of two colors as WCAG 2.2 defines them. */
const luminance = (css: string) => {
  const color = parseColor(css).toFormat('rgb');
  const channel = (value: number) => ((value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channel(color.getChannelValue('red')) + 0.7152 * channel(color.getChannelValue('green')) + 0.0722 * channel(color.getChannelValue('blue'));
};
const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

export const Test: Story = {
  ...interactionTest,
  render: () => (
    <div className="medo-stack medo-gap-group">
      <div style={row} data-testid="sizes">
        <ColorSwatch color="#005F54" size="xs" />
        <ColorSwatch color="#005F54" size="sm" />
        <ColorSwatch color="#005F54" />
        <ColorSwatch color="#005F54" size="lg" />
        <ColorSwatch color="#005F54" shape="circle" colorName="Round" />
      </div>
      <div style={row}>
        <ColorSwatch color="var(--medo-color-data-1)" colorName="Data 1" />
        <ColorSwatch color="transparent" />
        <ColorSwatch color="rgb(127 34 254 / 0.5)" colorName="Half" />
        <span data-testid="named">
          <ColorSwatch color="#7F22FE" size="sm" label="Violet" value="#7F22FE" />
        </span>
        <I18nProvider locale="de-DE">
          <span data-testid="german">
            <ColorSwatch color="transparent" />
          </span>
        </I18nProvider>
      </div>
      <div style={narrow} data-testid="stacked">
        <ColorSwatch layout="stacked" color="#F54900" label="Orange" value="#F54900" />
      </div>
      <div style={row} data-testid="copy">
        <ColorSwatch allowsCopying color="#7F22FE" />
        <ColorSwatch allowsCopying color="var(--medo-color-data-1)" colorName="Data 1" />
        <ColorSwatch allowsCopying color="#F54900" size="sm" label="Orange" value="#F54900" />
        <ColorSwatch allowsCopying color="var(--medo-color-data-2)" size="xs" label="color-data-2" copyValue="var(--medo-color-data-2)" />
        <ColorSwatch allowsCopying color="#0084D1" size="xs" colorName="Too small" />
        <ColorSwatch allowsCopying color="#FEF9C2" colorName="Light yellow" />
        <ColorSwatch allowsCopying color="transparent" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const px = (el: Element, property: 'width' | 'height' = 'width') => Math.round(el.getBoundingClientRect()[property]);
    const sample = (el: Element) => el.querySelector('.medo-color-swatch__sample') ?? el;

    // Sizes and shapes.
    const sizes = within(canvas.getByTestId('sizes')).getAllByRole('img');
    await expect(sizes.map((el) => px(el))).toEqual([16, 24, 32, 40, 32]);
    await expect(sizes.map((el) => px(el, 'height'))).toEqual([16, 24, 32, 40, 32]);
    await expect(parseFloat(getComputedStyle(sizes[4]).borderTopLeftRadius)).toBeGreaterThanOrEqual(16);
    await expect(parseFloat(getComputedStyle(sizes[2]).borderTopLeftRadius)).toBeLessThan(16);
    // The edge is the token, on every sample.
    await expect(getComputedStyle(sizes[2]).borderTopColor).toBe(tokenColor('--medo-color-border-swatch'));
    // A pattern lies behind the color.
    await expect(getComputedStyle(canvas.getByRole('img', { name: 'Half' })).backgroundImage).toContain('conic-gradient');

    // Names: made from the color, given, or “no color” in the language of the page.
    const made = parseColor('#005F54').getColorName('en-US');
    await expect(made).not.toContain('#');
    await expect(sizes[0]).toHaveAccessibleName(made);
    await expect(canvas.getByRole('img', { name: 'Data 1' })).toBeVisible();
    const none = canvas.getByRole('img', { name: 'No color' });
    await expect(none.parentElement).toHaveClass('medo-color-swatch--none');
    await expect(within(canvas.getByTestId('german')).getByRole('img')).toHaveAccessibleName('Keine Farbe');
    // Beside its name the sample is no picture of its own.
    const named = canvas.getByTestId('named');
    await expect(within(named).queryByRole('img')).toBeNull();
    await expect(named).toHaveTextContent('Violet #7F22FE');

    // Stacked: the sample fills its place, the texts stand below.
    const stacked = canvas.getByTestId('stacked');
    await expect(px(sample(stacked))).toBe(px(stacked));
    await expect(px(sample(stacked), 'height')).toBe(64);
    await expect(stacked.querySelector('.medo-color-swatch__text')!.getBoundingClientRect().top).toBeGreaterThanOrEqual(sample(stacked).getBoundingClientRect().bottom);

    // Copying. The clipboard of the test browser is replaced, so the test does not depend on its permissions.
    const written: string[] = [];
    let fails = false;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => (fails ? Promise.reject(new Error('denied')) : void written.push(text)) } });
    try {
      const copy = within(canvas.getByTestId('copy'));
      const buttons = copy.getAllByRole('button');
      // The smallest sample alone is too small to press: it stays a picture.
      await expect(buttons).toHaveLength(6);
      await expect(copy.getByRole('img', { name: 'Too small' })).toBeVisible();
      const [plain, token, withName, variable, lightOne, noColor] = buttons;
      await expect(plain).toHaveAccessibleName(`${parseColor('#7F22FE').getColorName('en-US')}, copy #7F22FE`);
      await expect(withName).toHaveAccessibleName('Orange #F54900 , copy');
      await expect(variable).toHaveAccessibleName('color-data-2 , copy var(--medo-color-data-2)');
      await expect(token).toHaveAccessibleName('Data 1, copy');
      const iconOf = (button: Element) => button.querySelector('.medo-color-swatch__icon')!;
      await expect(getComputedStyle(iconOf(plain)).opacity).toBe('0');
      // The pointer shows the icon. It lies on the color itself, without a surface of its own: white on a dark
      // color, black on a light one, and with 4.5 : 1 or more on a token and on the surface behind no color.
      const grounds: [Element, string, string?][] = [
        [plain, '#7F22FE', '--medo-color-text-on-dark'],
        [lightOne, '#FEF9C2', '--medo-color-text-on-light'],
        [token, tokenColor('--medo-color-data-1')],
        [noColor, tokenColor('--medo-color-surface-default')],
      ];
      for (const [button, ground, expected] of grounds) {
        const icon = iconOf(button);
        await userEvent.hover(button);
        await waitFor(() => expect(getComputedStyle(icon).opacity).toBe('1'));
        await expect(getComputedStyle(icon).backgroundColor).toBe('rgba(0, 0, 0, 0)');
        if (expected) await expect(getComputedStyle(icon).color).toBe(tokenColor(expected));
        await expect(contrast(getComputedStyle(icon).color, ground)).toBeGreaterThanOrEqual(4.5);
        await userEvent.unhover(button);
      }
      await userEvent.hover(plain);
      // A press copies, a check and a message confirm it.
      await userEvent.click(plain);
      await waitFor(() => expect(written).toEqual(['#7F22FE']));
      await waitFor(() => expect(plain).toHaveAttribute('data-copied'));
      await expect(canvas.getAllByRole('status').some((status) => status.textContent?.trim() === 'Copied')).toBe(true);
      await userEvent.unhover(plain);
      // A token is copied as the value the browser resolved.
      await userEvent.click(token);
      await waitFor(() => expect(written.at(-1)).toBe(hexOf(tokenColor('--medo-color-data-1'))));
      // With a name the icon stands after the texts, and the keyboard copies too.
      await expect(withName.querySelector('.medo-color-swatch__icon')).toBeNull();
      const action = withName.querySelector('.medo-color-swatch__action')!;
      withName.focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(written.at(-1)).toBe('#F54900'));
      await waitFor(() => expect(getComputedStyle(action).opacity).toBe('1'));
      // Another text to copy than the value shown.
      await userEvent.click(variable);
      await waitFor(() => expect(written.at(-1)).toBe('var(--medo-color-data-2)'));
      // The check leaves after two seconds.
      await waitFor(() => expect(plain).not.toHaveAttribute('data-copied'), { timeout: 4000 });
      // A copy that fails says so and shows no check.
      fails = true;
      await userEvent.click(plain);
      await waitFor(() => expect(canvas.getAllByRole('status').some((status) => status.textContent?.startsWith('Could not copy'))).toBe(true));
      await expect(plain).not.toHaveAttribute('data-copied');
    } finally {
      delete (navigator as { clipboard?: unknown }).clipboard;
    }
  },
};

const picked = fn();

function HeldByTheApp() {
  const [color, setColor] = useState('#005F54');
  return (
    <div style={row} data-testid="held">
      <ColorSwatchPicker aria-label="Held by the app" value={color} onChange={setColor}>
        <ColorSwatchPickerItem color="#005F54" colorName="Brand" />
        <ColorSwatchPickerItem color="#F54900" colorName="Orange" />
      </ColorSwatchPicker>
      <Button variant="secondary" onPress={() => setColor('#F54900')}>
        Orange
      </Button>
    </div>
  );
}

export const PickerTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Picker',
  render: () => (
    <div className="medo-stack medo-gap-group">
      <form data-testid="form">
        <ColorSwatchPicker label="Label color" description="Shows in lists." name="color" defaultValue="#7F22FE" onChange={picked}>
          <ColorSwatchPickerItem color="#7F22FE" colorName="Violet" />
          <ColorSwatchPickerItem color="#FEF9C2" colorName="Light yellow" />
          <ColorSwatchPickerItem color="#F54900" />
          <ColorSwatchPickerItem color="#0084D1" colorName="Sky" isDisabled />
          <ColorSwatchPickerItem color="var(--medo-color-data-1)" colorName="Data 1" />
          <ColorSwatchPickerItem color="transparent" />
        </ColorSwatchPicker>
      </form>
      <div style={row}>
        <ColorSwatchPicker aria-label="Small" size="sm" defaultValue="#005F54">
          <ColorSwatchPickerItem color="#005F54" />
          <ColorSwatchPickerItem color="#F54900" />
        </ColorSwatchPicker>
        <ColorSwatchPicker aria-label="Large and round" size="lg" shape="circle" defaultValue="#005F54">
          <ColorSwatchPickerItem color="#005F54" />
          <ColorSwatchPickerItem color="#F54900" />
        </ColorSwatchPicker>
        <form data-testid="off">
          <ColorSwatchPicker aria-label="Switched off" name="off" isDisabled defaultValue="#005F54">
            <ColorSwatchPickerItem color="#005F54" />
            <ColorSwatchPickerItem color="#F54900" />
          </ColorSwatchPicker>
        </form>
        <I18nProvider locale="de-DE">
          <ColorSwatchPicker aria-label="Farbe">
            <ColorSwatchPickerItem color="transparent" />
            <ColorSwatchPickerItem color="#005F54" colorName="Marke" />
          </ColorSwatchPicker>
        </I18nProvider>
      </div>
      <HeldByTheApp />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    picked.mockClear();
    const px = (el: Element) => Math.round(el.getBoundingClientRect().width);
    const sampleOf = (el: Element) => el.querySelector('.medo-color-swatch__sample')!;
    const checkOf = (el: Element) => el.querySelector('.medo-color-swatch__icon')!;
    const ring = (el: Element) => getComputedStyle(el, '::after');
    const clear = 'rgba(0, 0, 0, 0)';
    const form = canvas.getByTestId('form') as HTMLFormElement;
    const chosenInForm = () => new FormData(form).get('color');

    // A list with one choice, named by its label and described by the text below it.
    const list = canvas.getByRole('listbox', { name: 'Label color' });
    await expect(list).toHaveAccessibleDescription('Shows in lists.');
    const options = within(list).getAllByRole('option');
    const [violet, yellow, orange, sky, token, none] = options;
    // Every color has a name: the given one, one made from the color, or “no color”.
    await expect(options.map((option) => option.getAttribute('aria-label'))).toEqual(['Violet', 'Light yellow', orange.getAttribute('aria-label'), 'Sky', 'Data 1', 'No color']);
    await expect(orange.getAttribute('aria-label')).toMatch(/orange/i);
    await expect(within(canvas.getByRole('listbox', { name: 'Farbe' })).getAllByRole('option')[0]).toHaveAccessibleName('Keine Farbe');

    // The color from the start is chosen: a ring in the color of the text, 2 px wide and 2 px away, and a check.
    await expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false', 'false', 'false', 'false']);
    await expect(ring(violet).borderTopColor).toBe(tokenColor('--medo-color-text-primary'));
    await expect(ring(violet).borderTopWidth).toBe('2px');
    await expect(ring(violet).top).toBe('-4px');
    await expect(ring(yellow).borderTopColor).toBe(clear);
    await expect(getComputedStyle(checkOf(violet)).opacity).toBe('1');
    await expect(getComputedStyle(checkOf(yellow)).opacity).toBe('0');
    await expect(getComputedStyle(checkOf(violet)).color).toBe(tokenColor('--medo-color-text-on-dark'));
    await expect(getComputedStyle(checkOf(violet)).backgroundColor).toBe(clear);
    await expect(chosenInForm()).toBe('#7F22FE');

    // Sizes: 32 px as the usual one, 24 and 40 px, and 12 px between two colors.
    await expect(px(sampleOf(violet))).toBe(32);
    await expect(Math.round(yellow.getBoundingClientRect().left - violet.getBoundingClientRect().right)).toBe(12);
    const small = within(canvas.getByRole('listbox', { name: 'Small' })).getAllByRole('option');
    const large = within(canvas.getByRole('listbox', { name: 'Large and round' })).getAllByRole('option');
    await expect(px(sampleOf(small[0]))).toBe(24);
    await expect(px(sampleOf(large[0]))).toBe(40);
    await expect(parseFloat(getComputedStyle(sampleOf(large[0])).borderTopLeftRadius)).toBeGreaterThanOrEqual(20);
    // The check grows with the largest color.
    await expect(px(checkOf(large[0]).querySelector('svg')!)).toBe(20);
    await expect(px(checkOf(violet).querySelector('svg')!)).toBe(16);

    // Keyboard: Tab enters on the chosen color, the arrow keys move without choosing, Space chooses.
    await userEvent.tab();
    await expect(violet).toHaveFocus();
    await waitFor(() => expect(violet).toHaveAttribute('data-focus-visible'));
    // The focus ring stands around the ring of the chosen color.
    await expect(getComputedStyle(violet).outlineColor).toBe(tokenColor('--medo-color-focus-ring'));
    await expect(getComputedStyle(violet).outlineOffset).toBe('6px');
    await userEvent.keyboard('{ArrowRight}');
    await expect(yellow).toHaveFocus();
    await expect(yellow).toHaveAttribute('aria-selected', 'false');
    await expect(getComputedStyle(yellow).outlineOffset).toBe('2px');
    await expect(picked).not.toHaveBeenCalled();
    await userEvent.keyboard(' ');
    await expect(yellow).toHaveAttribute('aria-selected', 'true');
    await expect(violet).toHaveAttribute('aria-selected', 'false');
    // The app hears the color as it was written, and so does the form.
    await expect(picked).toHaveBeenLastCalledWith('#FEF9C2');
    await expect(chosenInForm()).toBe('#FEF9C2');
    // On a light color the check is black.
    await expect(getComputedStyle(checkOf(yellow)).color).toBe(tokenColor('--medo-color-text-on-light'));
    await expect(contrast(getComputedStyle(checkOf(yellow)).color, '#FEF9C2')).toBeGreaterThanOrEqual(4.5);
    // A choice cannot be removed again.
    await userEvent.keyboard(' ');
    await expect(yellow).toHaveAttribute('aria-selected', 'true');
    await expect(picked).toHaveBeenCalledTimes(1);

    // A color that cannot be chosen is pale, and the arrow keys and a press pass it by.
    await expect(sky).toHaveAttribute('aria-disabled', 'true');
    await expect(getComputedStyle(sampleOf(sky)).opacity).toBe('0.4');
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    await expect(token).toHaveFocus();
    await userEvent.click(sky);
    await expect(yellow).toHaveAttribute('aria-selected', 'true');

    // A token is chosen by its variable. Only the browser knows its color, and the check still reads on it.
    await userEvent.click(token);
    await expect(picked).toHaveBeenLastCalledWith('var(--medo-color-data-1)');
    // The colors are read before the waiting: reading a token adds an element to the page, which would start the wait anew.
    const [tokenValue, surface] = [tokenColor('--medo-color-data-1'), tokenColor('--medo-color-surface-default')];
    await waitFor(() => expect(contrast(getComputedStyle(checkOf(token)).color, tokenValue)).toBeGreaterThanOrEqual(4.5));
    // No color: the check reads on the surface, and the slash makes room for it.
    await userEvent.click(none);
    await expect(picked).toHaveBeenLastCalledWith('transparent');
    await expect(chosenInForm()).toBe('transparent');
    await waitFor(() => expect(contrast(getComputedStyle(checkOf(none)).color, surface)).toBeGreaterThanOrEqual(4.5));
    await expect(getComputedStyle(sampleOf(none)).backgroundImage).toContain('radial-gradient');
    await expect(getComputedStyle(sampleOf(sky)).backgroundImage).not.toContain('radial-gradient');

    // The pointer shows a gray ring on a color that is not chosen.
    await userEvent.hover(orange);
    const gray = tokenColor('--medo-color-border-strong');
    await waitFor(() => expect(ring(orange).borderTopColor).toBe(gray));
    await userEvent.unhover(orange);

    // A picker that is switched off: nothing can be chosen, and the form does not get it.
    const off = within(canvas.getByRole('listbox', { name: 'Switched off' })).getAllByRole('option');
    await expect(off.map((option) => option.getAttribute('aria-disabled'))).toEqual(['true', 'true']);
    await userEvent.click(off[1]);
    await expect(off[0]).toHaveAttribute('aria-selected', 'true');
    await expect(ring(off[0]).borderTopColor).toBe(tokenColor('--medo-color-border-default'));
    await expect(new FormData(canvas.getByTestId('off') as HTMLFormElement).has('off')).toBe(false);

    // The app holds the value: the picker follows it, from a press and from outside.
    const held = within(canvas.getByTestId('held'));
    const [brand, heldOrange] = held.getAllByRole('option');
    await expect(brand).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(held.getByRole('button', { name: 'Orange' }));
    await waitFor(() => expect(heldOrange).toHaveAttribute('aria-selected', 'true'));
    await userEvent.click(brand);
    await waitFor(() => expect(brand).toHaveAttribute('aria-selected', 'true'));
  },
};
