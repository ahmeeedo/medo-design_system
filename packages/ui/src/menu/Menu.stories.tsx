import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Archive, ArrowDownAZ, CalendarArrowDown, Copy, Download, FileText, Folder, FolderInput, Link2, Pencil, Share2, Trash2 } from 'lucide-react';
import { Menu, MenuButton, MenuItem, MenuSection, MenuTrigger, Submenu } from './Menu';
import { Button } from '../button/Button';
import { AlertDialog } from '../dialog/AlertDialog';
import { interactionTest } from '../story-helpers';

const file: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--medo-space-3)',
  padding: 'var(--medo-space-3) var(--medo-space-4)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-surface-default)',
};

/** File actions as an example. */
function FileActions({ overlay, onAction }: { overlay?: 'auto' | 'popover' | 'sheet'; onAction?: (key: Key) => void }) {
  return (
    <Menu title="Q3-Report.pdf" overlay={overlay} onAction={onAction}>
      <MenuSection aria-label="Edit">
        <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
          Rename
        </MenuItem>
        <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
          Duplicate
        </MenuItem>
        <Submenu label="Move to…" icon={<FolderInput />}>
          <MenuItem id="move-reports" icon={<Folder />}>
            Reports
          </MenuItem>
          <MenuItem id="move-finance" icon={<Folder />}>
            Finance
          </MenuItem>
          <MenuItem id="move-archive" icon={<Folder />}>
            Archive
          </MenuItem>
        </Submenu>
      </MenuSection>
      <MenuSection aria-label="Share">
        <MenuItem id="share" icon={<Share2 />}>
          Share…
        </MenuItem>
        <MenuItem id="link" icon={<Link2 />} shortcut="Mod+Shift+C">
          Copy link
        </MenuItem>
        <MenuItem id="download" icon={<Download />}>
          Download
        </MenuItem>
        <MenuItem id="archive" icon={<Archive />} isDisabled>
          Archive
        </MenuItem>
      </MenuSection>
      <MenuSection aria-label="Danger">
        <MenuItem id="delete" icon={<Trash2 />} variant="danger">
          Delete…
        </MenuItem>
      </MenuSection>
    </Menu>
  );
}

const meta = {
  title: 'Components/Actions/Menu',
  component: Menu,
  tags: ['autodocs', 'status:beta'],
  args: { overlay: 'auto', onAction: fn() },
  argTypes: {
    overlay: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'], description: 'auto: popover on desktop, Bottom Sheet below 640 px.' },
    title: { control: false },
    onAction: { control: false },
    children: { control: false },
    items: { control: false },
  },
  parameters: {
    medo: {
      figma: '193:97',
      subtitle: 'A list of actions that opens from a trigger. Popover on desktop, bottom sheet on mobile.',
      usage: {
        when: ['Several actions for one object, behind a button with three dots.', 'Actions that people need now and then.'],
        whenNot: [
          'A value in a form: use a Select. A menu holds a choice only where a field has no room, such as the theme behind an icon in a header.',
          'Another view: use a Toggle Button Group or Tabs.',
          'Other pages: use Navigation.',
          'One or two actions: show them as Buttons.',
        ],
        do: [
          'Give every item an icon and a verb.',
          'Put similar items into a group, and a dangerous one last.',
          'Ask before something gets deleted, or offer Undo.',
        ],
        dont: ['Show with a check what is selected.', 'Use more than one submenu level.', 'Hide an important action that is nowhere else.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button with the next element.', '“More actions for Q3-Report.pdf, button” with “menu”, “submenu” or “collapsed”.'],
            ['Activate it.', '“Menu”, then “Edit” and “Rename”. The focus is on the first item.'],
            ['Move to the next item (down arrow; on the phone swipe right).', '“Duplicate”. Shortcuts may be read after the name.'],
            ['Close the menu (Esc / scrub / Back).', 'The focus is back on the button.'],
          ],
        },
        keyboard: [
          ['Enter / Space / Down arrow', 'Opens the menu on the trigger.'],
          ['Up arrow / Down arrow', 'Moves through the items.'],
          ['Letters', 'Jumps to the matching item.'],
          ['Right arrow / Left arrow', 'Opens or closes a submenu.'],
          ['Enter', 'Runs the item and closes the menu.'],
          ['Esc', 'Closes the menu; focus returns to the trigger.'],
        ],
        notes: [
          'The trigger is announced as a menu button and shows whether it is open.',
          'Shortcuts are shown on desktop only (`Mod` = ⌘ on Apple, Ctrl elsewhere).',
          'Below 640 px the menu opens as a Bottom Sheet; a submenu becomes a second view with a back button.',
          'A menu to choose from (`selectionMode`) has items that are radio buttons or checkboxes of a menu. The chosen ones have a check at the end.',
        ],
      },
      styling: {
        classes: [
          ['medo-menu-popover', 'Surface around the menu.'],
          ['medo-menu', 'The list of items; `--lg` on mobile.'],
          ['medo-menu__section', 'A group with an optional header.'],
          ['medo-menu-item', 'One item; `--danger` for destructive actions.'],
          ['medo-menu-item__icon, __label, __shortcut, __chevron', 'Parts of an item.'],
          ['medo-menu-item__check', 'The check of a chosen item in a menu to choose from.'],
        ],
        states: ['data-focused', 'data-hovered', 'data-pressed', 'data-disabled', 'data-selected', 'data-has-submenu', 'data-open'],
      },
    },
    docs: {
      description: {
        component: 'Use a menu for a list of actions that opens from a trigger. Built on React Aria Menu; a popover on desktop, a Bottom Sheet on mobile.',
      },
    },
  },
  render: function Render(args) {
    const [confirm, setConfirm] = useState(false);
    return (
      <div style={file}>
        <FileText aria-hidden="true" style={{ inlineSize: 'var(--medo-size-icon-md)', blockSize: 'var(--medo-size-icon-md)', color: 'var(--medo-color-text-secondary)' }} />
        <div style={{ flex: 1, display: 'grid' }}>
          <span style={{ font: 'var(--medo-typography-label-md)' }}>Q3-Report.pdf</span>
          <span style={{ font: 'var(--medo-typography-caption)', color: 'var(--medo-color-text-secondary)' }}>PDF, 2.4 MB, edited 2 h ago</span>
        </div>
        <MenuTrigger>
          <MenuButton aria-label="More actions for Q3-Report.pdf" />
          <FileActions
            overlay={args.overlay}
            onAction={(key) => {
              args.onAction?.(key, {});
              if (key === 'delete') setConfirm(true);
            }}
          />
        </MenuTrigger>
        {/* “Delete…” – the ellipsis means a second step: an Alert dialog confirms. */}
        <AlertDialog isOpen={confirm} onOpenChange={setConfirm} title="Delete Q3-Report.pdf?" actionLabel="Delete">
          The file will be deleted for everyone in this workspace. This cannot be undone.
        </AlertDialog>
      </div>
    );
  },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Open the menu with the ••• button. The Actions panel shows the chosen item; “Delete…” opens an Alert dialog.' } } },
};

