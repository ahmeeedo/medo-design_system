import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Step, Stepper, type StepProps, type StepperProps } from './Stepper';
import { Button, ButtonGroup } from '../button/Button';
import { interactionTest, Examples, semantic } from '../story-helpers';

const steps = [
  { label: 'Cart', description: '3 items' },
  { label: 'Address', description: 'Where we deliver' },
  { label: 'Payment', description: 'Card or invoice' },
  { label: 'Check', description: 'Before you order' },
];

/** Stepper props for the props table, plus two example controls (the steps come from the story). */
type Args = Omit<StepperProps, 'children'> & { descriptions: boolean; onStepPress: (index: number) => void };

const meta = {
  title: 'Components/Navigation/Stepper',
  // The props table documents Stepper; the steps themselves are written in the story.
  component: Stepper as unknown as React.ComponentType<Args>,
  subcomponents: { Step: Step as React.ComponentType<unknown> },
  tags: ['autodocs', 'status:experimental'],
  args: { current: 1, layout: 'auto', descriptions: false, onStepPress: fn() },
  argTypes: {
    current: { control: { type: 'range', min: 0, max: 3, step: 1 }, description: 'Index of the current step, from 0. Steps before it are done.' },
    layout: { control: 'inline-radio', options: ['auto', 'horizontal', 'compact'], description: 'auto: compact where the steps have less than 32 rem of room (24 for up to three steps).' },
    // A Playground helper, not a prop: the manifest lists it as a control only.
    descriptions: { control: 'boolean', description: 'A second line under each step (`description` on Step).', table: { category: 'Playground' } },
    onStepPress: { table: { disable: true } },
    'aria-label': semantic,
  },
  render: ({ current, layout, descriptions, onStepPress }: Args) => (
    <Stepper aria-label="Checkout" current={current} layout={layout}>
      {steps.map((s, i) => (
        <Step key={s.label} description={descriptions ? s.description : undefined} onPress={() => onStepPress(i)}>
          {s.label}
        </Step>
      ))}
    </Stepper>
  ),
  parameters: {
    medo: {
      figma: '557:30',
      subtitle: 'Shows where someone is in a task of several steps and leads back to the steps already done.',
      usage: {
        when: ['A task with three to five steps that build on each other, such as an order.', 'People should see how much is left.'],
        whenNot: [
          'Views in any order: use Tabs.',
          'More than five steps: make the task shorter.',
          'Two steps: a heading “Step 1 of 2” is enough.',
        ],
        do: [
          'Name each step like its heading.',
          'Show errors at the fields, and stay in the step until they are fixed.',
          'Keep everything people typed when they go back.',
          'End with a step to check everything.',
        ],
        dont: ['Let people jump ahead.', 'Leave out the buttons “Back” and “Continue”.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then into the steps with the next element.', 'The name of the task with “navigation”, a list with 4 items, then the first step with “completed, link”.'],
            ['Move to the second step.', 'Its name with “current step”. It is not a link.'],
            ['Move to the last step.', 'Its name as text. Upcoming steps are not links.'],
            ['Set Layout to “compact” (`layout`), then go to the steps again.', 'One sentence, such as “Step 2 of 4” with the name of the step. The bar is not read.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the done steps (links); the current and upcoming steps are not focusable.'],
          ['Enter', 'Goes back to that step.'],
        ],
        notes: [
          'A navigation region (name it after the task, such as “Checkout”) with an ordered list. Screen readers say “list, 4 items”.',
          'The current step has `aria-current="step"`; done steps say “completed”.',
          'In the compact form one sentence is read: “Step 2 of 4: Address”. The bar segments are hidden from screen readers.',
          'Move the focus to the heading of the new step after Next or Back, so screen readers start there.',
        ],
      },
      styling: {
        classes: [
          ['medo-stepper', 'Navigation; `--auto` shows the form that fits, `--compact` the short one.'],
          ['medo-stepper__list, __item', 'Ordered list; the item carries `data-state`.'],
          ['medo-stepper__step', 'Link (done) or text (current, upcoming).'],
          ['medo-stepper__marker, __label, __description', 'Number or check, name, second line.'],
          ['medo-stepper__connector', 'Line to the next step.'],
          ['medo-stepper__counter, __title, __segments, __segment', 'Compact: “Step 2 of 4”, current step, one bar segment per step.'],
        ],
        states: ['data-state="complete | current | upcoming"', 'data-hovered', 'data-pressed', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'Use a stepper for a task in a few steps that build on each other. Done steps are links back; the current step is marked; upcoming steps cannot be reached yet. Where it has less than 32 rem of room (24 for up to three steps) it shows “Step 2 of 4” and one bar segment per step.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { docs: { description: { story: 'The beginning, the middle and the last step. Done steps show a check and are links.' } } },
  render: () => (
    <Examples>
      {[0, 2, 3].map((current) => (
        <Stepper key={current} aria-label="Checkout" current={current}>
          {steps.map((s) => (
            <Step key={s.label} href={`#${s.label.toLowerCase()}`}>
              {s.label}
            </Step>
          ))}
        </Stepper>
      ))}
    </Examples>
  ),
};

export const WithDescriptions: Story = {
  name: 'With descriptions',
  args: { descriptions: true },
  parameters: { docs: { description: { story: 'An optional second line says what each step is about. Keep it short. It shares the width with the other steps.' } } },
};

export const Compact: Story = {
  name: 'Compact',
  args: { layout: 'compact', descriptions: true },
  parameters: {
    width: 'var(--medo-size-width-xl)',
    docs: { description: { story: 'With less than 32 rem of room (24 for up to three steps) (`layout="auto"`): the step count, the current step and one bar segment per step.' } },
  },
};

/** A small task in three steps, to show Next, Back and the links back. */
function Flow() {
  const [current, setCurrent] = useState(0);
  const names = ['Account', 'Address', 'Check'];
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <Stepper aria-label="Sign-up" current={current}>
        {names.map((n, i) => (
          <Step key={n} onPress={() => setCurrent(i)}>
            {n}
          </Step>
        ))}
      </Stepper>
      <h3 style={{ margin: 0, font: 'var(--medo-typography-heading-md)' }}>{names[current]}</h3>
      <ButtonGroup context="content">
        <Button onPress={() => setCurrent((c) => Math.min(c + 1, names.length - 1))} isDisabled={current === names.length - 1}>
          Next
        </Button>
        <Button variant="secondary" onPress={() => setCurrent((c) => Math.max(c - 1, 0))} isDisabled={current === 0}>
          Back
        </Button>
      </ButtonGroup>
    </div>
  );
}

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => <Flow />,
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    // The list of all steps: the short form is in the page too, for a narrow place.
    const nav = canvas.getByRole('navigation', { name: 'Sign-up' }).querySelector<HTMLElement>('.medo-stepper__list')!;
    // Start: the first step is current, nothing is a link yet – no skipping ahead.
    await expect(within(nav).queryAllByRole('link')).toHaveLength(0);
    await expect(within(nav).getByText('Account').closest('[aria-current="step"]')).not.toBeNull();
    const lines = () => [...nav.querySelectorAll('.medo-stepper__connector')].map((line) => getComputedStyle(line, '::after').scale);
    await expect(lines()).toEqual(['0 1', '0 1']);
    // Next twice: the two steps before are done and become links.
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    const links = within(nav).getAllByRole('link');
    await expect(links).toHaveLength(2);
    await expect(links[0]).toHaveAccessibleName(/^Account ?, completed$/);
    // Every marker holds its number and the check; the state shows one of them, so the change can move.
    const markers = [...nav.querySelectorAll('.medo-stepper__marker')];
    const shown = (marker: Element, part: string) => getComputedStyle(marker.querySelector(`.medo-stepper__${part}`) as Element).opacity;
    await waitFor(() => expect(markers.map((marker) => `${shown(marker, 'check')}${shown(marker, 'number')}`)).toEqual(['10', '10', '01']));
    // The line to the next step fills behind a completed step only.
    await waitFor(() => expect(lines()).toEqual(['1', '1']));
    // A done step leads back.
    await userEvent.click(links[1]);
    await expect(within(nav).getByText('Address').closest('[aria-current="step"]')).not.toBeNull();
    await expect(canvas.getByRole('heading', { name: 'Address' })).toBeInTheDocument();
  },
};

