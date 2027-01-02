import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { parseColor } from 'react-aria-components';
import { ColorField } from './ColorField';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { FieldErrors, Form } from '../form/Form';
import { Example, Examples, afterPending, interactionTest, overlaysSettled, resizeViewport, stack, transitionsEnded } from '../story-helpers';

// lint-tokens-disable: the colors in this file are the values people enter, not colors of the UI.
const BRAND = [
  { color: '#005F54', colorName: 'Brand' },
  { color: '#7139BF', colorName: 'Violet' },
  { color: '#0B6BCB', colorName: 'Blue' },
  { color: '#009966', colorName: 'Green' },
  { color: '#E17100', colorName: 'Orange' },
  { color: '#C10007', colorName: 'Red' },
];

const onChange = fn();

/** The width of a field in a form, so an example does not stretch across the page. */
const fieldWidth: CSSProperties = { maxInlineSize: 'var(--medo-size-width-xl)' };

const meta = {
  title: 'Components/Forms/Color Field',
  component: ColorField,
  tags: ['autodocs', 'status:beta'],
  args: {
    label: 'Theme color',
    description: 'Used for buttons and links.',
    defaultValue: '#7139BF',
    size: 'md',
    allowsTransparency: false,
    overlay: 'auto',
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    onChange,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    defaultValue: { control: 'text' },
    value: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    overlay: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'] },
    swatches: { control: false },
    swatchesLabel: { control: 'text' },
    onChange: { control: false },
  },
  parameters: {
    medo: {
      figma: '796:595',
      subtitle: 'A field for any color: people type the value or choose the color by eye in a panel.',
      usage: {
        when: ['To let people set any color, such as the color of a theme or of a chart.', 'Where people know the value and want to type or paste it, and where they want to find a color by eye.'],
        whenNot: [
          'To choose one of a few given colors: use a Color Swatch Picker.',
          'To show a color that cannot be changed: use a Color Swatch.',
          'For a color with a fixed meaning, such as red for an error: do not let people change it.',
        ],
        do: [
          'Give the field a label that says what the color is for, such as “Theme color”.',
          'Offer the colors people use most in the panel, such as the colors of a brand, with `swatches`.',
          'Allow transparency only where the product can show it, such as for an overlay.',
          'Check a color that carries text against its background, and say so beside the field when the contrast is too low.',
        ],
        dont: ['Ask for a color without saying where it shows.', 'Offer more colors in the panel than people take in at a glance. Up to twelve work well.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Theme color, edit, #7139BF” and “Used for buttons and links.”'],
            ['Go to the next element and activate it.', '“Choose a color, button”, then a dialog “Theme color” opens.'],
            ['Move through the dialog with Tab.', '“Color picker, 2D slider” with the saturation and the brightness in words, “Hue, slider”, the formats “Hex, RGB, HSL”, then the field “Hex”.'],
            ['Go to “Hue” and press the right arrow key.', 'The new hue, such as “266°, purple”. The value in the field changes with it.'],
            ['Choose “RGB” and go on with Tab.', '“R Red, 113”, “G Green, 57” and “B Blue, 191”.'],
            ['Press Escape.', 'The dialog closes and “Choose a color, button” has the focus again.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the field, then to the button that opens the panel. In the panel: from part to part.'],
          ['Enter', 'In the field: takes the typed value. On the button: opens the panel.'],
          ['Arrow keys', 'On the area and the sliders: change the color in small steps. With Shift, Page Up or Page Down in larger steps.'],
          ['Home, End', 'On a slider: the first and the last value.'],
          ['Escape', 'Closes the panel. The focus goes back to the button.'],
        ],
        notes: [
          'The field is a text field. People who cannot use the area or the sliders type the value, also as `rgb()` or `hsl()`.',
          'The sample before the value is decoration. The value names the color.',
          'The area and the sliders are sliders with a name and a value in words, such as “vibrant purple”.',
          'The thumbs have a white ring and a dark edge, so they show on every color, and an area of 44 px for the pointer and the finger.',
          'A field of the panel shows a letter, such as R. Screen readers also hear the name of the part, such as “R Red”.',
          'A value that is no color stays in the field. A message below says how to enter one.',
          'On a phone the panel is a Bottom Sheet that stays open until “Done” or the close button, so a tap beside it does not lose the color.',
        ],
      },
      styling: {
        classes: [
          ['medo-color-field', 'The field with label, input and helper text. The input is a `medo-input`.'],
          ['medo-color-field__sample', 'The Color Swatch before the value.'],
          ['medo-color-popover, medo-color-sheet', 'The Popover on a computer and the Bottom Sheet on a phone.'],
          ['medo-color-panel', 'The panel. `medo-color-panel--lg` in a Bottom Sheet: larger thumbs.'],
          ['medo-color-area', 'The area for saturation and brightness.'],
          ['medo-color-slider, medo-color-slider__track', 'A slider for the hue; `medo-color-slider--alpha` for the transparency.'],
          ['medo-color-thumb', 'The thumb of the area and of a slider. React Aria sets `data-dragging`, `data-focus-visible` and `data-disabled`.'],
          ['medo-color-panel__value', 'The fields for Hex, RGB or HSL.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Color Field holds one color as a hex value. People type or paste the value, also as `rgb()` or `hsl()` or as a line of CSS such as `color: #112233;`, and the field turns it into hex when they leave it. The button at the end opens a panel to choose the color by eye: an area for saturation and brightness, a slider for the hue, and the value as Hex, RGB or HSL. On a computer the panel is a Popover and the color applies while it is chosen. On a phone it is a Bottom Sheet that closes with “Done”. Built on React Aria `ColorArea` and `ColorSlider` and on the Text Field, Number Field, Toggle Button Group and Color Swatch Picker of med.o.',
      },
    },
  },
  render: (args) => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <ColorField key={String(args.defaultValue)} {...args} />
    </div>
  ),
} satisfies Meta<typeof ColorField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Three sizes, as the Text Field: 32, 40 and 48 px. On a phone the field is always 48 px.' } } },
  render: () => (
    <div style={stack}>
      <ColorField label="Small" size="sm" defaultValue="#005F54" />
      <ColorField label="Medium" size="md" defaultValue="#005F54" />
      <ColorField label="Large" size="lg" defaultValue="#005F54" />
    </div>
  ),
};

