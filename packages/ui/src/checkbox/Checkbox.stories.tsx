import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/Button';
import { Checkbox, CheckboxGroup } from './Checkbox';
import { expect, fn, waitFor } from 'storybook/test';
import { interactionTest, spokenPhrases, stack, StateGrid, STATE_ATTRIBUTES, tokenColor, transitionsEnded } from '../story-helpers';
import { Check, Minus } from 'lucide-react';

/** What a screen reader says for the checkboxes in the screen reader test (Virtual Screen Reader). */
const CHECKBOX_PHRASES = [
  'checkbox, Unchecked, not checked',
  'checkbox, Checked, checked',
  'checkbox, Mixed, not checked',
  'checkbox, Disabled, not checked, disabled',
  'checkbox, Accept the terms, Accept the terms to continue., not checked, invalid, required',
  'group, Notifications, Select all that apply.',
  'checkbox, SMS, Costs may apply. Select all that apply., not checked',
  'end of group, Notifications, Select all that apply.',
];

const meta = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'Accept the terms', size: 'md', isDisabled: false, isInvalid: false, isIndeterminate: false, onChange: fn() },
  argTypes: { size: { control: 'inline-radio', options: ['md', 'lg'] }, onChange: { control: false }, children: { control: 'text' }, description: { control: 'text' } },
  parameters: {
    medo: {
      figma: '101:26',
      subtitle: 'Select one or several independent options.',
      usage: {
        when: ['Agree to something, such as the terms.', 'Choose any number of options from a short list.'],
        whenNot: [
          'Exactly one of several options: use Radio.',
          'A setting that works right away: use a Switch.',
          'Many options: use a Select.',
        ],
        do: [
          'Write what happens when it is on: “Send me updates”.',
          'Offer “Select all” above a longer group. A dash shows that only some are selected.',
          'Give a group a label.',
        ],
        dont: ['Start an action with a Checkbox.', 'Disable an option without saying why.'],
      },
      a11y: {
        keyboard: [
          ['Tab', 'Moves to the next checkbox.'],
          ['Space', 'Checks or unchecks it.'],
        ],
        notes: [
          'The box and its label can both be pressed; the space after a short label does nothing.',
          'A real checkbox input: forms and validation keep working.',
          'Description and error texts are linked to the checkbox.',
        ],
        // Steps for the manual test; simple components are also tested automatically (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the checkbox.', 'Its label, “checkbox”, “not checked”, then its description where it has one.'],
            ['Activate it.', '“Checked”.'],
            ['Turn on Indeterminate (`isIndeterminate`), then go back to the checkbox.', 'The checkbox as “mixed” or “partly checked”.'],
            ['Turn off Indeterminate and turn on Invalid (`isInvalid`). Go back to the checkbox.', 'That it is invalid, and the error text where one is shown below it.'],
            ['Turn off Invalid and turn on Disabled (`isDisabled`). Go back to the checkbox with the next element (not Tab).', 'Its label with “unavailable”, “dimmed” or “disabled”. Tab skips it. That is right.'],
          ],
          // Checked on every change by the test ScreenReaderTest (Virtual Screen Reader).
          automated: CHECKBOX_PHRASES,
        },
      },
      styling: {
        classes: [
          ['medo-choice medo-checkbox', 'One checkbox row; `medo-choice--lg` for touch.'],
          ['medo-choice__button', 'Clickable row: box and label.'],
          ['medo-choice__control', 'The box with check or dash.'],
          ['medo-choice__description', 'Helper text below the label.'],
          ['medo-field medo-field--group', 'Group with label and options.'],
        ],
        states: ['data-selected', 'data-indeterminate', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-invalid', 'data-disabled', 'data-readonly'],
      },
    },
    docs: {
      description: {
        component:
          'Select one or more options. The whole row, label included, is clickable. ' +
          'Use a CheckboxGroup for several options with one label. Built on React Aria `CheckboxField`.',
      },
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => (
    <div style={stack}>
      <Checkbox {...args}>Unchecked</Checkbox>
      <Checkbox {...args} defaultSelected>
        Checked
      </Checkbox>
      <Checkbox {...args} isIndeterminate>
        Indeterminate (some children selected)
      </Checkbox>
      <Checkbox {...args} description="A second line explains the option.">
        With description
      </Checkbox>
      <Checkbox {...args} isInvalid errorMessage="Accept the terms to continue.">
        Invalid
      </Checkbox>
      <Checkbox {...args} isDisabled>
        Disabled
      </Checkbox>
      <Checkbox {...args} isDisabled defaultSelected>
        Disabled and checked
      </Checkbox>
      <Checkbox {...args} size="lg" defaultSelected>
        Large (mobile)
      </Checkbox>
    </div>
  ),
};

