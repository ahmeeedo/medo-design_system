import { useMemo, useState } from 'react';
import { renderToString } from 'react-dom/server';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Selection, SortDescriptor } from 'react-aria-components';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Archive, Download, Funnel, Mail, Plus, Trash2 } from 'lucide-react';
import { Cell, Column, Row, Table, TableBody, TableHeader } from './Table';
import { StaticTable } from './StaticTable';
import { ColumnsMenu } from './ColumnsMenu';
import { Badge, type BadgeTone } from '../badge/Badge';
import { Code } from '../code-block/Code';
import { Skeleton } from '../progress/Progress';
import { EmptyState } from '../empty-state/EmptyState';
import { BulkActionBar } from '../bulk-action-bar/BulkActionBar';
import { Pagination } from '../pagination/Pagination';
import { Button } from '../button/Button';
import { SearchField } from '../search/SearchField';
import { Avatar } from '../avatar/Avatar';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '../menu/Menu';
import { ListCard, ListView } from '../list-view/ListView';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { Example, Examples, interactionTest } from '../story-helpers';

/** Stories only: a transformed box is the containing block for the fixed bulk bar, so it stays inside the preview. */
const stage: React.CSSProperties = { transform: 'translateZ(0)', paddingBlockEnd: 'var(--medo-space-20)' };

type Invoice = { id: string; customer: string; status: 'Paid' | 'Open' | 'Overdue'; date: string; amount: number };

const invoices: Invoice[] = [
  { id: 'INV-1042', customer: 'Northwind Labs', status: 'Paid', date: '2026-09-02', amount: 1240 },
  { id: 'INV-1043', customer: 'Blue Harbor', status: 'Open', date: '2026-09-11', amount: 860.5 },
  { id: 'INV-1044', customer: 'Kestrel & Co', status: 'Overdue', date: '2026-08-28', amount: 3120 },
  { id: 'INV-1045', customer: 'Atlas Studio', status: 'Paid', date: '2026-09-19', amount: 415 },
  { id: 'INV-1046', customer: 'Fernweh GmbH', status: 'Open', date: '2026-09-24', amount: 2075.9 },
];

const TONE: Record<Invoice['status'], BadgeTone> = { Paid: 'success', Open: 'info', Overdue: 'danger' };
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });

