import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Copy } from 'lucide-react';
import { Key, Shortcut } from './Key';
import { IconButton } from '../icon-button/IconButton';
import { Example, Examples, interactionTest, tokenColor } from '../story-helpers';

const meta = {
  title: 'Components/Data display/Key',
  component: Key,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'Esc', variant: 'boxed', size: 'md' },
  argTypes: {
    children: { control: 'text' },
    variant: { control: 'inline-radio', options: ['boxed', 'plain', 'inverse'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  parameters: {
    medo: {
      figma: '825:105',
      subtitle: 'A key of the keyboard as text, alone or as a shortcut of several keys.',
      usage: {
        when: ['To name a key or a shortcut in running text, in a list of shortcuts or beside a control.'],
        whenNot: ['For code or a command to type: use Inline Code or a Code Block.', 'For something to press: a key only names a key of the keyboard.'],
        do: [
          'Write a shortcut with `Shortcut` and “Mod”, so Apple devices show the Command key and all others Ctrl.',
          'Use the plain look in a menu, where every row has a key.',
          'Use the inverse look on a surface that is dark in both themes, such as a tooltip.',
          'Make sure the shortcut works. The key only shows it.',
        ],
        dont: ['Put a plus sign between keys that are held together.', 'Show a shortcut on a phone, where there are no keys to press.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', '“Esc”.'],
            ['Go to the heading “Shortcuts” and read the three examples.', '“Ctrl K”, “Ctrl Shift P”, then “G then D”. On an Apple device “Command K” and “Shift Command P”.'],
          ],
        },
        notes: [
          'A key is a `kbd` element, a shortcut a `kbd` around its keys. Screen readers read the text.',
          'A symbol such as ⌘ or ↑ gets the name of its key for screen readers.',
          'A key only shows a shortcut. On a button, `shortcut` of the Icon Button also tells screen readers (`aria-keyshortcuts`).',
        ],
      },
      styling: {
        classes: [
          ['medo-key', 'One key.'],
          ['medo-key--boxed, --plain, --inverse', 'The look: a box, the text alone, or a light wash for dark surfaces.'],
          ['medo-key--sm, medo-key--md', '20 or 24 px high.'],
          ['medo-key__name', 'The name of a key. It wraps inside the box when the place is too narrow.'],
          ['medo-shortcut', 'Several keys in a row.'],
          ['medo-shortcut__then', 'The word between keys that are pressed one after the other.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Key names one key of the keyboard. A `Shortcut` shows several: keys that are held together stand side by side, keys that are pressed one after the other have the word “then” between them. Write shortcuts in the syntax of `aria-keyshortcuts` (“Mod+K”): “Mod” is the Command key on Apple devices and Ctrl everywhere else. Styles: `medo-key`, `medo-shortcut`.',
      },
    },
  },
} satisfies Meta<typeof Key>;

export default meta;
type Story = StoryObj<typeof meta>;

const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--medo-layout-gap-items)' } as const;
const dark = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--medo-space-2)',
  padding: 'var(--medo-space-1) var(--medo-space-2)',
  borderRadius: 'var(--medo-radius-sm)',
  backgroundColor: 'var(--medo-color-surface-inverse)',
  color: 'var(--medo-color-text-inverse)',
  font: 'var(--medo-typography-label-sm)',
} as const;

export const Playground: Story = {};

export const Shortcuts: Story = {
  parameters: { docs: { description: { story: 'Keys that are held together stand side by side. A list of shortcuts is a sequence: the keys are pressed one after the other.' } } },
  render: () => (
    <Examples>
      <Example label="Two keys">
        <Shortcut keys="Mod+K" />
      </Example>
      <Example label="Three keys">
        <Shortcut keys="Mod+Shift+P" />
      </Example>
      <Example label="One after the other">
        <Shortcut keys={['G', 'D']} />
      </Example>
    </Examples>
  ),
};

