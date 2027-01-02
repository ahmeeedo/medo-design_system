import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { Pagination } from './Pagination';
import { PreviousNext } from './PreviousNext';
import { Cell, Column, Row, Table, TableBody, TableHeader } from '../table/Table';
import { ListRow, ListView } from '../list-view/ListView';
import { Avatar } from '../avatar/Avatar';
import { Button } from '../button/Button';
import { interactionTest, Example, Examples, resizeViewport, semantic, slot, tokenColor } from '../story-helpers';

const meta = {
  title: 'Components/Navigation/Pagination',
  component: Pagination,
  tags: ['autodocs', 'status:beta'],
  args: { totalItems: 380, pageSize: 20, defaultPage: 5, variant: 'auto', size: 'md', onChange: fn() },
  argTypes: {
    totalItems: { control: { type: 'number', min: 0 }, description: 'Total count: the summary and the number of pages.' },
    pageSize: { control: 'inline-radio', options: [10, 20, 50, 100] },
    defaultPage: { control: { type: 'number', min: 1 } },
    variant: { control: 'inline-radio', options: ['auto', 'full', 'compact'], description: 'auto: compact below 640 px.' },
    size: { control: 'inline-radio', options: ['md', 'lg'], if: { arg: 'variant', neq: 'compact' }, description: 'Full only: md 40, lg 48 (touch).' },
    onPageSizeChange: { ...slot({ none: undefined, shown: fn() }), label: 'Rows per page', description: 'Shows “Rows per page” (Select sm).' },
    getPageHref: { ...semantic, description: 'Websites: every page becomes a real link (same look).' },
    page: { control: false },
    totalPages: { control: false },
    onChange: { control: false },
    pageSizeOptions: { control: false },
    'aria-label': semantic,
    summary: semantic,
    pageSizeLabel: semantic,
    previousLabel: semantic,
    nextLabel: semantic,
    pageLabel: semantic,
    compactLabel: semantic,
  },
  parameters: {
    medo: {
      figma: '338:26',
      subtitle: 'Move through long lists page by page, or load more with a simple button.',
      usage: {
        when: ['Long lists and tables where people come back to a place.', 'Search results on a website.'],
        whenNot: ['Feeds and short lists: use a button “Load more”.'],
        do: [
          'Show where people are: “81–100 of 380”.',
          'Go to the start of the list after a new page.',
          'Give every page its own address on a website.',
        ],
        dont: ['Load rows without end when there is something below the list.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then into the pagination with the next element.', '“Pagination, navigation”, “81–100 of 380”, then a list with “Previous page, button”.'],
            ['Go through the pages.', '“Page 1, button”, “Page 4, button”, then “Page 5, button, current page”.'],
            ['Go to “Next page” and activate it.', '“101–120 of 380”. The focus stays on the button.'],
            ['Set Variant to “compact” (`variant`), then go through the pagination again.', '“Previous page, button”, “Page 5 of 19” or the page you are on, then “Next page, button”.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves through the page buttons.'],
          ['Enter / Space', 'Opens the page.'],
        ],
        notes: [
          'A navigation region named “Pagination”.',
          'The current page has `aria-current="page"`.',
          'The summary is a polite live region.',
          'Below 640 px: Previous and Next around “Page 5 of 19”, with 48 px buttons.',
          '`PreviousNext` is a navigation of its own, named “Previous and next page”. Each link reads its label and the name of the page (“Next: Typography”) and has `rel="prev"` or `rel="next"`. The arrows are decoration.',
        ],
      },
      styling: {
        classes: [
          ['medo-pagination', 'Navigation; `--full` or `--compact`.'],
          ['medo-pagination__info, __summary, __size', 'Summary and rows per page.'],
          ['medo-pagination__pages', 'List of pages.'],
          ['medo-page-item', 'One page (ghost button); `--ellipsis`, `--lg`.'],
          ['medo-previous-next', 'Previous and next; `--plain` or `--cards`.'],
          ['medo-previous-next__link, __label, __title, __icon', 'A link and its parts; `__link--previous` or `__link--next`.'],
        ],
        states: ['aria-current', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Use pagination to move through long lists page by page. Buttons with `onChange` in apps, real links with `getPageHref` on websites; `variant="auto"` switches to the compact form below 640 px. For pages that follow one another, such as docs and articles, `PreviousNext` links to the page before and the page after by their names.',
      },
    },
  },
  // Uncontrolled from `defaultPage`; a new default restarts it.
  render: (args) => <Pagination key={`${args.defaultPage}-${args.pageSize}-${args.totalItems}`} {...args} />,
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Truncation: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Up to 7 pages all show. Near the start or end five pages in a row, in the middle the current page with one neighbor. First and last always show.',
      },
    },
  },
  render: () => (
    <Examples>
      {[
        [4, 7, '≤ 7 pages'],
        [3, 19, 'current near start (3)'],
        [10, 19, 'current in the middle (10)'],
        [17, 19, 'current near end (17)'],
      ].map(([page, total, label]) => (
        <Example key={label} label={label}>
          <Pagination variant="full" defaultPage={page as number} totalPages={total as number} aria-label={`Pagination, ${label}`} />
        </Example>
      ))}
    </Examples>
  ),
};