function InvoiceTable({ density = 'standard' as 'standard' | 'compact', selectable = false, striped = false, plain = false }) {
  const [sort, setSort] = useState<SortDescriptor>({ column: 'date', direction: 'descending' });
  const [selected, setSelected] = useState<Selection>(new Set());
  const rows = useMemo(() => {
    const key = sort.column as keyof Invoice;
    const sorted = [...invoices].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === 'descending' ? sorted.reverse() : sorted;
  }, [sort]);
  const count = selected === 'all' ? invoices.length : selected.size;

  return (
    <div style={selectable ? stage : undefined}>
      <Table
        aria-label="Invoices"
        density={density}
        striped={striped}
        plain={plain}
        sortDescriptor={sort}
        onSortChange={setSort}
        selectionMode={selectable ? 'multiple' : 'none'}
        selectedKeys={selected}
        onSelectionChange={setSelected}
      >
        <TableHeader>
          <Column id="id" isRowHeader allowsSorting>
            Invoice
          </Column>
          <Column id="customer" allowsSorting>
            Customer
          </Column>
          <Column id="status">Status</Column>
          <Column id="date" allowsSorting>
            Date
          </Column>
          <Column id="amount" allowsSorting align="end">
            Amount
          </Column>
        </TableHeader>
        <TableBody items={rows}>
          {(item) => (
            <Row id={item.id}>
              <Cell>{item.id}</Cell>
              <Cell>{item.customer}</Cell>
              <Cell>
                <Badge tone={TONE[item.status]} size="sm" dot>
                  {item.status}
                </Badge>
              </Cell>
              <Cell>{day.format(new Date(item.date))}</Cell>
              <Cell align="end">{money.format(item.amount)}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
      {selectable && (
        <BulkActionBar
          variant="desktop"
          count={count}
          onClear={() => setSelected(new Set())}
          actions={[
            { label: 'Export', onAction: fn() },
            { label: 'Archive', onAction: fn() },
            { label: 'Delete', onAction: fn(), variant: 'danger' },
          ]}
        />
      )}
    </div>
  );
}

const meta = {
  title: 'Components/Data display/Table',
  component: Table,
  tags: ['autodocs', 'status:beta'],
  parameters: {
    medo: {
      figma: '347:26',
      subtitle: 'Shows records in rows and columns to compare, sort and act on them.',
      usage: {
        when: ['Records that people compare, sort or change.', 'Simple values in a text, such as prices.'],
        whenNot: [
          'Objects with one main line: use a List View.',
          'Arranging a page: use a Grid.',
          'Records on a phone: use the cards of a List View.',
        ],
        do: [
          'Put text at the start of a column and numbers at the end.',
          'Put the search above the table and the pages below it.',
          'Show actions for selected rows in a Bulk Action Bar.',
        ],
        dont: ['Put many buttons into each row. Use a Menu.', 'Leave out important columns on a small screen.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then into the table with the next element.', 'The name of the table with “table” or “grid”, then the column “Invoice”.'],
            ['Move down to the first row and then to the right (arrow keys; on the phone swipe right).', '“INV-1046”, then each cell with its content. NVDA and VoiceOver also name the column.'],
            ['Move down one row in the same column.', 'The cell below, with the number of the invoice of its row.'],
            ['Leave the table (Tab, or next element after the last cell).', 'The first setting of the Playground. The table does not hold you.'],
          ],
        },
        keyboard: [
          ['Arrow keys', 'Interactive table: move between cells.'],
          ['Enter', 'Sorts a sortable column or opens a row.'],
          ['Space', 'Selects the row.'],
          ['Tab', 'Leaves the table.'],
        ],
        notes: [
          'StaticTable is a native `<table>`, read like a table.',
          'Table is a React Aria grid; sortable headers set `aria-sort`.',
          'While rows load, `isLoading` marks the table as busy.',
          'Data logic (sort, filter, paging) stays in your code.',
        ],
      },
      styling: {
        classes: [
          ['medo-table-container', 'Frame with scrolling.'],
          ['medo-table', 'The table; `--compact`, `--striped`, `--content` (documentation look).'],
          ['medo-table__column, __row, __cell', 'Header, row, cell.'],
          ['medo-table__cell--number', 'Numbers, right aligned.'],
          ['medo-table__cell--nowrap', 'IDs, dates, codes on one line (Cell `wrap={false}`).'],
          ['medo-table__cell--code', 'Token names, IDs and keys in code type, on one line.'],
          ['medo-table__toolbar, __footer', 'Toolbar and footer.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-selected', 'data-focus-visible', 'data-disabled', 'data-allows-sorting', 'aria-sort'],
      },
    },
    docs: {
      description: {
        component:
          'Two components, one look: `StaticTable` is a native `<table>` for content and simple data, `Table` an interactive data table built on React Aria Table. Sorting, filtering and paging stay in your code.',
      },
    },
  },
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { density: 'standard', striped: false, plain: false },
  argTypes: {
    density: { control: 'inline-radio', options: ['standard', 'compact'] },
    striped: { control: 'boolean' },
    plain: { control: 'boolean', description: 'Without border and radius, for example inside a card.' },
    toolbar: { control: false, description: 'Bar above the header. See “Toolbar, columns, bulk actions, pagination”.' },
    footer: { control: false, description: 'Bar below the rows, usually Pagination.' },
    className: { control: false },
    style: { control: false },
  },
  render: (args) => <InvoiceTable density={args.density} striped={args.striped} plain={args.plain} />,
};

function PlansTable() {
  return (
    <StaticTable caption="Plans" captionHidden>
      <thead>
        <tr>
          <th scope="col">Plan</th>
          <th scope="col">Projects</th>
          <th scope="col" className="medo-table__cell--number">
            Price per month
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Free</th>
          <td>3</td>
          <td className="medo-table__cell--number">€0.00</td>
        </tr>
        <tr>
          <th scope="row">Pro</th>
          <td>Unlimited</td>
          <td className="medo-table__cell--number">€12.00</td>
        </tr>
        <tr>
          <th scope="row">Team</th>
          <td>Unlimited, shared</td>
          <td className="medo-table__cell--number">€29.00</td>
        </tr>
      </tbody>
    </StaticTable>
  );
}

export const Static: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'For reading, not for navigating: no grid keyboard model. Row headers use `<th scope="row">`. ' +
          'Wider than its container, it scrolls sideways and the frame takes the keyboard focus (arrow keys scroll).',
      },
    },
  },
  render: () => <PlansTable />,
};