/** A plain HTML checkbox with the classes and state attributes – the same CSS as the component. */
function PlainCheckbox({ checked, root = {}, button = {} }: { checked: 'false' | 'true' | 'mixed'; root?: object; button?: object }) {
  const state = checked === 'true' ? { 'data-selected': '' } : checked === 'mixed' ? { 'data-indeterminate': '' } : {};
  return (
    <div className="medo-choice medo-checkbox medo-choice--md" {...state} {...root}>
      <label className="medo-choice__button" {...button}>
        <span className="medo-choice__control" aria-hidden="true">
          {checked === 'true' ? <Check /> : checked === 'mixed' ? <Minus /> : null}
        </span>
        <span className="medo-choice__label">{checked === 'true' ? 'Checked' : checked === 'mixed' ? 'Mixed' : 'Unchecked'}</span>
      </label>
    </div>
  );
}
const CHECKED = ['false', 'true', 'mixed'] as const;

export const InteractiveStates: Story = {
  name: 'Interactive states',
  parameters: {
    docs: {
      description: {
        story:
          'Every state at a glance: a picture, rendered as plain HTML with the state attributes (`data-hovered`, `data-focus-visible`, `data-invalid`, `data-disabled`). To try the checkbox, use the Playground.',
      },
    },
  },
  render: () => (
    <StateGrid
      states={[
        // No pressed look: the box changes on release (checked), like a native checkbox.
        ...Object.entries(STATE_ATTRIBUTES)
          .filter(([state]) => state !== 'Pressed')
          .map(([state, attrs]) => [state, CHECKED.map((c) => <PlainCheckbox key={c} checked={c} button={attrs} />)] as [string, React.ReactNode]),
        ['Invalid', CHECKED.map((c) => <PlainCheckbox key={c} checked={c} root={{ 'data-invalid': '' }} button={{ 'data-invalid': '' }} />)],
        ['Disabled', CHECKED.map((c) => <PlainCheckbox key={c} checked={c} root={{ 'data-disabled': '' }} button={{ 'data-disabled': '' }} />)],
      ]}
    />
  ),
};

export const Group: Story = {
  render: () => (
    <CheckboxGroup label="Notifications" description="Select all that apply." defaultValue={['email']} isRequired>
      <Checkbox value="email">Email</Checkbox>
      <Checkbox value="push">Push notification</Checkbox>
      <Checkbox value="sms" description="Costs may apply.">
        SMS
      </Checkbox>
    </CheckboxGroup>
  ),
};

export const GroupInvalid: Story = {
  name: 'Group invalid',
  render: () => (
    <CheckboxGroup label="Topics" isInvalid errorMessage="Select at least one topic." description="Select all that apply.">
      <Checkbox value="design">Design</Checkbox>
      <Checkbox value="code">Code</Checkbox>
    </CheckboxGroup>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const box = canvas.getByRole('checkbox', { name: 'Accept the terms' });
    await userEvent.click(canvas.getByText('Accept the terms'));
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
  },
};

