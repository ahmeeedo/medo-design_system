import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor, within } from 'storybook/test';
import { ChevronDown, Filter, Grip } from 'lucide-react';
import { Popover, PopoverTrigger, Toggletip } from './Popover';
import { Button } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { Link } from '../link/Link';
import { Stack } from '../layout/Layout';
import { Checkbox, CheckboxGroup } from '../checkbox/Checkbox';
import { TextField } from '../text-field/TextField';
import { interactionTest, row, semantic, slot } from '../story-helpers';

const text: React.CSSProperties = { margin: 0, color: 'var(--medo-color-text-secondary)' };
const form: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-fields)' };
const fieldRow: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 'var(--medo-space-1)', font: 'var(--medo-typography-label-md)' };

/** Filter example: applies live, no footer. */
function StatusFilter() {
  const [status, setStatus] = useState(['open', 'progress']);
  return (
    <CheckboxGroup label="Status" value={status} onChange={setStatus}>
      <Checkbox value="open">Open</Checkbox>
      <Checkbox value="progress">In progress</Checkbox>
      <Checkbox value="done">Done</Checkbox>
    </CheckboxGroup>
  );
}

/** Link form: changes must be confirmed – header + footer. */
function LinkForm({ close }: { close: () => void }) {
  return (
    <form
      id="link-form"
      style={form}
      onSubmit={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <TextField label="URL" type="url" placeholder="https://" isRequired />
      <TextField label="Text to display" placeholder="Link text" />
    </form>
  );
}

const meta = {
  title: 'Components/Overlays/Popover',
  component: Popover,
  tags: ['autodocs', 'status:beta'],
  args: { title: 'Filter', size: 'md', overlay: 'auto', primaryAction: 'none' as never, children: null, 'aria-label': 'Filter' },
  argTypes: {
    title: { control: 'text' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'fit', 'auto'] },
    overlay: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'], description: 'auto: popover on desktop, Bottom Sheet below 640 px.' },
    primaryAction: slot({ none: undefined, Apply: { label: 'Apply' } }),
    placement: { control: 'select', options: ['bottom start', 'bottom end', 'top start', 'top end', 'end', 'start'] },
    cancelLabel: { control: 'text', if: { arg: 'primaryAction', truthy: true } },
    'aria-label': semantic,
    closeLabel: semantic,
    children: { control: false },
  },
  parameters: {
    medo: {
      figma: '223:26',
      subtitle: 'A small floating panel with interactive content, anchored to its trigger. The page stays usable.',
      usage: {
        when: [
          'Extra content or a few controls next to a trigger: a filter, a share panel, details.',
          'A Toggletip: an info button with a short explanation and a link.',
        ],
        whenNot: ['Only a label on hover: use a Tooltip.', 'A list of actions: use a Menu.', 'Content that needs scrolling or many fields: use a Dialog.'],
        do: [
          'One topic per popover.',
          'Apply changes live; add a footer (`primaryAction`) only when they must be confirmed.',
          'Use `title` for titled content and forms.',
        ],
        dont: ['Open a popover on hover.', 'Put a popover inside a popover.', 'Show more than one at a time.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button “Filter” with the next element.', '“Filter, button, collapsed”. Some screen readers add “dialog”.'],
            ['Activate it.', '“Filter, dialog”. The focus is on the first checkbox: “Open, checkbox, checked”.'],
            ['Close it (Esc / scrub / Back).', 'The focus is back on “Filter, button, collapsed”.'],
            ['Set Overlay to “sheet” (`overlay`) and open it again.', '“Filter, dialog”. The focus is on the sheet; the first checkbox comes after the title.'],
          ],
        },
        keyboard: [
          ['Enter / Space', 'Opens the popover on the trigger.'],
          ['Tab', 'Moves through the content.'],
          ['Esc', 'Closes it; focus returns to the trigger.'],
        ],
        notes: [
          'The trigger is announced as expanded or collapsed.',
          'Focus moves into the popover when it opens: to the first field, else to the first button. Below 640 px, as a Bottom Sheet, it starts on the sheet itself.',
          'A click outside closes it; the page stays usable.',
          'Below 640 px it opens as a Bottom Sheet.',
        ],
      },
      styling: {
        classes: [
          ['medo-popover', 'The panel.'],
          ['medo-popover--{size}', '`sm` 240, `md` 320, `lg` 400, `fit` (content width, up to 400), `auto` (hugs the content, no padding).'],
          ['medo-popover__header, __title', 'Header with close button.'],
          ['medo-popover__body', 'Content; scrolls if needed.'],
          ['medo-popover__footer', 'Confirm buttons.'],
          ['medo-toggletip, __text', 'Info popover with text and link.'],
        ],
        states: ['data-entering', 'data-exiting', 'data-placement'],
      },
    },
    docs: {
      description: {
        component:
          'Use a popover for a small floating panel with interactive content, anchored to its trigger; the page stays usable. Built on React Aria Popover and Dialog. `Toggletip` adds a short explanation behind an info button.',
      },
    },
  },
  render: (args) => (
    <PopoverTrigger>
      <Button variant="secondary" startIcon={<Filter />} endIcon={<ChevronDown />}>
        Filter
      </Button>
      <Popover {...args}>{args.primaryAction ? (close) => <LinkForm close={close} /> : <StatusFilter />}</Popover>
    </PopoverTrigger>
  ),
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Open the popover to see the changes from the controls. With a main action the content becomes the link form.' } } },
};

