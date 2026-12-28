import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Archive, Bell, CreditCard, Eye, Globe, Mail, Trash2 } from 'lucide-react';
import { ListCard, ListRow, ListRowIcon, ListView } from './ListView';
import { Avatar } from '../avatar/Avatar';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '../menu/Menu';
import { Switch } from '../switch/Switch';
import { Tag, TagGroup } from '../tag/Tag';
import { EmptyState } from '../empty-state/EmptyState';
import { ToastRegion, toast } from '../toast/Toast';
import { interactionTest, row, semantic } from '../story-helpers';

const box: React.CSSProperties = { maxInlineSize: 'var(--medo-size-width-4xl)' };

const inbox = [
  { id: 'lea', name: 'Lea M.', text: 'Approved the budget for Q4', meta: '09:41', unread: true },
  { id: 'sam', name: 'Sam K.', text: 'Shared “Roadmap 2027” with you', meta: 'Yesterday' },
  { id: 'jonas', name: 'Jonas B.', text: 'Mentioned you in Website relaunch', meta: 'Mon' },
  { id: 'alex', name: 'Alex W.', text: 'Updated the Q3 report', meta: 'Sep 28' },
];

/** “…” menu of a row – every action of the row lives here (also the swipe actions). */
function RowMenu({ name, onAction }: { name: string; onAction?: (key: 'archive' | 'delete') => void }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label={`More actions for ${name}`} size="sm" />
      <Menu overlay="popover" onAction={(key) => onAction?.(key as 'archive' | 'delete')}>
        <MenuItem id="archive" icon={<Archive />}>
          Archive
        </MenuItem>
        <MenuItem id="delete" icon={<Trash2 />} variant="danger">
          Delete
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

const meta = {
  title: 'Components/Data display/List View',
  component: ListView,
  tags: ['autodocs', 'status:beta'],
  args: { 'aria-label': 'Inbox', variant: 'plain', selectionMode: 'none', isLoading: false, onAction: fn(), onSelectionChange: fn(), children: null },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'card'], description: 'plain: full-page lists; card: inside settings or dashboards.' },
    selectionMode: { control: 'inline-radio', options: ['none', 'multiple'], description: 'multiple: a checkbox per row; a press toggles the row.' },
    isLoading: { control: 'boolean' },
    'aria-label': semantic,
    emptyState: { control: false },
    onAction: { control: false },
    onSelectionChange: { control: false },
    children: { control: false },
    items: { control: false },
  },
  parameters: {
    medo: {
      figma: '264:26',
      subtitle: 'Interactive lists of objects in apps: inbox, people, files, notifications, settings.',
      usage: {
        when: ['Objects that people open, select or change: messages, people, files.', 'Records of a Table on a phone.'],
        whenNot: ['Points of a text: use a List.', 'Values to compare: use a Table.'],
        do: [
          'Start the title with what tells the rows apart.',
          'Use one kind of control per list.',
          'Offer every swipe action in the menu too.',
        ],
        dont: ['Put more than two buttons into a row.', 'Open the row when it has buttons of its own.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then into the list with the next element.', 'The name of the list with “table”, “grid” or “list”, then “Unread, Lea M., Approved the budget for Q4”.'],
            ['Move to the next row (down arrow; on the phone swipe right).', '“Sam K.” with the text of the row, without “Unread”.'],
            ['Move to the button in the row (Tab, or next element).', '“More actions for Sam K., button”.'],
            ['Set Selection mode to “multiple” (`selectionMode`), then select the first row (Space; on the phone double-tap the checkbox).', '“Select Lea M., checkbox”, then “selected” or “checked”.'],
          ],
        },
        keyboard: [
          ['Up arrow / Down arrow', 'Moves between rows.'],
          ['Enter', 'Opens the row.'],
          ['Tab', 'Reaches the controls inside the row.'],
          ['Space', 'Selects the row (with selection).'],
        ],
        notes: [
          'A React Aria GridList; each row is named by its title.',
          'Unread rows have strong text, a dot and a hidden “Unread”.',
          '`isLoading` shows skeleton rows.',
          'Swipe actions work on touch only; the menu holds the same actions.',
        ],
      },
      styling: {
        classes: [
          ['medo-list-view', 'The list; `--plain` or `--card`, `--cards`.'],
          ['medo-list-row', 'One row; `--lines-{1|2|3}`, `--unread`.'],
          ['medo-list-row__leading, __content, __title, __description', 'Parts of a row.'],
          ['medo-list-row__meta, __trailing, __chevron', 'End of the row.'],
          ['medo-list-row__icon, --md, --lg, --brand', 'The icon tile (ListRowIcon): in a row, or on its own with a size and tone.'],
          ['medo-list-card', 'A record as a card.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-selected', 'data-focus-visible', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use a list view for interactive lists of objects in apps: inbox, people, files, settings. Built on React Aria GridList; `onAction` or `href` opens a row.',
      },
    },
  },
  render: (args) => (
    <div style={box}>
      {/* In selection mode a press toggles the row – no row action then. */}
      <ListView {...args} onAction={args.selectionMode === 'multiple' ? undefined : args.onAction} items={inbox}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            unread={item.unread}
            leading={<Avatar name={item.name} decorative />}
            trailing={<RowMenu name={item.name} />}
          />
        )}
      </ListView>
    </div>
  ),
} satisfies Meta<typeof ListView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Inbox example: Enter or a click opens a row (Actions panel), Tab reaches the “…” menu.' } } },
};