function ButtonColorsTable({ stack }: { stack?: boolean }) {
  return (
    <StaticTable variant="content" caption="Button colors" captionHidden stack={stack}>
      <thead>
        <tr>
          <th scope="col">Element</th>
          <th scope="col">Property</th>
          <th scope="col">Token</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Container</td>
          <td className="medo-text-secondary">Background</td>
          <td className="medo-table__cell--code">action-primary</td>
        </tr>
        <tr>
          <td>Container: hover</td>
          <td className="medo-text-secondary">Background</td>
          <td className="medo-table__cell--code">action-primary-hover</td>
        </tr>
        <tr>
          <td>Label, icon</td>
          <td className="medo-text-secondary">Text color</td>
          <td className="medo-table__cell--code">text-on-action</td>
        </tr>
      </tbody>
    </StaticTable>
  );
}

export const Content: Story = {
  name: 'Content table',
  parameters: {
    docs: {
      description: {
        story:
          'For tables in documentation and running text: `variant="content"` drops the frame and the header fill, puts a line below each row and keeps the table flush with the text. Rows are as high as their content. ' +
          'Token names, IDs and keys: `className="medo-table__cell--code"`; quieter columns: `medo-text-secondary`. Without a header row, leave out `<thead>`.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)' }}>
      <ButtonColorsTable />
      <StaticTable variant="content" caption="Package facts" captionHidden>
        <tbody>
          <tr>
            <th scope="row">Package</th>
            <td className="medo-table__cell--code">@med-o/ui</td>
          </tr>
          <tr>
            <th scope="row">Needs</th>
            <td>React 19, ESM</td>
          </tr>
          <tr>
            <th scope="row">Styles</th>
            <td>Plain CSS on the design tokens; any framework can use the classes.</td>
          </tr>
        </tbody>
      </StaticTable>
    </div>
  ),
};

/** Phone width in the docs page too: the table stacks by the width of its container, not of the window. */
const phone: React.CSSProperties = { maxInlineSize: 'var(--medo-size-width-xl)' };

export const ContentOnPhone: Story = {
  name: 'Content table on mobile',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'Narrower than 640 px (its container, so a table in a narrow column stacks too) a content table with three or more columns shows one block per row, each value beside its column header. Two columns fit a phone and stay a grid; `stack` stacks them too. ' +
          'Screen readers still get a table and hear each header once. A comparison table that must stay a grid sets `stack={false}` and scrolls sideways. ' +
          'Data tables do not stack unless `stack` is set; on phones show records as List view cards.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="Stacked (default from three columns)" style={phone}>
        <ButtonColorsTable />
      </Example>
      <Example label="stack={false}: stays a grid" style={phone}>
        <ButtonColorsTable stack={false} />
      </Example>
    </Examples>
  ),
};

/** A row that is a component: the table cannot see its cells while rendering. */
function FactRow({ name, value, note }: { name: string; value: string; note: string }) {
  return (
    <tr>
      <th scope="row">{name}</th>
      <td>{value}</td>
      <td>{note}</td>
    </tr>
  );
}

