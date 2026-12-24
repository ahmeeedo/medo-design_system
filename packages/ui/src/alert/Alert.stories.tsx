import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, type AlertTone } from './Alert';
import { Button } from '../button/Button';
import { expect, fn, waitFor } from 'storybook/test';
import { interactionTest, semantic, slot } from '../story-helpers';

const examples: { tone: AlertTone; title: string; text: string }[] = [
  { tone: 'info', title: 'New export format', text: 'You can now export reports as CSV.' },
  { tone: 'success', title: 'Profile updated', text: 'Your changes are visible to your team.' },
  { tone: 'warning', title: 'Your trial ends in 3 days', text: 'Choose a plan to keep your projects.' },
  { tone: 'danger', title: 'Payment failed', text: 'Check your card details and try again.' },
];

const stack: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-content)' };

function DismissDemo() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert tone="info" title="New export format" onDismiss={() => setOpen(false)}>
      You can now export reports as CSV.
    </Alert>
  ) : (
    <Button variant="secondary" size="sm" onPress={() => setOpen(true)}>
      Show alert again
    </Button>
  );
}

const meta = {
  title: 'Components/Feedback/Alert',
  component: Alert,
  tags: ['autodocs', 'status:beta'],
  args: { tone: 'info', variant: 'inline', actions: 'none', title: 'New export format', children: 'You can now export reports as CSV.' },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    tone: { control: 'inline-radio', options: ['info', 'success', 'warning', 'danger'] },
    variant: { control: 'inline-radio', options: ['inline', 'banner'] },
    actions: slot({
      none: undefined,
      one: (
        <Button variant="text" size="sm">
          Learn more
        </Button>
      ),
      two: (
        <>
          <Button variant="text" size="sm">
            Choose a plan
          </Button>
          <Button variant="text" size="sm">
            Remind me later
          </Button>
        </>
      ),
    }),
    onDismiss: { ...slot({ none: undefined, 'close button': fn() }), label: 'Close button', optionLabels: { 'close button': 'Shown' }, description: 'Shows the close button. Called when it is pressed.' },
    dismissLabel: semantic,
    announce: semantic,
  },
  parameters: {
    medo: {
      figma: '209:46',
      subtitle: 'A persistent message inside the page. Stays until the cause is gone or it is dismissed.',
      usage: {
        when: [
          'A message that stays on the page until its cause is gone: missing data, a failed sync, a trial ending.',
          'A banner for the whole app: maintenance, an outage.',
        ],
        whenNot: ['Short feedback after an action: use a Toast.', 'An error of one field: use the field’s error text.', 'A decision: use an Alert Dialog.'],
        do: [
          'Always give it a title and a tone that matches the message.',
          'Offer a way forward with an action.',
          'Set `announce` when it appears after the page has loaded.',
        ],
        dont: ['Stack several alerts; combine them.', 'Use danger for information.', 'Show an alert that cannot be acted on and never goes away.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then through the alert with the next element.', '“New export format”, then “You can now export reports as CSV.” The icon is not read.'],
            ['Set Tone to “danger” (`tone`), then go through the alert again.', 'The same words. The color is not read, so the text has to say what is wrong.'],
            ['Set Actions to “one” (`actions`) and show the close button (`onDismiss`). Go through the alert again.', 'The title, the text, the action as a button, then “Dismiss, button”.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the actions and the close button.'],
          ['Enter / Space', 'Runs the action or closes the alert.'],
        ],
        notes: [
          'The tone is shown by color, icon and title together.',
          'With `announce` the alert is read when it appears: danger and warning at once (`role="alert"`), info and success politely (`role="status"`).',
          'The icon is decorative and hidden from screen readers.',
        ],
      },
      styling: {
        classes: [
          ['medo-alert', 'The alert; info by default.'],
          ['medo-alert--{tone}', '`success`, `warning`, `danger`.'],
          ['medo-alert--banner', 'Full width at the top of a page.'],
          ['medo-alert__icon, __content, __title, __description', 'Parts of the message.'],
          ['medo-alert__actions, __close', 'Actions and close button.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Every alert has a title, an icon and a tone; color is never the only signal. Short-lived feedback after an action is a Toast. ' +
          'Set `announce` when the alert appears after the page has loaded. Styles: `medo-alert medo-alert--info`, `medo-alert--banner`.',
      },
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div style={stack}>
      {examples.map((e) => (
        <Alert key={e.tone} tone={e.tone} title={e.title}>
          {e.text}
        </Alert>
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  name: 'With actions',
  parameters: { docs: { description: { story: 'At most two text buttons, the main one first.' } } },
  render: () => (
    <div style={stack}>
      <Alert
        tone="warning"
        title="Your trial ends in 3 days"
        actions={
          <>
            <Button variant="text" size="sm">
              Choose a plan
            </Button>
            <Button variant="text" size="sm">
              Remind me later
            </Button>
          </>
        }
      >
        Choose a plan to keep your projects.
      </Alert>
      <Alert tone="info" title="A new version is available" />
    </div>
  ),
};

export const Dismissible: Story = {
  parameters: { docs: { description: { story: 'Only when it is safe to hide the message. Danger alerts usually stay until the problem is solved.' } } },
  render: () => <DismissDemo />,
};

export const Banner: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: { story: 'Full width above the app header, for states that affect the whole app (maintenance, offline). One at a time: the most urgent one.' },
    },
  },
  render: () => (
    <Alert
      variant="banner"
      tone="warning"
      title="Scheduled maintenance on Sunday, 2–4 am."
      actions={
        <Button variant="text" size="sm">
          Details
        </Button>
      }
    />
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => <DismissDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    // The alert leaves first (it fades and gives up its height), then it is gone. With reduced motion at once.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await expect(canvas.getByText('New export format').closest('.medo-alert')).toHaveAttribute('data-leaving', 'block');
    }
    await waitFor(() => expect(canvas.queryByText('New export format')).toBeNull());
    await userEvent.click(canvas.getByRole('button', { name: 'Show alert again' }));
    // It fades in (motion) – wait until it is fully visible.
    await waitFor(() => expect(canvas.getByText('New export format')).toBeVisible());
  },
};