export const InvalidHoverTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: invalid on hover',
  args: { isInvalid: true, errorMessage: 'Accept the terms to continue.' },
  play: async ({ canvas, canvasElement, userEvent }) => {
    // Hover darkens the border of a valid box; an invalid one keeps its error border.
    const control = canvasElement.querySelector('.medo-choice__control')!;
    const danger = tokenColor('--medo-color-border-danger', canvasElement);
    await transitionsEnded(control);
    await expect(getComputedStyle(control).borderColor).toBe(danger);
    // The browser reports its own pointer over a new story a moment late, which ends a hover: then hover again.
    await waitFor(async () => {
      await userEvent.unhover(canvas.getByText('Accept the terms'));
      await userEvent.hover(canvas.getByText('Accept the terms'));
      await expect(control.closest('.medo-choice__button')).toHaveAttribute('data-hovered');
    });
    await transitionsEnded(control);
    await expect(getComputedStyle(control).borderColor).toBe(danger);
  },
};

/** A theme with a light color: the button keeps it, and the controls take a darker one that stands out from the page. */
export const OwnControlColorTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: a color of its own',
  render: () => (
    <div style={{ '--medo-color-action-control': 'var(--medo-color-text-primary)', '--medo-color-text-on-control': 'var(--medo-color-text-inverse)' } as React.CSSProperties}>
      <Checkbox defaultSelected>Send the invoice</Checkbox>
      <Button>Save</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const box = canvas.getByText('Send the invoice').closest('.medo-choice')!.querySelector('.medo-choice__control')!;
    await transitionsEnded(box);
    await expect(getComputedStyle(box).backgroundColor).toBe(tokenColor('--medo-color-text-primary', canvasElement));
    await expect(getComputedStyle(box).color).toBe(tokenColor('--medo-color-text-inverse', canvasElement));
    await expect(getComputedStyle(canvas.getByRole('button')).backgroundColor).toBe(tokenColor('--medo-color-action-primary', canvasElement));
  },
};

export const ScreenReaderTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div style={stack}>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox defaultSelected>Checked</Checkbox>
      <Checkbox isIndeterminate>Mixed</Checkbox>
      <Checkbox isDisabled>Disabled</Checkbox>
      <Checkbox isRequired isInvalid errorMessage="Accept the terms to continue.">
        Accept the terms
      </Checkbox>
      <CheckboxGroup label="Notifications" description="Select all that apply.">
        <Checkbox value="email" description="Costs may apply.">
          SMS
        </Checkbox>
      </CheckboxGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(await spokenPhrases(canvasElement)).toEqual(CHECKBOX_PHRASES);
    // Mixed comes from the native indeterminate state, which browsers announce (“mixed”, “half checked”) – the Virtual
    // Screen Reader reads attributes only and says “not checked”.
    await expect(canvasElement.querySelectorAll('input[type="checkbox"]')[2]).toHaveProperty('indeterminate', true);
  },
};

export const HitAreaTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: hit area',
  render: () => (
    <CheckboxGroup label="Topics" size="lg" defaultValue={[]}>
      <Checkbox value="a">Design</Checkbox>
      <Checkbox value="b">Code</Checkbox>
      <Checkbox value="c" aria-label="Without a label" />
    </CheckboxGroup>
  ),
  play: async ({ canvas, canvasElement }) => {
    // lg is for touch: at least 44 × 44 to hit, also without a visible label; the box keeps its size.
    const buttons = [...canvasElement.querySelectorAll('.medo-choice__button')];
    const areas = buttons.map((button) => {
      const area = getComputedStyle(button, '::before');
      const box = button.getBoundingClientRect();
      const height = parseFloat(area.height);
      return { width: parseFloat(area.width), height, top: box.top + box.height / 2 - height / 2 };
    });
    for (const area of areas) {
      await expect(area.width).toBeGreaterThanOrEqual(44);
      await expect(area.height).toBeGreaterThanOrEqual(44);
    }
    // They meet and do not overlap, so a tap never hits the neighbor.
    await expect(areas[1].top).toBeGreaterThanOrEqual(areas[0].top + areas[0].height - 0.5);
    // A tap in the area above the text counts.
    const first = buttons[0].getBoundingClientRect();
    await expect(document.elementFromPoint(first.left + 4, first.top - 6)?.closest('.medo-choice__button')).toBe(buttons[0]);
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(3);
  },
};