export const StackTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: content table stacks',
  render: () => (
    <Examples>
      <div style={phone} data-testid="narrow">
        <ButtonColorsTable />
      </div>
      <div style={phone} data-testid="grid">
        <ButtonColorsTable stack={false} />
      </div>
      <div data-testid="wide">
        <ButtonColorsTable />
      </div>
      <div style={phone} data-testid="headless">
        <StaticTable variant="content" stack caption="Package facts" captionHidden>
          <tbody>
            <tr>
              <th scope="row">Package</th>
              <td className="medo-table__cell--code">@med-o/ui</td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
      <div style={phone} data-testid="two-columns">
        <StaticTable variant="content" caption="Keys" captionHidden>
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Tab</th>
              <td>Moves the focus to the button.</td>
            </tr>
            <tr>
              <th scope="row">Enter</th>
              <td data-testid="code-in-text">
                Runs <Code>onPress</Code>, then <Code>onPressEnd</Code>.
              </td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
      <div style={phone} data-testid="two-stacked">
        <StaticTable variant="content" stack caption="Keys, stacked" captionHidden>
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Tab</td>
              <td>Moves the focus to the button.</td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
      <div style={phone} data-testid="edge">
        <StaticTable variant="content" caption="Names of the parts" captionHidden>
          <thead>
            <tr>
              <td></td>
              <th scope="col">Accessible name for screen readers</th>
              <th scope="col">Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" data-testid="edge-title">Close button</th>
              <td data-testid="edge-long">The name says what closes, in the words of the trigger that opened the layer, never only “Close”.</td>
              <td data-testid="edge-block">
                <p style={{ margin: 0 }}>A paragraph inside the cell.</p>
              </td>
            </tr>
            <tr>
              <th scope="row">Icon</th>
              <td data-testid="edge-short">None</td>
              <td>Decorative.</td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
      <div style={phone} data-testid="row-span">
        <StaticTable variant="content" caption="Colors by mode" captionHidden>
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>
                Element
              </th>
              <th scope="colgroup" colSpan={2}>
                Color
              </th>
            </tr>
            <tr>
              <th scope="col">Light</th>
              <th scope="col">Dark</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Container</td>
              <td>White</td>
              <td>Navy</td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
      <div style={phone} data-testid="component-rows">
        <StaticTable variant="content" caption="Rows from a component" captionHidden>
          <tbody>
            <FactRow name="Package" value="@med-o/ui" note="React 19" />
          </tbody>
        </StaticTable>
      </div>
    </Examples>
  ),
  play: async ({ canvas }) => {
    const [narrow, grid, wide, headless, twoColumns, twoStacked, edge, rowSpan, componentRows] = ['narrow', 'grid', 'wide', 'headless', 'two-columns', 'two-stacked', 'edge', 'row-span', 'component-rows'].map((id) =>
      canvas.getByTestId(id),
    );
    const cell = (box: HTMLElement) => box.querySelector('tbody td') as HTMLElement;
    // The labels come from the header row while rendering (server HTML included), not from an effect.
    await expect(narrow.querySelector('table')?.getAttribute('style')).toContain('--_label-3: "Token"');
    // Narrow container: one block per row, each cell with its column header beside it – label and value share a line.
    await expect(getComputedStyle(cell(narrow).parentElement!).display).toBe('block');
    await expect(getComputedStyle(cell(narrow), '::before').content).toMatch(/^"Element"/);
    // Label and value share a line; the label fills the first third of the row, the value starts where it ends.
    const short = [...narrow.querySelectorAll('tbody td')].find((td) => td.classList.contains('medo-table__cell--code')) as HTMLElement;
    const lines = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...range.getClientRects()];
    };
    const lineHeight = (el: Element) => parseFloat(getComputedStyle(el).lineHeight);
    const inset = (el: Element) => parseFloat(getComputedStyle(el).paddingInlineStart);
    const left = (el: Element) => el.getBoundingClientRect().left;
    const top = (el: Element) => el.getBoundingClientRect().top;
    await expect(lines(short)[0].top - top(short)).toBeLessThan(lineHeight(short) / 2);
    await expect(inset(short)).toBeGreaterThan(short.parentElement!.clientWidth / 4);
    await expect(Math.abs(lines(short)[0].left - left(short) - inset(short))).toBeLessThan(1);
    // A header that takes several lines: the value beside it stays one block – every line at the same edge, no band
    // between the lines – and a short value's cell is as high as its label.
    const long = canvas.getByTestId('edge-long');
    const longLines = lines(long);
    await expect(longLines.length).toBeGreaterThan(2);
    for (const line of longLines) await expect(Math.abs(line.left - left(long) - inset(long))).toBeLessThan(1);
    for (let i = 1; i < longLines.length; i++) await expect(longLines[i].top - longLines[i - 1].top).toBeLessThan(lineHeight(long) + 1);
    const shortValue = canvas.getByTestId('edge-short');
    await expect(shortValue.getBoundingClientRect().height).toBeGreaterThan(1.5 * lineHeight(shortValue));
    // A block inside the cell (a paragraph, a list) starts on the label's line, at the value's edge.
    const block = canvas.getByTestId('edge-block');
    await expect(Math.abs(top(block.firstElementChild!) - top(block))).toBeLessThan(1);
    await expect(Math.abs(left(block.firstElementChild!) - left(block) - inset(block))).toBeLessThan(1);
    // An empty header: no label and no empty label column, the value takes the full width.
    const title = canvas.getByTestId('edge-title');
    await expect(getComputedStyle(title, '::before').content).toBe('none');
    await expect(inset(title)).toBe(0);
    await expect(edge.querySelector('table')?.getAttribute('style')).not.toContain('--_label-1:');
    // The header row is hidden on screen only: the cells keep their column headers for screen readers.
    const head = narrow.querySelector('thead')!;
    await expect(head.getBoundingClientRect().height).toBeLessThanOrEqual(1);
    await expect(within(narrow).getAllByRole('columnheader')).toHaveLength(3);
    // Token names in code cells: code/md, the size of the text around them.
    await expect(parseFloat(getComputedStyle(wide.querySelector('.medo-table__cell--code')!).fontSize)).toBe(14);
    // stack={false} and a wide container: a grid, without labels.
    for (const box of [grid, wide]) {
      await expect(getComputedStyle(cell(box).parentElement!).display).toBe('table-row');
      await expect(getComputedStyle(cell(box), '::before').content).toBe('none');
    }
    // Without a header row (stack set by hand): stacked rows, no labels, the value at the start of the row.
    await expect(getComputedStyle(cell(headless).parentElement!).display).toBe('block');
    await expect(getComputedStyle(cell(headless), '::before').content).toBe('none');
    await expect(getComputedStyle(cell(headless)).paddingInlineStart).toBe('0px');
    // Two columns fit a phone: such a table keeps its grid unless stack is set.
    await expect(getComputedStyle(cell(twoColumns).parentElement!).display).toBe('table-row');
    // Inline code in a cell: code type without the chip, the same look as a code cell – in a table every token reads alike.
    const inline = canvas.getByTestId('code-in-text').querySelector('code')!;
    const codeCell = wide.querySelector('.medo-table__cell--code')!;
    await expect(getComputedStyle(inline).backgroundColor).toBe(getComputedStyle(inline.parentElement!).backgroundColor);
    await expect(getComputedStyle(inline).paddingInlineStart).toBe('0px');
    await expect(getComputedStyle(inline).fontSize).toBe(getComputedStyle(codeCell).fontSize);
    await expect(getComputedStyle(inline).fontFamily).toBe(getComputedStyle(codeCell).fontFamily);
    // With stack it stacks like any other, with its labels.
    await expect(getComputedStyle(cell(twoStacked).parentElement!).display).toBe('block');
    await expect(getComputedStyle(cell(twoStacked), '::before').content).toMatch(/^"Key"/);
    // Three columns count as three when a header cell spans two rows, and when the rows are components the table
    // cannot look into: both stack.
    await expect(getComputedStyle(cell(rowSpan).parentElement!).display).toBe('block');
    // A header cell that spans two rows keeps its column: every value has the header that stands above it in the grid.
    const spanned = [...rowSpan.querySelectorAll('tbody td')].map((td) => getComputedStyle(td, '::before').content.match(/^"([^"]*)"/)?.[1]);
    await expect(spanned).toEqual(['Element', 'Light', 'Dark']);
    await expect(getComputedStyle(cell(componentRows).parentElement!).display).toBe('block');
  },
};

