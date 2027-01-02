import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Archive, Bell, CreditCard, Eye, Globe, Lamp, Mail, NotebookPen, Trash2, Truck } from 'lucide-react';
import { ListCard, ListRow, ListRowIcon, ListView } from './ListView';
import { Avatar } from '../avatar/Avatar';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Card } from '../card/Card';
import { Divider } from '../divider/Divider';
import { DescriptionItem, DescriptionList } from '../list/List';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '../menu/Menu';
import { NumberField } from '../number-field/NumberField';
import { Switch } from '../switch/Switch';
import { Tag, TagGroup } from '../tag/Tag';
import { EmptyState } from '../empty-state/EmptyState';
import { ToastRegion, toast } from '../toast/Toast';
import { interactionTest, resizeViewport, row, semantic, Example, Examples } from '../story-helpers';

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
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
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
          'In a line item the arrow keys change the quantity while the field has the focus. Tab leaves the field.',
        ],
      },
      styling: {
        classes: [
          ['medo-list-view', 'The list; `--plain` or `--card`, `--cards`.'],
          ['medo-list-row', 'One row; `--lines-{1|2|3}`, `--unread`.'],
          ['medo-list-row__leading, __content, __title, __description', 'Parts of a row.'],
          ['medo-list-row__meta, __trailing, __chevron', 'End of the row.'],
          ['medo-list-row--item, medo-list-row__amount, medo-list-row__controls', 'A line item: the amount at the end of the title line, the controls in a line below the text.'],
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
          '`variant="cards"` with ListCard: title and key number, owner (Avatar xs automatically), date and status. The whole card opens the record. In selection mode a checkbox lg shows; selected cards use action/selected with an action/control border.',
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

export const InCardTest: Story = {
  ...interactionTest,
  name: 'Interaction test: in a card',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-space-6)', maxInlineSize: 'var(--medo-size-width-xl)' }}>
      {(['standard', 'compact'] as const).map((density) => (
        <Card key={density} title={`Team, ${density}`} density={density}>
          <ListView aria-label={density}>
            <ListRow id="a" title="Lea Meyer" description="lea@acme.io" leading={<Avatar name="Lea Meyer" decorative />} meta="Admin" onAction={() => {}} />
            <ListRow id="b" title="Sam Klein" description="sam@acme.io" leading={<Avatar name="Sam Klein" decorative />} meta="Editor" onAction={() => {}} />
          </ListView>
        </Card>
      ))}
    </div>
  ),
  play: async ({ canvas, step }) => {
    for (const density of ['standard', 'compact']) {
      await step(`${density}: the pictures start and the texts end where the title of the card does`, async () => {
        const list = canvas.getByRole('grid', { name: density });
        const card = list.closest('.medo-card')!.getBoundingClientRect();
        const body = list.closest('.medo-card__body')!.getBoundingClientRect();
        await expect(list.querySelector('.medo-avatar')!.getBoundingClientRect().left).toBeCloseTo(body.left, 0);
        await expect(list.querySelector('.medo-list-row__meta')!.getBoundingClientRect().right).toBeCloseTo(body.right, 0);
        // The feedback of a row reaches into the padding of the card, never out of it.
        const row = list.querySelector('.medo-list-row')!.getBoundingClientRect();
        await expect(row.left).toBeGreaterThanOrEqual(card.left);
        await expect(row.right).toBeLessThanOrEqual(card.right);
      });
    }
  },
};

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

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const CART = [
  { id: 'lamp', name: 'Desk lamp', text: 'Black', price: 59, icon: <Lamp /> },
  { id: 'notebook', name: 'Notebook', text: 'Lined, A5', price: 8.5, icon: <NotebookPen /> },
];

/** A cart: the quantities change the amounts, and a row can be removed. */
function Cart({ onRemove = () => {} }: { onRemove?: (id: string) => void }) {
  const [counts, setCounts] = useState<Record<string, number>>({ lamp: 1, notebook: 2 });
  const items = CART.filter((item) => counts[item.id] !== undefined);
  return (
    <ListView aria-label="Your cart">
      {items.map((item) => (
        <ListRow
          key={item.id}
          id={item.id}
          title={item.name}
          description={item.text}
          leading={<ListRowIcon>{item.icon}</ListRowIcon>}
          amount={money.format(item.price * counts[item.id])}
          controls={
            <>
              <NumberField
                showButtons
                size="sm"
                aria-label={`Quantity of ${item.name}`}
                minValue={1}
                maxValue={10}
                value={counts[item.id]}
                // An empty field is NaN. The last quantity stays then.
                onChange={(count) => setCounts((before) => ({ ...before, [item.id]: count || before[item.id] }))}
              />
              <Button
                variant="text"
                size="sm"
                aria-label={`Remove ${item.name}`}
                onPress={() => {
                  setCounts(({ [item.id]: _removed, ...rest }) => rest);
                  onRemove(item.id);
                }}
              >
                Remove
              </Button>
            </>
          }
        />
      ))}
    </ListView>
  );
}

