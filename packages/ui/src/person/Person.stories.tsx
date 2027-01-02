import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { Person } from './Person';
import { Badge } from '../badge/Badge';
import { Example, Examples, interactionTest } from '../story-helpers';

const meta = {
  title: 'Components/Data display/Person',
  component: Person,
  tags: ['autodocs', 'status:beta'],
  args: { name: 'Anna Schmidt', description: 'Product designer', size: 'md', shape: 'circle', status: undefined },
  argTypes: {
    name: { control: 'text' },
    description: { control: 'text', if: { arg: 'size', neq: 'sm' } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    status: { control: 'select', options: [undefined, 'online', 'away', 'busy', 'offline'] },
    src: { control: false },
    colorKey: { control: false },
    statusLabels: { control: false },
    href: { control: false },
    target: { control: false },
    rel: { control: false },
    onPress: { control: false },
  },
  parameters: {
    medo: {
      figma: '824:113',
      subtitle: 'A person in one line: the picture, the name and a second line when it helps.',
      usage: {
        when: ['To name a person or an organization in a table, a menu, a list or a byline, with the picture beside the name.'],
        whenNot: [
          'For the picture alone: use an Avatar.',
          'For several people in little room: use an Avatar Group.',
          'For a row that is pressed as a whole and holds more than a name: use a List Row.',
        ],
        do: [
          'Keep the second line to one short fact: a role, an address, a time.',
          'Use the small size in table rows and menus.',
          'Set `href` when the name leads to a profile. The whole person is then one link.',
        ],
        dont: ['Put more than one fact into the second line.', 'Give a name less room than it needs when the layout is yours to decide.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the next element.', '“Anna Schmidt”, then “Product designer”. The picture is skipped.'],
            ['Go to the heading “With a status”.', '“Ben Okafor, online”, then “Engineer”.'],
            ['Go to the heading “As a link”, then to the link.', '“Anna Schmidt Product designer, link”.'],
          ],
        },
        notes: [
          'The picture is decoration beside the name and hidden from screen readers.',
          'A status has a color and a shape of its own on the picture. Screen readers hear it in words after the name.',
          'A name that is cut off is still read in full, and shows in full when the pointer rests on it.',
          'As a link the whole person is one link with one focus ring. On a touch screen it has an area of 44 px.',
        ],
      },
      styling: {
        classes: [
          ['medo-person', 'The picture and the text in one line.'],
          ['medo-person--sm, --md, --lg', 'Picture of 24, 32 or 40 px.'],
          ['medo-person--link', 'The whole person is a link.'],
          ['medo-person__text', 'Holds the name and the second line.'],
          ['medo-person__name, medo-person__description', 'One line each, cut off with an ellipsis.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'A Person shows who something belongs to: the Avatar, the name and, from the medium size on, one more line. It takes the width its text needs and never more than its place. Shape, colors of the initials and the status come from the Avatar. Styles: `medo-person`.',
      },
    },
  },
} satisfies Meta<typeof Person>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--medo-layout-gap-group)' } as const;

export const Playground: Story = {};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Three sizes that follow the Avatar: 24, 32 and 40 px. The small one has one line.' } } },
  render: () => (
    <div style={row}>
      <Person size="sm" name="Anna Schmidt" />
      <Person size="md" name="Anna Schmidt" description="Product designer" />
      <Person size="lg" name="Anna Schmidt" description="Product designer" />
    </div>
  ),
};

export const SecondLine: Story = {
  name: 'The second line',
  parameters: { docs: { description: { story: 'One short fact that tells people apart or says what they did.' } } },
  render: () => (
    <div style={row}>
      <Person name="Jonas Weber" description="Practice manager" />
      <Person name="Mira Petrov" description="mira.petrov@example.com" />
      <Person name="Sam Lindqvist" description="Edited 2 hours ago" />
    </div>
  ),
};

export const Status: Story = {
  name: 'With a status',
  parameters: { docs: { description: { story: 'The sign of the Avatar: each status has a shape of its own. Screen readers hear its meaning after the name.' } } },
  render: () => (
    <div style={row}>
      <Person name="Ben Okafor" description="Engineer" status="online" />
      <Person name="Carla Mendes" description="Back at 2 pm" status="away" />
      <Person name="Jonas Bauer" description="In a meeting" status="busy" />
      <Person name="Mia Schulz" description="On vacation" status="offline" />
    </div>
  ),
};

export const LongName: Story = {
  name: 'A long name',
  parameters: { docs: { description: { story: 'In a narrow place the name and the line are cut off. The full name shows when the pointer rests on it.' } } },
  render: () => (
    <div style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
      <Person name="Maximilian Alexander von Hohenberg" description="Head of clinical operations and quality" />
    </div>
  ),
};

