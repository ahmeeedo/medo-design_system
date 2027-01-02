import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Check, CircleAlert, Copy } from 'lucide-react';
import { CopyButton, CopyValue } from './CopyButton';
import { Button } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { TextField } from '../text-field/TextField';
import { Example, Examples, StateGrid, interactionTest, stack, tokenColor } from '../story-helpers';

const onCopied = fn();

const meta = {
  title: 'Components/Actions/Copy Button',
  component: CopyButton,
  tags: ['autodocs', 'status:beta'],
  args: { value: 'https://med-o.de/invite/7f3k', children: '', variant: undefined, size: 'md', isDisabled: false, onCopied },
  argTypes: {
    value: { control: 'text' },
    children: { control: 'text', description: 'The label. Without one the button shows the icon alone.' },
    variant: { control: 'inline-radio', options: ['ghost', 'secondary', 'primary'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    copiedLabel: { control: false },
    failedMessage: { control: false },
    onCopied: { control: false },
  },
  parameters: {
    medo: {
      figma: '826:177',
      subtitle: 'Copies a value and says so.',
      usage: {
        when: ['For a value people take to another place: a link, a key, a number, an address.'],
        whenNot: ['For a whole block of code: the Code Block brings this button.', 'For a color: the Color Swatch copies its own value.'],
        do: [
          'Put the button right beside the value it copies.',
          'Name an icon button after what it copies when a page has more than one (“Copy link”).',
          'Use Copy Value when the value itself should be the button, such as in a table of tokens.',
        ],
        dont: ['Copy something people cannot see without saying so.', 'Show a toast as well. The check on the button is the answer.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button.', '“Copy, button”.'],
            ['Press it.', '“Copied”.'],
            ['Go to the heading “A value that copies itself”, then to the first button.', 'The value, then “copy, button”.'],
          ],
        },
        keyboard: [['Enter / Space', 'Copies the value.']],
        notes: [
          'After a copy the icon is a check for two seconds and screen readers hear “Copied” from a polite live region. The name of the button stays.',
          'When the browser refuses the copy, the icon is an alert in the danger color, the tooltip or the label says so, and screen readers hear it.',
          'A value that copies itself keeps its text as the start of its name and adds “copy”, so voice control finds it by the words on the screen.',
          'On a touch screen the button and the value have an area of 44 px.',
        ],
      },
      styling: {
        classes: [
          ['medo-copy-button', 'On the Button or the Icon Button.'],
          ['medo-copy-button__faces', 'Holds icon and label of each state in one cell, so the width stays.'],
          ['medo-copy-button__face', 'Icon and label of one state. `data-shown` marks the one in view.'],
          ['medo-copy-value', 'A value that copies itself. `medo-copy-value--code` sets it in the code font.'],
          ['medo-copy-value__text, medo-copy-value__icon', 'The text and the small icon after it.'],
        ],
        states: ['data-state (idle, copied, failed)', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'A Copy Button copies a value with one press. Without a label it is an Icon Button, with a label a Button. After the press the icon is a check for two seconds. A `CopyValue` is a value that copies itself: its text and a small icon are one button. Code Block and Color Swatch copy the same way. Styles: `medo-copy-button`, `medo-copy-value`.',
      },
    },
  },
  render: ({ children, ...args }) => <CopyButton {...args}>{children || undefined}</CopyButton>,
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--medo-layout-gap-items)' } as const;
const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };
const form = { inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' };

export const Playground: Story = {};

export const WithLabel: Story = {
  name: 'With a label',
  parameters: { docs: { description: { story: 'Where there is room, the button says what it copies. The label changes for two seconds and the width stays.' } } },
  render: () => (
    <div style={row}>
      <CopyButton value="https://med-o.de/invite/7f3k">Copy link</CopyButton>
      <CopyButton value="mk_test_4f9a27c1e8" variant="ghost">
        Copy key
      </CopyButton>
    </div>
  ),
};

export const Values: Story = {
  name: 'A value that copies itself',
  parameters: { docs: { description: { story: 'The value and the icon are one button. What is shown and what is copied can differ: the token name copies its CSS variable.' } } },
  render: () => (
    <Examples>
      <Example label="An order number">
        <span>
          <CopyValue value="MD-48291" />
        </span>
      </Example>
      <Example label="A token name that copies its CSS variable">
        <span>
          <CopyValue value="var(--medo-color-action-primary)" isCode>
            action-primary
          </CopyValue>
        </span>
      </Example>
    </Examples>
  ),
};

export const States: Story = {
  parameters: { docs: { description: { story: 'The pictures of the three states. The check and the alert show for two seconds after a press.' } } },
  render: () => (
    <StateGrid
      states={[
        ['At rest', <IconButton key="a" className="medo-copy-button" data-state="idle" icon={<Copy />} aria-label="Copy" tooltip={false} />],
        ['Copied', <IconButton key="b" className="medo-copy-button" data-state="copied" icon={<Check />} aria-label="Copy" tooltip={false} />],
        ['Could not copy', <IconButton key="c" className="medo-copy-button" data-state="failed" icon={<CircleAlert />} aria-label="Copy" tooltip={false} />],
        ['Disabled', <IconButton key="d" className="medo-copy-button" data-state="idle" icon={<Copy />} aria-label="Copy" tooltip={false} isDisabled />],
        [
          'With a label',
          <>
            <Button key="e" variant="secondary" startIcon={<Copy />}>
              Copy link
            </Button>
            <Button key="f" variant="secondary" startIcon={<Check />}>
              Copied
            </Button>
          </>,
        ],
      ]}
    />
  ),
};

export const BesideAField: Story = {
  name: 'Beside a field',
  parameters: { docs: { description: { story: 'A read-only field shows the whole value, and the button stands right after it. In a narrow place it moves below the field.' } } },
  render: () => (
    <div style={{ ...row, alignItems: 'flex-end', ...form }}>
      <div style={{ flex: '1 1 var(--medo-size-width-sm)', minInlineSize: 0 }}>
        <TextField label="Invitation link" isReadOnly value="https://med-o.de/invite/7f3k" />
      </div>
      <CopyButton value="https://med-o.de/invite/7f3k">Copy link</CopyButton>
    </div>
  ),
};

const list = { display: 'grid', inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%', margin: 0, padding: 0, listStyle: 'none' } as const;
const item = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--medo-space-4)',
  paddingBlock: 'var(--medo-space-2)',
  borderBlockEnd: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
} as const;
const small = { display: 'block', font: 'var(--medo-typography-caption)', color: 'var(--medo-color-text-secondary)' };