export const TextTrigger: Story = {
  name: 'Button as trigger',
  parameters: { docs: { description: { story: 'Any button can open a menu, e.g. a split or “More” button.' } } },
  render: () => (
    <MenuTrigger>
      <Button variant="secondary">Export</Button>
      <Menu overlay="popover">
        <MenuItem id="pdf" icon={<FileText />}>
          Export as PDF
        </MenuItem>
        <MenuItem id="csv" icon={<Download />}>
          Export as CSV
        </MenuItem>
      </Menu>
    </MenuTrigger>
  ),
};

function SortMenu() {
  const [sort, setSort] = useState<Key>('name');
  return (
    <MenuTrigger>
      <Button variant="secondary">Sort</Button>
      <Menu overlay="popover" selectionMode="single" disallowEmptySelection selectedKeys={[sort]} onSelectionChange={(keys) => keys !== 'all' && setSort([...keys][0])}>
        <MenuItem id="name" icon={<ArrowDownAZ />}>
          By name
        </MenuItem>
        <MenuItem id="date" icon={<CalendarArrowDown />}>
          By date
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

export const Choice: Story = {
  name: 'A menu to choose from',
  parameters: { docs: { description: { story: 'With `selectionMode` the items are a choice instead of actions, and the chosen one has a check. For a choice that has no room for a field, such as the order of a list or the theme of a site.' } } },
  render: () => <SortMenu />,
};

export const Mobile: Story = {
  name: 'On mobile',
  args: { overlay: 'sheet' },
  parameters: {
    docs: {
      description: {
        story:
          'Below 640 px (`overlay="auto"`) the menu opens as a Bottom Sheet: lg items (48 px), no shortcuts, the title names the object. ' +
          'Tapping an item runs it and closes the sheet; a submenu replaces the list with a back button. Forced here with `overlay="sheet"`.',
      },
    },
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: 'More actions for Q3-Report.pdf' });
    trigger.focus();
    // Enter opens the menu with focus on the first item; arrow keys move, Enter runs.
    await userEvent.keyboard('{Enter}');
    const body = within(document.body);
    const menu = await body.findByRole('menu');
    await waitFor(() => expect(within(menu).getByRole('menuitem', { name: /Rename/ })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith('duplicate', {});
    await waitFor(() => expect(body.queryByRole('menu')).toBeNull());
    // React Aria returns the focus one frame after the overlay is gone: wait for it.
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const SheetOpensFirstViewTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'The sheet starts with the first view',
  render: () => (
    <MenuTrigger>
      <Button variant="secondary">Actions</Button>
      <FileActions overlay="sheet" />
    </MenuTrigger>
  ),
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    await userEvent.click(await body.findByRole('menuitem', { name: /Move to/ }));
    await userEvent.click(await body.findByRole('menuitem', { name: 'Finance' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    await expect(await body.findByRole('menuitem', { name: /Rename/ })).toBeInTheDocument();
  },
};