export const States: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'An empty field shows the sample for no color. A value that is no color stays in the field with a message. A field that is disabled cannot be used; a read-only field shows its value without the button, and the value can be copied.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="Empty" style={fieldWidth}>
        <ColorField label="Accent color" placeholder="#000000" />
      </Example>
      <Example label="Error" style={fieldWidth}>
        <ColorField label="Accent color" defaultValue="#7139BF" isInvalid errorMessage="Choose a darker color. White text on it has a contrast of 2.1 : 1." />
      </Example>
      <Example label="Disabled" style={fieldWidth}>
        <ColorField label="Accent color" defaultValue="#7139BF" isDisabled />
      </Example>
      <Example label="Read-only" style={fieldWidth}>
        <ColorField label="Accent color" defaultValue="#7139BF" isReadOnly />
      </Example>
    </Examples>
  ),
};

export const Transparency: Story = {
  name: 'With transparency',
  parameters: {
    docs: {
      description: {
        story:
          'With `allowsTransparency` the panel has a second slider and a field “A” from 0 to 100. The value then has two more digits. Without it the field takes a see-through color as a solid one.',
      },
    },
  },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <ColorField label="Overlay color" allowsTransparency defaultValue="#1D293D80" />
    </div>
  ),
};

export const Swatches: Story = {
  name: 'With colors to pick from',
  parameters: {
    docs: {
      description: {
        story:
          'With `swatches` the panel offers colors below the fields, such as the colors of a brand. `swatchesLabel` says what they are. A name for each color helps people who use a screen reader.',
      },
    },
  },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <ColorField label="Theme color" defaultValue="#7139BF" swatches={BRAND} swatchesLabel="Brand colors" />
    </div>
  ),
};

