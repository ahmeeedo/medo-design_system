import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Package, ShoppingCart, Users } from 'lucide-react';
import { Stat, StatGroup } from './Stat';
import { Meter } from './Meter';
import { BarList } from './BarList';
import { CategoryBar } from './CategoryBar';
import { Tracker, type TrackerItem } from './Tracker';
import { Sparkline } from './Sparkline';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Grid } from '../layout/Layout';
import { interactionTest, row, slot, tokenColor, withForcedColors } from '../story-helpers';

const EURO = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;

const meta = {
  title: 'Components/Data display/Statistics',
  component: Stat,
  tags: ['autodocs', 'status:beta'],
  args: { label: 'Revenue', value: 12480, formatOptions: EURO, change: '+8.2%', trend: 'up', comparison: 'from last week', size: 'md', variant: 'plain', order: 'label-first', layout: 'stacked', isLoading: false },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    trend: { control: 'inline-radio', options: [undefined, 'up', 'down', 'flat'], optionLabels: { undefined: 'None', up: 'Up', down: 'Down', flat: 'Flat' } },
    tone: { control: 'inline-radio', options: [undefined, 'positive', 'negative', 'neutral'], optionLabels: { undefined: 'Follows the trend', positive: 'Positive', negative: 'Negative', neutral: 'Neutral' } },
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
          'A measured value in a known range, such as storage used or a goal reached: a Meter.',
          'A ranking of a few names by one number, such as the pages people open most: a Bar List.',
          'The parts that make up one number, such as visits by source: a Category Bar.',
          'The state of something over time, day by day or run by run, such as the uptime of a service: a Tracker.',
          'How a number moved, as a small picture beside it: a Sparkline.',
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
          'Say the state of today in words beside a Tracker, as a Badge or in a Stat. The blocks show the history.',
          'Keep the value of a Meter visible, or show the number beside it.',
        ],
        dont: ['Show more than five numbers in one group.', 'Show a Category Bar without its legend unless the numbers stand beside it: a tooltip is no place for what everybody needs.', 'Put tiles into a StatGroup: outlined and filled Stats stand in a Grid.', 'Use color as the only sign of good or bad.', 'Shorten the label until only insiders know what is counted.'],
      },
      a11y: {
        notes: [
          'Label and number are a term and its description, so screen readers read them as a pair.',
          'The arrow of the change is a picture. Screen readers hear a word in its place: up, down or no change.',
          'With the number above the label, screen readers still hear the label first.',
          'While it loads, the Stat is marked as busy and screen readers hear “Loading” in place of the number.',
          'A Meter is announced as a meter with its name and value. The mark of a target is written out below the bar.',
          'A Bar List is a list: screen readers hear each name with its number. The bars are a picture of the numbers and hidden from them.',
          'A row of a Bar List that opens something is one link with the name and the number of the row; the whole row can be pressed.',
          'A Category Bar is a list of its parts, each a picture with its name and number. The legend below repeats them and is hidden from screen readers.',
          'A Tracker is a list of its blocks, each a picture with its label and its state in words. The color of a block is never the only sign: the worse its state, the lower the block.',
          'The colors for data have a contrast of 3 : 1 or more against every content surface, so marks without a number beside them, such as the blocks of a Tracker, stay visible.',
          'The keyboard reaches a Category Bar or a Tracker with one Tab. The arrow keys, Home and End move between the parts, and each shows its words as a tooltip.',
          'On a touch screen a tap on a part shows its tooltip, and a finger that moves along the row shows one part after the other.',
          'A Sparkline is a picture. With `aria-label` screen readers hear what it shows; without one it is hidden from them, which is right when the Stat beside it says the change in words.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then on with the next element.', '“Revenue”, then “€12,480”, then “Up, +8.2%” and “from last week”.'],
            ['Set Trend to “Down” (`trend`), then read the change again.', '“Down” before the change, not only another color.'],
            ['Go to the Meter “Storage used” in the section Meter.', '“Storage used”, “64%”, and the text below the bar.'],
            ['Go to the list “Top pages” in the section Bar List and read its rows.', 'A list with four items, then each name with its number: “/pricing”, “4,210”.'],
            ['Go to the list “Visits by source” in the section Category Bar and read its parts.', 'A list with three items: “Direct: 52%”, “Search: 31%”, “Social: 17%”, each once.'],
            ['Go to the list “Uptime, last 30 days” in the section Tracker and read some blocks.', 'A list with 30 items, each with its day and its state: “Dec 17: Down for 14 minutes”.'],
            ['Go to the first picture in the section Sparkline.', '“Revenue of the last 7 days, rising”, as a picture.'],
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
          ['medo-meter medo-meter--{shape}', 'The Meter; `bar` also carries the classes of the Progress Bar, `ring` draws a circle.'],
          ['medo-meter--{tone}', '`success`, `warning`, `danger` change the color of the value.'],
          ['medo-meter__target', 'The mark of a target on a bar.'],
          ['medo-meter__ring-text', 'The value in the middle of a ring.'],
          ['medo-bar-list', 'The Bar List; `medo-bar-list--links` when rows are links.'],
          ['medo-bar-list__head', 'The headings of names and numbers.'],
          ['medo-bar-list__row', 'One row; `medo-bar-list__bar`, `medo-bar-list__label` and `medo-bar-list__value` inside.'],
          ['medo-bar-list__link', 'The link of a row that opens something; it holds bar, label and number.'],
          ['medo-bar-list__message', 'An error or “No data yet” in place of the rows.'],
          ['medo-category-bar', 'The Category Bar.'],
          ['medo-category-bar__bar', 'The bar; each `medo-category-bar__part` takes its share of the length and holds a `medo-stat-part`.'],
          ['medo-category-bar__legend', 'The legend; `medo-category-bar__entry` with `__dot`, `__name` and `__value`.'],
          ['medo-stat-part', 'One part of a Category Bar or one block of a Tracker: a picture with a name that takes the focus.'],
          ['medo-stat-part--{tone}', '`success`, `warning`, `danger`, `neutral`: the state of a block, as a color for data and as a height.'],
          ['medo-tracker', 'The Tracker; `medo-tracker__blocks` holds one `medo-tracker__block` per item.'],
          ['medo-tracker__scale', 'The texts below the first and the last block.'],
          ['medo-sparkline', 'The Sparkline; `medo-sparkline--line` or `medo-sparkline--bars`.'],
          ['medo-sparkline__bar', 'One bar; `medo-sparkline__bar--strong` stands out, `medo-sparkline__bar--muted` steps back.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'A Stat shows one number with its label and, if wanted, how it changed. Plain, it stands in a `Card` or in the row of a `StatGroup`; `outlined` or `filled`, it is a tile of its own, and several tiles stand in a `Grid`. The area below the number takes anything that explains it. A `Meter` shows a measured value in a range, as a bar or as a ring. A `BarList` ranks a few names by one number. A `CategoryBar` shows the parts that make up a number. A `Tracker` shows the state of something over time. A `Sparkline` is a small picture of how a number moved. Styles: `medo-stat`, `medo-meter`, `medo-bar-list`, `medo-category-bar`, `medo-tracker`, `medo-sparkline`.',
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
  parameters: { docs: { description: { story: 'The area below the number takes what explains it, here a Meter with the goal.' } } },
  render: () => (
    <Stat variant="outlined" label="Revenue this month" value={9600} formatOptions={EURO} style={narrow}>
      <Meter size="sm" label="Goal €15,000" value={64} />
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

export const MeterBar: Story = {
  name: 'Meter',
  parameters: { docs: { description: { story: 'A measured value in a known range. The bar looks like a Progress Bar, but it stands for a value that just is, not for a task that runs.' } } },
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <Meter label="Storage used" value={64} description="6.4 of 10 GB" />
      <Meter size="sm" label="Storage used" value={64} />
    </div>
  ),
};

export const MeterTarget: Story = {
  name: 'Meter with a target',
  parameters: { docs: { description: { story: 'A mark shows a goal or a limit. The Meter writes the target below the bar, so the mark is never the only sign.' } } },
  render: () => <Meter label="Sign-ups this month" value={640} maxValue={1000} formatOptions={{ style: 'decimal' }} target={750} style={narrow} />,
};

export const MeterRing: Story = {
  name: 'Meter as a ring',
  parameters: { docs: { description: { story: 'For a tile or beside a Stat. The ring shows only the value: name what it measures in the text beside it and in `label` for screen readers.' } } },
  render: () => (
    <div style={{ ...row, gap: 'var(--medo-space-6)' }}>
      <Meter shape="ring" size="sm" label="Storage used" value={64} />
      <Meter shape="ring" label="Storage used" value={64} />
      <Meter shape="ring" size="lg" label="Storage used" value={64} />
      <Stat label="Storage used" value="6.4 GB" comparison="of 10 GB" />
    </div>
  ),
};

export const MeterTones: Story = {
  name: 'Meter tones',
  parameters: { docs: { description: { story: 'The product decides when a value is fine, a warning or critical, and says it in words too. The Meter has no thresholds of its own.' } } },
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <Meter label="Storage used" value={42} description="Plenty of room" />
      <Meter tone="success" label="Goal reached" value={100} description="All 12 tasks done" />
      <Meter tone="warning" label="Storage used" value={86} description="Almost full" />
      <Meter tone="danger" label="Storage used" value={98} description="Full soon: delete files or get more room" />
    </div>
  ),
};

const PAGES = [
  { label: '/pricing', value: 4210 },
  { label: '/docs', value: 3180 },
  { label: '/blog', value: 1940 },
  { label: '/changelog', value: 820 },
];

export const BarListBasic: Story = {
  name: 'Bar List',
  parameters: { docs: { description: { story: 'A ranking: each row is a name, a number and a bar as long as its share of the largest number. The largest number comes first.' } } },
  render: () => <BarList label="Top pages" valueLabel="Views" items={PAGES} style={narrow} />,
};

export const BarListLinks: Story = {
  name: 'Bar List with links',
  parameters: { docs: { description: { story: 'A row with `href` opens the place its number comes from. The whole row can be pressed; on touch screens the rows stand a little further apart.' } } },
  render: () => (
    <Card title="Top pages" subtitle="Last 30 days" style={narrow}>
      <BarList label="Page" valueLabel="Views" items={PAGES.map((page) => ({ ...page, href: `#${page.label}` }))} />
    </Card>
  ),
};

export const BarListOrder: Story = {
  name: 'Bar List in a given order',
  parameters: {
    docs: { description: { story: 'Steps that follow each other keep their order with `sort="none"`. Shares of a whole get `maxValue`, so a bar of 64% is not as long as the row.' } },
  },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <BarList
        sort="none"
        label="Step"
        valueLabel="People"
        items={[
          { label: 'Opened the page', value: 4210 },
          { label: 'Started the trial', value: 1280 },
          { label: 'Invited a colleague', value: 640 },
          { label: 'Paid', value: 310 },
        ]}
      />
      <BarList
        maxValue={1}
        formatOptions={{ style: 'percent' }}
        label="Browser"
        valueLabel="Share"
        items={[
          { label: 'Chrome', value: 0.64 },
          { label: 'Safari', value: 0.21 },
          { label: 'Firefox', value: 0.09 },
          { label: 'Edge', value: 0.06 },
        ]}
      />
    </Grid>
  ),
};

