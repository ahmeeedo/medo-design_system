import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';
import { ToastRegion, toast, type ToastAction } from './Toast';
import { Button } from '../button/Button';
import { interactionTest, isOnTop, row, slot, transitionsEnded } from '../story-helpers';

// The page has no component of its own (toast() is a function): the descriptions are in the argTypes below.
interface ToastArgs {
  message: string;
  action?: ToastAction;
  persistent: boolean;
  onClose: () => void;
}

const onAction = fn();

const meta = {
  title: 'Components/Feedback/Toast',
  tags: ['autodocs', 'status:beta'],
  args: { message: 'Q3-Report.pdf deleted', action: 'Undo' as never, persistent: false, onClose: fn() },
  argTypes: {
    message: { control: 'text', description: 'The result in one line, max about 50 characters (“Q3-Report.pdf deleted”).' },
    action: {
      ...slot({
        none: undefined,
        Undo: { label: 'Undo', onAction },
        View: { label: 'View', onAction },
        Retry: { label: 'Retry', onAction },
      }),
      description: 'Max one action: “Undo”, “View” or “Retry”. With an action the toast stays 8 s instead of 5 s.',
    },
    persistent: { control: 'boolean', description: 'Errors (“Could not save”): stays until closed. Otherwise 5 s, with an action 8 s.' },
    onClose: { control: false, description: 'Called when the toast closes (timeout, close button, Esc or action).' },
  },
  parameters: {
    medo: {
      figma: '209:8367',
      subtitle: 'Short, temporary feedback after an action. It floats above the page and disappears on its own.',
      usage: {
        when: ['A short message after an action: saved, sent, deleted.', 'Undo for an action that is already done.', 'An action that failed, such as saving, with Retry.'],
        whenNot: [
          'A state that lasts, or something people must read: use an Alert.',
          'Errors in a form: show them at the fields.',
          'A question: use an Alert Dialog.',
        ],
        do: ['Write one short sentence that names the object.', 'Offer one action at most.', 'Let an error stay until people close it.'],
        dont: [
          'Say something important only in a Toast.',
          'Show one when a page opens.',
          'Add an icon or a color. That is what an Alert is for.',
        ],
      },
      a11y: {
        keyboard: [
          ['F6', 'Moves the focus into the toast region.'],
          ['Tab', 'Moves to the action and the close button.'],
          ['Esc', 'Closes the focused toast.'],
        ],
        notes: [
          'The region is a landmark; new toasts are announced.',
          'Timers pause on hover, on focus and while the window is hidden (WCAG 2.2.1).',
          '5 s, with an action 8 s; `persistent` stays until closed.',
          'Max 3 at a time. An error gives way only to another error.',
          'The same message is not shown twice, unless it has an action: each “Undo” belongs to its own result.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to “Show toast” and activate it.', '“Q3-Report.pdf deleted”, without moving the focus. The focus stays on the button.'],
            ['Within 8 seconds (activate the button again if the toast is gone), press F6 (NVDA) or move to the next element until you reach the toast (VoiceOver, TalkBack).', 'The notifications region, then the message, then “Undo, button”.'],
            ['Activate “Undo”.', 'The toast closes; the focus goes back to the button.'],
            ['Set Action to “Retry” and turn on Persistent (`persistent`). Activate “Show toast”.', 'The message, read without moving the focus.'],
            ['Wait 10 seconds, then move to the toast.', 'It is still there (a persistent toast stays until closed), with “Retry” and a close button.'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-toast-region', 'Region; bottom right on desktop, full width on mobile.'],
          ['medo-toast', 'One toast.'],
          ['medo-toast__content, __message', 'Message.'],
          ['medo-toast__button, __action, __close', 'Action and close button.'],
        ],
        states: ['data-hovered', 'data-pressed', 'data-focus-visible'],
      },
    },
    docs: {
      description: {
        component:
          'Use a toast for short, temporary feedback after an action. Render `<ToastRegion />` once at the root of your app, then call `toast(message, { action, persistent })` from anywhere.',
      },
    },
  },
  render: (args) => (
    <>
      <Button onPress={() => toast(args.message, { action: args.action, persistent: args.persistent, onClose: args.onClose })}>Show toast</Button>
      <ToastRegion />
    </>
  ),
} satisfies Meta<ToastArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Press the button to show the toast from the controls. The Actions panel shows the action and when the toast closes.' } } },
};

export const Examples: Story = {
  name: 'Typical messages',
  parameters: {
    docs: {
      description: {
        story:
          'Write the result, not the process. Result + Undo for reversible actions (prefer it to asking first), a short confirmation, a link to the result. ' +
          'Press several: max 3 are visible, older ones move up.',
      },
    },
  },
  render: () => (
    <>
      <div style={row}>
        <Button variant="secondary" onPress={() => toast('Q3-Report.pdf deleted', { action: { label: 'Undo', onAction } })}>
          Delete file
        </Button>
        <Button variant="secondary" onPress={() => toast('Changes saved')}>
          Save
        </Button>
        <Button variant="secondary" onPress={() => toast('3 members invited', { action: { label: 'View', onAction } })}>
          Invite members
        </Button>
        <Button variant="secondary" onPress={() => toast('Link copied')}>
          Copy link
        </Button>
      </div>
      <ToastRegion />
    </>
  ),
};

