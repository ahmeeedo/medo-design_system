import type { Meta, StoryObj } from '@storybook/react-vite';
import { DialogTrigger } from 'react-aria-components';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';
import { BottomSheet } from './BottomSheet';
import { Button } from '../button/Button';
import { Checkbox, CheckboxGroup } from '../checkbox/Checkbox';
import { interactionTest, semantic } from '../story-helpers';

const text: React.CSSProperties = {
  margin: 0,
  padding: '0 var(--medo-space-4) var(--medo-space-4)',
  font: 'var(--medo-typography-body-md)',
  color: 'var(--medo-color-text-secondary)',
};

const meta = {
  title: 'Components/Overlays/Bottom Sheet',
  component: BottomSheet,
  tags: ['autodocs', 'status:beta'],
  args: { title: 'Share project', height: 'content', children: null, onOpenChange: fn() },
  argTypes: {
    title: { control: 'text' },
    height: { control: 'inline-radio', options: ['content', 'full'] },
    children: { control: false },
    footer: { control: false },
    onOpenChange: { control: false },
    isDismissable: { control: 'boolean', description: 'A tap on the scrim closes the sheet (default true).' },
    closeLabel: semantic,
    'aria-labelledby': semantic,
    'aria-describedby': semantic,
    isOpen: { control: false },
    defaultOpen: { control: false },
    isKeyboardDismissDisabled: { control: false },
  },
  parameters: {
    medo: {
      figma: '133:27',
      subtitle: 'A modal layer that slides up from the bottom on small screens.',
      usage: {
        when: ['A short choice or a few actions on a phone.', 'A Popover or a small Dialog on a phone.'],
        whenNot: [
          'Larger screens: use a Popover, a Menu or a Dialog.',
          'A long form: use a Dialog that fills the screen.',
          'The navigation of an app: use the bottom tab bar.',
        ],
        do: [
          'Hold one task per sheet, and name it in the title.',
          'Add a button at the bottom only when changes have to be confirmed.',
          'Use the full height when it has a search. The sheet then does not jump.',
        ],
        dont: ['Open a sheet from a sheet.', 'Offer only the swipe to close it.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button and activate it.', 'The title of the sheet with “dialog”. The focus is in the sheet.'],
            ['Move to the previous and next element until you leave the sheet.', 'You never leave it: only the title, the content and Close. The page behind is not read.'],
            ['Close the sheet (Close, or Esc / scrub / Back).', 'The focus is back on the button that opened it.'],
          ],
        },
        keyboard: [
          ['Tab / Shift + Tab', 'Moves through the sheet. The focus stays inside.'],
          ['Esc', 'Closes the sheet.'],
        ],
        notes: [
          'A modal dialog: the title names it, the page behind does not scroll and is hidden from screen readers.',
          'A text that describes the sheet is read after its name when you pass its id as `aria-describedby`.',
          'Closes by swiping down, a tap on the scrim, Esc or the close button (WCAG 2.5.7).',
          'Focus returns to the trigger when it closes.',
          'The footer respects the safe area of the device.',
        ],
      },
      styling: {
        classes: [
          ['medo-sheet-overlay', 'Scrim behind the sheet.'],
          ['medo-sheet', 'The sheet; `--full` for a fixed 90% height.'],
          ['medo-sheet__grab, __handle, __header, __title', 'Handle and header with close button.'],
          ['medo-sheet__content', 'Content; the part that scrolls.'],
          ['medo-sheet__footer', 'Sticky footer.'],
        ],
        states: ['data-entering', 'data-exiting', 'data-dragging'],
      },
    },
    docs: {
      description: {
        component: 'Use a bottom sheet for a short task on small screens. Built on React Aria Modal and Dialog; Select and Combobox open one automatically below 640 px.',
      },
    },
  },
  render: (args) => (
    <DialogTrigger>
      <Button>Open sheet</Button>
      <BottomSheet
        {...args}
        footer={(close) => (
          <Button size="lg" onPress={close}>
            Copy link
          </Button>
        )}
      >
        <p style={text}>Everyone with the link can view the project. You can turn this off at any time in the settings.</p>
      </BottomSheet>
    </DialogTrigger>
  ),
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Open the sheet to see the changes from the controls.' } } },
};

export const WithContent: Story = {
  name: 'Form content',
  parameters: { docs: { description: { story: 'The content scrolls when it is taller than the sheet; header and footer stay.' } } },
  render: () => (
    <DialogTrigger>
      <Button variant="secondary">Notifications</Button>
      <BottomSheet
        title="Notifications"
        footer={(close) => (
          <Button size="lg" onPress={close}>
            Save
          </Button>
        )}
      >
        <div style={{ padding: '0 var(--medo-space-4) var(--medo-space-4)' }}>
          <CheckboxGroup label="Send me" size="lg" defaultValue={['mentions']}>
            <Checkbox value="mentions">Mentions</Checkbox>
            <Checkbox value="comments">Comments on my projects</Checkbox>
            <Checkbox value="weekly" description="Every Monday at 9 am">
              Weekly summary
            </Checkbox>
          </CheckboxGroup>
        </div>
      </BottomSheet>
    </DialogTrigger>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Open sheet' });
    await userEvent.click(trigger);
    const body = within(document.body);
    const sheet = await body.findByRole('dialog', { name: 'Share project' });
    await waitFor(() => expect(sheet).toContainElement(document.activeElement as HTMLElement));
    // The close button and Esc close it; focus returns.
    await userEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    // React Aria returns the focus one frame after the overlay is gone: wait for it.
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const SwipeTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Swipe closes without a stop',
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Open sheet' }));
    await body.findByRole('dialog', { name: 'Share project' });
    const sheet = document.querySelector<HTMLElement>('.medo-sheet')!;
    await waitFor(() => expect(sheet.getAnimations()).toHaveLength(0));
    const grab = sheet.querySelector('.medo-sheet__grab')!;
    grab.setPointerCapture = () => {};
    const at = (type: string, y: number) => fireEvent(grab, new PointerEvent(type, { bubbles: true, pointerId: 7, clientX: 100, clientY: y }));
    const top = () => sheet.getBoundingClientRect().top;
    const start = top();
    // Too short: it springs back.
    at('pointerdown', 100);
    at('pointermove', 110);
    await expect(Math.round(top() - start)).toBe(10);
    await new Promise((resolve) => setTimeout(resolve, 60));
    at('pointerup', 110);
    await waitFor(() => expect(Math.round(top() - start)).toBe(0));
    // Far enough: from the finger it only goes down.
    at('pointerdown', 100);
    at('pointermove', 100 + sheet.offsetHeight / 2);
    const tops = [top()];
    at('pointerup', 100 + sheet.offsetHeight / 2);
    while (sheet.isConnected) {
      tops.push(top());
      await new Promise(requestAnimationFrame);
    }
    await expect(tops.slice(1, -1).every((value, i) => value >= tops[i] - 0.5)).toBe(true);
    await expect(body.queryByRole('dialog')).toBeNull();
  },
};