export const Options: Story = {
  name: 'Header and footer',
  parameters: {
    docs: {
      description: { story: 'Body only: applies live. Header: content with a title. Header + footer: changes must be confirmed; the footer button submits the form.' },
    },
  },
  render: () => (
    <div style={row}>
      <PopoverTrigger>
        <Button variant="secondary" endIcon={<ChevronDown />}>
          Body only
        </Button>
        <Popover aria-label="Status filter">
          <StatusFilter />
        </Popover>
      </PopoverTrigger>
      <PopoverTrigger>
        <Button variant="secondary" endIcon={<ChevronDown />}>
          Header + body
        </Button>
        <Popover title="Filter">
          <StatusFilter />
        </Popover>
      </PopoverTrigger>
      <PopoverTrigger>
        <Button variant="secondary">Add link</Button>
        <Popover title="Add link" primaryAction={{ label: 'Insert', form: 'link-form' }}>
          {(close) => <LinkForm close={close} />}
        </Popover>
      </PopoverTrigger>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'md is the default. sm for a short note or a single field, lg for a richer card. The height follows the content up to the space available; then the body scrolls.',
      },
    },
  },
  render: () => (
    <div style={row}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <PopoverTrigger key={size}>
          <Button variant="secondary">Size {size}</Button>
          <Popover size={size} title={`Popover ${size}`}>
            <p style={text}>Content of a popover: text, a short form or a rich card such as a user profile.</p>
          </Popover>
        </PopoverTrigger>
      ))}
    </div>
  ),
};

function ResourcesPopover() {
  return (
    <PopoverTrigger>
      <IconButton variant="ghost" icon={<Grip />} aria-label="Resources" />
      <Popover size="fit" title="Resources" placement="bottom start">
        <Stack gap="content" align="start">
          {['Storybook', 'Figma library', 'GitHub', 'npm'].map((label) => (
            <Link key={label} href={`#${label}`} variant="standalone" external target="_blank">
              {label}
            </Link>
          ))}
        </Stack>
      </Popover>
    </PopoverTrigger>
  );
}

export const Fit: Story = {
  name: 'Size fit',
  parameters: {
    docs: {
      description: {
        story:
          '`size="fit"` is as wide as its content, with the padding of the other sizes, and never wider than lg (400). For a short list of links such as a resources menu: sm would leave empty space.',
      },
    },
  },
  render: () => <ResourcesPopover />,
};

export const FitTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: size fit',
  render: () => <ResourcesPopover />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Resources' }));
    const dialog = await within(document.body).findByRole('dialog', { name: 'Resources' });
    // Narrower than sm (240), as wide as the longest link plus padding.
    await waitFor(() => expect(dialog.closest('.medo-popover')!.getBoundingClientRect().width).toBeLessThan(240));
  },
};

export const ToggletipStory: Story = {
  name: 'Toggletip',
  parameters: {
    docs: {
      description: {
        story:
          'For a short explanation next to a label or value. The info button opens it on click, so it works with touch, keyboard and screen readers, unlike a tooltip. ' +
          'Its name names the topic (“About billing email”). Text plus an optional link. On mobile it stays a popover.',
      },
    },
  },
  render: () => (
    <span style={fieldRow}>
      Billing email
      <Toggletip aria-label="About billing email" link={{ label: 'Learn more', href: '#billing' }}>
        Invoices and payment reminders are sent to this address.
      </Toggletip>
    </span>
  ),
};

export const Mobile: Story = {
  name: 'On mobile',
  parameters: {
    docs: {
      description: {
        story:
          'Below 640 px (`overlay="auto"`) popovers open as Bottom Sheet: easier to reach with the thumb and with room for the keyboard. Forced here with `overlay="sheet"`.',
      },
    },
  },
  render: () => (
    <PopoverTrigger>
      <Button variant="secondary" startIcon={<Filter />}>
        Filter
      </Button>
      <Popover title="Filter" overlay="sheet">
        <StatusFilter />
      </Popover>
    </PopoverTrigger>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Filter' });
    await userEvent.click(trigger);
    const body = within(document.body);
    const dialog = await body.findByRole('dialog', { name: 'Filter' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(within(dialog).getByRole('checkbox', { name: 'Done' }));
    await expect(within(dialog).getByRole('checkbox', { name: 'Done' })).toBeChecked();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    // React Aria returns the focus one frame after the overlay is gone: wait for it.
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