/** A data table in a narrow frame: wider than the frame, so it scrolls sideways. */
const WideTable = ({ caption }: { caption: string }) => (
  <StaticTable caption={caption}>
    <thead>
      <tr>
        {['Invoice', 'Customer', 'Issued', 'Due', 'Status', 'Amount'].map((name) => (
          <th key={name} scope="col" className="medo-table__cell--nowrap">
            {name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      <tr>
        {['INV-2026-0980', 'Praxis Dr. Weber', 'Dec 1, 2026', 'Dec 15, 2026', 'Open', '€1,234.50'].map((value) => (
          <td key={value} className="medo-table__cell--nowrap">
            {value}
          </td>
        ))}
      </tr>
    </tbody>
  </StaticTable>
);

export const ServerFocusTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: keyboard reach before hydration',
  render: () => (
    <Examples>
      <div data-testid="server" style={phone} />
      <div style={phone}>
        <WideTable caption="Invoices" />
      </div>
      <div>
        <StaticTable caption="Totals">
          <tbody>
            <tr>
              <th scope="row">Open</th>
              <td>€1,234.50</td>
            </tr>
          </tbody>
        </StaticTable>
      </div>
    </Examples>
  ),
  play: async ({ canvas }) => {
    // The server HTML alone, before scripts run: the frame is a named region with a tab stop, in case it scrolls.
    const server = canvas.getByTestId('server');
    server.innerHTML = renderToString(<WideTable caption="Server invoices" />);
    await expect(within(server).getByRole('region', { name: 'Server invoices' })).toHaveAttribute('tabindex', '0');
    // Measured in the browser: the wide table keeps its tab stop, the short one gives it up.
    await expect(canvas.getByRole('region', { name: 'Invoices' })).toHaveAttribute('tabindex', '0');
    await waitFor(() => expect(canvas.queryByRole('region', { name: 'Totals' })).toBeNull());
  },
};

export const Sortable: Story = {
  parameters: {
    docs: { description: { story: 'Click a header or press Enter on it: ascending, then descending. Unsorted sortable columns show the arrow on hover and focus.' } },
  },
  render: () => <InvoiceTable />,
};

export const Selectable: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Checkbox column first; the header checkbox selects the page (indeterminate when some are selected). With ≥ 1 selected the Bulk action bar floats in: the layout never shifts. The count is announced; Esc or × clears the selection.',
      },
    },
  },
  render: () => <InvoiceTable selectable />,
};

