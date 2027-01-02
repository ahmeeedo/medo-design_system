import type { Meta, StoryObj } from '@storybook/react-vite';
import { Maximize2, MessageSquarePlus, Pause, Pencil, Plus, Trash2, Volume2, X } from 'lucide-react';
import { IconButton } from './IconButton';
import { expect, fn, waitFor, within } from 'storybook/test';
import { interactionTest, row, samplePhoto, semantic, slot } from '../story-helpers';

const meta = {
  title: 'Components/Actions/Icon Button',
  component: IconButton,
  tags: ['autodocs', 'status:beta'],
  args: { 'aria-label': 'Add item', icon: 'plus', variant: 'ghost', size: 'md', isDisabled: false, onPress: fn() },
  argTypes: {
    variant: { control: 'inline-radio', options: ['ghost', 'secondary', 'primary', 'danger'], description: 'media, media-ghost: on images and video. See “On media”.' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    icon: slot({ plus: <Plus />, edit: <Pencil />, delete: <Trash2 />, close: <X /> }),
    'aria-label': { control: 'text', description: 'Accessible name. Also shown as the tooltip (hover or focus).' },
    shortcut: { control: 'text', description: 'Shown in the tooltip (hover or focus), for example “Control+C”.' },
    tooltip: { control: 'text', description: 'Own tooltip text instead of the label. false hides it.' },
    shortcutLabel: semantic,
    href: { control: false },
    target: { control: false },
    rel: { control: false },
    newTabLabel: { control: false },
    onPress: { control: false },
  },
  parameters: {
    medo: {
      figma: '67:2',
      subtitle: 'A square button with an icon instead of a label.',
      usage: {
        when: ['An action that is clear from its icon alone: close, more, edit, copy.', 'Toolbars, table rows and headers with little space.'],
        whenNot: ['The icon is not obvious: use a Button with a label.', 'The main action of an area: use a Button.', 'Links in a text or a list: use a Link.'],
        do: [
          'Name the action with a verb: “Close dialog”, “Copy link”. The name shows as the tooltip.',
          'Use icons people know, and the same icon for the same action everywhere.',
          'Use one of the two media variants on images and video.',
        ],
        dont: [
          'Rely on the tooltip for important information.',
          'Put two different actions behind similar icons side by side.',
          'Turn the tooltip off, unless a visible text already names the button.',
        ],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button with the next element.', 'The name of the action, such as “Add file”, and “button”. The icon is not read. Some screen readers read the tooltip too, which has the same words.'],
            ['Activate it.', 'Nothing new: the focus stays on the button.'],
            ['Turn on Disabled (`isDisabled`), then go back to the button with the next element (not Tab).', 'The same name with “unavailable”, “dimmed” or “disabled”. Tab skips it. That is right.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves the focus to the button and shows the tooltip.'],
          ['Enter / Space', 'Runs the action. With `href` only Enter works: it follows the link.'],
          ['Esc', 'Hides the tooltip.'],
        ],
        notes: [
          'The `aria-label` names the button; the icon is hidden from screen readers.',
          '`shortcut` adds `aria-keyshortcuts` and shows the keys in the tooltip.',
          'Sizes: sm 32, md 40, lg 48 px. Media variants: sm 28 with a 44 px hit area.',
        ],
      },
      styling: {
        classes: [
          ['medo-button medo-button--icon-only', 'Base: the Button styles, square.'],
          ['medo-button--{variant}', '`ghost`, `secondary`, `primary`, `danger`, `media`, `media-ghost`.'],
          ['medo-button--{size}', '`sm`, `md` or `lg`.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component: 'Use an icon button for an action shown only as an icon. `aria-label` is required; it also appears as a tooltip. Shares the Button styles.',
      },
    },
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div style={row}>
      <IconButton {...args} variant="ghost" aria-label="Edit" icon={<Pencil />} />
      <IconButton {...args} variant="secondary" aria-label="Close" icon={<X />} />
      <IconButton {...args} variant="primary" aria-label="Add item" icon={<Plus />} />
      <IconButton {...args} variant="danger" aria-label="Delete" icon={<Trash2 />} />
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <IconButton {...args} size="sm" variant="secondary" />
      <IconButton {...args} size="md" variant="secondary" />
      <IconButton {...args} size="lg" variant="secondary" />
    </div>
  ),
};

const media: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--medo-layout-gap-content)',
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-md)',
  background: `center / cover url("${samplePhoto(2, { width: 800, height: 200 })}")`,
};

export const OnMedia: Story = {
  name: 'On media',
  parameters: {
    docs: {
      description: {
        story:
          'Media icon button: remove, cancel, close and player controls on images and video. `media`: overlay/media circle on busy images (ring outside on focus). `media-ghost`: no fill, on a gradient bar (ring inside). Hover and pressed tint with state/hover-on-media, state/pressed-on-media, the same in both themes. sm 28, md 40, lg 48.',
      },
    },
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', justifyItems: 'start' }}>
      <div style={media}>
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <IconButton key={size} {...args} variant="media" size={size} aria-label="Remove photo" icon={<X />} />
        ))}
      </div>
      <div style={{ ...media, background: `linear-gradient(transparent, var(--medo-color-overlay-media)), center / cover url("${samplePhoto(1, { width: 800, height: 200 })}")` }}>
        <IconButton {...args} variant="media-ghost" size="sm" aria-label="Pause" icon={<Pause />} />
        <IconButton {...args} variant="media-ghost" size="md" aria-label="Mute" icon={<Volume2 />} />
        <IconButton {...args} variant="media-ghost" size="lg" aria-label="Full screen" icon={<Maximize2 />} />
      </div>
    </div>
  ),
};

export const AsLink: Story = {
  name: 'As a link',
  parameters: {
    docs: {
      description: {
        story:
          'For navigation in icon button form (a compact “Give feedback” in a header) pass `href`: it renders an `<a>` with the same look and tooltip. With `target="_blank"` it adds `rel="noopener noreferrer"` and “(opens in a new tab)” to its name.',
      },
    },
  },
  render: () => <IconButton variant="secondary" icon={<MessageSquarePlus />} aria-label="Give feedback" href="#feedback" target="_blank" />,
};

export const LinkTest: Story = {
  ...interactionTest,
  name: 'Link test',
  tags: ['!autodocs'],
  render: () => <IconButton variant="secondary" icon={<MessageSquarePlus />} aria-label="Give feedback" href="#feedback" target="_blank" />,
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Give feedback (opens in a new tab)' });
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('href', '#feedback');
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    // Keyboard focus shows the name as a tooltip at once; Enter presses.
    await userEvent.tab();
    const body = within(document.body);
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveTextContent('Add item'));
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(canvas.getByRole('button', { name: 'Add item' })).toBeInTheDocument();
  },
};

export const ShortcutTest: Story = {
  ...interactionTest,
  name: 'Shortcut test',
  tags: ['!autodocs'],
  args: { shortcut: 'Control+K' },
  play: async ({ canvas }) => {
    // React Aria drops aria-keyshortcuts from its props; the button must still carry it for screen readers.
    await expect(canvas.getByRole('button', { name: 'Add item' })).toHaveAttribute('aria-keyshortcuts', 'Control+K');
  },
};
