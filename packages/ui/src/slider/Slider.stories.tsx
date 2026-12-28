import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Slider, SliderField } from './Slider';
import { interactionTest, Examples, semantic } from '../story-helpers';

const box: React.CSSProperties = {};
const percent = { style: 'percent', maximumFractionDigits: 0 } as const;
const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;

const meta = {
  title: 'Components/Forms/Slider',
  component: Slider,
  tags: ['autodocs', 'status:beta'],
  args: {
    label: 'Volume',
    showValue: true,
    defaultValue: 0.4,
    minValue: 0,
    maxValue: 1,
    step: 0.01,
    formatOptions: percent,
    showTicks: false,
    showMinMax: false,
    isDisabled: false,
    onChange: fn(),
    onChangeEnd: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    // The Playground switches to step 0.2 with ticks (render below), as the docs site does: ticks need ≤ 10 steps.
    showTicks: { control: 'boolean' },
    showMinMax: { control: 'boolean', label: 'Lowest and highest value' },
    isDisabled: { control: 'boolean' },
    showValue: { control: 'boolean' },
    defaultValue: { control: false },
    minValue: { control: false },
    maxValue: { control: false },
    step: { control: false },
    formatOptions: { control: false },
    thumbLabels: semantic,
    'aria-label': semantic,
    onChange: { control: false },
    onChangeEnd: { control: false },
  },
  parameters: {
    medo: {
      figma: '296:26',
      subtitle: 'Pick an approximate value or range by dragging: volume, radius, price filters.',
      usage: {
        when: ['A rough value with a visible effect: volume, zoom.', 'A range, such as a price in a filter.'],
        whenNot: [
          'An exact value: use a Number Field, or a Slider with an input.',
          'A few options with names: use Radio or a Toggle Button Group.',
        ],
        do: ['Show the value with its unit.', 'Name both ends of a range.', 'Choose steps that people can hit.'],
        dont: ['Show marks for more than ten steps.', 'Hide the value.'],
      },
      a11y: {
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the slider.', '“Volume, slider, 40%”.'],
            ['Increase it (NVDA: arrow right; VoiceOver: swipe up; TalkBack: volume up).', '“41%”. One step per press.'],
            ['Turn on Show ticks (`showTicks`), then go back to the slider and increase it.', '“60%”. With ticks the slider moves in steps of 20%.'],
            ['Turn off Show value (`showValue`), then go back to the slider.', 'Still “Volume, slider” with its value. It is read even when it is not shown.'],
            ['Turn on Show value and Disabled (`isDisabled`). Go to the slider with the next element (not Tab).', '“Volume, slider” with “unavailable”, “dimmed” or “disabled”. Tab skips it.'],
          ],
        },
        keyboard: [
          ['Left arrow / Right arrow or Up arrow / Down arrow', 'One step.'],
          ['Page Up / Page Down', '10% of the range.'],
          ['Home / End', 'Minimum or maximum.'],
        ],
        notes: [
          'The value is read in the same format as shown.',
          'Range thumbs never cross.',
          'The thumb has a 44 px hit area.',
          'SliderField offers number inputs as an alternative to dragging (WCAG 2.5.7).',
        ],
      },
      styling: {
        classes: [
          ['medo-slider', 'Wrapper with header, track and limits.'],
          ['medo-slider__header, __label, __value', 'Label and value.'],
          ['medo-slider__track, __rail, __fill', 'Track and fill.'],
          ['medo-slider__thumb', 'Thumb.'],
          ['medo-slider__ticks, __limits', 'Tick marks, min and max.'],
          ['medo-slider-field', 'Slider with number inputs.'],
        ],
        states: ['data-hovered', 'data-dragging', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use a slider to pick an approximate value or range by dragging. Built on React Aria Slider. `SliderField` adds number inputs for exact values.',
      },
    },
  },
  render: (args) => (
    <div style={box}>
      <Slider {...args} step={args.showTicks ? 0.2 : args.step} />
    </div>
  ),
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const SingleAndRange: Story = {
  name: 'Single and range',
  parameters: { docs: { description: { story: 'Single for one value, range for from–to. Drag a thumb: the tooltip repeats the value above it.' } } },
  render: () => (
    <Examples>
      <div style={box}>
        <Slider label="Volume" defaultValue={0.4} maxValue={1} step={0.01} formatOptions={percent} />
      </div>
      <div style={box}>
        <Slider label="Price" defaultValue={[120, 480]} maxValue={1000} step={10} formatOptions={euro} thumbLabels={['Minimum price', 'Maximum price']} />
      </div>
      <div style={box}>
        <Slider label="Volume" defaultValue={0.4} maxValue={1} step={0.01} formatOptions={percent} isDisabled />
      </div>
    </Examples>
  ),
};

export const TicksAndLimits: Story = {
  name: 'Ticks and limits',
  parameters: {
    docs: { description: { story: 'Ticks only for few fixed steps (≤ 10): the thumb snaps to them. Min/max labels when the range is not obvious from the label.' } },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-fields)', ...box }}>
      <Slider label="Rating" defaultValue={2} minValue={0} maxValue={5} showTicks formatOptions={{ style: 'decimal' }} />
      <Slider label="Price" defaultValue={[120, 480]} maxValue={1000} step={10} formatOptions={euro} showMinMax thumbLabels={['Minimum price', 'Maximum price']} />
      <Slider label="Radius" defaultValue={40} maxValue={100} step={5} formatOptions={{ style: 'unit', unit: 'kilometer' }} showMinMax />
    </div>
  ),
};

function Fields() {
  const [volume, setVolume] = useState(40);
  const [price, setPrice] = useState([120, 480]);
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-fields)' }}>
      <SliderField label="Volume" value={volume} onChange={setVolume} maxValue={100} />
      <SliderField label="Price" value={price} onChange={setPrice} maxValue={1000} step={10} formatOptions={euro} thumbLabels={['Minimum price', 'Maximum price']} />
    </div>
  );
}

export const Field: Story = {
  name: 'Slider field',
  parameters: {
    docs: {
      description: {
        story:
          'Slider plus number input when users may need an exact value (price filters, settings). Both stay in sync; the inputs validate on blur and clamp to min/max (and to each other in a range).',
      },
    },
  },
  render: () => <Fields />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    await expect(thumb).toHaveAttribute('aria-valuetext', '40%');
    // The hit area around the 20 px thumb is 44 × 44 px.
    const area = getComputedStyle(thumb.closest('.medo-slider__thumb')!, '::before');
    await expect([parseFloat(area.width), parseFloat(area.height)]).toEqual([44, 44]);
    thumb.focus();
    // Arrow keys move one step, Page Up 10 %, End to the maximum.
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuetext', '41%');
    await userEvent.keyboard('{PageUp}');
    await expect(thumb).toHaveAttribute('aria-valuetext', '51%');
    await userEvent.keyboard('{End}');
    await expect(thumb).toHaveAttribute('aria-valuetext', '100%');
    await expect(args.onChange).toHaveBeenLastCalledWith(1);
  },
};

export const FormTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Sends the values with a form',
  render: () => (
    <form aria-label="Filter">
      <Slider label="Volume" name="volume" defaultValue={40} />
      <Slider<number[]> label="Price" name={['min', 'max']} defaultValue={[20, 80]} />
    </form>
  ),
  play: async ({ canvas }) => {
    const data = new FormData(canvas.getByRole('form') as HTMLFormElement);
    await expect(Object.fromEntries(data)).toEqual({ volume: '40', min: '20', max: '80' });
  },
};