export const InUse: Story = {
  parameters: { docs: { description: { story: 'Details that people type into another app: each value has its button, named after what it copies.' } } },
  render: () => (
    <ul style={list}>
      {[
        ['Account holder', 'med.o Praxis GmbH'],
        ['IBAN', 'DE00 0000 0000 0000 0000 00'],
        ['Reference', 'MD-48291'],
      ].map(([label, value]) => (
        <li key={label} style={item}>
          <p style={{ ...text, flex: 1, minInlineSize: 0 }}>
            <span style={small}>{label}</span>
            {value}
          </p>
          <CopyButton value={value} aria-label={`Copy ${label.toLowerCase()}`} />
        </li>
      ))}
    </ul>
  ),
};

/** Replaces the clipboard of the test browser, so the test does not depend on its permissions. */
function fakeClipboard() {
  const written: string[] = [];
  const state = { fails: false };
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => (state.fails ? Promise.reject(new Error('denied')) : void written.push(value)) } });
  return { written, state, restore: () => delete (navigator as { clipboard?: unknown }).clipboard };
}

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <span data-testid="icon">
        <CopyButton value="first" onCopied={onCopied} />
      </span>
      <span data-testid="label">
        <CopyButton value="second">Copy link</CopyButton>
      </span>
      <span data-testid="disabled">
        <CopyButton value="third" isDisabled />
      </span>
      <span data-testid="value">
        <CopyValue value="var(--medo-space-4)" isCode>
          space-4
        </CopyValue>
      </span>
      <I18nProvider locale="de-DE">
        <span data-testid="german">
          <CopyButton value="vierte" />
        </span>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const clipboard = fakeClipboard();
    onCopied.mockClear();
    try {
      const part = (id: string) => within(canvas.getByTestId(id));

      await step('a press copies the value; the icon is a check, the name stays, screen readers hear “Copied”', async () => {
        const button = part('icon').getByRole('button', { name: 'Copy' });
        await expect(button.querySelector('.lucide-copy')).not.toBeNull();
        await userEvent.click(button);
        await waitFor(() => expect(clipboard.written).toEqual(['first']));
        await waitFor(() => expect(button).toHaveAttribute('data-state', 'copied'));
        await expect(button.querySelector('.lucide-check')).not.toBeNull();
        await expect(button).toHaveAccessibleName('Copy');
        await expect(part('icon').getByRole('status')).toHaveTextContent('Copied');
        await expect(onCopied).toHaveBeenCalledWith('first');
      });

      await step('after two seconds the button is as before', async () => {
        const button = part('icon').getByRole('button', { name: 'Copy' });
        await waitFor(() => expect(button).toHaveAttribute('data-state', 'idle'), { timeout: 4000 });
        await expect(button.querySelector('.lucide-copy')).not.toBeNull();
      });

      await step('with a label: the label says “Copied”, and the button keeps its width', async () => {
        const button = part('label').getByRole('button', { name: 'Copy link' });
        const before = button.getBoundingClientRect().width;
        // “Not copied” takes no room before a copy fails: the cell is as wide as the wider of label and “Copied”.
        const cell = button.querySelector('.medo-copy-button__faces')!;
        const [label, copied, ...rest] = [...cell.children];
        await expect(rest).toHaveLength(0);
        await expect(cell.getBoundingClientRect().width).toBe(Math.max(label.getBoundingClientRect().width, copied.getBoundingClientRect().width));
        // Each state stands in the middle of the cell, icon and label together.
        const middle = (el: Element) => el.getBoundingClientRect().left + el.getBoundingClientRect().width / 2;
        await expect(Math.abs(middle(copied) - middle(label))).toBeLessThan(1);
        await expect(label.querySelector('.lucide-copy')).not.toBeNull();
        // Icon and label stand in the middle of the button's height, as in a plain Button.
        const height = (el: Element) => el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2;
        await expect(Math.abs(height(label.querySelector('svg')!) - height(button))).toBeLessThan(0.5);
        await expect(copied.querySelector('.lucide-check')).not.toBeNull();
        await userEvent.click(button);
        await waitFor(() => expect(button).toHaveAccessibleName('Copied'));
        await expect(clipboard.written).toEqual(['first', 'second']);
        await expect(button.getBoundingClientRect().width).toBe(before);
      });

      await step('a disabled button copies nothing', async () => {
        const button = part('disabled').getByRole('button');
        await expect(button).toBeDisabled();
        button.click();
        await expect(clipboard.written).toEqual(['first', 'second']);
      });

      await step('a value that copies itself: its text and “copy” are the name, and it copies what `value` says', async () => {
        const button = part('value').getByRole('button', { name: /^space-4 ?, copy$/ });
        await expect(getComputedStyle(button).fontFamily).toMatch(/mono/i);
        await userEvent.click(button);
        await waitFor(() => expect(clipboard.written).toEqual(['first', 'second', 'var(--medo-space-4)']));
        await expect(part('value').getByRole('status')).toHaveTextContent('Copied');
      });

      await step('when the browser refuses: an alert in the danger color and the words for it', async () => {
        clipboard.state.fails = true;
        await waitFor(() => expect(part('label').getByRole('button')).toHaveAccessibleName('Copy link'), { timeout: 4000 });
        const labelled = part('label').getByRole('button');
        await userEvent.click(labelled);
        await waitFor(() => expect(labelled).toHaveAccessibleName('Not copied'));
        await expect(labelled).toHaveAttribute('data-state', 'failed');
        await expect(part('label').getByRole('status')).toHaveTextContent('Could not copy');
        const button = part('icon').getByRole('button', { name: 'Copy' });
        await userEvent.click(button);
        await waitFor(() => expect(button.querySelector('.lucide-circle-alert')).not.toBeNull());
        await expect(getComputedStyle(button.querySelector('svg')!).color).toBe(tokenColor('--medo-color-text-danger', canvasElement));
        await expect(part('icon').getByRole('status')).toHaveTextContent('Could not copy');
        clipboard.state.fails = false;
      });

      await step('German: the name and the announcement', async () => {
        const button = part('german').getByRole('button', { name: 'Kopieren' });
        await userEvent.click(button);
        await waitFor(() => expect(part('german').getByRole('status')).toHaveTextContent('Kopiert'));
      });
    } finally {
      clipboard.restore();
    }
  },
};
