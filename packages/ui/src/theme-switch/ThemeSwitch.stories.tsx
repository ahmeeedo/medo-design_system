import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import { ThemeSwitch, type ThemeSwitchProps } from './ThemeSwitch';
import { THEME_STORAGE_KEY, themeScript } from './ThemeScript';
import type { Theme } from './theme';
import { Example, Examples, interactionTest, overlaysSettled, resizeViewport } from '../story-helpers';

const onChange = fn();

/**
 * The stories keep the choice themselves and show it in a box, so a press does not change the theme of the page
 * around them. In an app the switch does that by itself: leave `value` away.
 */
function Demo({ box = true, ...props }: ThemeSwitchProps & { box?: boolean }) {
  const [theme, setTheme] = useState<Theme>('system');
  const names: Record<Theme, string> = { system: 'the theme of your device', light: 'Light', dark: 'Dark' };
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-space-3)', justifyItems: props.variant === 'select' ? 'stretch' : 'start' }}>
      <ThemeSwitch
        {...props}
        value={theme}
        onChange={(next) => {
          setTheme(next);
          onChange(next);
        }}
      />
      {box && (
        <div data-theme={theme === 'system' ? undefined : theme} style={sample}>
          This box shows {names[theme]}.
        </div>
      )}
    </div>
  );
}

const sample = {
  padding: 'var(--medo-space-3) var(--medo-space-4)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-md)',
  backgroundColor: 'var(--medo-color-surface-default)',
  font: 'var(--medo-typography-body-sm)',
  color: 'var(--medo-color-text-primary)',
};

