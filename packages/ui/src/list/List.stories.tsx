import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId } from 'react';
import { expect, within } from 'storybook/test';
import { DescriptionItem, DescriptionList, List, ListItem } from './List';
import { Card } from '../card/Card';
import { Examples, Example, caption, interactionTest } from '../story-helpers';

const cols: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(var(--medo-size-width-md), 1fr))', gap: 'var(--medo-layout-gap-items)' };

const meta = {
  title: 'Components/Data display/List',
  component: List,
  tags: ['autodocs', 'status:beta'],
  args: { type: 'bullet', size: 'md', children: null },
  argTypes: {
    type: { control: 'inline-radio', options: ['bullet', 'number', 'check', 'cross'], description: 'bullet: ul; number: ol (order matters); check: feature list, or what to do; cross: what to avoid.' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'Without it the list takes the size of the surrounding text.' },
    start: { control: 'number', if: { arg: 'type', eq: 'number' } },
    children: { control: false },
  },
  parameters: {
    medo: {
      figma: '249:54',
      subtitle: 'Content lists in running text: bullets, numbers, feature lists, do and don’t lists and term–value pairs.',
      usage: {
        when: ['A few points or steps in a text.', 'What a plan includes, and what not.', 'Details in pairs, such as of an invoice.'],
        whenNot: ['Rows that people open or select: use a List View.', 'Values to compare: use a Table.'],
        do: [
          'Use numbers only when the order matters.',
          'Write all points in the same form.',
          'Put a heading above a list of crosses that says what it is.',
        ],
        dont: ['Use more than two levels.', 'Use a List to arrange a page.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the list with the next element.', '“List, 3 items”, then the first item. TalkBack may say “in list”.'],
            ['Set Type to “number” (`type`), then go through the list again.', 'A list with 3 items. Most screen readers read the number of each item too.'],
            ['Set Type to “check” (`type`), then go through the list again.', 'The texts without the check marks. An item that is left out starts with “Not included:”.'],
          ],
        },
        notes: [
          'Real `ul`, `ol` and `dl`; `role="list"` keeps the list for screen readers when the markers come from CSS.',
          'Excluded items get a hidden “Not included:”.',
          'A `cross` list has no hidden text: name it by its heading with `aria-labelledby`, and the `check` list beside it too.',
          'The DescriptionList stacks below 22.5 rem (container query).',
        ],
      },
      styling: {
        classes: [
          ['medo-list', 'The list.'],
          ['medo-list--{type}', '`bullet`, `number`, `check`, `cross`.'],
          ['medo-list--{size}', '`sm`, `md`, `lg`; without it the list follows the text.'],
          ['medo-list__item, --excluded', 'One item.'],
          ['medo-dl, __row, __term, __value', 'Description list.'],
          ['medo-dl--sums, medo-dl__row--total, medo-dl__hint, medo-dl__note', 'Sums: amounts at the end of the line, the row of the total, the small word beside its name and the line below its amount.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Use a list for content in running text: bullets, numbers, feature lists, do and don’t lists, or term–value pairs (`DescriptionList`). Real `ul`, `ol` and `dl` elements, no library.',
      },
    },
  },
  render: (args) => (
    <List {...args}>
      <ListItem>Design tokens</ListItem>
      <ListItem>Components built on React Aria</ListItem>
      <ListItem excluded={args.type === 'check'}>Documentation for every state and a rule set for usage</ListItem>
    </List>
  ),
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Types: Story = {
  parameters: { docs: { description: { story: 'Bullets for unordered points, numbers when order matters, check and cross for features.' } } },
  render: () => (
    <Examples>
      <div style={cols}>
        <List size="md">
          <ListItem>Design tokens</ListItem>
          <ListItem>Components</ListItem>
          <ListItem>Documentation</ListItem>
        </List>
        <List type="number" size="md">
          <ListItem>Install the package</ListItem>
          <ListItem>Import the styles</ListItem>
          <ListItem>Use the first component</ListItem>
        </List>
        <List type="check" size="md">
          <ListItem>Unlimited projects</ListItem>
          <ListItem>Daily backups</ListItem>
          <ListItem excluded>Single sign-on (SSO)</ListItem>
        </List>
      </div>
    </Examples>
  ),
};

export const Nesting: Story = {
  name: 'Nesting and wrapping',
  parameters: {
    docs: {
      description: {
        story: 'Level 2 is indented 24 px: ring instead of dot, “a.” instead of “1.”. Long items wrap flush with their first line. Numbers line up: “9.” and “10.”.',
      },
    },
  },
  render: () => (
    <div style={cols}>
      <List size="md">
        <ListItem>
          Design tokens
          <List>
            <ListItem>Foundation, alias and semantic layers</ListItem>
            <ListItem>Light and dark modes</ListItem>
          </List>
        </ListItem>
        <ListItem>Components built on React Aria, with documentation for every state and a rule set for usage</ListItem>
      </List>
      <List type="number" size="md" start={9}>
        <ListItem>
          Install the package
          <List type="number">
            <ListItem>Add the theme file</ListItem>
            <ListItem>Import the CSS variables</ListItem>
          </List>
        </ListItem>
        <ListItem>Wrap the app in the provider</ListItem>
        <ListItem>Use the first component</ListItem>
      </List>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: { story: 'body/sm in dense UI, body/md in content, body/lg on marketing pages. Without `size` the list inherits the text size, e.g. inside a Card.' },
    },
  },
  render: () => (
    <div style={cols}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
          <span style={caption}>{size}</span>
          <List size={size}>
            <ListItem>Design tokens</ListItem>
            <ListItem>Components</ListItem>
            <ListItem>Documentation</ListItem>
          </List>
          <List type="check" size={size}>
            <ListItem>Daily backups</ListItem>
            <ListItem excluded>Audit log</ListItem>
          </List>
        </div>
      ))}
    </div>
  ),
};