export const BarListStates: Story = {
  name: 'Bar List states',
  parameters: { docs: { description: { story: 'Loading, no data and an error look different, as with a Stat.' } } },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <BarList label="Top pages" valueLabel="Views" items={[]} isLoading />
      <BarList label="Top pages" valueLabel="Views" items={[]} />
      <BarList
        label="Top pages"
        valueLabel="Views"
        items={[]}
        errorMessage="Could not load the pages"
        errorAction={
          <Button variant="text" size="sm">
            Try again
          </Button>
        }
      />
    </Grid>
  ),
};

const SOURCES = [
  { label: 'Direct', value: 12574 },
  { label: 'Search', value: 7496 },
  { label: 'Social', value: 4110 },
];

export const CategoryBarBasic: Story = {
  name: 'Category Bar',
  parameters: { docs: { description: { story: 'The parts of a number, side by side in one bar. The legend names each part and its share, and every part shows the same words as a tooltip.' } } },
  render: () => <CategoryBar aria-label="Visits by source" items={SOURCES} style={narrow} />,
};

export const CategoryBarWithStat: Story = {
  name: 'Category Bar with a Stat',
  parameters: { docs: { description: { story: 'Below a Stat the bar explains what the number is made of.' } } },
  render: () => (
    <Card title="Visits" subtitle="Last 30 days" style={narrow}>
      <Stat label="All sources" value={24180} change="+12%" trend="up" comparison="from the 30 days before">
        <CategoryBar aria-label="Visits by source" items={SOURCES} />
      </Stat>
    </Card>
  ),
};

