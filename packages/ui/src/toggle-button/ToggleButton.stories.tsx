import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';
import { AlignCenter, AlignLeft, AlignRight, Bold, Heart, Italic, LayoutGrid, List, Map as MapIcon, Underline } from 'lucide-react';
import { ToggleButton, ToggleButtonGroup, Toolbar, ToolbarSeparator } from './ToggleButton';
import { interactionTest, row, slot, showsFocusRing, transitionsEnded, Example } from '../story-helpers';

const col: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-group)', justifyItems: 'start' };

function ViewSwitch({ size = 'md' as 'md' | 'lg', icons = false, fullWidth = false }) {
  const [view, setView] = useState<Set<string | number>>(new Set(['week']));
  return icons ? (
    <ToggleButtonGroup aria-label="View" size={size} fullWidth={fullWidth} selectedKeys={view} onSelectionChange={setView}>
      <ToggleButton id="list" aria-label="List" icon={<List />} />
      <ToggleButton id="grid" aria-label="Grid" icon={<LayoutGrid />} />
      <ToggleButton id="map" aria-label="Map" icon={<MapIcon />} />
    </ToggleButtonGroup>
  ) : (
    <ToggleButtonGroup aria-label="Period" size={size} fullWidth={fullWidth} selectedKeys={view} onSelectionChange={setView}>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleButtonGroup>
  );
}

function Formatting({ size = 'md' as 'md' | 'lg' }) {
  return (
    <Toolbar aria-label="Text formatting">
      <ToggleButtonGroup variant="toolbar" aria-label="Style" size={size} defaultSelectedKeys={['bold']}>
        <ToggleButton id="bold" aria-label="Bold" shortcut="Control+B" icon={<Bold />} />
        <ToggleButton id="italic" aria-label="Italic" shortcut="Control+I" icon={<Italic />} />
        <ToggleButton id="underline" aria-label="Underline" shortcut="Control+U" icon={<Underline />} />
      </ToggleButtonGroup>
      <ToolbarSeparator />
      <ToggleButtonGroup variant="toolbar" selectionMode="single" disallowEmptySelection aria-label="Alignment" size={size} defaultSelectedKeys={['left']}>
        <ToggleButton id="left" aria-label="Align left" icon={<AlignLeft />} />
        <ToggleButton id="center" aria-label="Align center" icon={<AlignCenter />} />
        <ToggleButton id="right" aria-label="Align right" icon={<AlignRight />} />
      </ToggleButtonGroup>
    </Toolbar>
  );
}

const meta = {
  title: 'Components/Actions/Toggle Button',
  component: ToggleButton,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'Favorite', icon: 'heart', size: 'md', isSelected: false, isDisabled: false, onChange: fn() },
  argTypes: {
    children: { control: 'text', description: 'Visible label. Empty = icon only (then aria-label and tooltip).' },
    icon: slot({ none: undefined, heart: <Heart />, bold: <Bold /> }),
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    isSelected: { control: 'boolean', description: 'On / off. Press the button or use this control.' },
    onChange: { control: false },
    /* Tooltip and shortcut only exist for icon-only toggles (visible on hover or focus). */
    tooltip: { control: 'text', if: { arg: 'children', truthy: false } },
    shortcut: { control: 'text', if: { arg: 'children', truthy: false } },
  },
  parameters: {
    medo: {
      figma: '159:29',
      subtitle: 'A button that stays pressed. Alone for one on/off action, in groups for views or formatting.',
      usage: {
        when: [
          'An on or off action with an immediate, local effect: bold, mute, pin.',
          'Switching between views of the same content (segmented).',
          'A toolbar with formatting options.',
        ],
        whenNot: ['A setting that is saved: use a Switch.', 'Navigation between panels: use Tabs.', 'A choice that is sent with a form: use Radio or Checkbox.'],
        do: ['Keep the label the same in both states.', 'Use a segmented group for 2–5 views. Exactly one is on.', 'Let a segmented group fill the width on a phone.'],
        dont: ['Change the label or icon to show the state.', 'Mix single and multiple selection in one group.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button with the next element.', '“Favorite, toggle button, not pressed”. VoiceOver and TalkBack may say “button” and “off” or “not selected”.'],
            ['Activate it.', '“Pressed”, “on” or “selected”. The name stays “Favorite”.'],
            ['Turn on Disabled (`isDisabled`), then go back to the button with the next element (not Tab).', 'The same name with “unavailable”, “dimmed” or “disabled”. Tab skips it.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves the focus into the group.'],
          ['Left arrow / Right arrow', 'Moves between the buttons of a group.'],
          ['Enter / Space', 'Toggles the button.'],
        ],
        notes: [
          'Announced as pressed or not pressed (`aria-pressed`).',
          'On is shown by fill and text color together, never by color alone.',
          'Icon-only toggle buttons need an `aria-label`.',
        ],
      },
      styling: {
        classes: [
          ['medo-button medo-toggle', 'One toggle button (with the Button size class).'],
          ['medo-toggle-group--segmented', 'Single selection in a container.'],
          ['medo-toggle-group--toolbar', 'Multiple selection without a container.'],
          ['medo-toggle-group--full', 'Segmented group over the full width.'],
          ['medo-toolbar, medo-toolbar__separator', 'Several groups with dividers.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use a toggle button for an on/off action with an immediate, local effect: alone, as a segmented control or in a toolbar. Built on React Aria ToggleButton.',
      },
    },
  },
} satisfies Meta<typeof ToggleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  /* Keeps the isSelected control in sync when you click the button. */
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <ToggleButton
        {...args}
        aria-label={args.children ? undefined : 'Favorite'}
        onChange={(isSelected) => {
          args.onChange?.(isSelected);
          updateArgs({ isSelected });
        }}
      />
    );
  },
};