const readOnly = (
  <ListView aria-label="Your order">
    <ListRow id="lamp" title="Desk lamp" description="Black, quantity 1" leading={<ListRowIcon>{<Lamp />}</ListRowIcon>} amount="€59.00" />
    <ListRow id="notebook" title="Notebook" description="Lined, A5, quantity 2" leading={<ListRowIcon>{<NotebookPen />}</ListRowIcon>} amount="€17.00" />
  </ListView>
);

export const LineItems: Story = {
  name: 'Line items',
  parameters: {
    docs: {
      description: {
        story:
          'A row for something people buy or book. `amount` stands at the end of the title line and never wraps. `controls` is a line below the text: the quantity as a Number Field with buttons, and at most one quiet action. Such a row has no action of its own, and its picture is larger. Without controls it is a row to read.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="With controls" style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
        <Cart />
      </Example>
      <Example label="To read" style={{ maxInlineSize: 'var(--medo-size-width-3xl)' }}>
        {readOnly}
      </Example>
      <Example label="Without a picture, one action, a long name" style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
        <ListView aria-label="Extras">
          <ListRow
            id="delivery"
            title="Express delivery to a pickup station near you"
            description="Arrives tomorrow, Nov 28"
            amount="€9.90"
            controls={
              <Button variant="text" size="sm" aria-label="Change the delivery">
                Change
              </Button>
            }
          />
          <ListRow
            id="support"
            title="Priority support"
            description="Answer within four hours"
            leading={<ListRowIcon>{<Truck />}</ListRowIcon>}
            amount="Free"
            controls={
              <Button variant="text" size="sm" aria-label="Remove Priority support">
                Remove
              </Button>
            }
          />
        </ListView>
      </Example>
    </Examples>
  ),
};

export const LineItemsInUse: Story = {
  name: 'Line items: a cart',
  parameters: {
    docs: { description: { story: 'A cart in a Card: the rows to change, then the sums as a Description list with `variant="sums"`, then the button that leads on.' } },
  },
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      <Card title="Your cart" headingLevel={3} footer={<Button>Check out</Button>}>
        <div className="medo-stack medo-gap-content">
          <Cart />
          <Divider isDecorative />
          <DescriptionList variant="sums">
            <DescriptionItem term="Subtotal">€76.00</DescriptionItem>
            <DescriptionItem term="Delivery">Free</DescriptionItem>
            <DescriptionItem term="Total" hint="with VAT" isTotal>
              €76.00
            </DescriptionItem>
          </DescriptionList>
        </div>
      </Card>
    </div>
  ),
};

export const LineItemTest: Story = {
  name: 'Interaction test: line items',
  tags: ['!autodocs'],
  args: { onAction: fn() },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)', maxInlineSize: 'var(--medo-size-width-3xl)' }}>
      <div data-testid="cart">
        <Cart onRemove={args.onAction as (id: string) => void} />
      </div>
      <div data-testid="read">{readOnly}</div>
      <div data-testid="narrow" style={{ maxInlineSize: 'var(--medo-size-width-lg)' }}>
        <ListView aria-label="Extras">
          <ListRow id="delivery" title="Express delivery to a pickup station near you" description="Arrives tomorrow, Nov 28" amount="€1,440.00" />
        </ListView>
      </div>
      <div data-testid="plain">
        <ListView aria-label="Files">
          <ListRow id="a" title="Q3-Report.pdf" description="2.4 MB" leading={<ListRowIcon>{<Mail />}</ListRowIcon>} meta="09:41" />
        </ListView>
      </div>
    </div>
  ),
  play: async ({ canvas, userEvent, args, step }) => {
    const part = (id: string) => within(canvas.getByTestId(id));
    const box = (element: Element) => element.getBoundingClientRect();
    const cart = part('cart');
    const lamp = await cart.findByRole('row', { name: 'Desk lamp' });

    await step('the amount stands at the end of the title line, strong and in one line', async () => {
      const amount = lamp.querySelector<HTMLElement>('.medo-list-row__amount')!;
      const title = lamp.querySelector('.medo-list-row__title')!;
      await expect(amount).toHaveTextContent('€59.00');
      await expect(Math.abs(box(amount).top - box(title).top)).toBeLessThan(4);
      await expect(Math.round(box(amount).right)).toBe(Math.round(box(lamp).right));
      await expect(getComputedStyle(amount).whiteSpace).toBe('nowrap');
      await expect(getComputedStyle(amount).fontVariantNumeric).toContain('tabular-nums');
      await expect(parseFloat(getComputedStyle(amount).fontWeight)).toBeGreaterThanOrEqual(500);
    });

    await step('the controls stand in a line of their own below the text, starting where the text starts', async () => {
      const controls = lamp.querySelector('.medo-list-row__controls')!;
      const description = lamp.querySelector('.medo-list-row__description')!;
      await expect(box(controls).top).toBeGreaterThanOrEqual(box(description).bottom);
      await expect(Math.round(box(controls).left)).toBe(Math.round(box(description).left));
      const field = cart.getByRole('textbox', { name: 'Quantity of Desk lamp' });
      const remove = cart.getByRole('button', { name: 'Remove Desk lamp' });
      await expect(Math.abs(box(field).top + box(field).height / 2 - (box(remove).top + box(remove).height / 2))).toBeLessThan(2);
    });

    await step('the picture of a line item is 64 px, and the row starts at the edge of the list', async () => {
      const tile = lamp.querySelector('.medo-list-row__icon')!;
      await expect(box(tile).width).toBe(64);
      await expect(box(tile).height).toBe(64);
      await expect(Math.round(box(tile).left)).toBe(Math.round(box(lamp).left));
      // A row without an amount and controls keeps the picture of 40 px and its space at the start.
      const plain = part('plain').getByRole('row', { name: 'Q3-Report.pdf' });
      await expect(box(plain.querySelector('.medo-list-row__icon')!).width).toBe(40);
      await expect(box(plain.querySelector('.medo-list-row__icon')!).left).toBeGreaterThan(box(plain).left);
    });

    await step('a line runs across the whole row, and the last row has none', async () => {
      const rows = cart.getAllByRole('row');
      await expect(parseFloat(getComputedStyle(rows[0]).borderBlockEndWidth)).toBe(1);
      await expect(getComputedStyle(rows[0]).borderBlockEndColor).not.toBe(getComputedStyle(rows[1]).borderBlockEndColor);
      // The inset line of other rows is gone: its color has no opacity left.
      await expect(getComputedStyle(rows[0].querySelector('.medo-list-row__main')!).borderBlockEndColor).toMatch(/, 0\)$/);
    });

    await step('the quantity changes the amount: with the buttons and with the arrow keys in the field', async () => {
      const book = cart.getByRole('row', { name: 'Notebook' });
      await expect(book.querySelector('.medo-list-row__amount')).toHaveTextContent('€17.00');
      // The buttons of a Number Field: minus, then plus.
      await userEvent.click(within(book).getAllByRole('button')[1]);
      await waitFor(() => expect(book.querySelector('.medo-list-row__amount')).toHaveTextContent('€25.50'));
      const field = cart.getByRole('textbox', { name: 'Quantity of Notebook' });
      await userEvent.click(field);
      await userEvent.keyboard('{ArrowDown}');
      await waitFor(() => expect(book.querySelector('.medo-list-row__amount')).toHaveTextContent('€17.00'));
      // The arrow keys stay in the field: the focus does not move to another row.
      await expect(field).toHaveFocus();
    });

    await step('a long name wraps, the amount stays whole', async () => {
      const row = part('narrow').getByRole('row');
      const title = row.querySelector<HTMLElement>('.medo-list-row__title')!;
      const amount = row.querySelector<HTMLElement>('.medo-list-row__amount')!;
      await expect(box(title).height).toBeGreaterThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
      await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
      await expect(box(amount).height).toBeLessThan(parseFloat(getComputedStyle(amount).lineHeight) * 1.5);
      await expect(box(amount).right).toBeLessThanOrEqual(box(row).right + 0.5);
    });

    await step('to read: no controls, and the row is nothing to press', async () => {
      const row = part('read').getByRole('row', { name: 'Desk lamp' });
      await expect(row.querySelector('.medo-list-row__controls')).toBeNull();
      await expect(getComputedStyle(row).cursor).toBe('default');
    });

    await step('on a phone the controls have the size of a phone and the amount stays beside the name', async () => {
      try {
        if (!(await resizeViewport(390))) return;
        const buttons = within(lamp).getAllByRole('button');
        for (const button of buttons.slice(0, 2)) await expect(box(button).height).toBe(48);
        const amount = lamp.querySelector('.medo-list-row__amount')!;
        await expect(Math.abs(box(amount).top - box(lamp.querySelector('.medo-list-row__title')!).top)).toBeLessThan(4);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
        await resizeViewport(320);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        await resizeViewport(1200);
      }
    });

    await step('the quiet action removes the row', async () => {
      await userEvent.click(cart.getByRole('button', { name: 'Remove Desk lamp' }));
      await waitFor(() => expect(cart.queryByRole('row', { name: 'Desk lamp' })).toBeNull());
      await expect(args.onAction).toHaveBeenCalledWith('lamp');
      await expect(cart.getAllByRole('row')).toHaveLength(1);
    });
  },
};
