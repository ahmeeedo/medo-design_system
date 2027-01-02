import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar, AvatarGroup, type AvatarSize, type AvatarStatus } from './Avatar';
import { interactionTest, pixelsInColor, row, semantic, slot, systemColor, withForcedColors } from '../story-helpers';

// Local sample "photo" (no external request): a soft gradient with a silhouette.
const photo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fc5bd"/><stop offset="1" stop-color="#3f6f8f"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="40" cy="31" r="14" fill="#f1e3d3"/><path d="M14 80c2-16 13-25 26-25s24 9 26 25z" fill="#2c4a5e"/></svg>`,
  );

const sizes: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const statuses: AvatarStatus[] = ['online', 'away', 'busy', 'offline'];
const people = ['Anna Dietrich', 'Lea Meyer', 'Sven Kraus', 'Jonas Bauer', 'Mia Schulz', 'Tom Wagner'];

const meta = {
  title: 'Components/Data display/Avatar',
  component: Avatar,
  tags: ['autodocs', 'status:beta'],
  args: { name: 'Lea Meyer', size: 'lg', shape: 'circle', src: 'photo' },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    status: { control: 'select', options: [undefined, 'online', 'away', 'busy', 'offline'], optionLabels: { undefined: 'None' } },
    src: { ...slot({ none: undefined, photo }), label: 'Image', description: 'Image URL. Without it the initials (or an icon) show.' },
    colorKey: { control: 'text', description: 'Stable id (such as the user id) that picks the initials color. Remove the photo to see it.' },
    statusLabels: semantic,
    decorative: semantic,
    unknownLabel: semantic,
  },
  parameters: {
    medo: {
      figma: '258:26',
      subtitle: 'A picture of a person or an organization, with a reliable fallback.',
      usage: {
        when: ['Show who did something: a comment, a task.', 'Show an organization, as a square.'],
        whenNot: ['A picture that is content: use an Image.', 'A status without a person: use a Badge.'],
        do: [
          'Show the name next to it wherever there is room.',
          'Give a person the same color everywhere.',
          'Show four people of a group and count the rest.',
        ],
        dont: ['Tell people apart only by color.', 'Show an important status only as a dot.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the avatar with the next element.', '“Lea Meyer, image”, once.'],
            ['Set Status to “online” (`status`), then go back to the avatar.', '“Lea Meyer, online, image”. The status is part of the name.'],
            ['Set Image to “none” (`src`), then go back to the avatar.', 'The same name. The initials are not read.'],
          ],
        },
        notes: [
          'The avatar is an image named by the person (`role="img"`); `decorative` hides it.',
          'Fallback: image, then initials, then icon; a broken image never shows.',
          'The status is part of the name, for example “Lea Meyer, online”.',
          'Each status has a shape of its own, so it does not depend on the color: a full dot, a crescent, a dot with a bar, a ring.',
        ],
      },
      styling: {
        classes: [
          ['medo-avatar', 'The avatar.'],
          ['medo-avatar--{size}', '`xs` to `2xl`.'],
          ['medo-avatar--square', 'Organization.'],
          ['medo-avatar--{color}', '`blue`, `violet`, `pink`, `amber`, `green`, `teal`.'],
          ['medo-avatar__image, __initials, __icon, __status', 'Parts.'],
          ['medo-avatar-group', 'Group with “+N”.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Fallback: image, then initials, then icon. Circle = person, square = organization. The initials color comes from ' +
          '`colorKey` (user id), so it stays the same. Next to a visible name set `decorative`. ' +
          'Styles: `medo-avatar medo-avatar--md medo-avatar--circle medo-avatar--teal`.',
      },
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Fallback: Story = {
  parameters: { docs: { description: { story: 'Photo; a broken photo falls back to the initials; without a name, to the icon (person / organization).' } } },
  render: () => (
    <div style={row}>
      <Avatar name="Lea Meyer" src={photo} size="lg" />
      <Avatar name="Lea Meyer" src="/does-not-exist.png" size="lg" />
      <Avatar size="lg" />
      <Avatar name="med.o GmbH" shape="square" size="lg" />
      <Avatar shape="square" size="lg" />
    </div>
  ),
};

export const ShapesAndSizes: Story = {
  name: 'Shapes and sizes',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div style={row}>
        {sizes.map((s) => (
          <Avatar key={s} name="Anna Dietrich" size={s} />
        ))}
      </div>
      <div style={row}>
        {sizes.map((s) => (
          <Avatar key={s} name="med.o GmbH" shape="square" size={s} />
        ))}
      </div>
    </div>
  ),
};

export const Colors: Story = {
  parameters: { docs: { description: { story: 'Six tones, picked from the id. No red: it would read as an error.' } } },
  render: () => (
    <div style={row}>
      {people.map((p) => (
        <Avatar key={p} name={p} size="lg" />
      ))}
    </div>
  ),
};

export const Status: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Online is a full dot, away a crescent, busy a dot with a bar, offline a ring. The shape says it without the color, also at the smallest size.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      {(['2xl', 'lg', 'xs'] as const).map((size) => (
        <div key={size} style={row}>
          <Avatar name="Lea Meyer" src={photo} status="online" size={size} />
          <Avatar name="Sven Kraus" status="away" size={size} />
          <Avatar name="Jonas Bauer" status="busy" size={size} />
          <Avatar name="Mia Schulz" status="offline" size={size} />
        </div>
      ))}
    </div>
  ),
};

export const Group: Story = {
  parameters: { docs: { description: { story: 'Max 4, then “+N”. With `onMorePress`, “+N” is a button that opens the full list.' } } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <AvatarGroup key={s} aria-label="Assignees" size={s} onMorePress={() => {}}>
          {people.map((p, i) => (
            <Avatar key={p} name={p} src={i === 0 ? photo : undefined} />
          ))}
        </AvatarGroup>
      ))}
    </div>
  ),
};

export const StatusShapeTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Every status has a shape of its own',
  render: () => (
    <div style={row}>
      {statuses.map((status) => (
        <Avatar key={status} name="Lea Meyer" status={status} size="xs" />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const status of statuses) await expect(canvas.getByRole('img', { name: `Lea Meyer, ${status}` })).toBeVisible();
    // The high contrast mode leaves no colors, so only the shape is left: each one fills a different part of its box.
    await withForcedColors(async () => {
      const filled = [];
      for (const sign of document.querySelectorAll('.medo-avatar__status')) filled.push(await pixelsInColor(sign, systemColor('CanvasText')));
      await expect(new Set(filled).size, `filled pixels: ${filled.join(', ')}`).toBe(statuses.length);
    });
  },
};