export const AsALink: Story = {
  name: 'As a link',
  parameters: { docs: { description: { story: 'With `href` the whole person is one link. The name is underlined under the pointer.' } } },
  render: () => <Person name="Anna Schmidt" description="Product designer" href="#profile" />,
};

const list = { display: 'grid', inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%', margin: 0, padding: 0, listStyle: 'none' } as const;
const item = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: 'var(--medo-space-4)',
  paddingBlock: 'var(--medo-space-3)',
  borderBlockEnd: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
} as const;

export const InUse: Story = {
  parameters: { docs: { description: { story: 'The members of a workspace: the small size in every row, the role as a Badge.' } } },
  render: () => (
    <ul style={list} aria-label="Members">
      {[
        ['Anna Schmidt', 'Owner'],
        ['Ben Okafor', 'Editor'],
        ['Carla Mendes', 'Viewer'],
      ].map(([name, role]) => (
        <li key={name} style={item}>
          <Person size="sm" name={name} />
          <Badge size="sm" tone={role === 'Owner' ? 'brand' : 'neutral'}>
            {role}
          </Badge>
        </li>
      ))}
    </ul>
  ),
};

export const Test: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-space-4)', justifyItems: 'start' }}>
      <span data-testid="sizes">
        <Examples>
          <Example label="sm">
            <Person size="sm" name="Anna Schmidt" description="Not shown" />
          </Example>
          <Example label="md">
            <Person name="Anna Schmidt" description="Product designer" />
          </Example>
          <Example label="lg">
            <Person size="lg" name="Anna Schmidt" description="Product designer" />
          </Example>
        </Examples>
      </span>
      <span data-testid="status">
        <Person name="Ben Okafor" description="Engineer" status="online" />
      </span>
      <div data-testid="narrow" style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
        <Person name="Maximilian Alexander von Hohenberg" description="Head of clinical operations and quality" />
      </div>
      <span data-testid="link">
        <Person name="Anna Schmidt" description="Product designer" href="#profile" />
      </span>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const part = (id: string) => canvas.getByTestId(id);

    await step('the picture is decoration; the small size has one line', async () => {
      const [small, medium, large] = [...part('sizes').querySelectorAll('.medo-person')] as HTMLElement[];
      const picture = (el: HTMLElement) => el.querySelector('.medo-avatar')!;
      await expect(picture(medium)).toHaveAttribute('aria-hidden', 'true');
      await expect([small, medium, large].map((el) => picture(el).getBoundingClientRect().width)).toEqual([24, 32, 40]);
      await expect(small.querySelector('.medo-person__description')).toBeNull();
      await expect(within(medium).getByText('Product designer')).toBeVisible();
    });

    await step('the meaning of the status is read after the name', async () => {
      await expect(part('status').querySelector('.medo-person__name')).toHaveTextContent('Ben Okafor, online');
    });

    await step('a long name is cut off and shows in full under the pointer', async () => {
      const person = part('narrow').querySelector('.medo-person') as HTMLElement;
      const name = person.querySelector('.medo-person__name') as HTMLElement;
      await expect(person.getBoundingClientRect().width).toBeLessThanOrEqual(part('narrow').getBoundingClientRect().width);
      await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
      await expect(getComputedStyle(name).textOverflow).toBe('ellipsis');
      await expect(getComputedStyle(name).overflowX).toBe('hidden');
      await userEvent.hover(name);
      await waitFor(() => expect(name).toHaveAttribute('title', 'Maximilian Alexander von Hohenberg'));
      // A name that fits gets no title.
      const short = part('status').querySelector('.medo-person__name') as HTMLElement;
      await userEvent.hover(short);
      await expect(short).not.toHaveAttribute('title');
    });

    await step('as a link the whole person is one link; the name is underlined under the pointer', async () => {
      const link = within(part('link')).getByRole('link', { name: 'Anna Schmidt Product designer' });
      const name = link.querySelector('.medo-person__name') as HTMLElement;
      await expect(getComputedStyle(name).textDecorationLine).toBe('none');
      await userEvent.hover(link);
      await waitFor(() => expect(getComputedStyle(name).textDecorationLine).toBe('underline'));
      await userEvent.unhover(link);
      await userEvent.tab();
      for (let i = 0; i < 4 && document.activeElement !== link; i++) await userEvent.tab();
      await expect(link).toHaveFocus();
      await waitFor(() => expect(getComputedStyle(link).boxShadow).not.toBe('none'));
    });
  },
};