/** The relative luminance and the contrast of two colors as WCAG 2.2 defines them. */
const luminance = (css: string) => {
  const rgb = parseColor(css).toFormat('rgb');
  const [r, g, b] = (['red', 'green', 'blue'] as const).map((channel) => rgb.getChannelValue(channel) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

function ContrastCheck() {
  const [text, setText] = useState('#7139BF');
  const [background, setBackground] = useState('#FFFFFF');
  const ratio = text && background ? contrast(text, background) : null;
  return (
    <div style={stack}>
      <ColorField label="Text color" value={text} onChange={setText} swatches={BRAND} swatchesLabel="Brand colors" />
      <ColorField label="Background color" value={background} onChange={setBackground} />
      {ratio !== null && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--medo-space-3)', flexWrap: 'wrap' }}>
          <span
            style={{
              padding: 'var(--medo-space-2) var(--medo-space-3)',
              borderRadius: 'var(--medo-radius-md)',
              border: 'var(--medo-border-width-thin) solid var(--medo-color-border-swatch)',
              color: text,
              backgroundColor: background,
              font: 'var(--medo-typography-body-md)',
            }}
          >
            The quick brown fox
          </span>
          <Badge tone={ratio >= 4.5 ? 'success' : 'danger'}>{`${ratio.toFixed(1)} : 1, ${ratio >= 4.5 ? 'passes AA' : 'too low for text'}`}</Badge>
        </div>
      )}
    </div>
  );
}

export const InUse: Story = {
  name: 'In a contrast check',
  parameters: {
    docs: {
      description: { story: 'Two fields hold the colors of a text and its background. The app keeps both values, shows the text in them and says in words whether the contrast is enough.' },
      source: { code: `const [text, setText] = useState('#7139BF');\n\n<ColorField label="Text color" value={text} onChange={setText} swatches={brandColors} swatchesLabel="Brand colors" />` },
    },
  },
  render: () => <ContrastCheck />,
};

/* ---------- Tests ---------- */

const body = () => within(document.body);
const field = (canvas: ReturnType<typeof within>, name = 'Theme color') => canvas.getByRole('textbox', { name }) as HTMLInputElement;
const openPanel = async (canvas: ReturnType<typeof within>, userEvent: { click: (element: Element) => Promise<void> }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Choose a color' }));
  const dialog = await body().findByRole('dialog');
  await overlaysSettled();
  return within(dialog);
};

export const Test: Story = {
  ...interactionTest,
  name: 'Interaction test: typing',
  tags: ['!autodocs'],
  args: { description: undefined, overlay: 'popover' },
  play: async ({ canvas, canvasElement, userEvent, args, step }) => {
    const input = field(canvas);
    const sample = () => getComputedStyle(canvasElement.querySelector('.medo-color-field__sample .medo-color-swatch__sample')!).color;

    await step('the field shows the value and the sample is decoration', async () => {
      await expect(input).toHaveValue('#7139BF');
      await expect(canvasElement.querySelector('.medo-color-field__sample')).toHaveAttribute('aria-hidden', 'true');
      await expect(parseColor(sample()).toString('hex')).toBe('#7139BF');
    });

    await step('a whole color applies while it is typed; a part of one waits and gets no message', async () => {
      await userEvent.clear(input);
      await expect(args.onChange).toHaveBeenLastCalledWith('');
      await userEvent.type(input, '#0b6b');
      await expect(input).toHaveValue('#0b6b');
      // Four digits can be a short color or the start of a longer one: nothing applies while people type.
      await expect(args.onChange).toHaveBeenLastCalledWith('');
      await userEvent.type(input, 'c');
      // Five digits are no color: the last color stays and nothing is reported as wrong.
      await expect(input).not.toHaveAttribute('aria-invalid');
      await userEvent.type(input, 'b');
      await expect(args.onChange).toHaveBeenLastCalledWith('#0B6BCB');
      // The text stays as typed until the field is left; then it shows the value.
      await expect(input).toHaveValue('#0b6bcb');
      await userEvent.tab();
      await expect(input).toHaveValue('#0B6BCB');
      await expect(parseColor(sample()).toString('hex')).toBe('#0B6BCB');
    });

    await step('three digits count when the field is left, or with Enter', async () => {
      for (const [text, done, value] of [
        ['#123', '{Tab}', '#112233'],
        ['0b6', '{Enter}', '#00BB66'],
      ]) {
        await userEvent.clear(input);
        await userEvent.type(input, text);
        await expect(args.onChange).toHaveBeenLastCalledWith('');
        await userEvent.keyboard(done);
        await expect(args.onChange).toHaveBeenLastCalledWith(value);
        await expect(input).toHaveValue(value);
      }
    });

    await step('a value that is no color stays, with a message that says how to enter one', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, 'violet-ish');
      await expect(input).not.toHaveAttribute('aria-invalid');
      await userEvent.tab();
      await expect(input).toHaveValue('violet-ish');
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(input).toHaveAccessibleDescription('Enter a color as a hex value, such as #1A2B3C.');
      // The color of the field is still the last one that was a color: none, as the field was emptied.
      await expect(args.onChange).toHaveBeenLastCalledWith('');
      // The message goes as soon as the text is a color again.
      await userEvent.clear(input);
      await userEvent.type(input, '009966{Enter}');
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
      await expect(input).toHaveValue('#009966');
      await expect(args.onChange).toHaveBeenLastCalledWith('#009966');
    });

    await step('rgb() and hsl() are taken as CSS writes them, also as a line that was copied', async () => {
      for (const [text, value] of [
        ['rgb(113 57 191)', '#7139BF'],
        ['rgb(0 153 102 / 50%)', '#009966'],
        ['rgba(113, 57, 191, .5)', '#7139BF'],
        ['rgb(0% 60% 40%)', '#009966'],
        ['hsl(210 100% 50%)', '#0080FF'],
        ['hsl(120deg 100% 50% / 0.5)', '#00FF00'],
        ['color: #112233;', '#112233'],
        ['background-color: rgb(113 57 191);', '#7139BF'],
        ['--brand: #0b6;', '#00BB66'],
      ]) {
        await userEvent.clear(input);
        await userEvent.paste(text);
        await userEvent.tab();
        await expect(input).toHaveValue(value);
        await expect(input).not.toHaveAttribute('aria-invalid');
      }
      for (const text of ['rgb(113 57)', 'hsl()', 'color:', 'rgb(1 2 x)']) {
        await userEvent.clear(input);
        await userEvent.paste(text);
        await userEvent.tab();
        await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      }
    });

    await step('rgb() with commas is taken too; transparency is dropped unless it is allowed', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, 'rgb(113, 57, 191)');
      await userEvent.tab();
      await expect(input).toHaveValue('#7139BF');
      await userEvent.clear(input);
      await userEvent.type(input, '#1D293D80');
      await userEvent.tab();
      await expect(input).toHaveValue('#1D293D');
      await expect(args.onChange).toHaveBeenLastCalledWith('#1D293D');
      // The sample shows the solid color too.
      await expect(parseColor(sample()).getChannelValue('alpha')).toBe(1);
    });
  },
};