const meta = {
  title: 'Components/Actions/Theme Switch',
  component: ThemeSwitch,
  tags: ['autodocs', 'status:beta'],
  args: { variant: 'segmented', size: 'md', content: 'icons' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['segmented', 'menu', 'select'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    content: { control: 'inline-radio', options: ['icons', 'both', 'words'], if: { arg: 'variant', eq: 'segmented' } },
    label: { control: 'text', if: { arg: 'variant', eq: 'select' } },
    value: { control: false },
    onChange: { control: false },
    storageKey: { control: false },
    'aria-label': { control: false },
  },
  parameters: {
    medo: {
      figma: '831:181',
      subtitle: 'The choice between the theme of the device, Light and Dark.',
      usage: {
        when: ['Once on every page of a site or an app that has a Dark theme: in the header, in the footer, or in the settings.'],
        whenNot: ['For a product with one theme.', 'For other settings of the look, such as the text size or a brand color: use a Select or a Radio Group.'],
        do: [
          'Use the group of three where there is room, the button with a menu in a full header and the select in a form of settings.',
          'Keep all three choices. System is the choice of a new visitor.',
          'Put a `ThemeScript` into the head of the page, so the page never shows in the wrong theme first.',
          'Give every switch of a site the same `storageKey`, when you change it at all.',
        ],
        dont: ['Offer Light and Dark alone as a Switch: people who follow their device lose that choice.', 'Name it differently on each page. It is “Appearance” everywhere.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', '“Appearance, group”, then “System, toggle button, pressed” (some screen readers say “radio button, checked”).'],
            ['Press the Right arrow key, then Space.', '“Light, toggle button”, then “pressed”. The box below shows Light.'],
            ['Go to the heading “Three looks”, then to the button “Appearance: System”, and press it.', '“Appearance: System, menu”, then “System, menu item radio, checked, 1 of 3”.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the group (once, on the chosen item), to the button or to the select.'],
          ['Left arrow / Right arrow', 'The group of three: moves to the item before or after.'],
          ['Enter / Space', 'The group of three: chooses the item. The button and the select: opens the list. In the list: chooses the item.'],
          ['Esc', 'Closes the list without a change.'],
        ],
        notes: [
          'All three looks carry the name “Appearance”. The icons of the group have their word as a name and as a tooltip.',
          'The button with a menu says the choice in its name (“Appearance: Dark”), and the chosen item of the menu has a check.',
          'System is no theme of its own: the page then follows the setting of the device, also when that changes while the page is open.',
          'The choice is kept in the browser of this device (`localStorage`). Where the browser keeps nothing, the choice holds for the page.',
          'On a phone every look is 48 px high, and the lists open as a sheet or as the picker of the system.',
        ],
      },
      styling: {
        classes: [
          ['medo-theme-switch', 'On the Toggle Button Group, the Icon Button or the Select.'],
          ['medo-theme-switch--segmented, --menu, --select', 'The look.'],
          ['medo-theme-switch--both', 'The group of three with icons and words. On a phone it shows the words alone.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Theme Switch lets people choose the theme of the device, Light or Dark. It is built from parts that exist: a Toggle Button Group, an Icon Button with a Menu, or a Select. It sets `data-theme` on the page, keeps the choice in the browser and follows a choice made in another tab. `ThemeScript` in the head of the page applies the kept choice before the first paint; `useTheme` and `setTheme` read and set it from your own code. An app that keeps the choice itself passes `value` and `onChange`.',
      },
    },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof ThemeSwitch>;

export default meta;
type Story = StoryObj<typeof meta>;

const text = { margin: 0, font: 'var(--medo-typography-body-md)', color: 'var(--medo-color-text-primary)' };
const small = { margin: 0, font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' };

export const Playground: Story = {};

export const Looks: Story = {
  name: 'Three looks',
  parameters: {
    docs: {
      description: { story: 'A group of three for places with room, a button with a menu for a full header, a select for a form of settings. The choice and the behavior are the same in all three.' },
    },
  },
  render: () => (
    <Examples>
      <Example label="A group of three">
        <Demo box={false} />
      </Example>
      <Example label="A button with a menu">
        <Demo box={false} variant="menu" />
      </Example>
      <Example label="A select">
        <div style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
          <Demo box={false} variant="select" />
        </div>
      </Example>
    </Examples>
  ),
};

export const WithWords: Story = {
  name: 'With words',
  parameters: {
    docs: {
      description: {
        story: 'Icons alone have a tooltip and a name for screen readers. Where there is room, the words stand beside or instead of them. On a phone, icons and words show the words alone.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="Icons">
        <Demo box={false} />
      </Example>
      <Example label="Icons and words">
        <Demo box={false} content="both" />
      </Example>
      <Example label="Words">
        <Demo box={false} content="words" />
      </Example>
    </Examples>
  ),
};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'The sizes of the parts it is built from: 40 px, and 48 px for roomy places. On a phone it is always 48 px.' } } },
  render: () => (
    <Examples>
      <Example label="Medium">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--medo-layout-gap-group)' }}>
          <Demo box={false} />
          <Demo box={false} variant="menu" />
        </div>
      </Example>
      <Example label="Large">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--medo-layout-gap-group)' }}>
          <Demo box={false} size="lg" />
          <Demo box={false} variant="menu" size="lg" />
        </div>
      </Example>
    </Examples>
  ),
};

const settingsRow = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--medo-space-4)',
  padding: 'var(--medo-space-4)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-lg)',
  backgroundColor: 'var(--medo-color-surface-default)',
} as const;

export const InUse: Story = {
  parameters: { docs: { description: { story: 'In the settings of an app as a row with words, and in a form of settings as a select with a label.' } } },
  render: () => (
    <Examples>
      <Example label="In the settings" style={{ maxInlineSize: 'var(--medo-size-width-5xl)' }}>
        <div style={settingsRow}>
          <div style={{ display: 'grid', gap: 'var(--medo-space-1)' }}>
            <p style={{ ...text, font: 'var(--medo-typography-label-md-strong)' }}>Appearance</p>
            <p style={small}>System follows the setting of your device.</p>
          </div>
          <Demo box={false} content="both" />
        </div>
      </Example>
      <Example label="In a form of settings" style={{ maxInlineSize: 'var(--medo-size-width-lg)' }}>
        <Demo box={false} variant="select" label="Appearance" />
      </Example>
    </Examples>
  ),
};

