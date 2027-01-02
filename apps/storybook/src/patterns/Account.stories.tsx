import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { ToastRegion } from '@med-o/ui';
import { AccountApp } from './account/AccountApp';
import { transitionsEnded } from '../../../../packages/ui/src/story-helpers';

/**
 * An account area as a complete app page: side navigation, app header, three pages with their own search and
 * filters. Only system components and the spacing rules – the code in ./account is the template.
 */
const meta = {
  title: 'Tests/Patterns/Account',
  // The name of its screenshots.
  id: 'patterns-account',
  tags: ['!dev', 'autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  render: () => <AccountApp level={3} />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const withToasts = (node: React.ReactNode) => (
  <>
    {node}
    <ToastRegion />
  </>
);

export const Settings: Story = {
  render: () => withToasts(<AccountApp start="settings" level={3} />),
};

export const Orders: Story = {
  render: () => withToasts(<AccountApp start="orders" level={3} />),
};

export const Invoices: Story = {
  render: () => withToasts(<AccountApp start="invoices" level={3} />),
};

export const OnMobile: Story = {
  name: 'On mobile',
  parameters: {
    layout: 'padded',
  },
  render: () => withToasts(<AccountApp start="orders" mobile level={3} />),
};

export const Loading: Story = {
  name: 'State: loading',
  render: () => <AccountApp start="orders" state="loading" level={3} />,
};

export const Empty: Story = {
  name: 'State: empty',
  render: () => <AccountApp start="orders" state="empty" level={3} />,
};

export const Failed: Story = {
  name: 'State: error',
  render: () => <AccountApp start="invoices" state="error" level={3} />,
};

export const InteractionTest: Story = {
  name: 'Interaction test',
  tags: ['!autodocs'],
  render: () => <AccountApp start="settings" level={3} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Navigation: Orders opens its page, the title follows.
    await userEvent.click(canvas.getByRole('link', { name: 'Orders' }));
    await expect(await canvas.findByRole('heading', { name: 'Orders' })).toBeInTheDocument();
    await expect(canvas.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page');
    // Search narrows the list and the count follows.
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search orders' }), 'zzz');
    await expect(await canvas.findByText('No orders match your filters')).toBeInTheDocument();
    // The result count is a live region (other live regions, e.g. of the table, exist too).
    const count = () => canvas.getAllByRole('status').find((el) => /orders?$/.test(el.textContent ?? ''));
    await expect(count()).toHaveTextContent('0 orders');
    // “Clear filters” in the empty state brings all orders back.
    await userEvent.click(canvas.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(count()).toHaveTextContent('28 orders'));
    // Open an order: the details open in a Drawer, the list stays. Esc closes it and the focus returns to the row.
    const row = canvas.getByRole('row', { name: /ORD-4820/ });
    await userEvent.click(within(row).getByText('ORD-4820'));
    const body = within(document.body);
    await expect(await body.findByRole('dialog', { name: 'Order ORD-4820' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(row.contains(document.activeElement)).toBe(true));
  },
};

export const PartialFailureTest: Story = {
  name: 'Interaction test: partial failure',
  tags: ['!autodocs'],
  render: () => withToasts(<AccountApp start="invoices" level={3} />),
  // Archive 5 invoices, 2 fail: the 3 leave the list (Toast with Undo), the 2 stay selected with the reason; Retry works.
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    const count = () => canvas.getAllByRole('status').find((el) => /invoices?$/.test(el.textContent ?? ''));
    const before = Number.parseInt(count()?.textContent ?? '0', 10);
    // Row checkboxes (the first one selects all).
    const boxes = canvas.getAllByRole('checkbox').slice(1, 6);
    for (const box of boxes) await userEvent.click(box);
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(await body.findByText('3 invoices archived')).toBeInTheDocument();
    const alert = await canvas.findByText('2 invoices could not be archived');
    await expect(alert).toBeInTheDocument();
    await waitFor(() => expect(count()).toHaveTextContent(`${before - 3} invoices`));
    // The failed ones stay selected, so the next step needs no new selection.
    await expect(body.getAllByText('2 selected').length).toBeGreaterThan(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(await body.findByText('2 invoices archived')).toBeInTheDocument();
    await waitFor(() => expect(canvas.queryByText('2 invoices could not be archived')).toBeNull());
    await waitFor(() => expect(count()).toHaveTextContent(`${before - 5} invoices`));
    // Two toasts glide past each other. The automatic check that follows measures them where they come to rest.
    await Promise.all([...document.querySelectorAll('.medo-toast')].map(transitionsEnded));
  },
};

