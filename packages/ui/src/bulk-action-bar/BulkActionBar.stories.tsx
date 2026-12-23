import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection } from 'react-aria-components';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Archive, Download, FolderInput, Tag, Trash2 } from 'lucide-react';
import { BulkActionBar } from './BulkActionBar';
import { ListRow, ListView } from '../list-view/ListView';
import { Avatar } from '../avatar/Avatar';
import { interactionTest, semantic, slot } from '../story-helpers';

/** Stories only: a transformed box is the containing block for the fixed bar, so it stays inside the preview. */
const stage = (height: string): React.CSSProperties => ({ transform: 'translateZ(0)', minBlockSize: height });

const three = [
  { label: 'Export', onAction: fn(), icon: <Download /> },
  { label: 'Archive', onAction: fn(), icon: <Archive /> },
  { label: 'Delete', onAction: fn(), variant: 'danger' as const, icon: <Trash2 /> },
];
const five = [
  { label: 'Export', onAction: fn(), icon: <Download /> },
  { label: 'Archive', onAction: fn(), icon: <Archive /> },
  { label: 'Move', onAction: fn(), icon: <FolderInput /> },
  { label: 'Add label', onAction: fn(), icon: <Tag /> },
  { label: 'Delete', onAction: fn(), variant: 'danger' as const, icon: <Trash2 /> },
];