export const CategoryBarNumbers: Story = {
  name: 'Category Bar with numbers',
  parameters: {
    docs: { description: { story: 'With `formatOptions` the legend shows the numbers themselves. Eight parts have a color of their own; what comes after them is one part “Other” in the neutral color.' } },
  },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <CategoryBar
        aria-label="Costs by team"
        formatOptions={EURO}
        items={[
          { label: 'Engineering', value: 48200 },
          { label: 'Design', value: 21400 },
          { label: 'Marketing', value: 17900 },
          { label: 'Sales', value: 12300 },
          { label: 'Support', value: 8600 },
        ]}
      />
      <CategoryBar
        aria-label="Visits by country"
        items={[
          { label: 'Germany', value: 30 },
          { label: 'France', value: 18 },
          { label: 'Spain', value: 13 },
          { label: 'Italy', value: 10 },
          { label: 'Poland', value: 8 },
          { label: 'Netherlands', value: 7 },
          { label: 'Austria', value: 5 },
          { label: 'Sweden', value: 4 },
          { label: 'Denmark', value: 3 },
          { label: 'Ireland', value: 2 },
        ]}
      />
    </Grid>
  ),
};

export const CategoryBarAlone: Story = {
  name: 'Category Bar without a legend',
  parameters: { docs: { description: { story: 'Only where the numbers stand beside the bar, as in this row of Stats.' } } },
  render: () => (
    <div className="medo-stack medo-gap-group">
      <CategoryBar aria-label="Visits by source" legend="none" items={SOURCES} />
      <StatGroup aria-label="Visits by source">
        {SOURCES.map((source) => (
          <Stat key={source.label} size="sm" label={source.label} value={source.value} />
        ))}
      </StatGroup>
    </div>
  ),
};

const INCIDENTS: Record<number, Pick<TrackerItem, 'status' | 'tone'>> = {
  1: { status: 'No data', tone: 'neutral' },
  2: { status: 'No data', tone: 'neutral' },
  3: { status: 'No data', tone: 'neutral' },
  12: { status: 'Slow for 2 hours', tone: 'warning' },
  17: { status: 'Down for 14 minutes', tone: 'danger' },
  23: { status: 'Slow for 40 minutes', tone: 'warning' },
};
const UPTIME: TrackerItem[] = Array.from({ length: 30 }, (_, index) => ({ label: `Dec ${index + 1}`, ...(INCIDENTS[index + 1] ?? { status: 'No problems', tone: 'success' }) }));

export const TrackerBasic: Story = {
  name: 'Tracker',
  parameters: {
    docs: {
      description: {
        story:
          'The state of something over time, one block per day. The state shows as a color and as a height: the worse the day, the lower its block. Each block says its day and its state in words: as a tooltip, on focus, and under a finger that moves along the row.',
      },
    },
  },
  render: () => <Tracker aria-label="Uptime, last 30 days" items={UPTIME} startLabel="30 days ago" endLabel="Today" style={narrow} />,
};

export const TrackerWithStat: Story = {
  name: 'Tracker with a Stat',
  parameters: { docs: { description: { story: 'The Stat says how things stand, the Tracker shows how they got there.' } } },
  render: () => (
    <Card title="Payments API" subtitle="Last 30 days" style={narrow}>
      <Stat label="Uptime" value={0.9994} formatOptions={{ style: 'percent', maximumFractionDigits: 2 }} comparison="1 outage, 2 slow days">
        <Tracker aria-label="Uptime, last 30 days" items={UPTIME} startLabel="30 days ago" endLabel="Today" />
      </Stat>
    </Card>
  ),
};

export const TrackerRuns: Story = {
  name: 'Tracker of runs',
  parameters: { docs: { description: { story: 'A block can stand for anything that happens again and again, such as the runs of a nightly job. With fewer blocks each one is wider.' } } },
  render: () => (
    <Tracker
      aria-label="Nightly backup, last 12 runs"
      style={narrow}
      startLabel="12 runs ago"
      endLabel="Last night"
      items={Array.from({ length: 12 }, (_, index) => ({
        label: `Run ${401 + index}`,
        ...(index === 4 ? { status: 'Failed after 2 minutes', tone: 'danger' as const } : index === 9 ? { status: 'Finished with 3 warnings', tone: 'warning' as const } : { status: 'Finished in 6 minutes', tone: 'success' as const }),
      }))}
    />
  ),
};

const REVENUE = [1210, 1340, 1290, 1480, 1420, 1690, 1840];
const ORDERS = [14, 10, 18, 13, 22, 20, 32];

export const SparklineBasic: Story = {
  name: 'Sparkline',
  parameters: {
    docs: { description: { story: 'A small picture of how a number moved, without axes and numbers: a line for a course, bars for amounts that stand for themselves. Say in `aria-label` what it shows.' } },
  },
  render: () => (
    <div style={{ ...row, gap: 'var(--medo-space-8)' }}>
      <Sparkline aria-label="Revenue of the last 7 days, rising" values={REVENUE} />
      <Sparkline type="bars" aria-label="Orders per day this week, most of them today" values={ORDERS} />
    </div>
  ),
};