export const Error: Story = {
  name: 'Errors',
  parameters: {
    docs: {
      description: { story: 'An error stays until the user closes it and offers “Retry”. If the user must read it to continue, use an Alert or Alert dialog instead.' },
    },
  },
  render: () => (
    <>
      <Button variant="secondary" onPress={() => toast('Could not save changes', { persistent: true, action: { label: 'Retry', onAction } })}>
        Save (fails)
      </Button>
      <ToastRegion />
    </>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show toast' }));
    const body = within(document.body);
    await body.findByText('Q3-Report.pdf deleted');
    // The action closes the toast.
    await userEvent.click(body.getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(body.queryByText('Q3-Report.pdf deleted')).toBeNull());
    await expect(args.onClose).toHaveBeenCalled();
  },
};

export const StackTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: stack and position',
  play: async () => {
    toast.clear();
    const body = within(document.body);
    const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      const long = 'Invoice 2026-114 for the practice of Dr. Weber sent to the billing office';
      const first = toast('Changes saved');
      for (const message of ['Link copied', long]) {
        toast(message);
        await body.findByText(message);
      }
      // A fourth toast closes the oldest.
      toast('3 members invited');
      await body.findByText('3 members invited');
      await waitFor(() => expect(body.queryByText('Changes saved')).toBeNull());
      // Closing a key that is already gone changes nothing.
      toast.close(first);
      await frames();
      await expect(document.querySelectorAll('.medo-toast')).toHaveLength(3);

      // The region sits at the bottom of the viewport, not at the end of the document.
      const region = document.querySelector<HTMLElement>('.medo-toast-region')!;
      const bottom = region.getBoundingClientRect().bottom;
      await expect(bottom).toBeLessThan(window.innerHeight);
      await expect(bottom).toBeGreaterThan(window.innerHeight / 2);
      // All toasts share the width of the longest message, wider than the minimum (measured when they have arrived).
      await Promise.all([...document.querySelectorAll('.medo-toast')].map(transitionsEnded));
      const widths = [...document.querySelectorAll('.medo-toast')].map((el) => el.getBoundingClientRect().width);
      await expect(new Set(widths).size).toBe(1);
      await expect(widths[0]).toBeGreaterThan(parseFloat(getComputedStyle(document.querySelector('.medo-toast')!).minInlineSize));
      // --medo-toast-offset on :root lifts the region (an app with a bottom navigation).
      document.documentElement.style.setProperty('--medo-toast-offset', 'var(--medo-space-16)');
      await frames();
      await expect(region.getBoundingClientRect().bottom).toBeLessThan(bottom);
    } finally {
      document.documentElement.style.removeProperty('--medo-toast-offset');
      toast.clear();
    }
  },
};

/** The page stays usable while toasts come, move and go, and each result keeps its own action. */
export const PageStaysUsableTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: the page stays usable',
  play: async ({ canvas, userEvent }) => {
    toast.clear();
    const body = within(document.body);
    try {
      const button = canvas.getByRole('button', { name: 'Show toast' });
      const undo = [fn(), fn()];
      for (const onAction of undo) {
        toast('Invoice deleted', { action: { label: 'Undo', onAction } });
        await waitFor(() => expect(body.getAllByRole('button', { name: 'Undo' })).toHaveLength(undo.indexOf(onAction) + 1));
        await expect(isOnTop(button)).toBe(true);
        // The new one comes in under the older ones, which move out of its way.
        await waitFor(() => expect(isOnTop(body.getAllByRole('button', { name: 'Undo' })[0])).toBe(true), { timeout: 300 });
      }
      // Nothing moves away from the mouse: a toast that has arrived stays in its place when its button is hovered.
      const first = document.querySelector('.medo-toast')!;
      await transitionsEnded(first);
      await userEvent.hover(body.getAllByRole('button', { name: 'Undo' })[0]);
      await new Promise((resolve) => setTimeout(resolve, 50));
      await expect(first.getAnimations()).toHaveLength(0);
      // Newest first in the document.
      fireEvent.click(body.getAllByRole('button', { name: 'Undo' })[1]);
      await waitFor(() => expect(undo[0]).toHaveBeenCalledTimes(1));
      await expect(undo[1]).not.toHaveBeenCalled();
      await expect(isOnTop(button)).toBe(true);
      toast.clear();
      // An error stays when newer messages arrive.
      const onClose = fn();
      toast('Could not save', { persistent: true, onClose });
      for (const message of ['Link copied', 'Changes saved', '3 members invited']) toast(message);
      await body.findByText('3 members invited');
      await waitFor(() => expect(body.getByText('Could not save')).toBeVisible());
      await expect(onClose).not.toHaveBeenCalled();
      // The copy that fades out is gone in the end.
      toast.clear();
      await waitFor(() => expect(document.querySelector('.medo-toast')).toBeNull(), { timeout: 2000 });
    } finally {
      toast.clear();
    }
  },
};