const meta = {
  title: 'Components/Data display/Bulk Action Bar',
  component: BulkActionBar,
  tags: ['autodocs', 'status:beta'],
  args: { count: 3, variant: 'auto', actions: three, onClear: fn() },
  argTypes: {
    count: { control: { type: 'number', min: 0 }, description: 'Selected items. 0 hides the bar.' },
    variant: { control: 'inline-radio', options: ['auto', 'desktop', 'mobile'], description: 'auto: mobile below 640 px.' },
    actions: { ...slot({ three, 'five - overflow': five }), optionLabels: { 'five - overflow': 'Five, two in the menu' }, description: 'Desktop 3, mobile 2 (with more: 1 and “…”); the rest in “…”. Destructive last.' },
    onClear: { control: false },
    countLabel: semantic,
    clearLabel: semantic,
    moreLabel: semantic,
    'aria-label': semantic,
  },
  parameters: {
    medo: {
      figma: '350:890',
      subtitle: 'Actions for the selected rows of a Table or List view.',
      usage: {
        when: ['Actions for several selected rows of a Table or List view: export, archive, delete.'],
        whenNot: ['Actions for one row: put them into the row.', 'Actions for the whole page: put them into the page header.'],
        do: [
          'Order actions by importance: desktop shows 3 and puts the rest into the “…” menu. Mobile shows 2; with more than 2, only the first stays.',
          'Confirm destructive actions or offer Undo.',
          'Render it right after the list, so Tab reaches it next.',
        ],
        dont: ['Show it without a selection.', 'Hide the count.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the bar with the next element.', '“Bulk actions, toolbar”, “3 selected”, then “Export, button”.'],
            ['Move through the bar.', '“Archive, button”, “Delete, button”, “Clear selection, button”.'],
            ['On the docs page: go back to the list and select one more row.', '“4 selected”, read without moving the focus.'],
            ['On the docs page: activate “Clear selection”.', 'The bar is gone. The focus is back in the list, not at the top of the page.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves from the list to the bar.'],
          ['Esc', 'Clears the selection; focus returns to the list.'],
        ],
        notes: [
          'A toolbar named “Bulk actions”.',
          'The count is announced when the selection changes.',
          'It floats, so selecting never shifts the layout.',
          'Mobile: full width at the bottom with the safe area.',
        ],
      },
      styling: {
        classes: [
          ['medo-bulk-bar', 'The bar; `--desktop` or `--mobile`.'],
          ['medo-bulk-bar__count', 'Number of selected items.'],
          ['medo-bulk-bar__actions', 'Actions.'],
          ['medo-bulk-bar__divider', 'Divider.'],
        ],
      },
    },
    docs: {
      description: {
        component:
          'Use the bulk action bar for actions on the rows selected in a Table or List view. It appears with the first selection and floats, so the layout never shifts. Render it right after the list.',
      },
    },
  },
  render: (args) => (
    <div style={stage(args.variant === 'mobile' ? 'calc(var(--medo-space-24) + var(--medo-space-4))' : 'var(--medo-space-24)')}>
      <BulkActionBar {...args} />
    </div>
  ),
} satisfies Meta<typeof BulkActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Mobile: Story = {
  name: 'On mobile',
  parameters: {
    docs: {
      description: {
        story:
          'Full width at the bottom on surface/raised: × and the count on the left, Button ghost lg on the right. Two actions fit; with more, the first stays and “…” holds the rest.',
      },
    },
  },
  render: () => (
    <div style={{ ...stage('calc(var(--medo-space-24) + var(--medo-space-4))'), maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <BulkActionBar
        variant="mobile"
        count={3}
        onClear={fn()}
        actions={[
          { label: 'Archive', onAction: fn(), icon: <Archive /> },
          { label: 'Delete', onAction: fn(), variant: 'danger', icon: <Trash2 /> },
        ]}
      />
    </div>
  ),
};

const inbox = [
  { id: 'lea', name: 'Lea M.', text: 'Approved the budget for Q4' },
  { id: 'sam', name: 'Sam K.', text: 'Shared “Roadmap 2027” with you' },
  { id: 'jonas', name: 'Jonas B.', text: 'Mentioned you in Website relaunch' },
  { id: 'alex', name: 'Alex W.', text: 'Updated the Q3 report' },
];

function ListExample() {
  const [selected, setSelected] = useState<Selection>(new Set(['sam']));
  const count = selected === 'all' ? inbox.length : selected.size;
  return (
    <div style={{ ...stage('var(--medo-size-width-xl)'), maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      <ListView aria-label="Inbox" variant="card" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected} items={inbox}>
        {(m) => <ListRow id={m.id} title={m.name} description={m.text} leading={<Avatar name={m.name} decorative />} />}
      </ListView>
      <BulkActionBar variant="desktop" count={count} onClear={() => setSelected(new Set())} actions={three} />
    </div>
  );
}

export const WithListView: Story = {
  name: 'With a List view',
  parameters: {
    docs: {
      description: { story: 'The same bar for List view selection. Select rows; Esc or × clears the selection and focus goes back to the list.' },
    },
  },
  render: () => <ListExample />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  args: { variant: 'desktop' },
  play: async ({ canvas, userEvent, args }) => {
    const bar = canvas.getByRole('toolbar', { name: 'Bulk actions' });
    await expect(bar).toHaveTextContent('3 selected');
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    await expect(three[0].onAction).toHaveBeenCalled();
    // Esc clears the selection.
    canvas.getByRole('button', { name: 'Archive' }).focus();
    await userEvent.keyboard('{Escape}');
    await expect(args.onClear).toHaveBeenCalled();
  },
};

export const MobileOverflowTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: mobile keeps two',
  args: { variant: 'mobile' },
  play: async ({ canvas, userEvent }) => {
    // Three actions on mobile: the first stays, “…” holds the other two, so the bar fits 375 px.
    await expect(canvas.getByRole('button', { name: 'Export' })).toBeInTheDocument();
    await expect(canvas.queryByRole('button', { name: 'Archive' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'More actions' }));
    const menu = await within(document.body).findByRole('menu');
    await expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((i) => i.textContent),
    ).toEqual(['Archive', 'Delete']);
    await userEvent.keyboard('{Escape}');
  },
};

function ClearableList() {
  const [selected, setSelected] = useState<Selection>(new Set(['a', 'b']));
  return (
    <>
      <button type="button">Before</button>
      <ListView aria-label="Files" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected}>
        <ListRow id="a" title="Report.pdf" />
        <ListRow id="b" title="Budget.xlsx" />
      </ListView>
      <BulkActionBar count={selected === 'all' ? 2 : selected.size} actions={three} onClear={() => setSelected(new Set())} />
    </>
  );
}

export const FocusAfterClearTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: focus after Clear selection',
  render: () => <ClearableList />,
  play: async ({ canvas, userEvent }) => {
    // As a screen reader does it: straight to the button, without a way through the list.
    canvas.getByRole('button', { name: 'Clear selection' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(canvas.queryByRole('toolbar')).toBeNull());
    await waitFor(() => expect(canvas.getByRole('grid', { name: 'Files' })).toContainElement(document.activeElement as HTMLElement));
  },
};
