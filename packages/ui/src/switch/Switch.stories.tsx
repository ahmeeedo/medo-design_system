import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Switch } from './Switch';
import { expect, fn } from 'storybook/test';
import { interactionTest, stack } from '../story-helpers';

const meta = {
  title: 'Components/Forms/Switch',
  component: Switch,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'Email notifications', size: 'md', labelPosition: 'end', isDisabled: false, isLoading: false, onChange: fn() },
  argTypes: {
    onChange: { control: false },
    children: { control: 'text' },
    description: { control: 'text' },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    labelPosition: { control: 'inline-radio', options: ['start', 'end'] },
  },
  parameters: {
    medo: {
      figma: '146:26',
      subtitle: 'Turns a single setting on or off. The change takes effect immediately.',
      usage: {
        when: ['A single setting that takes effect immediately: notifications, dark mode, auto-save.', 'Settings lists.'],
        whenNot: ['A choice that is saved with a form: use a Checkbox.', 'Several related options: use a CheckboxGroup.', 'An action like “Delete”: use a Button.'],
        do: [
          'Name the setting in the label: “Notifications”, not “On”.',
          'Use `isLoading` while the change is saved.',
          'Settings lists: label first (`labelPosition="start"`), switch at the end.',
        ],
        dont: ['Change the label with the state.', 'Ask for confirmation after switching. If it needs confirmation, it is not a switch.'],
      },
      a11y: {
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the switch.', '“Email notifications, switch”, and “on” or “off” (or “checked” or “not checked”).'],
            ['Activate it.', 'The other state: “on” or “off”.'],
            ['Turn on Loading (`isLoading`), then go back to the switch and activate it.', 'The switch as read only; its state does not change while it saves.'],
            ['Turn off Loading and turn on Disabled (`isDisabled`). Go back to the switch with the next element (not Tab).', '“Email notifications, switch” with “unavailable”, “dimmed” or “disabled”. Tab skips it.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves the focus to the switch.'],
          ['Space', 'Turns it on or off.'],
        ],
        notes: [
          'Announced as a switch with its state (role switch).',
          'The thumb shows a check or a cross, so the state never relies on color.',
          'While loading (`isLoading`) the switch is read-only, and the field around it is `aria-busy`.',
        ],
      },
      styling: {
        classes: [
          ['medo-switch', 'Wrapper; `--lg` for touch.'],
          ['medo-switch--label-{start|end}', 'Label before or after the switch.'],
          ['medo-switch__button, __track, __thumb', 'Clickable row, track and thumb.'],
          ['medo-switch__description', 'Helper text.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-focus-visible', 'data-disabled', 'data-readonly'],
      },
    },
    docs: {
      description: {
        component:
          'On / off with immediate effect, without a save button. ' +
          'The label names the setting and never changes with the state. For choices that are submitted with a form, use a Checkbox. ' +
          'Built on React Aria `SwitchField` (role switch).',
      },
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fields fill their container: keep the demos at a realistic form width. */
const narrow = [
  (Story: () => React.ReactElement) => (
    <div>
      <Story />
    </div>
  ),
];

export const Playground: Story = { decorators: narrow };

export const States: Story = {
  decorators: narrow,
  render: (args) => (
    <div style={stack}>
      <Switch {...args}>Off</Switch>
      <Switch {...args} defaultSelected>
        On
      </Switch>
      <Switch {...args} description="Weekly summary every Monday.">
        With description
      </Switch>
      <Switch {...args} isDisabled>
        Disabled
      </Switch>
      <Switch {...args} isDisabled defaultSelected>
        Disabled and on
      </Switch>
      <Switch {...args} isLoading defaultSelected>
        Saving …
      </Switch>
      <Switch {...args} size="lg" defaultSelected>
        Large (mobile)
      </Switch>
    </div>
  ),
};

export const SettingsList: Story = {
  decorators: narrow,
  name: 'Settings list',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
      <Switch labelPosition="start" defaultSelected description="Get an email for new comments.">
        Email
      </Switch>
      <Switch labelPosition="start">Push notifications</Switch>
      <Switch labelPosition="start" defaultSelected>
        Weekly summary
      </Switch>
    </div>
  ),
};

function SavingDemo() {
  const [on, setOn] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <Switch
      isSelected={on}
      isLoading={saving}
      onChange={(value) => {
        setSaving(true);
        setTimeout(() => {
          setOn(value);
          setSaving(false);
        }, 1200);
      }}
      description="Simulates a request to the server (1.2 s)."
    >
      Auto-save
    </Switch>
  );
}

export const WhileSaving: Story = { decorators: narrow, name: 'While saving', render: () => <SavingDemo /> };

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  decorators: narrow,
  play: async ({ canvas, userEvent, args }) => {
    const sw = canvas.getByRole('switch', { name: 'Email notifications' });
    await userEvent.click(canvas.getByText('Email notifications'));
    await expect(sw).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(sw).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

export const LoadingTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: while saving',
  decorators: narrow,
  args: { isLoading: true },
  play: async ({ canvas, canvasElement, userEvent, args }) => {
    // The field is marked busy, and it cannot be toggled meanwhile.
    const field = canvasElement.querySelector('.medo-switch')!;
    await expect(field).toHaveAttribute('aria-busy', 'true');
    await expect(getComputedStyle(field.querySelector('.medo-switch__button')!).cursor).toBe('progress');
    await userEvent.click(canvas.getByText('Email notifications'));
    await expect(canvas.getByRole('switch', { name: 'Email notifications' })).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};
