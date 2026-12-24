import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Ellipsis } from 'lucide-react';
import { Card } from './Card';
import { Button, ButtonGroup } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { Badge } from '../badge/Badge';
import { Image } from '../media/Image';
import { interactionTest, samplePhoto, semantic, slot } from '../story-helpers';

/** Sample media: the Image component (decorative – the card title names the content). In cards the image takes the card's radius. */
const media = <Image src={samplePhoto(0)} alt="" ratio="16:9" radius="none" />;

const grid: React.CSSProperties = {
  display: 'grid',
  gap: 'var(--medo-layout-gap-items)',
  gridTemplateColumns: 'repeat(auto-fill, minmax(var(--medo-size-width-md), 1fr))',
  alignItems: 'stretch',
};

const meta = {
  title: 'Components/Data display/Card',
  component: Card,
  tags: ['autodocs', 'status:beta'],
  args: {
    title: 'Quarterly report',
    subtitle: 'Updated 2 hours ago',
    children: 'Revenue, costs and forecasts for Q3 in one place.',
    variant: 'outlined',
    density: 'standard',
    layout: 'vertical',
    media: 'none',
    headerActions: 'none',
    footer: 'none',
    href: 'none',
  },
  argTypes: {
    title: { control: 'text' },
    subtitle: { control: 'text' },
    children: { control: 'text' },
    variant: { control: 'inline-radio', options: ['outlined', 'elevated', 'filled', 'brand', 'plain'] },
    density: { control: 'inline-radio', options: ['standard', 'compact'] },
    media: slot({ none: undefined, image: media }),
    /* Layout only matters with media. */
    layout: { control: 'inline-radio', options: ['vertical', 'horizontal'], if: { arg: 'media', truthy: true } },
    headerActions: slot({ none: undefined, 'more menu': <IconButton variant="ghost" size="sm" icon={<Ellipsis />} aria-label="More actions" /> }),
    footer: slot({
      none: undefined,
      buttons: (
        <ButtonGroup>
          <Button variant="secondary" size="sm">
            Later
          </Button>
          <Button size="sm">Invite</Button>
        </ButtonGroup>
      ),
    }),
    href: { ...slot({ none: undefined, link: '#' }), label: 'Link', optionLabels: { link: 'Whole card' }, description: 'Makes the whole card a link. Hover or focus it to see the state.' },
    headingLevel: semantic,
    linkProps: semantic,
  },
  /* Single cards get a realistic width; stories with parameters.width set their own. */
  decorators: [(Story, { parameters }) => <div style={{ maxInlineSize: parameters.width ?? 'var(--medo-size-width-xl)' }}>{Story()}</div>],
  parameters: {
    medo: {
      figma: '177:26',
      subtitle: 'A container for one topic: title, optional media, content and actions.',
      usage: {
        when: ['One topic with a title, optional media, content and actions.', 'Teasers that link to a detail page.'],
        whenNot: ['Lists of similar objects: use a List view or a Table.', 'Grouping fields of a form: use a section with a heading.'],
        do: [
          'Give every card a title.',
          'Link the whole card (`href`) when it leads to one page. Buttons in its footer are only for a second action.',
          'Use the same variant for cards side by side.',
          'Place several cards in a Grid: they are always `items` apart (16 px on phones, 24 px from tablet).',
        ],
        dont: ['Put a link card inside a link card.', 'Mix many variants on one page.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then through the card with the next element.', 'The title as a heading of level 3, then the subtitle and the text.'],
            ['Set Link to “link” (`href`), then go through the card again.', 'The title is a heading and a link. The rest of the card is read as text, not as a link.'],
            ['Set Footer to “buttons” (`footer`), then go through the card again.', 'After the text each button on its own, with its name.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the card link and then to the buttons.'],
          ['Enter', 'Follows the card link.'],
        ],
        notes: ['An `<article>` with a real heading.', 'An interactive card has one link: the title, stretched over the card.', 'Buttons stay clickable above the link.'],
      },
      styling: {
        classes: [
          ['medo-card', 'The card; outlined by default.'],
          ['medo-card--{variant}', '`elevated`, `filled`, `brand`, `plain`.'],
          ['medo-card--compact, --horizontal', 'Density and layout.'],
          ['medo-card__media, __header, __title, __subtitle', 'Media and header. An image in the media has no radius of its own: the card rounds the outer corners, the edge towards the content stays square.'],
          ['medo-card__body, __footer', 'Content and actions.'],
          ['medo-card__link', 'Stretched title link.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'Rendered as an `<article>` with a real heading. A card is either **interactive** (`href`: the title link covers the card) ' +
          'or holds **actions** (buttons in the footer). Buttons stay clickable above the link. ' +
          'Styles: `medo-card medo-card--outlined`, `medo-card--compact`, `medo-card--horizontal`.',
      },
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  parameters: {
    width: 'none',
    docs: {
      description: { story: 'Outlined is the default. Elevated for attention or drag, filled inside white areas, brand once per view, plain for editorial lists.' },
    },
  },
  render: () => (
    <div style={grid}>
      {(['outlined', 'elevated', 'filled', 'brand', 'plain'] as const).map((v) => (
        <Card key={v} variant={v} title={v[0].toUpperCase() + v.slice(1)} subtitle="Supporting text">
          One topic per card, with a short summary.
        </Card>
      ))}
    </div>
  ),
};

export const WithActions: Story = {
  name: 'With actions',
  parameters: { docs: { description: { story: 'Footer buttons finish a task in the card (ButtonGroup context="footer"). Card-wide actions sit next to the title.' } } },
  render: () => (
    <Card
      title="Invite your team"
      subtitle="3 seats left"
      headerActions={<IconButton variant="ghost" size="sm" icon={<Ellipsis />} aria-label="More actions" />}
      footer={
        <ButtonGroup>
          <Button variant="secondary" size="sm">
            Later
          </Button>
          <Button size="sm">Invite</Button>
        </ButtonGroup>
      }
    >
      Projects are easier with others. Invite people by e-mail.
    </Card>
  ),
};

export const Interactive: Story = {
  parameters: { docs: { description: { story: 'The whole card opens the item. One link, one tab stop, read once by screen readers.' } } },
  render: () => (
    <Card href="/articles/design-tokens-2" media={media} title="Design tokens 2.0" subtitle="Article, 5 min read">
      What changed in colors, spacing and typography.
    </Card>
  ),
};

export const Horizontal: Story = {
  parameters: { width: 'var(--medo-size-width-4xl)', docs: { description: { story: 'Media on the left, for lists. Compact density for dense layouts and mobile.' } } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-items)' }}>
      <Card layout="horizontal" href="/articles/design-tokens-2" media={media} title="Design tokens 2.0" subtitle="Article, 5 min read">
        What changed in colors, spacing and typography.
      </Card>
      <Card
        layout="horizontal"
        density="compact"
        media={media}
        title="Onboarding flow"
        subtitle={
          <Badge tone="success" size="sm" dot>
            Live
          </Badge>
        }
      >
        Three steps instead of five.
      </Card>
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <Card href="#tokens" media={media} title="Design tokens 2.0" subtitle="Article, 5 min read">
        What changed in colors, spacing and typography.
      </Card>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    // One link for the whole card: one tab stop, named by the title.
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(1);
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Design tokens 2.0' })).toHaveFocus();
  },
};
