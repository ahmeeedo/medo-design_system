import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Ellipsis } from 'lucide-react';
import { Card } from './Card';
import { Button, ButtonGroup } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { Badge } from '../badge/Badge';
import { Image } from '../media/Image';
import { Toggletip } from '../popover/Popover';
import { interactionTest, isOnTop, samplePhoto, semantic, slot } from '../story-helpers';

/** Sample media: the Image component (decorative – the card title names the content). In cards the image takes the card's radius. */
const media = <Image src={samplePhoto(0)} alt="" ratio="16:9" radius="none" />;

/** Explains the title. A button of its own, so the heading stays the title alone. */
const explanation = <Toggletip aria-label="About revenue">Everything that was paid in this period, before refunds.</Toggletip>;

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
    titleAction: 'none',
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
    titleAction: slot({
      none: undefined,
      explanation,
      badge: (
        <Badge size="sm" tone="info">
          New
        </Badge>
      ),
    }),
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
        when: ['One topic with a title, and if needed a picture and buttons.', 'A link to a page about the topic.'],
        whenNot: ['Many objects of one kind: use a List View or a Table.', 'Fields that are saved together with the rest of a form: use a heading. Fields with a save button of their own stand in a Card.'],
        do: [
          'Give every Card a title.',
          'Make the whole Card a link when it leads to one page.',
          'Use one variant for Cards side by side.',
        ],
        dont: ['Put a link Card into a link Card.', 'Mix many variants on one page.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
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
        notes: ['An `<article>` with a real heading.', 'An info button goes into `titleAction`, not into `title`: in the title its name would become part of the heading.', 'An interactive card has one link: the title, stretched over the card.', 'Buttons stay clickable above the link.'],
      },
      styling: {
        classes: [
          ['medo-card', 'The card; outlined by default.'],
          ['medo-card--{variant}', '`elevated`, `filled`, `brand`, `plain`.'],
          ['medo-card--compact, --horizontal', 'Density and layout.'],
          ['medo-card__media, __header, __title, __subtitle', 'Media and header. An image in the media has no radius of its own: the card rounds the outer corners, the edge towards the content stays square.'],
          ['medo-card__title-row, __title-action', 'The title with something that belongs to it, such as an info button, on its first line.'],
          ['medo-card__header-actions', 'Actions beside the title. In a narrow card they stand below it.'],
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

export const TitleAction: Story = {
  name: 'With an explanation',
  parameters: {
    docs: {
      description: {
        story: '`titleAction` is for one small thing that belongs to the title: a Toggletip that explains it, or a Badge. It stands on the first line of the title and is not part of the heading.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-items)' }}>
      <Card title="Revenue" subtitle="This month" titleAction={explanation} headerActions={<IconButton variant="ghost" size="sm" icon={<Ellipsis />} aria-label="More actions" />}>
        Up 8% from last month.
      </Card>
      <Card title="Revenue from customers who came back within a year" titleAction={explanation}>
        Up 3% from last month.
      </Card>
    </div>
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

export const HeaderTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Title, explanation and actions in a narrow card',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-items)', inlineSize: 'var(--medo-size-width-lg)' }}>
      <Card title="Revenue from customers who came back" titleAction={explanation}>
        Up 3% from last month.
      </Card>
      <Card title="Contrast ratio" headerActions={<Button size="sm">Swap the colors</Button>}>
        4.6 : 1
      </Card>
      <Card title="Contrast ratio" headerActions={<IconButton variant="ghost" size="sm" icon={<Ellipsis />} aria-label="More actions" />}>
        4.6 : 1
      </Card>
      <Card title="Linked" href="#linked" titleAction={explanation} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const [explained, wide, narrow, linked] = canvas.getAllByRole('article');
    const box = (el: Element) => el.getBoundingClientRect();
    // The heading is the title alone; the button comes right after it, centered on its first line.
    const title = within(explained).getByRole('heading', { name: 'Revenue from customers who came back' });
    const info = within(explained).getByRole('button', { name: 'About revenue' });
    await expect(title.compareDocumentPosition(info) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const line = parseFloat(getComputedStyle(title).lineHeight);
    await expect(box(title).height).toBeGreaterThan(line * 1.5);
    await expect(Math.abs(box(info).top + box(info).height / 2 - (box(title).top + line / 2))).toBeLessThan(1);
    await expect(box(info).right).toBeLessThanOrEqual(box(explained).right);
    // A wide button moves below the title instead of breaking its words; a small one stays beside it.
    const heading = (card: HTMLElement) => box(within(card).getByRole('heading'));
    await expect(box(within(wide).getByRole('button')).top).toBeGreaterThanOrEqual(heading(wide).bottom);
    await expect(heading(wide).height).toBeLessThan(line * 1.5);
    await expect(box(within(narrow).getByRole('button')).top).toBeLessThan(heading(narrow).bottom);
    // In a card that is a link as a whole the button still takes its own press.
    const inLink = within(linked).getByRole('button', { name: 'About revenue' });
    await expect(isOnTop(inLink)).toBe(true);
    await userEvent.click(inLink);
    await waitFor(() => expect(within(document.body).getByText(/before refunds/)).toBeVisible());
  },
};