export const FeatureList: Story = {
  name: 'Feature list',
  parameters: {
    docs: { description: { story: 'Check for included, cross for not included (muted, with “Not included:” as hidden text). All items in one list, included first.' } },
  },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <Card title="Team" subtitle="€ 12 per user / month">
        <List type="check">
          <ListItem>Unlimited projects</ListItem>
          <ListItem>Up to 50 members</ListItem>
          <ListItem>Daily backups</ListItem>
          <ListItem excluded>Single sign-on (SSO)</ListItem>
          <ListItem excluded>Audit log</ListItem>
        </List>
      </Card>
    </div>
  ),
};

export const DoAndDont: Story = {
  name: 'Do and don’t',
  parameters: {
    docs: { description: { story: 'Rules side by side: `check` for what to do, `cross` for what to avoid. Give each list a heading that says which is which and name the list by it (`aria-labelledby`): the icons are hidden from screen readers.' } },
  },
  render: function Render() {
    const id = useId();
    const column: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-inline)', alignContent: 'start' };
    return (
      <div style={{ ...cols, maxInlineSize: 'var(--medo-size-width-5xl)' }}>
        <div style={column}>
          <h3 id={`${id}-do`} className="medo-text-label-md-strong" style={{ margin: 0 }}>
            Do
          </h3>
          <List type="check" aria-labelledby={`${id}-do`}>
            <ListItem>One primary button per area.</ListItem>
            <ListItem>Name the action with a verb.</ListItem>
            <ListItem>Show the pending state while the action runs.</ListItem>
            <ListItem>Put related buttons into a group.</ListItem>
          </List>
        </div>
        <div style={column}>
          <h3 id={`${id}-dont`} className="medo-text-label-md-strong" style={{ margin: 0 }}>
            Don’t
          </h3>
          <List type="cross" aria-labelledby={`${id}-dont`}>
            <ListItem>Several primary buttons side by side.</ListItem>
            <ListItem>Disable a button without telling why.</ListItem>
          </List>
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    // Each list is named by its heading: the icons say nothing to a screen reader.
    await expect(canvas.getByRole('list', { name: 'Do' })).toHaveClass('medo-list--check');
    await expect(canvas.getByRole('list', { name: 'Don’t' })).toHaveClass('medo-list--cross');
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--medo-layout-gap-items)' }}>
      <List type="check" size="md" data-testid="long">
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
        <ListItem>Three</ListItem>
        <ListItem>Four</ListItem>
      </List>
      <List type="cross" size="md" data-testid="short">
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
      </List>
    </div>
  ),
  play: async ({ canvas }) => {
    const short = canvas.getByTestId('short');
    const items = [...short.children] as HTMLElement[];
    // A short list beside a taller one keeps its rows: one line each, not stretched to the height of the row.
    for (const item of items) await expect(Math.round(item.getBoundingClientRect().height)).toBe(24);
    // Cross: a list with a cross per item and no hidden prefix – the heading above says what the list is.
    await expect(short).toHaveRole('list');
    for (const item of items) await expect(item.querySelectorAll('svg')).toHaveLength(1);
    await expect(short.querySelector('.medo-visually-hidden')).toBeNull();
    await expect(short).toHaveClass('medo-list--cross');
    // The cross is red, the check of the other list is not.
    const probe = document.createElement('span');
    probe.style.color = 'var(--medo-color-text-danger)';
    short.append(probe);
    const danger = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(short.querySelector('svg')!).color).toBe(danger);
    await expect(getComputedStyle(canvas.getByTestId('long').querySelector('svg')!).color).not.toBe(danger);
  },
};

