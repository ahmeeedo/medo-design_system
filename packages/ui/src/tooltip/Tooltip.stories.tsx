import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Bell, Copy, Download, Link2, Settings } from 'lucide-react';
import { Tooltip, TooltipTrigger, formatShortcut } from './Tooltip';
import { IconButton } from '../icon-button/IconButton';
import { Button } from '../button/Button';
import { interactionTest, row } from '../story-helpers';

const meta = {
  title: 'Components/Overlays/Tooltip',
  component: Tooltip,
  tags: ['autodocs', 'status:beta'],
  args: { children: 'Copy link', placement: 'top', offset: 8 },
  argTypes: {
    children: { control: 'text' },
    placement: { control: 'inline-radio', options: ['top', 'bottom', 'start', 'end'] },
    offset: { control: { type: 'number', min: 0, max: 24, step: 4 } },
  },
  parameters: {
    medo: {
      figma: '154:29',
      subtitle: 'A short text label on hover or keyboard focus. Mainly names icon-only buttons.',
      usage: {
        when: ['Name an icon-only button (automatic for Icon Buttons).', 'Show a keyboard shortcut.', 'Show the full text of a truncated label.'],
        whenNot: ['Information users need: put it on the page.', 'Interactive content: use a Popover. For a short explanation behind an info button, use its `Toggletip`.', 'On touch devices: there is no hover.'],
        do: [
          'Keep it to a few words.',
          'Use it on focusable elements only.',
          "Write a shortcut with `formatShortcut('Mod+C')`: “⌘ C” on Apple devices, “Ctrl C” elsewhere. Icon Buttons do it themselves.",
        ],
        dont: ['Put links or buttons inside.', 'Repeat the visible label in a tooltip.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button. With NVDA use Tab, so the tooltip opens.', '“Copy link, button”. The tooltip has the same words and may be read a second time.'],
            ['With NVDA: press Esc.', 'The tooltip closes. The focus stays on the button.'],
            ['On the phone: go to the button with the next element.', '“Copy link, button”. No tooltip opens on touch, and the name says enough without it.'],
          ],
        },
        keyboard: [
          ['Tab', 'Focus shows the tooltip at once.'],
          ['Esc', 'Hides the tooltip.'],
        ],
        notes: [
          'Opens after 500 ms on hover and instantly on keyboard focus.',
          'Icon Buttons show their `aria-label` as the tooltip, so sighted users see the same name.',
          'Esc hides it without moving the focus (WCAG 1.4.13).',
        ],
      },
      styling: {
        classes: [
          ['medo-tooltip', 'The tooltip.'],
          ['medo-tooltip__shortcut', 'Keyboard shortcut inside.'],
        ],
        states: ['data-entering', 'data-exiting', 'data-placement'],
      },
    },
    docs: {
      description: {
        component:
          'Built on React Aria TooltipTrigger: 500 ms delay on hover, instant on keyboard focus, Esc closes, no tooltip on touch. ' +
          'Icon Buttons show their label as a tooltip automatically. Never put links or buttons inside. Use a Popover.',
      },
    },
  },
  decorators: [(Story) => <div style={{ paddingBlock: 'var(--medo-space-12)' }}>{Story()}</div>],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <TooltipTrigger defaultOpen>
      <IconButton aria-label="Copy link" tooltip={false} icon={<Link2 />} variant="secondary" />
      <Tooltip {...args} />
    </TooltipTrigger>
  ),
};

export const Variants: Story = {
  parameters: { docs: { description: { story: 'Label, label with shortcut, long text wraps at 240 px.' } } },
  render: () => (
    <div style={{ ...row, gap: 'var(--medo-space-24)', alignItems: 'flex-end' }}>
      <TooltipTrigger defaultOpen>
        <IconButton aria-label="Copy" tooltip={false} icon={<Copy />} variant="secondary" />
        <Tooltip>Copy</Tooltip>
      </TooltipTrigger>
      <TooltipTrigger defaultOpen>
        <IconButton aria-label="Copy link" tooltip={false} shortcut="Control+L" icon={<Link2 />} variant="secondary" />
        <Tooltip shortcut={formatShortcut('Control+L')}>Copy link</Tooltip>
      </TooltipTrigger>
      <TooltipTrigger defaultOpen>
        <Button variant="secondary" startIcon={<Download />}>
          Download
        </Button>
        <Tooltip>Download all selected files as a ZIP archive</Tooltip>
      </TooltipTrigger>
    </div>
  ),
};

export const OnIconButtons: Story = {
  name: 'On icon buttons',
  parameters: {
    docs: { description: { story: 'Hover or tab through the toolbar: each Icon Button shows its label. Moving to a neighbor shows its tooltip at once.' } },
  },
  render: () => (
    <div role="toolbar" aria-label="Actions" style={row}>
      <IconButton aria-label="Copy" icon={<Copy />} />
      <IconButton aria-label="Notifications" icon={<Bell />} />
      <IconButton aria-label="Settings" shortcut="Control+," icon={<Settings />} />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => <IconButton aria-label="Copy link" icon={<Link2 />} variant="secondary" />,
  play: async ({ userEvent }) => {
    const body = within(document.body);
    // Keyboard focus opens it at once, Esc closes it, focus stays.
    await userEvent.tab();
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveTextContent('Copy link'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('tooltip')).toBeNull());
    await expect(body.getByRole('button', { name: 'Copy link' })).toHaveFocus();
  },
};

const CORNERS = [
  { placement: 'top', opens: 'bottom', style: { insetBlockStart: 0, insetInlineStart: '50%' } },
  { placement: 'bottom', opens: 'top', style: { insetBlockEnd: 0, insetInlineStart: '50%' } },
  { placement: 'start', opens: 'right', style: { insetBlockStart: '50%', insetInlineStart: 0 } },
  { placement: 'end', opens: 'left', style: { insetBlockStart: '50%', insetInlineEnd: 0 } },
] as const;

export const NoRoomTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: no room on the preferred side',
  render: () => (
    <>
      {CORNERS.map(({ placement, style }) => (
        <div key={placement} style={{ position: 'fixed', ...style }}>
          <TooltipTrigger>
            <IconButton aria-label={`Edge ${placement}`} tooltip={false} icon={<Settings />} />
            <Tooltip placement={placement}>Open settings</Tooltip>
          </TooltipTrigger>
        </div>
      ))}
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const { placement, opens } of CORNERS) {
      await userEvent.tab(); // keyboard focus opens it at once
      await expect(canvas.getByRole('button', { name: `Edge ${placement}` })).toHaveFocus();
      await waitFor(() => expect(document.querySelector('.medo-tooltip:not([data-exiting])')).toHaveAttribute('data-placement', opens));
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(document.querySelector('.medo-tooltip')).toBeNull());
    }
  },
};