export const Trailing: Story = {
  name: 'Trailing types',
  parameters: {
    docs: {
      description: {
        story: 'One trailing type per list. Meta + menu, chevron (the row navigates), switch (a setting), buttons (a decision: the row itself is not clickable).',
      },
    },
  },
  render: () => (
    <div style={box}>
      <ListView aria-label="Examples" variant="card">
        <ListRow id="meta" title="Lea M." description="Meta + menu" meta="09:41" leading={<Avatar name="Lea M." decorative />} trailing={<RowMenu name="Lea M." />} />
        <ListRow
          id="billing"
          title="Billing"
          description="Chevron: the whole row navigates"
          leading={
            <ListRowIcon>
              <CreditCard />
            </ListRowIcon>
          }
          href="#billing"
          chevron
        />
        <ListRow
          id="email"
          title="Email notifications"
          description="Switch: changes a setting"
          leading={
            <ListRowIcon>
              <Mail />
            </ListRowIcon>
          }
          trailing={
            <Switch defaultSelected>
              <span className="medo-visually-hidden">Email notifications</span>
            </Switch>
          }
        />
        <ListRow
          id="invite"
          title="med.o GmbH invited you"
          description="Buttons: row not clickable"
          leading={<Avatar name="med.o GmbH" shape="square" decorative />}
          trailing={
            <>
              <Button variant="ghost" size="sm">
                Decline
              </Button>
              <Button variant="secondary" size="sm">
                Accept
              </Button>
            </>
          }
        />
      </ListView>
    </div>
  ),
};

export const Lines: Story = {
  name: 'Rows',
  parameters: {
    docs: { description: { story: 'Height follows the lines: 48, 64, 88. The title truncates after one line, the description after one or two (`lines={3}`).' } },
  },
  render: () => (
    <div style={box}>
      <ListView aria-label="Lines" variant="card">
        <ListRow
          id="one"
          title="Notifications"
          leading={
            <ListRowIcon>
              <Bell />
            </ListRowIcon>
          }
          meta="3"
        />
        <ListRow id="two" title="Lea M." description="Approved the budget for Q4" leading={<Avatar name="Lea M." decorative />} meta="09:41" />
        <ListRow
          id="three"
          lines={3}
          title="Sam K."
          description="Shared “Roadmap 2027” with you and asked for feedback on the second milestone before Friday, when the board meets."
          leading={<Avatar name="Sam K." decorative />}
          meta="Yesterday"
          trailing={
            <Badge tone="info" size="sm">
              Review
            </Badge>
          }
        />
      </ListView>
    </div>
  ),
};

export const Selection: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'In selection mode every row shows a checkbox before the leading element; a click toggles it. Selected rows use action/selected; disabled rows use the disabled colors (text/disabled, a disabled checkbox).',
      },
    },
  },
  render: () => (
    <div style={box}>
      <ListView aria-label="Inbox" selectionMode="multiple" defaultSelectedKeys={['lea', 'jonas']} disabledKeys={['alex']} items={inbox}>
        {(item) => <ListRow id={item.id} title={item.name} description={item.text} meta={item.meta} leading={<Avatar name={item.name} decorative />} />}
      </ListView>
    </div>
  ),
};

export const LoadingAndEmpty: Story = {
  name: 'Loading and empty',
  parameters: { docs: { description: { story: '3 skeleton rows while loading (aria-busy). An empty list shows an inline Empty state with a next step.' } } },
  render: () => (
    <div style={{ ...row, alignItems: 'start' }}>
      <div style={{ flex: '1 1 var(--medo-size-width-lg)' }}>
        <ListView aria-label="Inbox" variant="card" isLoading>
          {[]}
        </ListView>
      </div>
      <div style={{ flex: '1 1 var(--medo-size-width-lg)' }}>
        <ListView
          aria-label="Inbox"
          variant="card"
          items={[] as typeof inbox}
          emptyState={
            <EmptyState
              size="inline"
              icon={<Mail />}
              title="No messages yet"
              description="Invite your team to start a conversation."
              action={{ label: 'Invite people', onPress: fn() }}
            />
          }
        >
          {(item) => <ListRow id={item.id} title={item.name} />}
        </ListView>
      </div>
    </div>
  ),
};