export const PanelTest: Story = {
  ...interactionTest,
  name: 'Interaction test: panel',
  tags: ['!autodocs'],
  args: { description: undefined, overlay: 'popover', swatches: BRAND, swatchesLabel: 'Brand colors' },
  play: async ({ canvas, userEvent, args, step }) => {
    const input = field(canvas);
    const panel = await openPanel(canvas, userEvent);
    const hue = () => panel.getByRole('slider', { name: 'Hue' }) as HTMLInputElement;

    await step('the panel is a dialog with the name of the field, below it, and starts with the color of the field', async () => {
      await expect(body().getByRole('dialog')).toHaveAccessibleName('Theme color');
      // The popover grows into its place: measure when it stands.
      await transitionsEnded(document.querySelector('.medo-color-popover')!);
      const popover = document.querySelector('.medo-color-popover')!.getBoundingClientRect();
      const box = input.closest('.medo-input')!.getBoundingClientRect();
      await expect(popover.top).toBeGreaterThanOrEqual(box.bottom);
      // It starts where the field starts, and keeps 16 px to the edge of the window.
      await expect(Math.abs(popover.left - Math.max(box.left, 16))).toBeLessThan(2);
      await expect(Math.round(Number(hue().value))).toBe(265);
      await expect(panel.getByRole('textbox', { name: 'Hex' })).toHaveValue('#7139BF');
      // The area is one slider in two directions: saturation across, brightness up and down.
      await expect(panel.getByRole('slider', { name: 'Color picker' })).toHaveAttribute('aria-roledescription', '2D slider');
      // No transparency unless it is allowed.
      await expect(panel.queryByRole('slider', { name: 'Alpha' })).toBeNull();
    });

    await step('the color applies while it is chosen: the arrow keys on the hue change the field', async () => {
      hue().focus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(Math.round(Number(hue().value))).toBe(266);
      await waitFor(() => expect(input.value).not.toBe('#7139BF'));
      await expect(args.onChange).toHaveBeenLastCalledWith(input.value);
      await expect(panel.getByRole('textbox', { name: 'Hex' })).toHaveValue(input.value);
    });

    await step('the hue stays when the color is black, where a hex value has none', async () => {
      const area = panel.getByRole('slider', { name: 'Color picker' }) as HTMLInputElement;
      area.focus();
      // Page Down makes the color darker in large steps, down to black.
      await userEvent.keyboard('{PageDown>12/}');
      await waitFor(() => expect(input).toHaveValue('#000000'));
      await expect(Math.round(Number(hue().value))).toBe(266);
      await userEvent.keyboard('{PageUp>12/}');
      await waitFor(() => expect(input.value).not.toBe('#000000'));
      await expect(Math.round(Number(hue().value))).toBe(266);
    });

    await step('RGB and HSL show one field for each part, named for screen readers', async () => {
      await userEvent.click(panel.getByRole('radio', { name: 'RGB' }));
      const red = panel.getByRole('textbox', { name: 'R Red' });
      await expect(panel.getByRole('textbox', { name: 'G Green' })).toBeInTheDocument();
      await expect(panel.getByRole('textbox', { name: 'B Blue' })).toBeInTheDocument();
      await userEvent.clear(red);
      await userEvent.type(red, '255{Enter}');
      await waitFor(() => expect(input.value.startsWith('#FF')).toBe(true));
      // A part cannot leave its range.
      await userEvent.clear(red);
      await userEvent.type(red, '999{Enter}');
      await waitFor(() => expect(red).toHaveValue('255'));
      await userEvent.click(panel.getByRole('radio', { name: 'HSL' }));
      const lightness = panel.getByRole('textbox', { name: 'L Lightness' });
      await expect(panel.getByRole('textbox', { name: 'H Hue' })).toBeInTheDocument();
      await userEvent.clear(lightness);
      await userEvent.type(lightness, '100{Enter}');
      await waitFor(() => expect(input).toHaveValue('#FFFFFF'));
    });

    await step('the hex field of the panel takes a typed color', async () => {
      await userEvent.click(panel.getByRole('radio', { name: 'Hex' }));
      const hex = panel.getByRole('textbox', { name: 'Hex' });
      await userEvent.clear(hex);
      await userEvent.type(hex, '#0b6bcb');
      await waitFor(() => expect(input).toHaveValue('#0B6BCB'));
      await userEvent.tab();
      await expect(hex).toHaveValue('#0B6BCB');
      // Three digits wait here as well.
      await userEvent.clear(hex);
      await userEvent.type(hex, '#123');
      await expect(input).toHaveValue('#0B6BCB');
      await userEvent.tab();
      await expect(input).toHaveValue('#112233');
    });

    await step('a color at the edge of the area brings no scrollbars: its thumb has room inside the scrolling box', async () => {
      // Full saturation puts the thumb on the right edge, where half of it reaches out of the panel.
      const hex = panel.getByRole('textbox', { name: 'Hex' });
      await userEvent.clear(hex);
      await userEvent.type(hex, '#ff0000');
      await waitFor(() => expect(input).toHaveValue('#FF0000'));
      const scroller = document.querySelector('.medo-color-popover .medo-popover__body')!;
      await expect(scroller.scrollWidth).toBe(scroller.clientWidth);
      await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
      // A thumb that is dragged is a fifth larger; that fits as well.
      const thumb = document.querySelector<HTMLElement>('.medo-color-area .medo-color-thumb')!;
      const box = scroller.getBoundingClientRect();
      const reach = thumb.getBoundingClientRect().right + thumb.offsetWidth * 0.1;
      await expect(reach).toBeLessThanOrEqual(box.right);
    });

    await step('an offered color is taken with one press and shows as chosen', async () => {
      const colors = panel.getByRole('listbox', { name: 'Brand colors' });
      await userEvent.click(within(colors).getByRole('option', { name: 'Violet' }));
      await waitFor(() => expect(input).toHaveValue('#7139BF'));
      await expect(within(colors).getByRole('option', { name: 'Violet' })).toHaveAttribute('aria-selected', 'true');
      await expect(args.onChange).toHaveBeenLastCalledWith('#7139BF');
    });

    await step('Escape closes the panel and the focus goes back to the button', async () => {
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
      await expect(canvas.getByRole('button', { name: 'Choose a color' })).toHaveFocus();
      await expect(input).toHaveValue('#7139BF');
    });
  },
};