export const SparklineWithStat: Story = {
  name: 'Sparkline with a Stat',
  parameters: { docs: { description: { story: 'Beside a Stat the picture needs no label: the Stat says the change in words, so screen readers skip the picture.' } } },
  render: () => (
    <Grid minItemSize="var(--medo-size-width-lg)">
      <Card title="Revenue" subtitle="Last 7 days">
        <div style={{ ...row, flexWrap: 'nowrap', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Stat label="Total" value={10270} formatOptions={EURO} change="+8.2%" trend="up" comparison="from last week" />
          <Sparkline values={REVENUE} />
        </div>
      </Card>
      <Card title="Orders" subtitle="This week">
        <div style={{ ...row, flexWrap: 'nowrap', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <Stat label="Today" value={32} change="+12" trend="up" comparison="from yesterday" />
          <Sparkline type="bars" values={ORDERS} />
        </div>
      </Card>
    </Grid>
  ),
};

export const SparklineBars: Story = {
  name: 'Sparkline bars',
  parameters: {
    docs: { description: { story: 'One bar stands out and the others step back in a lighter color: the newest by default, the highest with `emphasis="highest"`. With `emphasis="none"` all bars are alike.' } },
  },
  render: () => (
    <div style={{ ...row, gap: 'var(--medo-space-8)' }}>
      <Sparkline type="bars" aria-label="Orders per day this week, most of them today" values={ORDERS} />
      <Sparkline type="bars" emphasis="highest" aria-label="Visits per day this week, most of them on Thursday" values={[210, 260, 240, 410, 300, 180, 150]} />
      <Sparkline type="bars" emphasis="none" aria-label="Sign-ups per month this year, about the same each month" values={[18, 21, 19, 22, 20, 23, 21, 19, 22, 24, 21, 20]} />
    </div>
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

const px = (value: string) => Math.round(parseFloat(value));

export const MeterTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Meter',
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <Meter label="Storage used" value={64} description="6.4 of 10 GB" />
      <Meter size="sm" label="Small" value={25} showValue={false} />
      <Meter label="Sign-ups" value={640} maxValue={1000} formatOptions={{ style: 'decimal' }} target={750} />
      <Meter label="With words" value={40} target={80} description="The limit is 80%" />
      <I18nProvider locale="de-DE">
        <Meter label="Anmeldungen" value={640} maxValue={1000} formatOptions={{ style: 'decimal' }} target={750} />
      </I18nProvider>
      <Meter tone="warning" label="Warning" value={86} />
      <div data-testid="probe" style={{ background: 'var(--medo-color-feedback-warning-text)' }} />
      <div style={row}>
        <Meter shape="ring" size="sm" label="Ring small" value={64} />
        <Meter shape="ring" label="Ring" value={64} description="Not shown beside a ring" />
        <Meter shape="ring" size="lg" label="Ring large" value={100} />
        <Meter shape="ring" label="Ring empty" value={0} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const meter = (name: string) => canvas.getByRole('meter', { name });
    const fillShare = (el: HTMLElement) => el.querySelector<HTMLElement>('.medo-progress__fill')!.getBoundingClientRect().width / el.querySelector<HTMLElement>('.medo-progress__track')!.getBoundingClientRect().width;
    // A meter, not a progress bar: role, name, value, and the helper as its description.
    const storage = meter('Storage used');
    await expect(storage).toHaveAttribute('aria-valuenow', '64');
    await expect(storage).toHaveAttribute('aria-valuetext', '64%');
    await expect(storage).toHaveAccessibleDescription('6.4 of 10 GB');
    await expect(Math.round(fillShare(storage) * 100)).toBe(64);
    await expect(px(getComputedStyle(storage.querySelector('.medo-progress__track')!).height)).toBe(8);
    // Small: 4 px, and no header when the value is hidden and only the label shows.
    const small = meter('Small');
    await expect(px(getComputedStyle(small.querySelector('.medo-progress__track')!).height)).toBe(4);
    await expect(small.querySelector('.medo-progress__value')).toBeNull();
    // A range of its own and a target: the mark stands at three quarters and the Meter writes the target out.
    const signUps = meter('Sign-ups');
    await expect(signUps).toHaveAttribute('aria-valuetext', '640');
    await expect(Math.round(fillShare(signUps) * 100)).toBe(64);
    const bar = signUps.querySelector('.medo-meter__bar')!.getBoundingClientRect();
    const mark = signUps.querySelector('.medo-meter__target')!.getBoundingClientRect();
    await expect(Math.abs((mark.left + mark.width / 2 - bar.left) / bar.width - 0.75)).toBeLessThan(0.01);
    await expect(mark.height).toBeGreaterThan(bar.height);
    await expect(signUps).toHaveAccessibleDescription('Target: 750');
    await expect(meter('Anmeldungen')).toHaveAccessibleDescription('Ziel: 750');
    // The author's own words win over the built-in text.
    await expect(meter('With words')).toHaveAccessibleDescription('The limit is 80%');
    // A tone changes the color of the value.
    await expect(getComputedStyle(meter('Warning').querySelector('.medo-progress__fill')!).backgroundColor).toBe(getComputedStyle(canvas.getByTestId('probe')).backgroundColor);
    // Ring: three sizes, the value in the middle, round ends, a name for screen readers and no picture for them.
    const ring = meter('Ring');
    await expect(px(getComputedStyle(meter('Ring small')).width)).toBe(48);
    await expect(px(getComputedStyle(ring).width)).toBe(72);
    await expect(px(getComputedStyle(meter('Ring large')).width)).toBe(96);
    await expect(ring.querySelector('.medo-meter__ring-text')).toHaveTextContent('64%');
    await expect(ring.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(ring.querySelector('.medo-meter__ring-value')!).strokeLinecap).toBe('round');
    await expect(ring.querySelector('.medo-meter__ring-value')).toHaveAttribute('stroke-dasharray', '64 100');
    await expect(ring).not.toHaveAttribute('aria-describedby');
    await expect(meter('Ring large').querySelector('.medo-meter__ring-value')).toHaveAttribute('stroke-dasharray', '100 100');
    await expect(meter('Ring empty').querySelector('.medo-meter__ring-value')).toBeNull();
  },
};

export const BarListTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Bar List',
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <BarList label="Top pages" valueLabel="Views" items={[PAGES[2], PAGES[0], PAGES[3], PAGES[1]]} />
      <BarList aria-label="Given order" sort="none" items={[PAGES[2], PAGES[0]]} />
      <BarList aria-label="Smallest first" sort="ascending" items={PAGES} />
      <BarList aria-label="Shares" maxValue={100} items={[{ label: 'Chrome', value: 64 }, { label: 'Too much', value: 180 }]} />
      <BarList
        aria-label="Edges"
        items={[
          { label: 'Large', value: 100000 },
          { label: 'Tiny', value: 1 },
          { label: 'Zero', value: 0 },
          { label: 'Below zero', value: -5 },
          { label: 'A very long name that does not fit into the row and is cut off at its end with an ellipsis', value: 50000 },
          { id: 'twin-1', label: 'Twin', value: 3 },
          { id: 'twin-2', label: 'Twin', value: 2 },
        ]}
      />
      <BarList aria-label="One is no number" items={[{ label: 'No number', value: 0 / 0 }, { label: 'Half', value: 5 }, { label: 'All', value: 10 }]} />
      <I18nProvider locale="de-DE">
        <BarList label="Seiten" valueLabel="Aufrufe" items={PAGES} />
        <div data-testid="german-empty">
          <BarList aria-label="Leer" items={[]} />
        </div>
      </I18nProvider>
      <Card title="In a card">
        <BarList label="Linked pages" items={PAGES.map((page) => ({ ...page, href: `#${page.label}` }))} />
      </Card>
      <div data-testid="loading">
        <BarList label="Loading pages" items={PAGES} isLoading />
      </div>
      <div data-testid="empty">
        <BarList label="No pages" items={[]} />
      </div>
      <div data-testid="empty-words">
        <BarList label="No pages yet" items={[]} emptyText="Nobody has opened a page yet" />
      </div>
      <div data-testid="error">
        <BarList label="Failed pages" items={PAGES} errorMessage="Could not load the pages" errorAction={<Button size="sm">Try again</Button>} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = (name: string) => canvas.getByRole('list', { name });
    const rows = (el: HTMLElement) => within(el).getAllByRole('listitem');
    const labels = (el: HTMLElement) => rows(el).map((row) => row.querySelector('.medo-bar-list__label')!.textContent);
    const width = (el: Element | null) => el!.getBoundingClientRect().width;
    const bar = (row: HTMLElement) => row.querySelector<HTMLElement>('.medo-bar-list__bar');
    // A list named by its heading, each row with name and number, the largest number first.
    const pages = list('Top pages');
    await expect(pages.tagName).toBe('OL');
    await expect(labels(pages)).toEqual(['/pricing', '/docs', '/blog', '/changelog']);
    await expect(rows(pages)[0]).toHaveTextContent('/pricing4,210');
    await expect(canvas.getByText('Views')).toBeVisible();
    // The bars are a picture: hidden from screen readers, as long as the share of the largest number, all measured on one length.
    const [first, second, , last] = rows(pages);
    await expect(bar(first)).toHaveAttribute('aria-hidden', 'true');
    const name = width(first) - width(first.querySelector('.medo-bar-list__value')) - px(getComputedStyle(pages).columnGap);
    await expect(Math.abs(width(bar(first)) - name)).toBeLessThan(1);
    await expect(Math.abs(width(bar(second)) / width(bar(first)) - 3180 / 4210)).toBeLessThan(0.01);
    await expect(Math.abs(width(bar(last)) / width(bar(first)) - 820 / 4210)).toBeLessThan(0.01);
    await expect(px(getComputedStyle(first).height)).toBe(32);
    // The numbers stand in one column, flush at the end.
    const right = (row: HTMLElement) => Math.round(row.querySelector('.medo-bar-list__value')!.getBoundingClientRect().right);
    await expect(right(last)).toBe(right(first));
    await expect(width(last.querySelector('.medo-bar-list__value'))).toBe(width(first.querySelector('.medo-bar-list__value')));
    // The order: as given, or the smallest first.
    await expect(labels(list('Given order'))).toEqual(['/blog', '/pricing']);
    await expect(labels(list('Smallest first'))).toEqual(['/changelog', '/blog', '/docs', '/pricing']);
    // Shares of a whole: 64 of 100 is not a full bar, and more than the whole is not longer than the row.
    const [tooMuch, chrome] = rows(list('Shares'));
    await expect(Math.abs(width(bar(chrome)) / width(bar(tooMuch)) - 0.64)).toBeLessThan(0.01);
    await expect(width(bar(tooMuch))).toBeLessThanOrEqual(width(tooMuch));
    // Edges: a tiny number still shows a sliver, zero and less have no bar, a long name is cut and the row keeps its height,
    // two rows with the same name both stand.
    const edges = list('Edges');
    const edge = (label: string) => rows(edges).find((row) => row.textContent!.startsWith(label))!;
    await expect(px(getComputedStyle(bar(edge('Tiny'))!).width)).toBe(4);
    await expect(bar(edge('Zero'))).toBeNull();
    await expect(bar(edge('Below zero'))).toBeNull();
    await expect(edge('Below zero')).toHaveTextContent('-5');
    const long = edge('A very long').querySelector('.medo-bar-list__label')!;
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(px(getComputedStyle(edge('A very long')).height)).toBe(32);
    await expect(rows(edges).filter((row) => row.textContent!.startsWith('Twin'))).toHaveLength(2);
    // One row without a number leaves the others as they are and stands below them.
    const [all, half, none] = rows(list('One is no number'));
    await expect(Math.abs(width(bar(half)) / width(bar(all)) - 0.5)).toBeLessThan(0.01);
    await expect(none).toHaveTextContent('No numberNo data yet');
    await expect(bar(none)).toBeNull();
    // German: the numbers and the built-in text.
    await expect(rows(list('Seiten'))[0]).toHaveTextContent('/pricing4.210');
    await expect(within(canvas.getByTestId('german-empty')).getByText('Noch keine Daten')).toBeVisible();
    // A row with href is one link with the name and the number of the row, and the whole row can be pressed, in a Card too.
    const linked = list('Linked pages');
    const link = within(linked).getByRole('link', { name: /^\/pricing\s+4,210$/ });
    await expect(link).toHaveAttribute('href', '#/pricing');
    await expect(within(linked).getAllByRole('link')).toHaveLength(4);
    link.scrollIntoView({ block: 'center' });
    await expect(Math.abs(width(link) - width(rows(linked)[0]))).toBeLessThan(1);
    const value = rows(linked)[0].querySelector('.medo-bar-list__value')!.getBoundingClientRect();
    await expect(document.elementFromPoint(value.left + value.width / 2, value.top + value.height / 2)!.closest('a')).toBe(link);
    await expect(Math.abs(width(bar(rows(linked)[1])) / width(bar(rows(linked)[0])) - 3180 / 4210)).toBeLessThan(0.01);
    await expect(within(pages).queryByRole('link')).toBeNull();
    // The keyboard reaches every link, and the focus ring lies around the row.
    link.focus();
    await userEvent.tab();
    const docs = within(linked).getByRole('link', { name: /^\/docs/ });
    await expect(docs).toHaveFocus();
    await expect(getComputedStyle(docs, '::after').outlineStyle).toBe('solid');
    (document.activeElement as HTMLElement).blur();
    // Loading, no data and an error stand in place of the rows.
    const loading = canvas.getByTestId('loading');
    await expect(loading.querySelector('.medo-bar-list')).toHaveAttribute('aria-busy', 'true');
    await expect(within(loading).queryByRole('list')).toBeNull();
    await expect(within(loading).getByText('Loading')).toBeInTheDocument();
    await expect(within(canvas.getByTestId('empty')).getByText('No data yet')).toBeVisible();
    await expect(within(canvas.getByTestId('empty-words')).getByText('Nobody has opened a page yet')).toBeVisible();
    const error = canvas.getByTestId('error');
    await expect(within(error).getByText('Could not load the pages')).toBeVisible();
    await expect(within(error).getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(within(error).queryByRole('list')).toBeNull();
  },
};

export const CategoryBarTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Category Bar',
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <div data-testid="basic">
        <CategoryBar aria-label="Visits by source" items={[{ label: 'Direct', value: 52 }, { label: 'Search', value: 31 }, { label: 'Social', value: 17 }]} />
      </div>
      <div data-testid="alone">
        <CategoryBar aria-label="Bar alone" legend="none" items={SOURCES} />
      </div>
      <div data-testid="edges">
        <CategoryBar aria-label="Edges" items={[{ label: 'Large', value: 100000 }, { label: 'Tiny', value: 1 }, { label: 'Zero', value: 0 }, { label: 'Below zero', value: -20 }]} />
      </div>
      <CategoryBar aria-label="Fractions" items={[{ label: 'Half', value: 0.5 }, { label: 'Quarter', value: 0.25 }, { label: 'Another quarter', value: 0.25 }]} />
      <CategoryBar aria-label="One is no number" items={[{ label: 'No number', value: 0 / 0 }, { label: 'Half', value: 5 }, { label: 'Rest', value: 5 }]} />
      <div data-testid="money">
        <CategoryBar aria-label="Costs" formatOptions={EURO} items={[{ label: 'Design', value: 12400 }, { label: 'Sales', value: 7600 }]} />
      </div>
      <div data-testid="many">
        <CategoryBar aria-label="Ten parts" items={Array.from({ length: 10 }, (_, index) => ({ label: `Part ${index + 1}`, value: 10 }))} />
      </div>
      <CategoryBar aria-label="Eight parts" items={Array.from({ length: 8 }, (_, index) => ({ label: `Part ${index + 1}`, value: 10 }))} />
      <CategoryBar aria-label="Nine parts" items={Array.from({ length: 9 }, (_, index) => ({ label: `Part ${index + 1}`, value: 10 }))} />
      <I18nProvider locale="de-DE">
        <CategoryBar aria-label="Zehn Teile" items={Array.from({ length: 10 }, (_, index) => ({ label: `Teil ${index + 1}`, value: 10 }))} />
      </I18nProvider>
      <I18nProvider locale="ar-EG">
        <CategoryBar aria-label="Right to left" legend="none" items={SOURCES} />
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = (name: string) => canvas.getByRole('list', { name });
    const pictures = (el: HTMLElement) => within(el).getAllByRole('img');
    const names = (el: HTMLElement) => pictures(el).map((part) => part.getAttribute('aria-label'));
    const width = (el: Element | null) => el!.getBoundingClientRect().width;
    const tooltip = () => document.querySelector('.medo-tooltip:not([data-exiting])');
    // A list of its parts, each a picture with its name and its share of the sum.
    const bar = list('Visits by source');
    await expect(within(bar).getAllByRole('listitem')).toHaveLength(3);
    await expect(names(bar)).toEqual(['Direct: 52%', 'Search: 31%', 'Social: 17%']);
    // Each part is as long as its share, in the colors for data, with a gap between neighbors.
    const [direct, search, social] = pictures(bar);
    const room = width(direct) + width(search) + width(social);
    await expect(Math.abs(width(direct) / room - 0.52)).toBeLessThan(0.01);
    await expect(Math.abs(width(social) / room - 0.17)).toBeLessThan(0.01);
    await expect(px(getComputedStyle(bar).height)).toBe(8);
    await expect(Math.round(search.getBoundingClientRect().left - direct.getBoundingClientRect().right)).toBe(2);
    await expect(getComputedStyle(direct).backgroundColor).toBe(tokenColor('--medo-color-data-1'));
    await expect(getComputedStyle(search).backgroundColor).toBe(tokenColor('--medo-color-data-2'));
    await expect(getComputedStyle(social).backgroundColor).toBe(tokenColor('--medo-color-data-3'));
    // The legend repeats the bar for the eyes: names, numbers and the same colors. Screen readers get the bar only.
    const legend = canvas.getByTestId('basic').querySelector<HTMLElement>('.medo-category-bar__legend')!;
    await expect(legend).toHaveAttribute('aria-hidden', 'true');
    await expect([...legend.children].map((entry) => entry.textContent)).toEqual(['Direct52%', 'Search31%', 'Social17%']);
    await expect(getComputedStyle(legend.querySelectorAll('.medo-category-bar__dot')[1]).backgroundColor).toBe(tokenColor('--medo-color-data-2'));
    // Without the legend the list still says everything.
    await expect(canvas.getByTestId('alone').querySelector('.medo-category-bar__legend')).toBeNull();
    await expect(names(list('Bar alone'))).toEqual(['Direct: 52%', 'Search: 31%', 'Social: 17%']);
    // Edges: a tiny part stays a dot, a part of zero or less has no picture but stays in the list and in the legend.
    const edges = list('Edges');
    await expect(names(edges)).toEqual(['Large: 100%', 'Tiny: 0%']);
    await expect(px(getComputedStyle(pictures(edges)[1]).width)).toBe(8);
    await expect(within(edges).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['', '', 'Zero: 0%', 'Below zero: 0%']);
    await expect(canvas.getByTestId('edges').querySelectorAll('.medo-category-bar__entry')).toHaveLength(4);
    // Numbers below one fill the bar all the same.
    const fractions = list('Fractions');
    await expect(names(fractions)).toEqual(['Half: 50%', 'Quarter: 25%', 'Another quarter: 25%']);
    await expect(Math.abs(pictures(fractions)[2].getBoundingClientRect().right - fractions.getBoundingClientRect().right)).toBeLessThan(1);
    // A part without a number leaves the others as they are.
    await expect(names(list('One is no number'))).toEqual(['Half: 50%', 'Rest: 50%']);
    // The high contrast mode keeps the colors, which tie each part to its name.
    await withForcedColors(async () => {
      const colors = (selector: string) => [...canvas.getByTestId('basic').querySelectorAll(selector)].map((el) => getComputedStyle(el).backgroundColor);
      await expect(colors('.medo-stat-part')).toEqual([1, 2, 3].map((index) => tokenColor(`--medo-color-data-${index}`)));
      await expect(colors('.medo-category-bar__dot')).toEqual(colors('.medo-stat-part'));
    });
    // With formatOptions the numbers themselves.
    await expect(names(list('Costs'))).toEqual(['Design: €12,400', 'Sales: €7,600']);
    await expect(canvas.getByTestId('money').querySelector('.medo-category-bar__value')).toHaveTextContent('€12,400');
    // Eight colors: eight parts have their own. A ninth keeps its name in the neutral color; several after the eighth are one part.
    await expect(names(list('Eight parts'))[7]).toBe('Part 8: 13%');
    const nine = list('Nine parts');
    await expect(names(nine)).toHaveLength(9);
    await expect(names(nine)[8]).toBe('Part 9: 11%');
    await expect(getComputedStyle(pictures(nine)[7]).backgroundColor).toBe(tokenColor('--medo-color-data-8'));
    await expect(getComputedStyle(pictures(nine)[8]).backgroundColor).toBe(tokenColor('--medo-color-data-neutral'));
    const many = list('Ten parts');
    await expect(names(many)).toHaveLength(9);
    await expect(names(many)[7]).toBe('Part 8: 10%');
    await expect(names(many)[8]).toBe('Other: 20%');
    await expect(getComputedStyle(pictures(many)[8]).backgroundColor).toBe(tokenColor('--medo-color-data-neutral'));
    await expect(canvas.getByTestId('many').querySelectorAll('.medo-category-bar__entry')).toHaveLength(9);
    await expect(names(list('Zehn Teile'))[8]).toBe('Sonstige: 20\u00a0%');
    // The keyboard: one part takes the Tab key, the arrow keys, Home and End move between the parts.
    const tabStops = (el: HTMLElement) => pictures(el).filter((part) => part.tabIndex === 0);
    await expect(tabStops(bar)).toEqual([direct]);
    direct.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(search).toHaveFocus();
    await expect(tabStops(bar)).toEqual([search]);
    // The part that has the focus shows its words as a tooltip.
    await waitFor(() => expect(tooltip()).toHaveTextContent('Search: 31%'), { timeout: 3000 });
    await userEvent.keyboard('{End}');
    await expect(social).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(social).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(direct).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(direct).toHaveFocus();
    // From right to left the arrow keys follow the eye.
    const rtl = pictures(list('Right to left'));
    rtl[0].focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(rtl[1]).toHaveFocus();
    (document.activeElement as HTMLElement).blur();
    await waitFor(() => expect(tooltip()).toBeNull(), { timeout: 3000 });
    // The pointer shows the same tooltip. It moves over the bar first, as a real pointer does.
    await userEvent.hover(bar);
    await userEvent.hover(social);
    await waitFor(() => expect(tooltip()).toHaveTextContent('Social: 17%'), { timeout: 3000 });
    await userEvent.unhover(social);
    await waitFor(() => expect(tooltip()).toBeNull(), { timeout: 3000 });
  },
};

export const TrackerTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Tracker',
  render: () => (
    <div className="medo-stack medo-gap-group" style={narrow}>
      <div data-testid="uptime">
        <Tracker aria-label="Uptime, last 30 days" items={UPTIME} startLabel="30 days ago" endLabel="Today" />
      </div>
      <div data-testid="bare">
        <Tracker
          aria-label="Without a scale"
          items={[
            { label: 'Same', status: 'Fine', tone: 'success' },
            { label: 'Same', status: 'Fine', tone: 'success' },
            { label: 'No tone', status: 'Unknown' },
          ]}
        />
      </div>
      <Tracker aria-label="No blocks" items={[]} />
      <CategoryBar aria-label="Parts under a finger" legend="none" items={SOURCES} />
    </div>
  ),
  // The userEvent of the story keeps a finger down from one call to the next.
  play: async ({ canvas, userEvent: finger }) => {
    const list = (name: string) => canvas.getByRole('list', { name });
    const pictures = (el: HTMLElement) => within(el).getAllByRole('img');
    const tooltip = () => document.querySelector('.medo-tooltip:not([data-exiting])');
    const center = (el: Element) => {
      const box = el.getBoundingClientRect();
      return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
    };
    // A list of its blocks, the oldest first, each a picture with its day and its state in words.
    const row = list('Uptime, last 30 days');
    const blocks = pictures(row);
    await expect(within(row).getAllByRole('listitem')).toHaveLength(30);
    await expect(blocks[0]).toHaveAccessibleName('Dec 1: No data');
    await expect(blocks[16]).toHaveAccessibleName('Dec 17: Down for 14 minutes');
    await expect(blocks[29]).toHaveAccessibleName('Dec 30: No problems');
    // The blocks share the width of the row, with a gap between neighbors. Every picture fills its slot of 28 px.
    const widths = blocks.map((block) => block.getBoundingClientRect().width);
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(0.5);
    await expect(px(getComputedStyle(row).height)).toBe(28);
    await expect(blocks.map((block) => px(getComputedStyle(block).height)).every((height) => height === 28)).toBe(true);
    await expect(Math.round(blocks[1].getBoundingClientRect().left - blocks[0].getBoundingClientRect().right)).toBe(2);
    await expect(Math.abs(blocks[29].getBoundingClientRect().right - row.getBoundingClientRect().right)).toBeLessThan(1);
    // The state sets a color for data and a height: the worse the state, the lower the block. Without a tone a block is neutral.
    const mark = (block: HTMLElement) => getComputedStyle(block, '::after');
    await expect(mark(blocks[5]).backgroundColor).toBe(tokenColor('--medo-color-data-success'));
    await expect(mark(blocks[11]).backgroundColor).toBe(tokenColor('--medo-color-data-warning'));
    await expect(mark(blocks[16]).backgroundColor).toBe(tokenColor('--medo-color-data-danger'));
    await expect(mark(blocks[0]).backgroundColor).toBe(tokenColor('--medo-color-data-neutral'));
    await expect([blocks[5], blocks[11], blocks[16], blocks[0]].map((block) => Math.round(parseFloat(mark(block).height)))).toEqual([28, 19, 9, 4]);
    await expect(mark(blocks[16]).bottom).toBe(mark(blocks[5]).bottom);
    // The rest of the slot has a light wash of the same color, so a day with a problem stays a full column.
    const wash = getComputedStyle(blocks[16], '::before');
    await expect(px(wash.height)).toBe(28);
    await expect(wash.backgroundColor).toBe(tokenColor('--medo-color-data-danger'));
    await expect(parseFloat(wash.opacity)).toBeLessThan(0.5);
    const bare = pictures(list('Without a scale'));
    await expect(mark(bare[2]).backgroundColor).toBe(tokenColor('--medo-color-data-neutral'));
    // Two blocks with the same label both stand. The scale shows only with a text.
    await expect(bare.map((block) => block.getAttribute('aria-label'))).toEqual(['Same: Fine', 'Same: Fine', 'No tone: Unknown']);
    const scale = canvas.getByTestId('uptime').querySelector('.medo-tracker__scale')!;
    await expect(scale).toHaveTextContent('30 days agoToday');
    await expect(canvas.getByTestId('bare').querySelector('.medo-tracker__scale')).toBeNull();
    await expect(within(list('No blocks')).queryAllByRole('listitem')).toHaveLength(0);
    // The keyboard: one block takes the Tab key, the arrow keys, Home and End move, and the block with the focus shows its words.
    await expect(blocks.filter((block) => block.tabIndex === 0)).toEqual([blocks[0]]);
    blocks[0].focus();
    await userEvent.keyboard('{End}');
    await expect(blocks[29]).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(blocks[28]).toHaveFocus();
    await waitFor(() => expect(tooltip()).toHaveTextContent('Dec 29: No problems'), { timeout: 3000 });
    await expect(blocks.filter((block) => block.tabIndex === 0)).toEqual([blocks[28]]);
    await userEvent.keyboard('{Home}');
    await expect(blocks[0]).toHaveFocus();
    (document.activeElement as HTMLElement).blur();
    await waitFor(() => expect(tooltip()).toBeNull(), { timeout: 3000 });
    // A finger: a tap on a block shows its words, and moving along the row shows the block below the finger.
    row.scrollIntoView({ block: 'center' });
    await userEvent.pointer([{ keys: '[TouchA>]', target: blocks[16], coords: center(blocks[16]) }, { keys: '[/TouchA]' }]);
    await waitFor(() => expect(tooltip()).toHaveTextContent('Dec 17: Down for 14 minutes'), { timeout: 3000 });
    await finger.pointer([
      { keys: '[TouchA>]', target: blocks[16], coords: center(blocks[16]) },
      { pointerName: 'TouchA', target: blocks[22], coords: center(blocks[22]) },
    ]);
    await waitFor(() => expect(tooltip()).toHaveTextContent('Dec 23: Slow for 40 minutes'), { timeout: 3000 });
    await finger.pointer({ keys: '[/TouchA]' });
    await expect(tooltip()).toHaveTextContent('Dec 23: Slow for 40 minutes');
    (document.activeElement as HTMLElement).blur();
    await waitFor(() => expect(tooltip()).toBeNull(), { timeout: 3000 });
    // The same in a Category Bar.
    const parts = pictures(list('Parts under a finger'));
    parts[1].scrollIntoView({ block: 'center' });
    await userEvent.pointer([{ keys: '[TouchA>]', target: parts[1], coords: center(parts[1]) }, { keys: '[/TouchA]' }]);
    await waitFor(() => expect(tooltip()).toHaveTextContent('Search: 31%'), { timeout: 3000 });
    (document.activeElement as HTMLElement).blur();
    await waitFor(() => expect(tooltip()).toBeNull(), { timeout: 3000 });
  },
};