const invoices = [
  { id: 'INV-2026-0142', customer: 'Lea Marquardt', amount: '€1,240.00', date: 'Oct 12, 2026', status: 'Paid', tone: 'success' as const },
  { id: 'INV-2026-0141', customer: 'Sam Kowalski', amount: '€860.50', date: 'Oct 11, 2026', status: 'Open', tone: 'info' as const },
  { id: 'INV-2026-0140', customer: 'Jonas Bauer', amount: '€2,315.00', date: 'Oct 9, 2026', status: 'Overdue', tone: 'danger' as const },
];

export const IconTile: Story = {
  name: 'Icon tile on its own',
  parameters: {
    docs: {
      description: {
        story:
          'ListRowIcon outside a list, next to a title: a feature grid, an empty state: `size` md 40 or lg 48, `tone="brand"` for surface/brand-subtle with a brand icon. In a ListRow it takes the row\'s size and stays neutral.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--medo-layout-gap-group)', flexWrap: 'wrap' }}>
      {[
        { icon: <Eye />, title: 'Accessible by default', text: 'WCAG 2.2 AA in Light and Dark.' },
        { icon: <Globe />, title: 'Open source', text: 'MIT licensed and documented.' },
      ].map((item) => (
        <div key={item.title} style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', justifyItems: 'start', maxInlineSize: 'var(--medo-size-width-xl)' }}>
          <ListRowIcon size="lg" tone="brand">
            {item.icon}
          </ListRowIcon>
          <h3 className="medo-text-heading-sm">{item.title}</h3>
          <p className="medo-text-body-sm medo-text-secondary">{item.text}</p>
        </div>
      ))}
      <ListRowIcon size="md">
        <Mail />
      </ListRowIcon>
    </div>
  ),
};

export const Cards: Story = {
  name: 'Cards',
  parameters: {
    docs: {
      description: {
        story:
          '`variant="cards"` with ListCard: title and key number, owner (Avatar xs automatically), date and status. The whole card opens the record. In selection mode a checkbox lg shows; selected cards use action/selected with an action/primary border.',
      },
    },
  },
  render: () => (
    <div style={{ ...row, alignItems: 'start' }}>
      {(['none', 'multiple'] as const).map((mode) => (
        <div key={mode} style={{ flex: '1 1 var(--medo-size-width-lg)', maxInlineSize: 'var(--medo-size-width-xl)' }}>
          <ListView
            aria-label={mode === 'none' ? 'Invoices' : 'Invoices, selecting'}
            variant="cards"
            items={invoices}
            selectionMode={mode}
            defaultSelectedKeys={mode === 'multiple' ? ['INV-2026-0140'] : undefined}
            onAction={mode === 'none' ? fn() : undefined}
          >
            {(r) => (
              <ListCard
                id={r.id}
                title={r.id}
                amount={r.amount}
                description={
                  <>
                    <Avatar name={r.customer} decorative />
                    {r.customer}
                  </>
                }
                meta={r.date}
                status={
                  <Badge tone={r.tone} size="sm" dot>
                    {r.status}
                  </Badge>
                }
              />
            )}
          </ListView>
        </div>
      ))}
      <div style={{ flex: '1 1 var(--medo-size-width-lg)', maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <ListView aria-label="Invoices loading" variant="cards" isLoading>
          {[]}
        </ListView>
      </div>
    </div>
  ),
};

/** Inbox with swipe actions: delete and archive remove the row at once and offer “Undo” (8 s). */
function SwipeInbox({ onOpen }: { onOpen?: (key: unknown) => void }) {
  const [items, setItems] = useState(inbox);
  const remove = (id: string, verb: 'deleted' | 'archived') => {
    const index = items.findIndex((i) => i.id === id);
    const item = items[index];
    setItems((all) => all.filter((i) => i.id !== id));
    toast(`Conversation ${verb}`, {
      action: { label: 'Undo', onAction: () => setItems((all) => [...all.slice(0, index), item, ...all.slice(index)]) },
    });
  };
  return (
    <div style={box}>
      <ListView aria-label="Inbox" items={items} onAction={onOpen} emptyState={<EmptyState size="inline" type="all-done" title="Inbox zero" />}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            unread={item.unread}
            leading={<Avatar name={item.name} decorative />}
            trailing={<RowMenu name={item.name} onAction={(key) => remove(item.id, key === 'delete' ? 'deleted' : 'archived')} />}
            swipeActions={{
              start: { label: 'Archive', icon: <Archive />, onAction: () => remove(item.id, 'archived') },
              end: { label: 'Delete', icon: <Trash2 />, tone: 'danger', onAction: () => remove(item.id, 'deleted') },
            }}
          />
        )}
      </ListView>
      <ToastRegion />
    </div>
  );
}

