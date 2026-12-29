import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Package, ShoppingCart, Users } from 'lucide-react';
import { Stat, StatGroup } from './Stat';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Grid } from '../layout/Layout';
import { ProgressBar } from '../progress/Progress';
import { interactionTest, slot } from '../story-helpers';

const EURO = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;

const meta = {
  title: 'Components/Data display/Statistics',
  component: Stat,
  tags: ['autodocs', 'status:beta'],
  args: { label: 'Revenue', value: 12480, formatOptions: EURO, change: '+8.2%', trend: 'up', comparison: 'from last week', size: 'md', variant: 'plain', order: 'label-first', layout: 'stacked', isLoading: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    trend: { control: 'inline-radio', options: [undefined, 'up', 'down', 'flat'], optionLabels: ['None', 'Up', 'Down', 'Flat'] },
    tone: { control: 'inline-radio', options: [undefined, 'positive', 'negative', 'neutral'], optionLabels: ['Follows the trend', 'Positive', 'Negative', 'Neutral'] },
    variant: { control: 'inline-radio', options: ['plain', 'outlined', 'filled'] },
    order: { control: 'inline-radio', options: ['label-first', 'value-first'] },
    layout: { control: 'inline-radio', options: ['stacked', 'inline'] },
    icon: slot({ none: undefined, users: <Users />, cart: <ShoppingCart /> }),
    formatOptions: { control: false },
    errorMessage: { control: false },
    errorAction: { control: false },
    emptyText: { control: false },
    children: { control: false },
  },
  parameters: {
    medo: {
      figma: '712:121',
      subtitle: 'Numbers people should see at a glance, with their label and how they changed.',
      usage: {
        when: [
          'A number people should see at a glance: revenue, open orders, people online.',
          'A few numbers at the start of a page that say how things stand.',
        ],
        whenNot: [
          'Many numbers to compare: use a Table.',
          'A course over time that people read point by point: use a chart.',
          'Progress of a task that runs: use a Progress Bar.',
        ],
        do: [
          'Give the number a comparison, such as the change from last week. A number alone says little.',
          'Say in words what the change compares with.',
          'Set the tone when down is good news, as with returns or costs.',
          'Round large numbers: 518M reads faster than 517,893,412.',
        ],
        dont: ['Show more than five numbers in one group.', 'Put tiles into a StatGroup: outlined and filled Stats stand in a Grid.', 'Use color as the only sign of good or bad.', 'Shorten the label until only insiders know what is counted.'],
      },
      a11y: {
        notes: [
          'Label and number are a term and its description, so screen readers read them as a pair.',
          'The arrow of the change is a picture. Screen readers hear a word in its place: up, down or no change.',
          'With the number above the label, screen readers still hear the label first.',
          'While it loads, the Stat is marked as busy and screen readers hear “Loading” in place of the number.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then on with the next element.', '“Revenue”, then “€12,480”, then “Up, +8.2%” and “from last week”.'],
            ['Set Trend to “Down” (`trend`), then read the change again.', '“Down” before the change, not only another color.'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-stat medo-stat--{size}', 'The Stat; `sm`, `md`, `lg` set the size of the number.'],
          ['medo-stat--outlined, medo-stat--filled', 'A tile of its own: with a border, or on a subtle surface.'],
          ['medo-stat--value-first', 'The number above the label.'],
          ['medo-stat--inline', 'Label and number on one line.'],
          ['medo-stat__icon', 'The icon in front.'],
          ['medo-stat__label', 'The label.'],
          ['medo-stat__value', 'The number. With `medo-stat__value--message` a text stands in its place.'],
          ['medo-stat__change', 'The Badge with the change and the comparison.'],
          ['medo-stat__extra', 'The free area below.'],
          ['medo-stat-group', 'Plain Stats in one row with dividers; the Stats stand in `medo-stat-group__list`.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Stat shows one number with its label and, if wanted, how it changed. Plain, it stands in a `Card` or in the row of a `StatGroup`; `outlined` or `filled`, it is a tile of its own, and several tiles stand in a `Grid`. The area below the number takes anything that explains it, such as a `ProgressBar`. Styles: `medo-stat`.',
      },
    },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

const narrow = { inlineSize: 'var(--medo-size-width-xl)', maxInlineSize: '100%' };

export const Playground: Story = {};

export const Trend: Story = {
  parameters: { docs: { description: { story: 'The arrow says where the number went, the tone says whether that is good. Fewer returns are good news with an arrow down. A `StatGroup` puts plain Stats into one row with dividers; with less room it becomes two columns, then one.' } } },
  render: () => (
    <StatGroup aria-label="This week">
      <Stat label="Revenue" value={12480} formatOptions={EURO} change="+8.2%" trend="up" comparison="from last week" />
      <Stat label="Orders" value={312} change="-3.1%" trend="down" comparison="from last week" />
      <Stat label="Returns" value={12} change="-4" trend="down" tone="positive" comparison="from last week" />
      <Stat label="Average order" value={40} formatOptions={{ style: 'currency', currency: 'EUR' }} change="0%" trend="flat" comparison="from last week" />
    </StatGroup>
  ),
};

export const WithIcon: Story = {
  name: 'With an icon',
  parameters: { docs: { description: { story: 'An icon helps to find a number among several. Stats as tiles of their own stand in a `Grid`.' } } },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <Stat variant="outlined" icon={<Users />} label="New customers" value={1204} change="+48" trend="up" comparison="this month" />
      <Stat variant="outlined" icon={<ShoppingCart />} label="Orders" value={312} change="-3.1%" trend="down" comparison="this month" />
      <Stat variant="outlined" icon={<Package />} label="Shipped" value={298} />
    </Grid>
  ),
};

export const WithGoal: Story = {
  name: 'With a goal',
  parameters: { docs: { description: { story: 'The area below the number takes what explains it, here a Progress Bar with the goal.' } } },
  render: () => (
    <Stat variant="outlined" label="Revenue this month" value={9600} formatOptions={EURO} style={narrow}>
      <ProgressBar size="sm" label="Goal €15,000" value={64} />
    </Stat>
  ),
};

export const ValueFirst: Story = {
  name: 'Number first',
  parameters: { docs: { description: { story: 'For a page that shows off a number. Screen readers still hear the label first.' } } },
  render: () => <Stat size="lg" order="value-first" label="components, each tested with a keyboard and a screen reader" value={51} style={narrow} />,
};

export const InCard: Story = {
  name: 'In a card',
  parameters: { docs: { description: { story: 'The Card names the subject and brings actions and a foot; the Stat inside stays plain and names what is counted.' } } },
  render: () => (
    <Card title="Orders" footer={<span style={{ font: 'var(--medo-typography-caption)', color: 'var(--medo-color-text-secondary)' }}>Updated 5 minutes ago</span>} style={narrow}>
      <Stat label="This week" value={312} change="-3.1%" trend="down" comparison="from last week" />
    </Card>
  ),
};

export const Inline: Story = {
  name: 'Compact rows',
  parameters: { docs: { description: { story: 'Label and number on one line, for several numbers in little room.' } } },
  render: () => (
    <Card title="This week" style={narrow}>
      <div className="medo-stack medo-gap-content">
        <Stat layout="inline" label="Visitors" value={24512} change="+12%" trend="up" />
        <Stat layout="inline" label="Sign-ups" value={1204} change="+4%" trend="up" />
        <Stat layout="inline" label="Conversion" value="4.9%" change="-0.3%" trend="down" />
      </div>
    </Card>
  ),
};

export const OnTiles: Story = {
  name: 'On tiles',
  parameters: { docs: { description: { story: 'Small numbers on a subtle surface, without a change, two side by side in a `Grid`.' } } },
  render: () => (
    <Grid columns={2} gap="content" style={narrow}>
      <Stat variant="filled" size="sm" label="Orders" value={312} />
      <Stat variant="filled" size="sm" label="Average order" value={40} formatOptions={{ style: 'currency', currency: 'EUR' }} />
    </Grid>
  ),
};

export const States: Story = {
  parameters: { docs: { description: { story: 'Loading, no data and an error look different, so nobody takes a missing number for a zero.' } } },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <Stat variant="outlined" label="Revenue" isLoading />
      <Stat variant="outlined" label="Revenue" />
      <Stat
        variant="outlined"
        label="Revenue"
        errorMessage="Could not load"
        errorAction={
          <Button variant="text" size="sm">
            Try again
          </Button>
        }
      />
    </Grid>
  ),
};

const top = (el: Element) => Math.round(el.getBoundingClientRect().top);

export const Test: Story = {
  ...interactionTest,
  render: () => (
    <div className="medo-stack medo-gap-group">
      <div data-testid="plain">
        <Stat label="Revenue" value={12480.5} formatOptions={{ style: 'currency', currency: 'EUR' }} change="+8.2%" trend="up" comparison="from last week" />
      </div>
      <I18nProvider locale="de-DE">
        <div data-testid="german">
          <Stat label="Umsatz" value={12480.5} formatOptions={{ style: 'currency', currency: 'EUR' }} />
        </div>
      </I18nProvider>
      <div data-testid="down-good">
        <Stat label="Returns" value={0} change="-4" trend="down" tone="positive" />
      </div>
      <div data-testid="only-comparison">
        <Stat label="Customers" value="1,204" comparison="since January" />
      </div>
      <div data-testid="only-trend">
        <Stat label="Customers" value={1204} trend="up" />
      </div>
      <div data-testid="only-change">
        <Stat label="Customers" value={1204} change="+48" />
      </div>
      <div data-testid="not-a-number">
        <Stat label="Average" value={Number.NaN} />
      </div>
      <div data-testid="value-first">
        <Stat order="value-first" label="components" value={51} />
      </div>
      <div data-testid="inline" style={narrow}>
        <Stat layout="inline" label="Visitors" value={24512} change="+12%" trend="up" />
      </div>
      <div data-testid="loading">
        <Stat label="Revenue" isLoading change="+1%" trend="up" />
      </div>
      <div data-testid="empty">
        <Stat label="Revenue" />
      </div>
      <div data-testid="error">
        <Stat label="Revenue" value={5} errorMessage="Could not load" errorAction={<Button variant="text">Try again</Button>} />
      </div>
      <div data-testid="tile">
        <Stat variant="outlined" label="Orders" value={312} />
      </div>
      <div data-testid="wide" style={{ inlineSize: 'var(--medo-size-width-5xl)' }}>
        <StatGroup aria-label="Wide">
          <Stat label="One" value={1} />
          <Stat label="Two" value={2} />
        </StatGroup>
      </div>
      <div data-testid="four-wide" style={{ inlineSize: 'calc(2 * var(--medo-size-width-3xl))' }}>
        <StatGroup aria-label="Four with room">
          <Stat label="One" value={1} />
          <Stat label="Two" value={2} />
          <Stat label="Three" value={3} />
          <Stat label="Four" value={4} />
        </StatGroup>
      </div>
      <div data-testid="three-medium" style={{ inlineSize: 'var(--medo-size-width-5xl)' }}>
        <StatGroup aria-label="Three with some room">
          <Stat label="One" value={1} />
          <Stat label="Two" value={2} />
          <Stat label="Three" value={3} />
        </StatGroup>
      </div>
      <div data-testid="tight" style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
        <StatGroup aria-label="Tight">
          <Stat label="One" value={1} />
          <Stat label="A value that is long" value="517,893,412,000,000,000,000,000,000,000,000" />
        </StatGroup>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const part = (id: string) => canvas.getByTestId(id);
    const value = (id: string) => part(id).querySelector('.medo-stat__value')!;
    // Label and number are a pair, and the number follows the language of the page.
    const plain = part('plain');
    await expect(plain.querySelector('dl > dt')).toHaveTextContent('Revenue');
    await expect(value('plain')).toHaveTextContent('€12,480.50');
    await expect(value('german').textContent).toMatch(/^12\.480,50\s€$/);
    // The arrow has a word, and the tone follows the trend.
    const change = plain.querySelector('.medo-stat__change')!;
    await expect(change).toHaveTextContent('Up +8.2%');
    await expect(change.querySelector('.medo-badge')).toHaveClass('medo-badge--success');
    await expect(change.querySelector('svg')!.closest('[aria-hidden="true"]')).not.toBeNull();
    await expect(change).toHaveTextContent('from last week');
    // Down can be good news, and 0 is a number, not “no data”.
    const good = part('down-good');
    await expect(value('down-good')).toHaveTextContent(/^0$/);
    await expect(good.querySelector('.medo-badge')).toHaveClass('medo-badge--success');
    await expect(good.querySelector('.medo-stat__change')).toHaveTextContent('Down -4');
    // A comparison alone needs no badge.
    await expect(part('only-comparison').querySelector('.medo-badge')).toBeNull();
    await expect(part('only-comparison')).toHaveTextContent('since January');
    // A trend alone still says its word; a change alone is a neutral badge without an arrow.
    await expect(part('only-trend').querySelector('.medo-stat__change')).toHaveTextContent(/^Up\s*$/);
    const alone = part('only-change').querySelector('.medo-badge')!;
    await expect(alone).toHaveClass('medo-badge--neutral');
    await expect(alone.querySelector('svg')).toBeNull();
    await expect(alone).toHaveTextContent(/^\+48$/);
    // A number that is none counts as no data.
    await expect(value('not-a-number')).toHaveTextContent('No data yet');
    // Number first: above the label on the screen, after it in the document.
    const first = part('value-first');
    const [label, number] = [first.querySelector('dt')!, first.querySelector('.medo-stat__value')!];
    await expect(top(number)).toBeLessThan(top(label));
    await expect(label.compareDocumentPosition(number) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Inline: label and number share a line.
    const inline = part('inline');
    await expect(Math.abs(top(inline.querySelector('dt')!) - top(inline.querySelector('.medo-stat__value')!))).toBeLessThan(8);
    // Loading: busy, a placeholder, no change. No data and error: their texts.
    const loading = part('loading').querySelector('.medo-stat')!;
    await expect(loading).toHaveAttribute('aria-busy', 'true');
    await expect(loading.querySelector('.medo-skeleton')).not.toBeNull();
    await expect(loading.querySelector('.medo-stat__change')).toBeNull();
    await expect(value('loading')).toHaveTextContent(/^Loading$/);
    await expect(value('empty')).toHaveTextContent('No data yet');
    await expect(part('empty').querySelector('.medo-stat')).not.toHaveAttribute('aria-busy');
    await expect(value('error')).toHaveTextContent('Could not load');
    await expect(within(part('error')).getByRole('button', { name: 'Try again' })).toBeVisible();
    // A tile has a border and room around the number; a plain Stat has neither.
    const tile = getComputedStyle(part('tile').querySelector('.medo-stat')!);
    await expect(parseFloat(tile.borderTopWidth)).toBe(1);
    await expect(parseFloat(tile.paddingTop)).toBe(24);
    await expect(parseFloat(getComputedStyle(plain.querySelector('.medo-stat')!).paddingTop)).toBe(0);
    // A row stands side by side with room and becomes a stack without, and a long value never widens its place.
    const stats = (id: string) => [...part(id).querySelectorAll('.medo-stat')];
    const [a, b] = stats('wide');
    await expect(top(a)).toBe(top(b));
    await expect(within(part('wide')).getByRole('group', { name: 'Wide' })).toBeVisible();
    const [c, d] = stats('tight');
    await expect(top(d)).toBeGreaterThan(top(c));
    // Four Stats with room: one row. Three with some room: two columns, the third alone below and as wide as the group.
    const four = stats('four-wide');
    await expect(new Set(four.map(top)).size).toBe(1);
    const [e, f, g] = stats('three-medium');
    await expect(top(e)).toBe(top(f));
    await expect(top(g)).toBeGreaterThan(top(e));
    await expect(Math.round(g.getBoundingClientRect().width)).toBe(Math.round(part('three-medium').getBoundingClientRect().width));
    await expect(parseFloat(getComputedStyle(e).borderInlineStartWidth)).toBe(0);
    await expect(parseFloat(getComputedStyle(f).borderInlineStartWidth)).toBe(1);
    await expect(parseFloat(getComputedStyle(g).borderBlockStartWidth)).toBe(1);
    await expect(part('tight').scrollWidth).toBeLessThanOrEqual(part('tight').clientWidth);
  },
};