export const TransparencyTest: Story = {
  ...interactionTest,
  name: 'Interaction test: transparency and an empty field',
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <ColorField label="Overlay color" allowsTransparency defaultValue="#1D293D" overlay="popover" onChange={onChange} />
      <ColorField label="Empty" overlay="popover" onChange={onChange} />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const input = field(canvas, 'Overlay color');

    await step('with transparency the panel has a slider and a field A, and the value gets two more digits', async () => {
      await userEvent.click(canvas.getAllByRole('button', { name: 'Choose a color' })[0]);
      const panel = within(await body().findByRole('dialog'));
      await overlaysSettled();
      await expect(panel.getByRole('slider', { name: 'Alpha' })).toBeInTheDocument();
      // A color that is not see-through has the thumb of this slider at its right end: no scrollbars come from it.
      const scroller = document.querySelector('.medo-color-popover .medo-popover__body')!;
      await expect(scroller.scrollWidth).toBe(scroller.clientWidth);
      await expect(scroller.scrollHeight).toBe(scroller.clientHeight);
      const alpha = panel.getByRole('textbox', { name: 'A Alpha' });
      await expect(alpha).toHaveValue('100');
      await userEvent.clear(alpha);
      await userEvent.type(alpha, '50{Enter}');
      await waitFor(() => expect(input).toHaveValue('#1D293D80'));
      await expect(onChange).toHaveBeenLastCalledWith('#1D293D80');
      // The hex field of the panel keeps six digits; the transparency has its own field.
      await expect(panel.getByRole('textbox', { name: 'Hex' })).toHaveValue('#1D293D');
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
      // A typed value with eight digits is kept as it is.
      await userEvent.clear(input);
      await userEvent.type(input, '#7139bf40');
      await userEvent.tab();
      await expect(input).toHaveValue('#7139BF40');
      await userEvent.clear(input);
      await userEvent.paste('rgb(113 57 191 / 50%)');
      await userEvent.tab();
      await expect(input).toHaveValue('#7139BF80');
    });

    await step('an empty field opens the panel on a start color and sets nothing until people choose', async () => {
      const empty = field(canvas, 'Empty');
      onChange.mockClear();
      await userEvent.click(canvas.getAllByRole('button', { name: 'Choose a color' })[1]);
      const panel = within(await body().findByRole('dialog'));
      await overlaysSettled();
      await expect(empty).toHaveValue('');
      await expect(onChange).not.toHaveBeenCalled();
      (panel.getByRole('slider', { name: 'Hue' }) as HTMLElement).focus();
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(empty.value).toMatch(/^#[0-9A-F]{6}$/));
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
    });
  },
};