export const States: Story = {
  parameters: { docs: { description: { story: 'Off and on, enabled and disabled. Hover, pressed and focus come from the pointer and keyboard.' } } },
  render: () => (
    <div style={col}>
      <div style={row}>
        <ToggleButton icon={<Bold />}>Bold</ToggleButton>
        <ToggleButton icon={<Bold />} defaultSelected>
          Bold
        </ToggleButton>
        <ToggleButton icon={<Bold />} isDisabled>
          Bold
        </ToggleButton>
        <ToggleButton icon={<Bold />} defaultSelected isDisabled>
          Bold
        </ToggleButton>
      </div>
      <div style={row}>
        <ToggleButton aria-label="Bold" shortcut="Control+B" icon={<Bold />} />
        <ToggleButton aria-label="Bold" shortcut="Control+B" icon={<Bold />} defaultSelected />
        <ToggleButton aria-label="Bold" icon={<Bold />} isDisabled />
        <ToggleButton aria-label="Bold" icon={<Bold />} defaultSelected isDisabled />
      </div>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <ToggleButton key={s} size={s} icon={<Heart />} defaultSelected>
          Favorite
        </ToggleButton>
      ))}
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <ToggleButton key={`i-${s}`} size={s} aria-label="Favorite" icon={<Heart />} />
      ))}
    </div>
  ),
};

export const Segmented: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Switch between 2–5 views of the same content. Exactly one item is on. Items are one size smaller, so the group has the control height (md 40, lg 48). ' +
          '`fullWidth` for mobile.',
      },
    },
  },
  render: () => (
    <div style={col}>
      <div style={row}>
        <ViewSwitch />
        <ViewSwitch icons />
      </div>
      <div style={row}>
        <ViewSwitch size="lg" />
        <ViewSwitch size="lg" icons />
      </div>
      <Example label="fullWidth" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <ViewSwitch fullWidth />
      </Example>
    </div>
  ),
};

export const ToolbarGroups: Story = {
  name: 'Toolbar',
  parameters: {
    docs: {
      description: {
        story:
          'Formatting toggles in a toolbar: any combination in one group, single select for alignment. A divider separates the groups. ' +
          'One Tab stop for the whole toolbar, arrow keys move across all groups. Icon-only items show their name and shortcut as a tooltip.',
      },
    },
  },
  render: () => (
    <div style={col}>
      <Formatting />
      <Formatting size="lg" />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => (
    <ToggleButtonGroup aria-label="View" defaultSelectedKeys={['week']}>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleButtonGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radio', { name: 'Week' })).toBeChecked();
    // Arrow keys move between the items; Space selects.
    canvas.getByRole('radio', { name: 'Week' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Month' })).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('radio', { name: 'Month' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Week' })).not.toBeChecked();
  },
};

export const FocusRingTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Every segment shows its focus ring',
  render: () => (
    <ToggleButtonGroup aria-label="View" defaultSelectedKeys={['week']}>
      <ToggleButton id="day">Day</ToggleButton>
      <ToggleButton id="week">Week</ToggleButton>
      <ToggleButton id="month">Month</ToggleButton>
    </ToggleButtonGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    // The fill of the selected segment lies on its button and once covered the ring, which the styles did not tell.
    await userEvent.tab();
    for (const name of ['Day', 'Week', 'Month']) {
      const segment = canvas.getByRole('radio', { name });
      await expect(segment).toHaveFocus();
      await transitionsEnded(segment);
      await expect(await showsFocusRing(segment)).toBe(true);
      await userEvent.keyboard('{ArrowRight}');
    }
  },
};

export const ShortcutTest: Story = {
  ...interactionTest,
  name: 'Shortcut test',
  tags: ['!autodocs'],
  render: () => <ToggleButton aria-label="Bold" shortcut="Control+B" icon={<Bold />} />,
  play: async ({ canvas }) => {
    // React Aria drops aria-keyshortcuts from its props; the button must still carry it for screen readers.
    await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-keyshortcuts', 'Control+B');
  },
};

export const FormTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Sends the selection with a form',
  render: () => (
    <form aria-label="View">
      <ToggleButtonGroup aria-label="Period" name="period" defaultSelectedKeys={['week']}>
        <ToggleButton id="day">Day</ToggleButton>
        <ToggleButton id="week">Week</ToggleButton>
      </ToggleButtonGroup>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const form = canvas.getByRole('form') as HTMLFormElement;
    await expect(new FormData(form).getAll('period')).toEqual(['week']);
    await userEvent.click(canvas.getByRole('radio', { name: 'Day' }));
    await expect(new FormData(form).getAll('period')).toEqual(['day']);
  },
};