export const Looks: Story = {
  parameters: { docs: { description: { story: 'The box is the default. The plain look is for a menu. The inverse look stands on surfaces that are dark in both themes.' } } },
  render: () => (
    <Examples>
      <Example label="Boxed">
        <Shortcut keys="Mod+K" />
      </Example>
      <Example label="Plain">
        <Shortcut keys="Mod+K" variant="plain" />
      </Example>
      <Example label="Inverse, on a dark surface">
        <span>
          <span style={dark}>
            Copy link
            <Shortcut keys="Mod+C" variant="inverse" size="sm" />
          </span>
        </span>
      </Example>
    </Examples>
  ),
};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'The small size stands in tight places, the medium one in running text and lists.' } } },
  render: () => (
    <Examples>
      <Example label="Small, 20 px">
        <p style={{ ...text, font: 'var(--medo-typography-body-sm)' }}>
          Press <Key size="sm">Esc</Key> to close.
        </p>
      </Example>
      <Example label="Medium, 24 px">
        <p style={text}>
          Press <Key>Esc</Key> to close.
        </p>
      </Example>
    </Examples>
  ),
};

export const Symbols: Story = {
  parameters: {
    docs: { description: { story: 'Apple keyboards print symbols on some keys, all others print words. Arrow keys are symbols everywhere. Each symbol has the name of its key for screen readers.' } },
  },
  render: () => (
    <Examples>
      <Example label="On a Mac">
        <span style={row}>
          <span className="medo-shortcut">
            <Key>⌘</Key>
            <Key>K</Key>
          </span>
          <span className="medo-shortcut">
            <Key>⇧</Key>
            <Key>⌘</Key>
            <Key>P</Key>
          </span>
        </span>
      </Example>
      <Example label="On Windows and Linux">
        <span style={row}>
          <span className="medo-shortcut">
            <Key>Ctrl</Key>
            <Key>K</Key>
          </span>
          <span className="medo-shortcut">
            <Key>Ctrl</Key>
            <Key>Shift</Key>
            <Key>P</Key>
          </span>
        </span>
      </Example>
      <Example label="Arrow keys">
        <span className="medo-shortcut">
          <Key>↑</Key>
          <Key>↓</Key>
          <Key>←</Key>
          <Key>→</Key>
        </span>
      </Example>
    </Examples>
  ),
};

const list = { display: 'grid', inlineSize: 'var(--medo-size-width-xl)', maxInlineSize: '100%', margin: 0, padding: 0, listStyle: 'none' } as const;
const item = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--medo-space-4)',
  paddingBlock: 'var(--medo-space-3)',
  borderBlockEnd: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  ...text,
} as const;

export const InUse: Story = {
  parameters: { docs: { description: { story: 'A list of shortcuts, as in a help dialog.' } } },
  render: () => (
    <ul style={list}>
      <li style={item}>
        Open the search <Shortcut keys="Mod+K" />
      </li>
      <li style={item}>
        Save <Shortcut keys="Mod+S" />
      </li>
      <li style={item}>
        Go to the dashboard <Shortcut keys={['G', 'D']} />
      </li>
      <li style={item}>
        Close <Key>Esc</Key>
      </li>
    </ul>
  ),
};