export const SheetTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Bottom Sheet',
  tags: ['!autodocs'],
  args: { description: undefined, overlay: 'sheet' },
  play: async ({ canvas, userEvent, step }) => {
    const input = field(canvas);
    await userEvent.click(canvas.getByRole('button', { name: 'Choose a color' }));
    const dialog = await body().findByRole('dialog');
    await overlaysSettled();
    const panel = within(dialog);

    await step('on a phone the panel is a Bottom Sheet with larger thumbs and fields', async () => {
      await expect(dialog).toHaveAccessibleName('Theme color');
      await expect(dialog.closest('.medo-color-sheet')).not.toBeNull();
      const thumb = dialog.querySelector('.medo-color-area .medo-color-thumb')!.getBoundingClientRect();
      await expect(Math.round(thumb.width)).toBe(28);
      const hex = panel.getByRole('textbox', { name: 'Hex' });
      await expect(Math.round(hex.closest('.medo-input')!.getBoundingClientRect().height)).toBe(48);
    });

    await step('a press beside the sheet does not close it, so the color is not lost', async () => {
      (panel.getByRole('slider', { name: 'Hue' }) as HTMLElement).focus();
      await userEvent.keyboard('{ArrowRight}');
      await waitFor(() => expect(input.value).not.toBe('#7139BF'));
      const backdrop = document.querySelector('.medo-bottom-sheet-overlay, .medo-sheet-overlay, [class*="overlay"]') ?? document.body;
      await userEvent.click(backdrop);
      await new Promise((resolve) => setTimeout(resolve, 200));
      await expect(body().getByRole('dialog')).toBeInTheDocument();
    });

    await step('“Done” closes the sheet and keeps the color', async () => {
      const chosen = input.value;
      await userEvent.click(panel.getByRole('button', { name: 'Done' }));
      await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
      await expect(input).toHaveValue(chosen);
    });
  },
};

