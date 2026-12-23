import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { BottomSheet, Dialog, Drawer, NavItem, NavList, Option, QuickSearch, Stack, TextField } from '@med-o/ui';
import { openScreenKeyboard, overlaysSettled, resizeViewport } from '../../../../packages/ui/src/story-helpers';

/**
 * The on-screen keyboard of a phone lies over the page and does not make it smaller. An overlay has to end above it, or
 * its last lines are out of reach: nothing overflows, so nothing scrolls.
 * Tests only, hidden from the sidebar (`!dev`).
 */
const meta = {
  title: 'Tests/Screen keyboard',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const KEYBOARD = 340;
const PAGES = ['Overview', 'Invoices', 'Customers', 'Payments', 'Reports', 'Badges'];
const FIELDS = ['Name', 'Company', 'Email', 'Phone', 'Street', 'City', 'Country', 'Website', 'Note'];

const fields = (
  <Stack gap="fields">
    {FIELDS.map((label) => (
      <TextField key={label} label={label} />
    ))}
  </Stack>
);

/** Opens the keyboard on a phone, waits for the overlay to make room, and closes the keyboard afterwards. */
async function withKeyboard(check: (bottom: number) => Promise<void>) {
  if (!(await resizeViewport(390, 844))) return; // in Storybook: nothing to resize
  await overlaysSettled();
  const close = openScreenKeyboard(KEYBOARD);
  try {
    await check(window.innerHeight - KEYBOARD);
  } finally {
    close();
    await resizeViewport(1280, 720);
  }
}

/** In whole pixels: WebKit places edges in fractions of a pixel. */
const bottomOf = (element: Element) => Math.round(element.getBoundingClientRect().bottom);

export const FilterInASheet: Story = {
  render: () => (
    <BottomSheet title="Menu" height="full" isOpen onOpenChange={() => {}}>
      <div className="medo-nav-sheet">
        <div style={{ blockSize: 'var(--medo-size-width-sm)' }} />
        <NavList variant="sheet" aria-label="Pages" filter>
          {PAGES.map((page) => (
            <NavItem key={page} href={`#${page}`}>
              {page}
            </NavItem>
          ))}
        </NavList>
      </div>
    </BottomSheet>
  ),
  play: async ({ userEvent }) => {
    await withKeyboard(async (visible) => {
      await userEvent.type(document.querySelector('input')!, 'badge');
      await waitFor(() => expect(bottomOf(document.querySelector('.medo-sheet')!)).toBeLessThanOrEqual(visible));
      // The match can be reached: it is in view, or the sheet scrolls to it.
      const match = document.querySelector('.medo-nav__list a')!;
      match.scrollIntoView({ block: 'nearest' });
      await expect(match).toHaveTextContent('Badges');
      await expect(bottomOf(match)).toBeLessThanOrEqual(visible);
    });
  },
};

const fieldStaysInView: Story['play'] = async ({ userEvent }) => {
  if (!(await resizeViewport(390, 844))) return;
  await overlaysSettled();
  const inputs = document.querySelectorAll('input');
  await userEvent.click(inputs[inputs.length - 1]);
  const close = openScreenKeyboard(KEYBOARD);
  try {
    await waitFor(() => expect(bottomOf(document.activeElement!)).toBeLessThanOrEqual(window.innerHeight - KEYBOARD));
    await expect(document.activeElement!.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
  } finally {
    close();
    await resizeViewport(1280, 720);
  }
};

export const FormInADrawer: Story = {
  render: () => (
    <Drawer title="Customer" isOpen onOpenChange={() => {}}>
      {fields}
    </Drawer>
  ),
  play: fieldStaysInView,
};

export const FormInADialog: Story = {
  render: () => (
    <Dialog title="Customer" isOpen onOpenChange={() => {}}>
      {fields}
    </Dialog>
  ),
  play: fieldStaysInView,
};

export const SearchOnAPhone: Story = {
  render: () => (
    <QuickSearch isOpen onOpenChange={() => {}}>
      {Array.from({ length: 30 }, (_, i) => (
        <Option key={i} id={i}>
          {`Page ${i + 1}`}
        </Option>
      ))}
    </QuickSearch>
  ),
  play: async () => {
    await withKeyboard(async (visible) => {
      await waitFor(() => expect(bottomOf(document.querySelector('.medo-quick-search__scroll')!)).toBeLessThanOrEqual(visible));
    });
  },
};