/** The app's own step, and a place that is narrow on a wide screen. */
const OwnStep = (props: StepProps) => <Step {...props} />;

export const RoomTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: the room decides',
  render: () => (
    <div data-testid="place">
      <Stepper aria-label="Checkout" current={1}>
        <OwnStep onPress={() => {}}>Address</OwnStep>
        <OwnStep>Delivery</OwnStep>
        <OwnStep>Review</OwnStep>
      </Stepper>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const place = canvas.getByTestId('place');
    const back = canvas.getByRole('link', { name: /^Address/ });
    await userEvent.tab();
    await expect(back).toHaveFocus();
    // Going back is no link to a page, and still shows where the focus is.
    await expect(getComputedStyle(back).boxShadow).not.toBe('none');
    // No line runs into the number of the next step, down to the width where the short form takes over.
    for (const width of ['var(--medo-size-width-6xl)', 'var(--medo-size-width-2xl)']) {
      place.style.inlineSize = width;
      const items = [...place.querySelectorAll('.medo-stepper__item')];
      for (const [i, item] of items.slice(0, -1).entries()) {
        // Words stay whole.
        const label = item.querySelector('.medo-stepper__label')!;
        if (!label.textContent!.includes(' ')) await expect(label.getClientRects()[0].height).toBeLessThan(2 * parseFloat(getComputedStyle(label).fontSize));
        const line = item.querySelector('.medo-stepper__connector')!.getBoundingClientRect();
        await expect(line.right).toBeLessThanOrEqual(items[i + 1].querySelector('.medo-stepper__marker')!.getBoundingClientRect().left);
      }
    }
    place.style.inlineSize = 'var(--medo-size-width-xl)';
    await waitFor(() => expect(canvas.getByText('Step 2 of 3')).toBeVisible());
    await expect(canvas.queryByRole('link')).toBeNull();
  },
};
