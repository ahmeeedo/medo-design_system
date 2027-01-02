import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, waitFor, within } from 'storybook/test';
import { User } from 'lucide-react';
import { Tag, TagGroup } from './Tag';
import { Button } from '../button/Button';
import { interactionTest, semantic } from '../story-helpers';

const topics = [
  { id: 'design', name: 'Design' },
  { id: 'code', name: 'Code' },
  { id: 'research', name: 'Research' },
  { id: 'marketing', name: 'Marketing' },
];

type DemoProps = { size?: 'sm' | 'md'; label?: React.ReactNode; description?: React.ReactNode };

function RemovableDemo({ size = 'md', label = 'Selected topics', description }: DemoProps) {
  const [items, setItems] = useState(topics);
  return (
    <TagGroup
      label={label}
      description={description}
      size={size}
      items={items}
      onRemove={(keys) => setItems((list) => list.filter((t) => !keys.has(t.id)))}
      renderEmptyState={() => <span style={{ font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' }}>No topics</span>}
    >
      {(item) => <Tag>{item.name}</Tag>}
    </TagGroup>
  );
}

function FilterDemo({ size = 'md', label = 'Filter by topic', description, selectionMode = 'multiple' }: DemoProps & { selectionMode?: 'single' | 'multiple' }) {
  const [selected, setSelected] = useState<Set<string | number>>(new Set(['design']));
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', justifyItems: 'start' }}>
      <TagGroup
        label={label}
        description={description}
        size={size}
        selectionMode={selectionMode}
        selectedKeys={selected}
        onSelectionChange={(keys) => setSelected(new Set(keys === 'all' ? topics.map((t) => t.id) : keys))}
        items={topics}
      >
        {(item) => <Tag>{item.name}</Tag>}
      </TagGroup>
      {selected.size > 1 && (
        <Button variant="text" size="sm" onPress={() => setSelected(new Set())}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

const meta = {
  title: 'Components/Data display/Tag',
  component: TagGroup,
  tags: ['autodocs', 'status:beta'],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    selectionMode: {
      control: 'inline-radio',
      options: ['none', 'single', 'multiple'],
      description: 'none: removable values (with onRemove); single / multiple: filters.',
    },
    label: { control: 'text' },
    description: { control: 'text' },
    children: { control: false },
    items: { control: false },
    renderEmptyState: { control: false },
    removedMessage: semantic,
  },
  parameters: {
    medo: {
      figma: '107:26',
      subtitle: 'Compact pill for a value. Removable in multi-select, selectable as a filter.',
      usage: {
        when: ['Values that people can remove, such as topics or people.', 'Filters that people turn on and off.'],
        whenNot: ['A status: use a Badge.', 'An action: use a Button.', 'Another page: use a Link.'],
        do: ['Say above the group what the Tags are.', 'Use one kind per group: to remove, or to turn on.', 'Keep the text short.'],
        dont: ['Write a verb. A Tag then looks like a Button.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the first tag with the next element.', 'The name of the group, then the first tag.'],
            ['Move to the next tag (right arrow; on the phone swipe right).', 'The next tag, then its button “Remove” with the name of the tag.'],
            ['Remove it (Delete; on the phone activate its button).', 'The name of the tag and “removed”. The focus is on the next tag.'],
            ['Set Selection mode to “multiple” (`selectionMode`), then activate a tag.', '“Selected”. The check mark is not read.'],
          ],
        },
        keyboard: [
          ['Left arrow / Right arrow', 'Moves between the tags.'],
          ['Backspace / Delete', 'Removes the focused tag.'],
          ['Space', 'Toggles a filter tag.'],
        ],
        notes: [
          'A React Aria TagGroup; the group needs a label.',
          'Removals are announced.',
          'Selected filters show a check, not color alone.',
          'A label over 200 px is cut; the whole label shows in a tooltip on hover and keyboard focus (a tap focuses the tag). Screen readers always get all of it.',
        ],
      },
      styling: {
        classes: [
          ['medo-tag', 'One tag; `--sm` or `--md`.'],
          ['medo-tag--selectable', 'Filter tag.'],
          ['medo-tag__icon, __label, __remove', 'Parts.'],
          ['medo-tag-list', 'Group.'],
        ],
        states: ['data-selected', 'data-hovered', 'data-pressed', 'data-focus-visible', 'data-disabled', 'data-allows-removing'],
      },
    },
    docs: {
      description: {
        component: 'Use tags for removable values (`onRemove`) or as filters (`selectionMode`). Never both in one group. Built on React Aria TagGroup.',
      },
    },
  },
} satisfies Meta<typeof TagGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { label: 'Topics', description: '', size: 'md', selectionMode: 'none', children: null },
  render: ({ label, description, size, selectionMode }) =>
    selectionMode === 'single' || selectionMode === 'multiple' ? (
      <FilterDemo key={selectionMode} label={label} description={description || undefined} size={size} selectionMode={selectionMode} />
    ) : (
      <RemovableDemo label={label} description={description || undefined} size={size} />
    ),
};

export const Removable: Story = {
  args: { children: null },
  parameters: { docs: { description: { story: 'Chosen values, e.g. in a multi-select. The x removes; a disabled tag cannot be removed.' } } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <RemovableDemo size="sm" />
      <TagGroup label="Assignees" onRemove={() => {}} disabledKeys={['ben']}>
        <Tag id="anna" icon={<User />}>
          Anna Weber
        </Tag>
        <Tag id="ben" icon={<User />}>
          Ben Lorenz
        </Tag>
      </TagGroup>
    </div>
  ),
};

export const Filters: Story = {
  args: { children: null },
  parameters: {
    docs: {
      description: {
        story: 'The whole tag toggles. Selected shows a check and the brand tint. Click again to deselect; with several filters active, offer “Clear filters”.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <FilterDemo />
      <FilterDemo size="sm" />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  args: { children: null },
  render: () => <RemovableDemo />,
  play: async ({ canvas, userEvent }) => {
    // findAll: wait until React Aria has rendered the collection.
    await expect(await canvas.findAllByRole('row')).toHaveLength(4);
    await userEvent.click(canvas.getAllByRole('button', { name: /Remove/ })[0]);
    // The tag leaves first (it fades and gives up its width), then it is gone. With reduced motion it is gone at once.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await expect(canvas.getByText('Design').closest('.medo-tag')).toHaveAttribute('data-leaving', 'inline');
    }
    await waitFor(() => expect(canvas.queryByText('Design')).toBeNull());
    // Keyboard: Backspace removes the focused tag.
    await userEvent.tab();
    await userEvent.keyboard('{Backspace}');
    await waitFor(() => expect(canvas.getAllByRole('row')).toHaveLength(2));
    // What stays is in its normal state again.
    await expect(canvas.getAllByRole('row').every((row) => !row.hasAttribute('data-leaving'))).toBe(true);
  },
};

export const LongLabelTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: long label',
  args: { children: null },
  render: () => (
    <TagGroup label="Projects" onRemove={() => {}}>
      <Tag id="long">Quarterly report for the supervisory board of the Campus Lingo platform</Tag>
      <Tag id="short">Design</Tag>
    </TagGroup>
  ),
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    // Keyboard focus on a cut label: the whole label as a tooltip.
    await userEvent.tab();
    await expect(canvas.getAllByRole('row')[0]).toHaveFocus();
    // aria-hidden: screen readers already read the full label.
    const tip = await body.findByRole('tooltip', { hidden: true });
    await expect(tip).toHaveTextContent('Quarterly report for the supervisory board of the Campus Lingo platform');
    // A label that fits: no tooltip.
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(body.queryByRole('tooltip', { hidden: true })).toBeNull());
  },
};

function PlainRemove() {
  const [tags, setTags] = useState(topics);
  return (
    <TagGroup label="Topics" items={tags} onRemove={(keys) => setTags(tags.filter((tag) => !keys.has(tag.id)))}>
      {(tag) => <Tag>{tag.name}</Tag>}
    </TagGroup>
  );
}

/** Two tags removed one right after the other: both are gone, also with a handler that filters the list it knows. */
export const RemoveTwoTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: two tags removed quickly',
  args: { children: [] },
  render: () => <PlainRemove />,
  play: async ({ canvas }) => {
    const remove = (name: string) => canvas.getByRole('row', { name }).querySelector<HTMLElement>('.medo-tag__remove')!;
    fireEvent.click(remove('Design'));
    await new Promise((resolve) => setTimeout(resolve, 100));
    fireEvent.click(remove('Research'));
    await waitFor(() => expect(canvas.getAllByRole('row').map((el) => el.textContent)).toEqual(['Code', 'Marketing']));
    await new Promise((resolve) => setTimeout(resolve, 500));
    await expect(canvas.getAllByRole('row')).toHaveLength(2);
  },
};