/** The test uses the real switch, which changes the page: it puts the theme of the page and the kept choice back at the end. */
export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-space-4)', justifyItems: 'start' }}>
      <span data-testid="group">
        <ThemeSwitch onChange={onChange} />
      </span>
      <span data-testid="menu">
        <ThemeSwitch variant="menu" />
      </span>
      <span data-testid="select" style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
        <ThemeSwitch variant="select" label="Appearance" />
      </span>
      <span data-testid="words">
        <ThemeSwitch content="both" storageKey="another-site" />
      </span>
      <span data-testid="controlled">
        <ThemeSwitch value="light" onChange={onChange} aria-label="Theme of the preview" />
      </span>
      <I18nProvider locale="de-DE">
        <span data-testid="german">
          <ThemeSwitch content="words" value="dark" />
        </span>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const html = document.documentElement;
    const themeBefore = html.getAttribute('data-theme');
    const keptBefore = localStorage.getItem(THEME_STORAGE_KEY);
    const part = (id: string) => within(canvas.getByTestId(id));
    const pressed = (root: ReturnType<typeof part>) =>
      root
        .getAllByRole('radio')
        .filter((item) => item.getAttribute('aria-checked') === 'true')
        .map((item) => item.getAttribute('aria-label') ?? item.textContent);
    onChange.mockClear();
    try {
      localStorage.removeItem(THEME_STORAGE_KEY);
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));

      await step('a new visitor: System is chosen, and the page follows the device', async () => {
        const group = part('group').getByRole('radiogroup', { name: 'Appearance' });
        await waitFor(() => expect(pressed(part('group'))).toEqual(['System']));
        await expect(within(group).getAllByRole('radio')).toHaveLength(3);
        await expect(html).not.toHaveAttribute('data-theme');
      });

      await step('Dark: the page gets the theme, the choice is kept, and every switch on the page shows it', async () => {
        await userEvent.click(part('group').getByRole('radio', { name: 'Dark' }));
        await expect(html).toHaveAttribute('data-theme', 'dark');
        await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
        await expect(onChange).toHaveBeenLastCalledWith('dark');
        await waitFor(() => expect(part('menu').getByRole('button')).toHaveAccessibleName('Appearance: Dark'));
        await expect(part('menu').getByRole('button').querySelector('.lucide-moon')).not.toBeNull();
        await expect(part('select').getByRole('button', { name: /Appearance/ })).toHaveTextContent('Dark');
      });

      await step('a switch with another key keeps its own choice', async () => {
        await expect(pressed(part('words'))).toEqual(['System']);
        await expect(localStorage.getItem('another-site')).toBeNull();
        await userEvent.click(part('words').getByRole('radio', { name: 'Light' }));
        await expect(localStorage.getItem('another-site')).toBe('light');
        await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
        await waitFor(() => expect(pressed(part('words'))).toEqual(['Light']));
        await expect(pressed(part('group'))).toEqual(['Dark']);
        // Back to where the page was: Dark, chosen in the first switch.
        localStorage.removeItem('another-site');
        html.setAttribute('data-theme', 'dark');
      });

      await step('arrow keys move in the group, Space or Enter chooses; System takes the theme off the page and out of the browser', async () => {
        part('group').getByRole('radio', { name: 'Dark' }).focus();
        await userEvent.keyboard('{ArrowLeft}');
        await expect(part('group').getByRole('radio', { name: 'Light' })).toHaveFocus();
        await expect(html).toHaveAttribute('data-theme', 'dark');
        await userEvent.keyboard(' ');
        await expect(html).toHaveAttribute('data-theme', 'light');
        await userEvent.keyboard('{ArrowLeft}{Enter}');
        await expect(html).not.toHaveAttribute('data-theme');
        await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
        (document.activeElement as HTMLElement).blur();
      });

      await step('the button opens a menu of three, the chosen one with a check', async () => {
        await userEvent.click(part('menu').getByRole('button', { name: 'Appearance: System' }));
        // The menu takes its name from the button that opens it.
        const menu = await within(document.body).findByRole('menu', { name: 'Appearance: System' });
        await overlaysSettled();
        const items = within(menu).getAllByRole('menuitemradio');
        await expect(items.map((item) => item.textContent)).toEqual(['System', 'Light', 'Dark']);
        await expect(items.map((item) => item.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false']);
        await expect(items[0].querySelector('.medo-menu-item__check svg')).not.toBeNull();
        await expect(items[1].querySelector('.medo-menu-item__check svg')).toBeNull();
        // Every item keeps the room of the check, so the labels line up. The layout width: the menu may still grow into place.
        const room = (item: HTMLElement) => item.querySelector<HTMLElement>('.medo-menu-item__check')!.offsetWidth;
        await expect(room(items[0])).toBeGreaterThan(0);
        await expect(room(items[1])).toBe(room(items[0]));
        await userEvent.click(items[1]);
        await expect(html).toHaveAttribute('data-theme', 'light');
        await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
        await waitFor(() => expect(pressed(part('group'))).toEqual(['Light']));
      });

      await step('the select has a label and the same three choices', async () => {
        const field = part('select').getByRole('button', { name: /Appearance/ });
        await expect(field).toHaveTextContent('Light');
        await userEvent.click(field);
        const list = await within(document.body).findByRole('listbox');
        await overlaysSettled();
        await expect(within(list).getAllByRole('option')).toHaveLength(3);
        await userEvent.click(within(list).getByRole('option', { name: 'Dark' }));
        await expect(html).toHaveAttribute('data-theme', 'dark');
        await waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull());
      });

      await step('another tab changes the choice: this page follows', async () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
        window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'light' }));
        await waitFor(() => expect(html).toHaveAttribute('data-theme', 'light'));
        await waitFor(() => expect(pressed(part('group'))).toEqual(['Light']));
      });

      await step('the script for the head of the page sets the kept choice, and nothing for System', async () => {
        html.removeAttribute('data-theme');
        new Function(themeScript())();
        await expect(html).toHaveAttribute('data-theme', 'light');
        html.removeAttribute('data-theme');
        localStorage.setItem(THEME_STORAGE_KEY, 'something else');
        new Function(themeScript())();
        await expect(html).not.toHaveAttribute('data-theme');
        localStorage.setItem('another-site', 'dark');
        new Function(themeScript('another-site'))();
        await expect(html).toHaveAttribute('data-theme', 'dark');
        localStorage.removeItem('another-site');
      });

      await step('with `value` the app keeps the choice: the switch tells it and leaves the page alone', async () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark');
        window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }));
        await waitFor(() => expect(pressed(part('group'))).toEqual(['Dark']));
        await expect(html).toHaveAttribute('data-theme', 'dark');
        const group = part('controlled').getByRole('radiogroup', { name: 'Theme of the preview' });
        // The kept choice is Dark; this switch shows what the app gave it.
        await expect(pressed(part('controlled'))).toEqual(['Light']);
        onChange.mockClear();
        await userEvent.click(within(group).getByRole('radio', { name: 'System' }));
        await expect(onChange).toHaveBeenLastCalledWith('system');
        await expect(html).toHaveAttribute('data-theme', 'dark');
        await expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
        await expect(pressed(part('controlled'))).toEqual(['Light']);
      });

      await step('words: the buttons are named by their text; German has its own', async () => {
        await expect(
          part('words')
            .getAllByRole('radio')
            .map((item) => item.textContent),
        ).toEqual(['System', 'Light', 'Dark']);
        await expect(part('german').getByRole('radiogroup', { name: 'Darstellung' })).toBeInTheDocument();
        await expect(
          part('german')
            .getAllByRole('radio')
            .map((item) => item.textContent),
        ).toEqual(['System', 'Hell', 'Dunkel']);
      });
      await step('on a phone, icons and words show the words alone, so the group fits beside the margins of a card', async () => {
        try {
          if (!(await resizeViewport(320))) return;
          const group = part('words').getByRole('radiogroup');
          await expect(group.querySelector('.medo-button__icon')).not.toBeVisible();
          await expect(part('words').getAllByRole('radio')[0]).toHaveTextContent('System');
          // 320 px less the margins of the page and the padding of a card, 16 px each.
          await expect(group.getBoundingClientRect().width).toBeLessThanOrEqual(256);
          await expect(group.getBoundingClientRect().height).toBe(48);
        } finally {
          await resizeViewport(1200);
        }
      });
    } finally {
      if (keptBefore === null) localStorage.removeItem(THEME_STORAGE_KEY);
      else localStorage.setItem(THEME_STORAGE_KEY, keptBefore);
      localStorage.removeItem('another-site');
      // The switches read the kept choice again, which sets the page too. The theme the page had comes last.
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY }));
      if (themeBefore === null) html.removeAttribute('data-theme');
      else html.setAttribute('data-theme', themeBefore);
    }
  },
};