export const Swipe: Story = {
  name: 'Swipe actions',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'Touch only (use device mode in the browser): swipe left reveals Delete, right Archive. From 88 px the action snaps open: tap it; a full swipe (≥ 50 % or a flick) triggers it at once. Only one row is open; a tap elsewhere, scrolling or Esc closes it. ' +
          'Delete and archive remove the row at once and a Toast offers “Undo” for 8 s: no confirmation dialog. Mouse, keyboard and screen readers use the “…” menu with the same actions.',
      },
    },
  },
  render: (args) => <SwipeInbox onOpen={args.onAction} />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    // ↑ ↓ move between rows, Enter opens the row. findBy: wait until React Aria has rendered the collection.
    const lea = await canvas.findByRole('row', { name: /Lea M\./ });
    await userEvent.tab();
    await expect(lea).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('row', { name: /Sam K\./ })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenLastCalledWith('sam');
    // A click opens it as well.
    await userEvent.click(canvas.getByText('Jonas B.'));
    await expect(args.onAction).toHaveBeenLastCalledWith('jonas');
    // The “…” menu of a row: Esc closes it and the focus is back on its button, not on the row.
    const more = canvas.getAllByRole('button', { name: /More|Actions/ })[0];
    more.focus();
    await userEvent.keyboard('{Enter}');
    await within(document.body).findByRole('menu');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('menu')).toBeNull());
    await waitFor(() => expect(more).toHaveFocus());
  },
};

/** A list with one row, which its menu or the button above removes. */
function LastRow() {
  const [items, setItems] = useState(inbox.slice(0, 1));
  const list = (label: string) => (
    <ListView aria-label={label} items={items} emptyState={<EmptyState size="inline" title={`${label} is empty`} description="New messages appear here." />}>
      {(item) => <ListRow id={item.id} title={item.name} trailing={<RowMenu name={`${item.name} in ${label}`} onAction={() => setItems([])} />} />}
    </ListView>
  );
  return (
    <div style={box}>
      {list('First list')}
      {list('Second list')}
    </div>
  );
}

export const LastRowTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: last row',
  render: () => <LastRow />,
  play: async ({ canvas, userEvent }) => {
    const more = await canvas.findByRole('button', { name: 'More actions for Lea M. in First list' });
    more.focus();
    await userEvent.keyboard('{Enter}');
    await within(document.body).findByRole('menu');
    await userEvent.keyboard('{ArrowDown}{Enter}');
    // The row and its button are gone: the focus goes to what stands in their place, not to the start of the page.
    const empty = (await canvas.findByText('First list is empty')).closest('.medo-list-view__empty');
    await waitFor(() => expect(empty).toHaveFocus());
    // The second list was emptied too, but nobody was in it: it leaves the focus alone.
    await expect(canvas.getByText('Second list is empty')).toBeVisible();
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(empty).toHaveFocus();
  },
};

/** A stored address can be anything: one that would run code does nothing, the others work. */
export const UnsafeAddressTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: unsafe address',
  render: () => {
    const run = 'javascript:window.dispatchEvent(new Event("medo-unsafe"))';
    return (
      <>
        <ListView aria-label="Links">
          <ListRow id="row" title="Website" href={run} />
          <ListRow id="spaced" title="Shop" href={` java\nscript:${run.slice(11)}`} />
          <ListRow id="safe" title="Billing" href="#billing" />
        </ListView>
        <ListView aria-label="Cards" variant="cards">
          <ListCard id="card" title="Portfolio" href={run} />
        </ListView>
        <TagGroup aria-label="Tags">
          <Tag id="tag" href={run}>
            Blog
          </Tag>
        </TagGroup>
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const ran = fn();
    window.addEventListener('medo-unsafe', ran);
    try {
      for (const name of ['Website', 'Shop', 'Portfolio', 'Blog']) await userEvent.click(canvas.getByText(name));
      await expect(canvas.getByRole('row', { name: 'Billing' })).toHaveAttribute('data-href', '#billing');
      await expect(ran).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener('medo-unsafe', ran);
    }
  },
};