export const AutoTest: Story = {
  ...interactionTest,
  name: 'Interaction test: popover or sheet by the width',
  tags: ['!autodocs'],
  args: { description: undefined, overlay: 'auto' },
  play: async ({ canvas, userEvent }) => {
    try {
      for (const [width, sheet] of [
        [1200, false],
        [390, true],
      ] as const) {
        const resized = await resizeViewport(width);
        if (width !== 1200 && !resized) return;
        await userEvent.click(canvas.getByRole('button', { name: 'Choose a color' }));
        const dialog = await body().findByRole('dialog');
        await overlaysSettled();
        // Below 640 px the panel is a Bottom Sheet, from there on a Popover.
        await expect(dialog.closest('.medo-color-sheet') !== null).toBe(sheet);
        await expect(document.querySelector('.medo-color-popover') !== null).toBe(!sheet);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
        if (sheet) await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
        else await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(body().queryByRole('dialog')).toBeNull());
      }
    } finally {
      await resizeViewport(1200);
    }
  },
};

function InAForm({ sent }: { sent: (data: Record<string, FormDataEntryValue>) => void }) {
  return (
    <form
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        sent(Object.fromEntries(new FormData(event.currentTarget)));
      }}
    >
      <ColorField label="Theme color" name="theme" defaultValue="#7139BF" isRequired overlay="popover" />
      <div style={{ display: 'flex', gap: 'var(--medo-space-2)' }}>
        <Button type="submit">Save</Button>
        <Button type="reset" variant="secondary">
          Reset
        </Button>
      </div>
    </form>
  );
}

const sent = fn();

export const FormTest: Story = {
  ...interactionTest,
  name: 'Interaction test: in a form',
  tags: ['!autodocs'],
  render: () => <InAForm sent={sent} />,
  play: async ({ canvas, userEvent, step }) => {
    const input = field(canvas);

    await step('the form gets the value of the field, not the text that is typed', async () => {
      await userEvent.clear(input);
      // Enter sends the form while the text is still as typed.
      await userEvent.type(input, 'rgb(0, 153, 102){Enter}');
      await waitFor(() => expect(sent).toHaveBeenLastCalledWith({ theme: '#009966' }));
    });

    await step('Reset brings back the color the form started with', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(input).toHaveValue('#7139BF'));
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(sent).toHaveBeenLastCalledWith({ theme: '#7139BF' }));
    });

    await step('a text that is no color is not sent, and the field says how to enter one', async () => {
      sent.mockClear();
      await userEvent.clear(input);
      await userEvent.type(input, 'violet-ish');
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(input).toHaveAccessibleDescription('Enter a color as a hex value, such as #1A2B3C.');
      await expect(sent).not.toHaveBeenCalled();
    });

    await step('a required field that is empty is not sent and says so', async () => {
      sent.mockClear();
      await userEvent.clear(input);
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(sent).not.toHaveBeenCalled();
    });
  },
};

export const ServerErrorTest: Story = {
  ...interactionTest,
  name: 'Interaction test: a message of the server, and a disabled field',
  tags: ['!autodocs'],
  parameters: afterPending,
  render: () => (
    <Form
      style={stack}
      onSave={async (data) => {
        sent(Object.fromEntries(data));
        throw new FieldErrors({ theme: 'This color is taken. Choose another one.' });
      }}
    >
      <ColorField label="Theme color" name="theme" defaultValue="#7139BF" overlay="popover" />
      <ColorField label="Locked color" name="locked" defaultValue="#112233" isDisabled overlay="popover" />
      <Button type="submit">Save</Button>
    </Form>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const input = field(canvas);

    await step('a disabled field is not in the data of the form, as with every other field', async () => {
      sent.mockClear();
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(sent).toHaveBeenLastCalledWith({ theme: '#7139BF' }));
    });

    await step('the message of the server stands at the field with its name, which gets the focus', async () => {
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(input).toHaveAccessibleDescription('This color is taken. Choose another one.');
      await waitFor(() => expect(input).toHaveFocus());
      await expect(input).toHaveValue('#7139BF');
      await expect(field(canvas, 'Locked color')).not.toHaveAttribute('aria-invalid');
    });

    await step('the message goes with a new color', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, '#009966');
      await userEvent.tab();
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
    });
  },
};