function Details() {
  return (
    <>
      <DescriptionItem term="Status">Active</DescriptionItem>
      <DescriptionItem term="Owner">Alex W.</DescriptionItem>
      <DescriptionItem term="Created">10 Oct 2026</DescriptionItem>
      <DescriptionItem term="Budget">€ 24,000</DescriptionItem>
    </>
  );
}

export const Description: Story = {
  name: 'Description list',
  parameters: {
    docs: {
      description: {
        story:
          'Term–value pairs for details. `layout="auto"` (default) stacks as soon as the list is narrower than 22.5 rem (360 px), on phones and in narrow panels like the Drawer.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="auto, wide">
        <DescriptionList>
          <Details />
        </DescriptionList>
      </Example>
      <Example label="auto, narrow (width/md)" style={{ maxInlineSize: 'var(--medo-size-width-md)' }}>
        <DescriptionList>
          <Details />
        </DescriptionList>
      </Example>
    </Examples>
  ),
};

export const Sums: Story = {
  name: 'Description list: sums',
  parameters: {
    docs: {
      description: {
        story:
          '`variant="sums"` is for amounts that add up to a total: the name at the start, the amount at the end of the same line. `isTotal` sets the total apart with a line and makes it stand out. `hint` is a small word beside the name (“with VAT”), `note` a line below the amount. A long name wraps, the amount never does.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="Amounts and a total" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Subtotal">€76.00</DescriptionItem>
          <DescriptionItem term="Delivery">Free</DescriptionItem>
          <DescriptionItem term="Total" hint="with VAT" isTotal>
            €76.00
          </DescriptionItem>
        </DescriptionList>
      </Example>
      <Example label="With a discount and a note" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Subtotal">€76.00</DescriptionItem>
          <DescriptionItem term="Discount SPRING10">−€7.60</DescriptionItem>
          <DescriptionItem term="Delivery">Free</DescriptionItem>
          <DescriptionItem term="Total" hint="with VAT" note="Includes €10.92 VAT" isTotal>
            €68.40
          </DescriptionItem>
        </DescriptionList>
      </Example>
      <Example label="In a narrow place (width/md)" style={{ maxInlineSize: 'var(--medo-size-width-md)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Subtotal">€76.00</DescriptionItem>
          <DescriptionItem term="Delivery to a pickup station near you">€4.90</DescriptionItem>
          <DescriptionItem term="Total" hint="with VAT" isTotal>
            €80.90
          </DescriptionItem>
        </DescriptionList>
      </Example>
      <Example label="Amounts alone" style={{ maxInlineSize: 'var(--medo-size-width-lg)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Paid">€1,240.00</DescriptionItem>
          <DescriptionItem term="Open">€380.00</DescriptionItem>
          <DescriptionItem term="Overdue">€0.00</DescriptionItem>
        </DescriptionList>
      </Example>
    </Examples>
  ),
};

export const SumsTest: Story = {
  name: 'Interaction test: sums',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <div data-testid="sums" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Subtotal">€76.00</DescriptionItem>
          <DescriptionItem term="Discount SPRING10">−€7.60</DescriptionItem>
          <DescriptionItem term="Total" hint="with VAT" note="Includes €10.92 VAT" isTotal>
            €68.40
          </DescriptionItem>
        </DescriptionList>
      </div>
      <div data-testid="narrow" style={{ maxInlineSize: 'var(--medo-size-width-md)' }}>
        <DescriptionList variant="sums">
          <DescriptionItem term="Delivery to a pickup station near you">€1,440.00</DescriptionItem>
          <DescriptionItem term="Total" isTotal>
            €1,440.00
          </DescriptionItem>
        </DescriptionList>
      </div>
      <div data-testid="details" style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
        <DescriptionList>
          <DescriptionItem term="Date">Nov 27, 2026</DescriptionItem>
          <DescriptionItem term="Payment">Invoice</DescriptionItem>
        </DescriptionList>
      </div>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const part = (id: string) => within(canvas.getByTestId(id));
    const box = (element: Element) => element.getBoundingClientRect();
    const list = canvas.getByTestId('sums').querySelector('dl')!;
    const terms = part('sums').getAllByRole('term');
    const values = part('sums').getAllByRole('definition');

    await step('still a description list: every amount belongs to its name', async () => {
      await expect(list).toHaveClass('medo-dl--sums');
      await expect(terms.map((term) => term.textContent)).toEqual(['Subtotal', 'Discount SPRING10', 'Total with VAT']);
      await expect(values).toHaveLength(3);
      for (const term of terms) await expect(term.parentElement).toBe(values[terms.indexOf(term)].parentElement);
    });

    await step('the amount stands at the end of the line of its name, in tabular figures', async () => {
      await expect(Math.abs(box(terms[0]).top - box(values[0]).top)).toBeLessThan(2);
      for (const value of values) await expect(Math.round(box(value).right)).toBe(Math.round(box(list).right));
      await expect(Math.round(box(terms[0]).left)).toBe(Math.round(box(list).left));
      await expect(getComputedStyle(values[0]).fontVariantNumeric).toContain('tabular-nums');
      await expect(getComputedStyle(values[0]).textAlign).toBe('end');
      // The column of the amounts is as wide as the amount: a name of two words has room in one line.
      await expect(box(terms[1]).height).toBeLessThan(parseFloat(getComputedStyle(terms[1]).lineHeight) * 1.5);
    });

    await step('the rows of the amounts stand close, without lines between them', async () => {
      const rows = [...list.children];
      await expect(parseFloat(getComputedStyle(rows[1]).borderBlockStartWidth)).toBe(0);
      await expect(box(rows[1]).top - box(rows[0]).bottom).toBeLessThanOrEqual(8);
      // The details of today keep their lines.
      const detailRows = [...canvas.getByTestId('details').querySelector('dl')!.children];
      await expect(parseFloat(getComputedStyle(detailRows[1]).borderBlockStartWidth)).toBe(1);
      await expect(getComputedStyle(part('details').getAllByRole('definition')[0]).textAlign).not.toBe('end');
    });

    await step('the total is set apart by a line and stands out', async () => {
      const total = list.children[2];
      await expect(total).toHaveClass('medo-dl__row--total');
      await expect(parseFloat(getComputedStyle(total).borderBlockStartWidth)).toBe(1);
      await expect(parseFloat(getComputedStyle(values[2]).fontSize)).toBeGreaterThan(parseFloat(getComputedStyle(values[0]).fontSize));
      await expect(parseFloat(getComputedStyle(values[2]).fontWeight)).toBeGreaterThanOrEqual(600);
      await expect(parseFloat(getComputedStyle(terms[2]).fontWeight)).toBeGreaterThan(parseFloat(getComputedStyle(terms[0]).fontWeight));
      await expect(getComputedStyle(terms[2]).color).toBe(getComputedStyle(values[2]).color);
    });

    await step('the hint is a small word beside the name, the note a small line below the amount', async () => {
      const hint = terms[2].querySelector('.medo-dl__hint')!;
      await expect(hint).toHaveTextContent('with VAT');
      await expect(parseFloat(getComputedStyle(hint).fontSize)).toBeLessThan(parseFloat(getComputedStyle(terms[2]).fontSize));
      await expect(box(hint).left).toBeGreaterThan(box(terms[2]).left);
      const note = values[2].querySelector('.medo-dl__note')!;
      await expect(note).toHaveTextContent('Includes €10.92 VAT');
      await expect(box(note).top).toBeGreaterThan(box(terms[2]).bottom - 1);
      await expect(Math.round(box(note).right)).toBe(Math.round(box(list).right));
      await expect(parseFloat(getComputedStyle(note).fontWeight)).toBeLessThan(600);
    });

    await step('in a narrow place a long name wraps and the amount stays whole', async () => {
      const [term] = part('narrow').getAllByRole('term');
      const [value] = part('narrow').getAllByRole('definition');
      await expect(box(term).height).toBeGreaterThan(parseFloat(getComputedStyle(term).lineHeight) * 1.5);
      await expect(box(value).height).toBeLessThan(parseFloat(getComputedStyle(value).lineHeight) * 1.5);
      await expect(box(term).right).toBeLessThanOrEqual(box(value).left);
      // The list is narrower than 360 px: the details would stack here, the sums keep one line.
      await expect(Math.abs(box(term).top - box(value).top)).toBeLessThan(2);
    });
  },
};