export const Compact: Story = {
  parameters: { docs: { description: { story: 'Rows 40 px, header 36 px. For dense data and power users; standard is the default.' } } },
  render: () => <InvoiceTable density="compact" />,
};

export const Loading: Story = {
  parameters: { docs: { description: { story: 'Skeleton rows in the shape of the data while loading. The header stays.' } } },
  render: () => (
    <Table aria-label="Invoices" isLoading>
      <TableHeader>
        <Column isRowHeader>Invoice</Column>
        <Column>Customer</Column>
        <Column align="end">Amount</Column>
      </TableHeader>
      <TableBody items={[1, 2, 3].map((id) => ({ id }))}>
        {(item) => (
          <Row id={item.id}>
            <Cell textValue="Loading">
              <span className="medo-visually-hidden">Loading</span>
              <Skeleton width="var(--medo-space-20)" />
            </Cell>
            <Cell textValue="Loading">
              <Skeleton width="60%" />
            </Cell>
            <Cell align="end" textValue="Loading">
              <Skeleton width="var(--medo-space-16)" />
            </Cell>
          </Row>
        )}
      </TableBody>
    </Table>
  ),
};

export const Empty: Story = {
  parameters: { docs: { description: { story: 'The header stays; the body shows an inline Empty state that says why it is empty and what to do.' } } },
  render: () => (
    <Table aria-label="Invoices">
      <TableHeader>
        <Column isRowHeader>Invoice</Column>
        <Column>Customer</Column>
        <Column align="end">Amount</Column>
      </TableHeader>
      <TableBody
        renderEmptyState={() => (
          <EmptyState
            type="no-results"
            size="inline"
            title="No invoices match your filters"
            description="Remove some filters or change the date range."
            action={{ label: 'Clear filters' }}
          />
        )}
      >
        {[]}
      </TableBody>
    </Table>
  ),
};

/* ---------- Full example: toolbar, columns, selection, bulk bar, pagination – cards on mobile ---------- */

type InvoiceRecord = { id: string; customer: string; status: Invoice['status']; date: string; amount: number };
const people = ['Lea Marquardt', 'Sam Kowalski', 'Jonas Bauer', 'Aylin Demir', 'Mia Hoffmann', 'Noah Weber'];
const statuses: Invoice['status'][] = ['Paid', 'Open', 'Overdue', 'Paid', 'Open', 'Paid'];
const records: InvoiceRecord[] = Array.from({ length: 46 }, (_, i) => ({
  id: `INV-2026-${String(142 - i).padStart(4, '0')}`,
  customer: people[i % 6],
  status: statuses[(i * 5) % 6],
  date: new Date(Date.UTC(2026, 9, 12) - i * 86400000 * 1.5).toISOString().slice(0, 10),
  amount: 120 + ((i * 731) % 3200) + (i % 2) * 0.5,
}));

const columnOptions = [
  { id: 'id', label: 'Invoice', isLocked: true },
  { id: 'customer', label: 'Customer' },
  { id: 'date', label: 'Date' },
  { id: 'status', label: 'Status' },
  { id: 'amount', label: 'Amount' },
  { id: 'actions', label: 'Actions', isLocked: true },
];

