import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FileText } from 'lucide-react';
import { ProgressBar, Skeleton, Spinner } from './Progress';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Meter } from '../statistics/Meter';
import { Step, Stepper } from '../stepper/Stepper';
import { contrastOn, interactionTest, row } from '../story-helpers';

const meta = {
  title: 'Components/Feedback/Progress',
  component: ProgressBar,
  tags: ['autodocs', 'status:beta'],
  args: { label: 'Uploading 3 files', value: 64, description: '2 of 3 files, about 12 s left', size: 'md', status: 'default', showValue: true },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    value: { control: { type: 'range', min: 0, max: 100, step: 1 } },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    status: { control: 'inline-radio', options: ['default', 'success', 'error'] },
  },
  parameters: {
    medo: {
      figma: '244:26',
      subtitle: 'Show that something is happening, and, when possible, how long it will take.',
      usage: {
        when: [
          'Spinner: a short wait in a small place.',
          'Skeleton: content that is still loading.',
          'Progress bar: work that takes longer, such as an upload.',
        ],
        whenNot: ['Less than 300 ms: show nothing.', 'A whole page: show its Skeleton, not a large Spinner.'],
        do: ['Say what is loading.', 'Show how much is done as soon as you know it.', 'Give a Skeleton the shape of the content.'],
        dont: ['Show several Spinners at once.', 'Show a bar that never moves.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the progress bar with the next element.', '“Uploading 3 files, progress bar, 64%”, then “2 of 3 files, about 12 s left”.'],
            ['Set Status to “error” (`status`), then go back to the progress bar.', '“Upload failed, progress bar”, then “Connection lost. Try again.” The words say it, not only the color.'],
          ],
        },
        notes: [
          'Spinner and progress bar are a `progressbar` with a name; the bar also has its value.',
          'Skeletons are hidden from screen readers.',
          'Reduced motion: a slower spinner, a static skeleton and segment.',
        ],
      },
      styling: {
        classes: [
          ['medo-spinner medo-spinner--{size}', 'Spinner; `sm` to `xl`.'],
          ['medo-spinner--{tone}', '`brand`, `neutral`, `on-brand`.'],
          ['medo-progress', 'Progress bar; `--sm`.'],
          ['medo-progress--{state}', '`success`, `error`, `indeterminate`.'],
          ['medo-progress__header, __track, __fill, __description', 'Parts of the bar.'],
          ['medo-skeleton', 'Placeholder; `--circle`, `--rect`.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Nothing under 300 ms, a Spinner for short waits, a Skeleton while content loads, a Progress bar for long or measurable work. ' +
          'Spinner and Progress bar are built on React Aria ProgressBar (role progressbar). Reduced motion: slower spinner, static skeleton and segment.',
      },
    },
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Spinners: Story = {
  parameters: {
    docs: { description: { story: 'Uses the text color of its parent. In a button use `isPending`: the spinner replaces the icon, the label says what happens (“Saving…”).' } },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div style={row}>
        <Spinner size="sm" tone="brand" />
        <Spinner size="md" tone="brand" />
        <Spinner size="lg" tone="brand" />
        <Spinner size="xl" tone="brand" />
        <Spinner size="lg" tone="neutral" />
      </div>
      <div style={row}>
        <Button isPending>Saving…</Button>
        <Button variant="secondary" isPending>
          Loading…
        </Button>
      </div>
    </div>
  ),
};

export const ProgressBars: Story = {
  name: 'Progress bars',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <ProgressBar label="Uploading 3 files" value={64} description="2 of 3 files, about 12 s left" />
      <ProgressBar label="Upload complete" value={100} status="success" description="3 of 3 files" />
      <ProgressBar label="Upload failed" value={64} status="error" description="Connection lost. Try again." />
      <ProgressBar label="Preparing export" isIndeterminate description="This can take a minute" />
      <div style={{ ...row, flexWrap: 'nowrap', gap: 'var(--medo-layout-gap-inline)' }}>
        <FileText aria-hidden="true" style={{ color: 'var(--medo-color-text-secondary)', flexShrink: 0 }} />
        <ProgressBar aria-label="Q3-Report.pdf" size="sm" value={64} showValue={false} style={{ flex: 1 }} />
        <span style={{ font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' }}>64%</span>
      </div>
    </div>
  ),
};

export const Skeletons: Story = {
  parameters: {
    docs: { description: { story: 'Same shape and spacing as the loaded content. Hidden from screen readers; the region is aria-busy.' } },
  },
  render: () => (
    <div aria-busy="true" style={{ display: 'flex', gap: 'var(--medo-layout-gap-content)', alignItems: 'flex-start' }}>
      <Skeleton shape="circle" />
      <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', flex: 1 }}>
        <Skeleton width="40%" />
        <Skeleton lines={3} />
        <Skeleton shape="rect" />
      </div>
    </div>
  ),
};

export const TrackTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'The track shows on every surface',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      {(['outlined', 'elevated', 'filled', 'brand'] as const).map((variant) => (
        <Card key={variant} title={variant} variant={variant}>
          <ProgressBar label="Uploading 3 files" value={38} />
          <Meter shape="ring" aria-label="Storage used" value={64} />
          <Stepper current={1} layout="compact" aria-label={`Checkout, ${variant}`}>
            <Step>Cart</Step>
            <Step>Payment</Step>
            <Step>Done</Step>
          </Stepper>
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // The track says how much is left. It once had the color of a filled card, where a bar at 38% had no end.
    for (const card of canvas.getAllByRole('article')) {
      const part = (selector: string) => getComputedStyle(card.querySelector(selector) as Element);
      const surface = getComputedStyle(card).backgroundColor;
      for (const track of [part('.medo-progress__track').backgroundColor, part('.medo-meter__ring-track').stroke, part('.medo-stepper__segment:not([data-done])').backgroundColor]) {
        await expect(contrastOn(track, surface)).toBeGreaterThan(1.2);
      }
      // The value stays the louder of the two.
      await expect(contrastOn(part('.medo-progress__fill').backgroundColor, surface)).toBeGreaterThan(3);
    }
  },
};