const apple = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-space-4)', justifyItems: 'start' }}>
      <IconButton icon={<Copy />} aria-label="Copy link" shortcut="Mod+C" />
      <span data-testid="combo">
        <Shortcut keys="Mod+Shift+K" />
      </span>
      <span data-testid="sequence">
        <Shortcut keys={['G', 'D']} />
      </span>
      <span data-testid="symbol">
        <Key>⌘</Key>
      </span>
      <span data-testid="sizes">
        <Key size="sm">A</Key>
        <Key>A</Key>
        <Key>Enter</Key>
      </span>
      <span data-testid="plain">
        <Key variant="plain">Ctrl</Key>
      </span>
      <span data-testid="inverse" style={dark}>
        <Key variant="inverse" size="sm">
          C
        </Key>
      </span>
      <I18nProvider locale="de-DE">
        <span data-testid="german">
          <Shortcut keys={['Control+Shift+Delete', 'ArrowUp']} />
        </span>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const keysOf = (id: string) => [...canvas.getByTestId(id).querySelectorAll('.medo-key')] as HTMLElement[];

    await step('a tooltip shows the shortcut of its button as keys in the inverse look', async () => {
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: 'Copy link' })).toHaveFocus();
      const tooltip = await waitFor(() => within(document.body).getByRole('tooltip'));
      const keys = [...tooltip.querySelectorAll('.medo-key')];
      await expect(keys.map((key) => key.firstChild!.textContent)).toEqual([apple() ? '⌘' : 'Ctrl', 'C']);
      await expect(keys.every((key) => key.classList.contains('medo-key--inverse') && key.classList.contains('medo-key--sm'))).toBe(true);
      await userEvent.keyboard('{Escape}');
      (document.activeElement as HTMLElement).blur();
    });

    await step('a shortcut is one kbd around a kbd per key, in the words of the device', async () => {
      const combo = canvas.getByTestId('combo').firstElementChild!;
      await expect(combo.tagName).toBe('KBD');
      const labels = keysOf('combo').map((key) => key.firstChild!.textContent);
      await expect(labels).toEqual(apple() ? ['⌘', '⇧', 'K'] : ['Ctrl', 'Shift', 'K']);
      await expect(keysOf('combo').every((key) => key.tagName === 'KBD')).toBe(true);
      // No plus sign between keys that are held together.
      await expect(combo.textContent).not.toContain('+');
    });

    await step('a sequence has the word “then” between its keys', async () => {
      await expect(canvas.getByTestId('sequence')).toHaveTextContent('GthenD');
    });

    await step('a symbol has the name of its key for screen readers', async () => {
      const [key] = keysOf('symbol');
      await expect(key.querySelector('[aria-hidden="true"]')).toHaveTextContent('⌘');
      await expect(key.querySelector('.medo-visually-hidden')).toHaveTextContent('Command');
    });

    await step('20 and 24 px; one letter makes a square, a longer name a wider box', async () => {
      const [small, medium, wide] = keysOf('sizes').map((key) => key.getBoundingClientRect());
      await expect(small.height).toBe(20);
      await expect(small.width).toBe(20);
      await expect(medium.height).toBe(24);
      await expect(medium.width).toBe(24);
      await expect(wide.width).toBeGreaterThan(wide.height);
    });

    await step('the looks: a box, the text alone, a wash on a dark surface', async () => {
      const [boxed] = keysOf('sizes');
      await expect(parseFloat(getComputedStyle(boxed).borderTopWidth)).toBe(1);
      await expect(getComputedStyle(boxed).fontFamily).not.toMatch(/mono/i);
      const [plain] = keysOf('plain');
      await expect(parseFloat(getComputedStyle(plain).borderTopWidth)).toBe(0);
      await expect(getComputedStyle(plain).color).toBe(tokenColor('--medo-color-text-secondary', canvasElement));
      const [inverse] = keysOf('inverse');
      await expect(getComputedStyle(inverse).color).toBe(tokenColor('--medo-color-text-inverse', canvasElement));
    });

    await step('German names of the keys, and the German word between the steps', async () => {
      const german = within(canvas.getByTestId('german'));
      await expect(canvas.getByTestId('german')).toHaveTextContent(apple() ? /^Strg⇧UmschalttasteEntfdann↑/ : /^StrgUmschaltEntfdann↑/);
      await expect(german.getByText('Pfeil nach oben')).toBeInTheDocument();
    });
  },
};

export const AppleTest: Story = {
  ...interactionTest,
  name: 'Interaction test: an Apple device',
  tags: ['!autodocs'],
  // The story is drawn as on a Mac: the platform is set before the first render and put back at the end of the test.
  loaders: [
    async () => {
      Object.defineProperty(navigator, 'platform', { configurable: true, get: () => 'MacIntel' });
      return {};
    },
  ],
  render: () => (
    <span data-testid="apple">
      <Shortcut keys="Mod+Shift+Alt+K" />
    </span>
  ),
  play: async ({ canvas }) => {
    try {
      const keys = [...canvas.getByTestId('apple').querySelectorAll('.medo-key')];
      await expect(keys.map((key) => key.firstChild!.textContent)).toEqual(['⌘', '⇧', '⌥', 'K']);
      await expect(keys.slice(0, 3).map((key) => key.querySelector('.medo-visually-hidden')!.textContent)).toEqual(['Command', 'Shift', 'Option']);
    } finally {
      delete (navigator as { platform?: string }).platform;
    }
  },
};
