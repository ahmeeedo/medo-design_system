import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { I18nProvider, parseColor } from 'react-aria-components';
import { ColorSwatch } from './ColorSwatch';
import { Grid } from '../layout/Layout';
import { Example, Examples, interactionTest, row, tokenColor } from '../story-helpers';

// lint-tokens-disable: the colors in this file are what the samples show, not colors of the UI.
const meta = {
  title: 'Components/Data display/Color swatch',
  component: ColorSwatch,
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
      subtitle: 'A sample of one color, alone or with its name and value.',
      usage: {
        when: [
          'To show which color something has: a theme, a label, a series in a legend.',
          'To show the colors of a palette or the value of a token.',
          'To let people copy the value of a color.',
        ],
        whenNot: [
          'To let people choose one of a few colors: use a Color Swatch Picker.',
          'As the only sign of a state, such as red for an error: use a Badge or an Alert, which say it in words.',
        ],
        do: [
          'Give the color a name people know beside the sample, such as “Brand”. Add the value where people work with it.',
          'Show the steps of one color family as stacked samples in a Grid.',
          'Show a token in Light and in Dark as two samples side by side, each in its theme.',
          'Give a token its name in `colorName` or `label`: a name cannot be made from a variable.',
        ],
        dont: ['Let a sample alone carry a meaning. A color without a name says nothing to people who cannot tell it apart.', 'Use the smallest size where people should press it.'],
      },
      a11y: {
        notes: [
          'A sample alone is a picture with a name. The name is made from the color in the language of the page, such as “dark cyan”, or is the one you give.',
          'Beside a name the sample is hidden from screen readers, so they read the name and the value once.',
          'The edge of the sample has a contrast of 3 : 1 or more against every content surface, also around white in Light and around black in Dark.',
          'A sample that copies is a button. Its name says what a press copies. After the copy screen readers hear “Copied”.',
          'The copy icon shows for the pointer and for the keyboard focus. It is white on a dark color and black on a light one, whichever reads better, so it has a contrast of 4.5 : 1 or more on every color.',
          'On touch screens a sample that copies has an area of 44 px for the finger.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then on with the next element.', 'A picture with the name of the color, such as “dark cyan”.'],
            ['Go to the section With its name and read the first sample.', '“Brand”, then “#005F54”. The sample itself is not read again.'],
            ['Go to the section Copying the value, move to the first button and press it.', 'A button with the name of the color and “copy #7F22FE”, then “Copied”.'],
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
          ['medo-color-swatch--on-light', 'The color is a light ground: the icon on the sample is black, not white.'],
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
  parameters: { docs: { description: { story: 'Four sizes: 16 px for a line of text, 24 px for lists and legends, 32 px as the usual size, 40 px for tables with room. A circle suits a round product, a square is the usual shape.' } } },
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

const hexOf = (color: string) => parseColor(color).toString('hex').toUpperCase();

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
      const luminance = (css: string) => {
        const color = parseColor(css).toFormat('rgb');
        const channel = (value: number) => ((value /= 255) <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
        return 0.2126 * channel(color.getChannelValue('red')) + 0.7152 * channel(color.getChannelValue('green')) + 0.0722 * channel(color.getChannelValue('blue'));
      };
      const contrast = (a: string, b: string) => {
        const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (high + 0.05) / (low + 0.05);
      };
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