export const Links: Story = {
  name: 'As links',
  parameters: {
    docs: {
      description: {
        story:
          'With `getPageHref` every page, previous and next are real links (“?page=5”): shareable, crawlable, the back button works. Same look as the buttons. With RouterProvider the app router handles them.',
      },
    },
  },
  render: () => <Pagination totalItems={380} defaultPage={5} getPageHref={(p) => `#page-${p}`} />,
};

export const Compact: Story = {
  name: 'Compact',
  parameters: {
    docs: {
      description: { story: 'Below 640 px: Previous and Next around “Page 5 of 19”, with 48 px buttons, full width. No summary, no rows per page. Previous is disabled on the first page.' },
    },
  },
  render: () => (
    <Examples>
      <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <Pagination variant="compact" defaultPage={5} totalPages={19} aria-label="Pagination, page 5" />
      </div>
      <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <Pagination variant="compact" defaultPage={1} totalPages={19} aria-label="Pagination, first page" />
      </div>
    </Examples>
  ),
};

type Invoice = { id: string; customer: string; amount: number };
const customers = ['Northwind Labs', 'Blue Harbor', 'Kestrel & Co', 'Atlas Studio', 'Fernweh GmbH'];
const invoices: Invoice[] = Array.from({ length: 87 }, (_, i) => ({ id: `INV-${1001 + i}`, customer: customers[i % 5], amount: 200 + ((i * 137) % 3000) }));
const euro = new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR' });

function TableExample() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const heading = useRef<HTMLHeadingElement>(null);
  const rows = invoices.slice((page - 1) * pageSize, page * pageSize);
  const change = (p: number) => {
    setPage(p);
    // Keep context: back to the top of the list, focus on its heading.
    heading.current?.scrollIntoView({ block: 'start' });
    heading.current?.focus();
  };
  return (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)' }}>
      <h3 ref={heading} tabIndex={-1} className="medo-text-heading-sm" style={{ margin: 0, outline: 'none' }}>
        Invoices
      </h3>
      <Table aria-label="Invoices">
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
          <Column>Customer</Column>
          <Column align="end">Amount</Column>
        </TableHeader>
        <TableBody items={rows}>
          {(r) => (
            <Row id={r.id}>
              <Cell>{r.id}</Cell>
              <Cell>{r.customer}</Cell>
              <Cell align="end">{euro.format(r.amount)}</Cell>
            </Row>
          )}
        </TableBody>
      </Table>
      <Pagination
        aria-label="Invoices pages"
        page={page}
        onChange={change}
        totalItems={invoices.length}
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}

export const WithTable: Story = {
  name: 'With a table',
  parameters: {
    docs: {
      description: {
        story:
          'Pages for known totals. After a change the list scrolls to its top and the heading gets focus; the summary is announced. A new page size starts at page 1.',
      },
    },
  },
  render: () => <TableExample />,
};

const people = Array.from({ length: 47 }, (_, i) => ({ id: `p${i + 1}`, name: `Person ${i + 1}`, role: ['Design', 'Engineering', 'Product'][i % 3] }));

