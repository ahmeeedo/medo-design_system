import type { Meta, StoryObj } from '@storybook/react-vite';
import { useId } from 'react';
import { expect } from 'storybook/test';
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
        when: ['Bullets and steps in running text.', 'Feature lists with included and excluded items.', 'Rules as do and don’t (`check` and `cross`).', 'Term–value pairs (`DescriptionList`).'],
        whenNot: ['Interactive lists of objects: use a List view.', 'Data to compare in columns: use a Table.'],
        do: ['Use numbers only when the order matters.', 'Keep items parallel in form.', 'Mark excluded features with `excluded`.', 'Put a heading above a `cross` list that says what it is.'],
        dont: ['Nest more than 2 levels.', 'Use a list for layout.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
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