function RowMenu({ id }: { id: string }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label={`More actions for ${id}`} size="sm" />
      <Menu>
        <MenuItem id="send" icon={<Mail />}>
          Send reminder
        </MenuItem>
        <MenuItem id="download" icon={<Download />}>
          Download PDF
        </MenuItem>
        <MenuItem id="delete" icon={<Trash2 />} variant="danger">
          Delete
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

function InvoiceWorkspace({ forceMobile = false }: { forceMobile?: boolean }) {
  const isMobile = useMediaQuery(MOBILE_QUERY) || forceMobile;
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortDescriptor>({ column: 'date', direction: 'descending' });
  const [selected, setSelected] = useState<Selection>(new Set());
  const [selecting, setSelecting] = useState(false);
  const [visible, setVisible] = useState(['id', 'customer', 'date', 'status', 'amount', 'actions']);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = records.filter((r) => !q || r.id.toLowerCase().includes(q) || r.customer.toLowerCase().includes(q));
    const key = sort.column as keyof InvoiceRecord;
    const sorted = [...list].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return sort.direction === 'descending' ? sorted.reverse() : sorted;
  }, [query, sort]);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const count = selected === 'all' ? filtered.length : selected.size;
  const clear = () => setSelected(new Set());
  const columns = columnOptions.filter((c) => visible.includes(c.id));

  const empty = (
    <EmptyState
      type="no-results"
      size="inline"
      title={`No results for “${query}”`}
      description="Check the spelling or search for a customer."
      action={{ label: 'Clear search', onPress: () => setQuery('') }}
    />
  );
  const bar = (
    <BulkActionBar
      variant={isMobile ? 'mobile' : 'desktop'}
      count={count}
      onClear={clear}
      actions={[
        ...(isMobile ? [] : [{ label: 'Export', onAction: fn(), icon: <Download /> }]),
        { label: 'Archive', onAction: fn(), icon: <Archive /> },
        { label: 'Delete', onAction: fn(), variant: 'danger' as const, icon: <Trash2 /> },
      ]}
    />
  );
  const search = (
    <div style={{ inlineSize: isMobile ? '100%' : 'var(--medo-size-width-md)' }}>
      <SearchField
        aria-label="Search invoices"
        placeholder="Search invoices"
        size={isMobile ? 'lg' : 'sm'}
        value={query}
        onChange={(v) => {
          setQuery(v);
          setPage(1);
        }}
      />
    </div>
  );

  if (isMobile) {
    return (
      <div style={{ ...stage, display: 'grid', gap: 'var(--medo-layout-gap-content)', maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="medo-text-heading-sm" style={{ margin: 0 }}>
            Invoices
          </h3>
          <Button
            variant="ghost"
            onPress={() => {
              setSelecting((s) => !s);
              clear();
            }}
          >
            {selecting ? 'Done' : 'Select'}
          </Button>
        </div>
        {search}
        <ListView
          aria-label="Invoices"
          variant="cards"
          items={rows}
          selectionMode={selecting ? 'multiple' : 'none'}
          selectedKeys={selected}
          onSelectionChange={setSelected}
          onAction={selecting ? undefined : fn()}
          emptyState={empty}
        >
          {(r) => (
            <ListCard
              id={r.id}
              title={r.id}
              amount={money.format(r.amount)}
              description={
                <>
                  <Avatar name={r.customer} decorative />
                  {r.customer}
                </>
              }
              meta={day.format(new Date(r.date))}
              status={
                <Badge tone={TONE[r.status]} size="sm" dot>
                  {r.status}
                </Badge>
              }
            />
          )}
        </ListView>
        <Pagination variant="compact" aria-label="Invoice pages" page={page} onChange={setPage} totalItems={filtered.length} pageSize={pageSize} />
        {bar}
      </div>
    );
  }

  return (
    <div style={stage}>
      <Table
        aria-label="Invoices"
        sortDescriptor={sort}
        onSortChange={setSort}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        toolbar={
          <>
            {search}
            <Button variant="secondary" size="sm" startIcon={<Funnel />}>
              Filter
            </Button>
            <ColumnsMenu columns={columnOptions} visibleColumns={visible} onVisibleColumnsChange={setVisible} />
            <span style={{ flex: 1 }} />
            <Button size="sm" startIcon={<Plus />}>
              New invoice
            </Button>
          </>
        }
        footer={
          <Pagination
            aria-label="Invoice pages"
            page={page}
            onChange={setPage}
            totalItems={filtered.length}
            pageSize={pageSize}
            onPageSizeChange={(n) => {
              setPageSize(n);
              setPage(1);
            }}
          />
        }
      >
        <TableHeader columns={columns}>
          {(c) =>
            c.id === 'actions' ? (
              <Column id="actions">
                <span className="medo-visually-hidden">Actions</span>
              </Column>
            ) : (
              <Column id={c.id} isRowHeader={c.id === 'id'} allowsSorting={c.id !== 'status'} align={c.id === 'amount' ? 'end' : 'start'}>
                {c.label}
              </Column>
            )
          }
        </TableHeader>
        <TableBody items={rows} dependencies={[visible]} renderEmptyState={() => empty}>
          {(r) => (
            <Row id={r.id} columns={columns}>
              {(c) => {
                switch (c.id) {
                  case 'customer':
                    return (
                      <Cell>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--medo-space-2)' }}>
                          <Avatar name={r.customer} size="sm" decorative />
                          {r.customer}
                        </span>
                      </Cell>
                    );
                  case 'date':
                    return <Cell>{day.format(new Date(r.date))}</Cell>;
                  case 'status':
                    return (
                      <Cell>
                        <Badge tone={TONE[r.status]} size="sm" dot>
                          {r.status}
                        </Badge>
                      </Cell>
                    );
                  case 'amount':
                    return <Cell align="end">{money.format(r.amount)}</Cell>;
                  case 'actions':
                    return (
                      <Cell>
                        <RowMenu id={r.id} />
                      </Cell>
                    );
                  default:
                    return <Cell>{r.id}</Cell>;
                }
              }}
            </Row>
          )}
        </TableBody>
      </Table>
      {bar}
    </div>
  );
}

