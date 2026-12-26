import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { NumberField } from './NumberField';
import { interactionTest, stack } from '../story-helpers';

const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;
const percent = { style: 'percent' } as const;
const kilograms = { style: 'unit', unit: 'kilogram' } as const;

const meta = {
  title: 'Components/Forms/Number Field',
  component: NumberField,
  tags: ['autodocs', 'status:beta'],
  args: {
    label: 'Quantity',
    description: '1 to 99',
    size: 'md',
    defaultValue: 2,
    minValue: 1,
    maxValue: 99,
    step: 1,
    isRequired: false,
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    errorMessage: 'Order at most 99.',
    onChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    description: { control: 'text' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    placeholder: { control: false },
    formatOptions: { control: false },
    defaultValue: { control: false },
    minValue: { control: 'number' },
    maxValue: { control: 'number' },
    step: { control: 'number' },
    onChange: { control: false, description: 'Called with the number when people leave the field or change it with the arrow keys.' },
  },
  parameters: {
    medo: {
      subtitle: 'A number with a format, limits and steps.',
      usage: {
        when: ['An amount, a price, a weight or a percentage.', 'A value with a lowest and a highest limit.'],
        whenNot: [
          'Digits that are not an amount, such as a postcode, a phone or a card number: use a Text Field.',
          'A rough value people find by trying: use a Slider.',
          'Dates and times: use Date & Time.',
        ],
        do: [
          'Say the limits below the field before people type.',
          'Show the unit in the field, such as € or kg.',
          'Start with a value most people keep.',
        ],
        dont: ['Ask for more digits than you need.', 'Change a number without saying so.'],
      },
      a11y: {
        keyboard: [
          ['Tab', 'Moves the focus to the field.'],
          ['Up arrow / Down arrow', 'Changes the value by one step.'],
          ['Page Up / Page Down', 'Changes the value by one step.'],
          ['Home / End', 'Goes to the lowest or the highest value, when there is one.'],
          ['Enter', 'Takes the value and submits the surrounding form.'],
        ],
        notes: [
          'Label, description and error text are linked to the field.',
          'Screen readers say the new value after every step.',
          'Phones open the number keyboard.',
          'The value is read and written in the number format of the language.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Quantity”, that it is a number field, the value 2, then “1 to 99”.'],
            ['Press the Up arrow key once. On a phone, type 3 and leave the field.', 'The new value 3.'],
            ['Type 150 and leave the field, then go back to it.', 'The value 99, the highest one allowed.'],
            ['Turn on Invalid (`isInvalid`) and go back to the field.', 'That it is invalid, then “Order at most 99.”'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-number-field', 'On the wrapper, beside `medo-field`. The field itself uses the classes of the Text Field.'],
          ['medo-number-field__control', 'The input: tabular figures.'],
        ],
        states: ['data-hovered', 'data-focused', 'data-invalid', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use a number field for a number with a format or limits. It writes the value in the format of the language (`formatOptions`: currency, percent, unit), keeps it between the lowest and the highest value and rounds it to the step when people leave the field. Built on React Aria NumberField.',
      },
    },
  },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fields fill their container: keep the demos at a realistic form width. */
const narrow = [
  (Story: () => React.ReactElement) => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <Story />
    </div>
  ),
];

export const Playground: Story = { decorators: narrow };

export const Sizes: Story = {
  decorators: narrow,
  render: () => (
    <div style={stack}>
      <NumberField size="sm" label="Small (32)" defaultValue={2} />
      <NumberField label="Medium (40)" defaultValue={2} />
      <NumberField size="lg" label="Large (48, mobile)" defaultValue={2} />
    </div>
  ),
};

export const Formats: Story = {
  decorators: narrow,
  parameters: { docs: { description: { story: 'Currency, percent and unit come from `formatOptions`. People type the number alone, the field adds the rest.' } } },
  render: () => (
    <div style={stack}>
      <NumberField label="Budget" defaultValue={2400} minValue={0} step={100} formatOptions={euro} />
      <NumberField label="Discount" defaultValue={0.15} minValue={0} maxValue={1} step={0.05} formatOptions={percent} />
      <NumberField label="Weight" defaultValue={12.5} minValue={0} step={0.5} formatOptions={kilograms} />
    </div>
  ),
};

export const States: Story = {
  decorators: narrow,
  render: () => (
    <div style={stack}>
      <NumberField label="Default" defaultValue={2} />
      <NumberField label="Required" isRequired />
      <NumberField label="Invalid" defaultValue={120} isInvalid errorMessage="Order at most 99." />
      <NumberField label="Read-only" defaultValue={2} isReadOnly />
      <NumberField label="Disabled" defaultValue={2} isDisabled />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  decorators: narrow,
  render: ({ onChange }) => <NumberField label="Quantity" defaultValue={2} minValue={1} maxValue={99} onChange={onChange} />,
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('textbox', { name: 'Quantity' });
    // Clamped to the maximum when the field is left.
    await userEvent.clear(input);
    await userEvent.type(input, '150');
    await userEvent.tab();
    await expect(input).toHaveValue('99');
    await expect(args.onChange).toHaveBeenLastCalledWith(99);
    // ↓ changes it by one step, Home goes to the lowest value.
    input.focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveValue('98');
    await userEvent.keyboard('{Home}');
    await waitFor(() => expect(input).toHaveValue('1'));
  },
};