function LoadMoreExample() {
  const [count, setCount] = useState(10);
  const list = useRef<HTMLDivElement>(null);
  const more = () => {
    const firstNew = people[count].id;
    setCount((c) => Math.min(c + 10, people.length));
    // New items appear below; focus moves to the first new item.
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-key="${firstNew}"]`)?.focus());
  };
  return (
    <div ref={list} style={{ display: 'grid', gap: 'var(--medo-layout-gap-content)', justifyItems: 'center' }}>
      <div style={{ justifySelf: 'stretch' }}>
        <ListView aria-label="People" variant="card" items={people.slice(0, count)}>
          {(p) => <ListRow id={p.id} title={p.name} description={p.role} leading={<Avatar name={p.name} decorative />} />}
        </ListView>
      </div>
      <p role="status" style={{ margin: 0, font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' }}>
        Showing {count} of {people.length}
      </p>
      {count < people.length && (
        <Button variant="secondary" onPress={more}>
          Load more
        </Button>
      )}
    </div>
  );
}

export const LoadMore: Story = {
  name: 'Load more',
  parameters: {
    docs: {
      description: {
        story:
          'For feeds and search results. No own component: the count and a Button secondary (ghost in quiet places) below the list. New items appear below; focus moves to the first new item.',
      },
    },
  },
  render: () => <LoadMoreExample />,
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole('button', { name: 'Page 5' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(canvas.getByRole('button', { name: 'Page 6' })).toHaveAttribute('aria-current', 'page');
    await expect(args.onChange).toHaveBeenLastCalledWith(6);
    // The last page disables “Next” – focus stays inside the pagination.
    await userEvent.click(canvas.getByRole('button', { name: 'Page 19' }));
    await expect(canvas.getByRole('button', { name: 'Next page' })).toBeDisabled();
  },
};

const colors = { href: '#colors', title: 'Colors' };
const typography = { href: '#typography', title: 'Typography' };
const longPrevious = { href: '#screen-reader', title: 'Screen reader testing for forms with several steps' };
const longNext = { href: '#versioning', title: 'Versioning, support and the way to a stable release' };

export const PreviousAndNext: Story = {
  name: 'Previous and next',
  parameters: {
    docs: {
      description: {
        story:
          '`PreviousNext` stands at the end of a page that follows another one: docs, articles, the steps of a guide. Each link names the page it leads to. Plain is the standard, with a line above it. As cards the whole card is the link, where the way on should stand out.',
      },
    },
  },
  render: () => (
    <Examples>
      <Example label="Plain" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <PreviousNext previous={colors} next={typography} />
      </Example>
      <Example label="Cards" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <PreviousNext variant="cards" previous={colors} next={typography} />
      </Example>
    </Examples>
  ),
};

export const PreviousAndNextAlone: Story = {
  name: 'Previous and next: alone, and long names',
  parameters: {
    docs: { description: { story: 'The first page has no previous one, the last no next one: the link that is left keeps its side. A long name wraps and is never cut.' } },
  },
  render: () => (
    <Examples>
      <Example label="First page" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <PreviousNext next={{ href: '#getting-started', title: 'Getting started' }} />
      </Example>
      <Example label="Last page" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <PreviousNext previous={{ href: '#versioning', title: 'Versioning and support' }} />
      </Example>
      <Example label="First page, cards" style={{ maxInlineSize: 'var(--medo-size-width-6xl)' }}>
        <PreviousNext variant="cards" next={{ href: '#getting-started', title: 'Getting started' }} />
      </Example>
      <Example label="Long names, cards" style={{ maxInlineSize: 'var(--medo-size-width-4xl)' }}>
        <PreviousNext variant="cards" previous={longPrevious} next={longNext} />
      </Example>
    </Examples>
  ),
};

export const PreviousNextTest: Story = {
  name: 'Interaction test: previous and next',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-group)', maxInlineSize: 'var(--medo-size-width-6xl)' }}>
      <div data-testid="plain">
        <PreviousNext previous={colors} next={typography} />
      </div>
      <div data-testid="cards">
        <PreviousNext variant="cards" previous={longPrevious} next={typography} />
      </div>
      <div data-testid="first">
        <PreviousNext next={typography} />
      </div>
      <div data-testid="first-cards">
        <PreviousNext variant="cards" next={typography} />
      </div>
      <div data-testid="last">
        <PreviousNext previous={colors} />
      </div>
      <div data-testid="last-long" style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <PreviousNext previous={{ href: '#versioning', title: 'Versioning, support and the way on' }} />
      </div>
      <div data-testid="none">
        <PreviousNext />
      </div>
      <div data-testid="own">
        <PreviousNext previous={colors} next={typography} previousLabel="Step before" nextLabel="Next step" aria-label="Steps of the guide" />
      </div>
      <I18nProvider locale="de-DE">
        <div data-testid="german">
          <PreviousNext previous={colors} next={typography} />
        </div>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const part = (id: string) => within(canvas.getByTestId(id));
    const box = (element: Element) => element.getBoundingClientRect();

    await step('a navigation with two links, each named by its label and the page it leads to', async () => {
      const nav = part('plain').getByRole('navigation', { name: 'Previous and next page' });
      const links = within(nav).getAllByRole('link');
      await expect(links.map((link) => link.querySelector('.medo-previous-next__label')!.textContent)).toEqual(['Previous', 'Next']);
      await expect(links[0]).toHaveAccessibleName('Previous: Colors');
      await expect(links[1]).toHaveAccessibleName('Next: Typography');
      await expect(links[0]).toHaveAttribute('href', '#colors');
      await expect(links[0]).toHaveAttribute('rel', 'prev');
      await expect(links[1]).toHaveAttribute('rel', 'next');
    });

    await step('both links have an arrow that points the way, hidden from assistive technology', async () => {
      const [previous, next] = part('plain').getAllByRole('link');
      const arrows = [previous, next].map((link) => link.querySelector('svg')!);
      for (const arrow of arrows) await expect(arrow.closest('[aria-hidden="true"]')).not.toBeNull();
      await expect(arrows[0]).toHaveClass('lucide-arrow-left');
      await expect(arrows[1]).toHaveClass('lucide-arrow-right');
      // The arrow of the previous page stands before its name, the arrow of the next page after it.
      await expect(box(arrows[0]).right).toBeLessThanOrEqual(box(previous.querySelector('.medo-previous-next__title')!).left);
      await expect(box(arrows[1]).left).toBeGreaterThanOrEqual(box(next.querySelector('.medo-previous-next__title')!).right);
    });

    await step('plain: previous at the start, next at the end, a line above, the name in the color of a link', async () => {
      const nav = part('plain').getByRole('navigation');
      const [previous, next] = within(nav).getAllByRole('link');
      await expect(Math.round(box(previous).left)).toBe(Math.round(box(nav).left));
      await expect(Math.round(box(next).right)).toBe(Math.round(box(nav).right));
      await expect(parseFloat(getComputedStyle(nav).borderBlockStartWidth)).toBe(1);
      const title = previous.querySelector('.medo-previous-next__title')!;
      await expect(getComputedStyle(title).color).toBe(tokenColor('--medo-color-text-brand'));
      // A pressable area of 44 px or more, although the text is small.
      await expect(box(previous).height).toBeGreaterThanOrEqual(44);
    });

    await step('alone, the link keeps its side', async () => {
      const first = part('first').getByRole('navigation');
      await expect(within(first).getAllByRole('link')).toHaveLength(1);
      await expect(Math.round(box(within(first).getByRole('link')).right)).toBe(Math.round(box(first).right));
      const last = part('last').getByRole('navigation');
      await expect(Math.round(box(within(last).getByRole('link')).left)).toBe(Math.round(box(last).left));
      // Alone, a name may use the whole width: here it fits in one line, in half the width it would wrap.
      const title = part('last-long').getByRole('link').querySelector('.medo-previous-next__title')!;
      await expect(box(title).height).toBeLessThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
      await expect(box(title).width).toBeGreaterThan(box(part('last-long').getByRole('navigation')).width / 2);
      // As a card it keeps its half.
      const cards = part('first-cards').getByRole('navigation');
      const card = within(cards).getByRole('link');
      await expect(Math.round(box(card).right)).toBe(Math.round(box(cards).right));
      await expect(box(card).width).toBeLessThan(box(cards).width / 2 + 1);
      await expect(box(card).left).toBeGreaterThan(box(cards).left + box(cards).width / 2 - 1);
    });

    await step('without a page before or after there is no navigation', async () => {
      await expect(part('none').queryByRole('navigation')).toBeNull();
    });

    await step('cards: the whole card is the link, both are equally tall, a long name wraps', async () => {
      const nav = part('cards').getByRole('navigation');
      const [previous, next] = within(nav).getAllByRole('link');
      await expect(parseFloat(getComputedStyle(previous).borderTopWidth)).toBe(1);
      await expect(parseFloat(getComputedStyle(nav).borderBlockStartWidth)).toBe(0);
      await expect(Math.round(box(previous).height)).toBe(Math.round(box(next).height));
      await expect(Math.abs(box(previous).width - box(next).width)).toBeLessThan(1);
      const title = previous.querySelector<HTMLElement>('.medo-previous-next__title')!;
      await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
      await expect(box(title).height).toBeGreaterThan(parseFloat(getComputedStyle(title).lineHeight) * 1.5);
    });

    await step('own labels and an own name of the region', async () => {
      const nav = part('own').getByRole('navigation', { name: 'Steps of the guide' });
      await expect(within(nav).getByRole('link', { name: 'Step before: Colors' })).toBeInTheDocument();
      await expect(within(nav).getByRole('link', { name: 'Next step: Typography' })).toBeInTheDocument();
    });

    await step('German: the built-in texts', async () => {
      const nav = part('german').getByRole('navigation', { name: 'Vorherige und nächste Seite' });
      await expect(within(nav).getByRole('link', { name: 'Zurück: Colors' })).toBeInTheDocument();
      await expect(within(nav).getByRole('link', { name: 'Weiter: Typography' })).toBeInTheDocument();
    });

    await step('on a phone: plain stays side by side, cards stand below each other with the whole width', async () => {
      try {
        if (!(await resizeViewport(390))) return;
        const [previous, next] = part('plain').getAllByRole('link');
        await expect(Math.round(box(previous).top)).toBe(Math.round(box(next).top));
        const nav = part('cards').getByRole('navigation');
        const [first, second] = within(nav).getAllByRole('link');
        await expect(box(second).top).toBeGreaterThanOrEqual(box(first).bottom);
        await expect(Math.round(box(first).width)).toBe(Math.round(box(nav).width));
        await expect(box(first).height).toBeGreaterThanOrEqual(48);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
      } finally {
        await resizeViewport(1200);
      }
    });
  },
};