export const SparklineTest: Story = {
  ...interactionTest,
  name: 'Interaction test: Sparkline',
  render: () => (
    <div className="medo-stack medo-gap-group">
      <Sparkline aria-label="Rising" values={[1, 2, 3]} />
      <div data-testid="hidden">
        <Sparkline values={[0, 10]} />
      </div>
      <Sparkline aria-label="Level" values={[5, 5, 5]} />
      <Sparkline aria-label="One number" values={[7]} />
      <Sparkline aria-label="No numbers" values={[]} />
      <Sparkline aria-label="A gap" values={[1, Number.NaN, 3]} />
      <Sparkline aria-label="Wide" values={[3, 1, 2]} style={{ inlineSize: 'var(--medo-size-width-sm)' }} />
      <Sparkline type="bars" aria-label="Bars" values={[16, 0, 32, -4, 8]} />
      <Sparkline type="bars" emphasis="highest" aria-label="Highest" values={[16, 0, 32, -4, 8]} />
      <Sparkline type="bars" emphasis="none" aria-label="All alike" values={[1, 2]} />
      <div data-testid="hidden-bars">
        <Sparkline type="bars" values={[1, 2]} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const picture = (name: string) => canvas.getByRole('img', { name });
    const path = (el: HTMLElement) => el.querySelector('path');
    const size = (el: Element) => [px(getComputedStyle(el).width), px(getComputedStyle(el).height)];
    // A picture with a name, 96 by 32 px, the drawing itself hidden. The line runs from the first number to the last.
    const rising = picture('Rising');
    await expect(size(rising)).toEqual([96, 32]);
    await expect(rising.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(path(rising)).toHaveAttribute('d', 'M0 100 C25 100 25 50 50 50 C75 50 75 0 100 0');
    // The line is 2 px thick at every size, with round ends, in the color of the Sparkline.
    const drawing = getComputedStyle(rising.querySelector('svg')!);
    await expect(px(drawing.strokeWidth)).toBe(2);
    await expect(drawing.strokeLinecap).toBe('round');
    await expect(drawing.stroke).toBe(tokenColor('--medo-color-data-1'));
    await expect(path(rising)).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    const wide = picture('Wide');
    await expect(size(wide)[0]).toBeGreaterThan(96);
    await expect(Math.round(wide.querySelector('svg')!.getBoundingClientRect().width)).toBe(size(wide)[0] - 2);
    // The curve is level at each number, so it never swings beyond one.
    await expect(path(canvas.getByTestId('hidden').firstElementChild as HTMLElement)).toHaveAttribute('d', 'M0 100 C50 100 50 0 100 0');
    // Without a name it is hidden from screen readers.
    const hidden = canvas.getByTestId('hidden').firstElementChild!;
    await expect(hidden).toHaveAttribute('aria-hidden', 'true');
    await expect(hidden).not.toHaveAttribute('role');
    await expect(canvas.getByTestId('hidden-bars').firstElementChild).toHaveAttribute('aria-hidden', 'true');
    // Level numbers and a single number give a level line in the middle, no numbers give no line, and what is no number is left out.
    await expect(path(picture('Level'))).toHaveAttribute('d', 'M0 50 C25 50 25 50 50 50 C75 50 75 50 100 50');
    await expect(path(picture('One number'))).toHaveAttribute('d', 'M0 50 C50 50 50 50 100 50');
    await expect(path(picture('No numbers'))).toBeNull();
    await expect(size(picture('No numbers'))).toEqual([96, 32]);
    await expect(path(picture('A gap'))).toHaveAttribute('d', 'M0 100 C50 100 50 0 100 0');
    // Bars: one per number, as high as its share of the largest; zero and less show a stub; a bar is twice as wide as the gap.
    const bars = (name: string) => [...picture(name).querySelectorAll<HTMLElement>('.medo-sparkline__bar')];
    const heights = bars('Bars').map((bar) => px(getComputedStyle(bar).height));
    await expect(heights).toEqual([16, 2, 32, 2, 8]);
    const [first, second] = bars('Bars').map((bar) => bar.getBoundingClientRect());
    await expect(Math.abs(first.width / (second.left - first.right) - 2)).toBeLessThan(0.05);
    await expect(Math.abs(bars('Bars')[4].getBoundingClientRect().right - picture('Bars').getBoundingClientRect().right)).toBeLessThan(0.5);
    await expect(Math.round(first.bottom)).toBe(Math.round(picture('Bars').getBoundingClientRect().bottom));
    // One bar stands out and the others step back, both in colors for data: the newest, the highest, or none.
    const colors = (name: string) => bars(name).map((bar) => getComputedStyle(bar).backgroundColor);
    const strong = tokenColor('--medo-color-data-strong');
    const muted = tokenColor('--medo-color-data-muted');
    const alike = tokenColor('--medo-color-data-1');
    await expect(colors('Bars')).toEqual([muted, muted, muted, muted, strong]);
    await expect(colors('Highest')).toEqual([muted, muted, strong, muted, muted]);
    await expect(colors('All alike')).toEqual([alike, alike]);
    await expect(muted).not.toBe(strong);
    await expect(bars('Bars').every((bar) => getComputedStyle(bar).opacity === '1')).toBe(true);
  },
};