export const FullExample: Story = {
  name: 'Full table',
  parameters: {
    docs: {
      description: {
        story:
          'Toolbar (search Input sm 240, Filter, ColumnsMenu, primary action), sortable header, selection with the Bulk action bar, Pagination in the footer: one bordered surface. ' +
          '“Columns” shows or hides columns; Invoice and Actions are locked. Search for “xyz” for the empty state. Below 640 px the same data becomes Table cards (next story).',
      },
    },
  },
  render: () => <InvoiceWorkspace />,
};

export const MobileCards: Story = {
  name: 'On mobile',
  parameters: {
    docs: {
      description: {
        story:
          'Below 640 px records become a List view with `variant="cards"` (ListCard: title + amount, customer, date + status). The whole card opens the record. “Select” shows checkboxes lg and the bar at the bottom incl. safe area. Comparison data (prices, specs) scrolls horizontally instead.',
      },
    },
  },
  render: () => <InvoiceWorkspace forceMobile />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  render: () => <InvoiceTable selectable />,
  play: async ({ canvas, userEvent }) => {
    // findBy: wait until React Aria has rendered the collection.
    const invoice = await canvas.findByRole('columnheader', { name: /Invoice/ });
    // A click on a sortable header sorts; a second click reverses.
    await userEvent.click(invoice);
    const first = invoice.getAttribute('aria-sort');
    await userEvent.click(invoice);
    await expect(invoice.getAttribute('aria-sort')).not.toBe(first);
    await expect(['ascending', 'descending']).toContain(invoice.getAttribute('aria-sort'));
    // Selecting rows with their checkbox.
    const boxes = canvas.getAllByRole('checkbox');
    await userEvent.click(boxes[1]);
    await expect(canvas.getAllByRole('row').filter((r) => r.getAttribute('aria-selected') === 'true')).toHaveLength(1);
    await userEvent.click(boxes[0]);
    await expect(canvas.getAllByRole('row').filter((r) => r.getAttribute('aria-selected') === 'true').length).toBeGreaterThan(1);
  },
};

export const StaticScrollTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: static table scrolls',
  render: () => (
    <div style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
      <PlansTable />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    // Too wide for its container: a focusable region named by the caption, so the keyboard can scroll it.
    const region = await canvas.findByRole('region', { name: 'Plans' });
    await userEvent.tab();
    await expect(region).toHaveFocus();
    // The browser scrolls a focused scroll container with the arrow keys (simulated keys do not scroll).
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
  },
};

/** The announcement of a sorting names the column, also when only the column changes. */
export const SortAnnouncementTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: sorting is announced',
  render: () => <InvoiceTable />,
  play: async ({ canvas, userEvent }) => {
    const spoken = () => canvas.getByRole('grid').getAttribute('aria-describedby')?.split(' ').map((id) => document.getElementById(id)?.textContent).join(' ');
    for (const name of ['Customer', 'Amount']) {
      await userEvent.click(canvas.getByRole('columnheader', { name: new RegExp(name) }));
      await waitFor(() => expect(spoken()).toMatch(new RegExp(`column ${name} in ascending order`)));
    }
  },
};
