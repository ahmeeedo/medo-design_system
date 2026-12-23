import { useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { AlertDialog, type AlertDialogTone } from './AlertDialog';
import { DialogTrigger } from './Dialog';
import { Button } from '../button/Button';
import { interactionTest, row, semantic } from '../story-helpers';

/** Examples per tone. */
const examples: Record<AlertDialogTone, { trigger: string; title: string; text: string; action: string; cancel: string }> = {
  danger: {
    trigger: 'Delete file',
    title: 'Delete Q3-Report.pdf?',
    text: 'The file will be deleted for everyone in this workspace. This cannot be undone.',
    action: 'Delete',
    cancel: 'Cancel',
  },
  warning: {
    trigger: 'Leave form',
    title: 'Discard changes?',
    text: 'Your changes to “Invite member” will be lost.',
    action: 'Discard',
    cancel: 'Keep editing',
  },
  info: {
    trigger: 'Session timeout',
    title: 'Stay signed in?',
    text: 'You will be signed out in 2 minutes because you have been inactive.',
    action: 'Stay signed in',
    cancel: 'Sign out',
  },
};

const meta = {
  title: 'Components/Overlays/Alert Dialog',
  component: AlertDialog,
  tags: ['autodocs', 'status:beta'],
  args: {
    tone: 'danger',
    title: examples.danger.title,
    children: examples.danger.text,
    actionLabel: examples.danger.action,
    cancelLabel: examples.danger.cancel,
    onAction: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    tone: { control: 'inline-radio', options: ['danger', 'warning', 'info'] },
    title: { control: 'text' },
    children: { control: 'text', description: 'The consequence.' },
    actionLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    onAction: { control: false },
    errorMessage: { control: false },
    isOpen: { control: false },
    onOpenChange: { control: false },
    className: semantic,
  },
  parameters: {
    medo: {
      figma: '202:340',
      subtitle: 'A decision that needs an answer before the user can go on.',
      usage: {
        when: ['Confirm a destructive or irreversible action: delete, leave without saving.', 'A warning that needs a decision before the user can go on.'],
        whenNot: [
          'A task with fields: use a Dialog.',
          'Information without a decision: use an Alert or a Toast.',
          'An action that can be undone: do it and offer Undo in a Toast.',
        ],
        do: [
          'Ask a question in the title: “Delete Q3-Report.pdf?”.',
          'Name the consequence in the description.',
          'Name the action button with the verb: “Delete”, not “OK”.',
          'Use `tone="danger"` only for destructive actions.',
        ],
        dont: ['Use it for routine confirmations; people stop reading them.', 'Add a close button: the user decides with the buttons.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (Guides / Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the button “Delete file” and activate it.', '“Delete Q3-Report.pdf?”, “alert dialog” or “dialog”, then the text of the consequences.'],
            ['Where is the focus?', 'On “Cancel, button”, the safe choice.'],
            ['Move to the previous and next element until you leave the dialog.', 'You never leave it: only the title, the text, Cancel and Delete. The page behind is not read.'],
            ['Close the dialog (Cancel, or Esc / scrub / Back).', 'The focus is back on “Delete file, button”.'],
          ],
        },
        keyboard: [
          ['Tab / Shift + Tab', 'Moves between the buttons. The focus stays inside.'],
          ['Esc', 'Cancels.'],
          ['Enter / Space', 'Runs the focused button.'],
        ],
        notes: [
          'Role `alertdialog`: title and description are read when it opens.',
          'Focus starts on Cancel, so an accidental Enter never deletes, and returns to the trigger.',
          'A click on the scrim never closes it.',
          'The icon shows the tone and is hidden from screen readers.',
          'When the action fails, the dialog stays open and the error is announced at once (`role="alert"`). The focus stays on the action, so Enter tries again.',
        ],
      },
      styling: {
        classes: [
          ['medo-dialog medo-alert-dialog', 'The window.'],
          ['medo-alert-dialog--{tone}', '`danger`, `warning` or `info`.'],
          ['medo-alert-dialog__icon', 'Tone icon.'],
          ['medo-alert-dialog__title, __description', 'Question and consequence.'],
          ['medo-alert-dialog__error', 'What failed, when the promise of `onAction` rejects.'],
          ['medo-button-group', 'Cancel and action; stacked below 640 px.'],
        ],
        states: ['data-entering', 'data-exiting'],
      },
    },
    docs: {
      description: {
        component:
          'Use an alert dialog for a decision that needs an answer before the user can go on, like confirming a deletion. Built on React Aria Modal and Dialog with role `alertdialog`.',
      },
    },
  },
  render: (args) => (
    <DialogTrigger>
      <Button variant={args.tone === 'danger' ? 'danger' : 'secondary'}>{examples[args.tone ?? 'danger'].trigger}</Button>
      <AlertDialog {...args} />
    </DialogTrigger>
  ),
} satisfies Meta<typeof AlertDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Open the Alert dialog to see the changes from the controls. The Actions panel shows the action.' } } },
};

export const Tones: Story = {
  parameters: { docs: { description: { story: 'Danger: irreversible or destructive. Warning: risk of data loss. Info: must be acknowledged.' } } },
  render: () => (
    <div style={row}>
      {(Object.keys(examples) as AlertDialogTone[]).map((tone) => {
        const e = examples[tone];
        return (
          <DialogTrigger key={tone}>
            <Button variant="secondary">{e.trigger}</Button>
            <AlertDialog tone={tone} title={e.title} actionLabel={e.action} cancelLabel={e.cancel}>
              {e.text}
            </AlertDialog>
          </DialogTrigger>
        );
      })}
    </div>
  ),
};

export const Pending: Story = {
  name: 'Pending',
  parameters: { docs: { description: { story: 'When `onAction` returns a promise, the action shows the pending state; the dialog closes when it resolves.' } } },
  render: () => (
    <DialogTrigger>
      <Button variant="danger">Delete file</Button>
      <AlertDialog title={examples.danger.title} actionLabel="Delete" onAction={() => new Promise((resolve) => setTimeout(resolve, 1500))}>
        {examples.danger.text}
      </AlertDialog>
    </DialogTrigger>
  ),
};

export const Failed: Story = {
  name: 'Action failed',
  parameters: {
    docs: {
      description: {
        story:
          'When the promise of `onAction` rejects, the dialog stays open and says what failed: the message of the Error, `errorMessage`, or a built-in text. Here the deletion always fails.',
      },
    },
  },
  render: () => (
    <DialogTrigger>
      <Button variant="danger">Delete file</Button>
      <AlertDialog
        title={examples.danger.title}
        actionLabel="Delete"
        onAction={() => new Promise((_, reject) => setTimeout(() => reject(new Error('Anna Weber is editing the file. Try again later.')), 1000))}
      >
        {examples.danger.text}
      </AlertDialog>
    </DialogTrigger>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete file' });
    await userEvent.click(trigger);
    const dialog = await within(document.body).findByRole('alertdialog');
    // Focus starts on Cancel, so an accidental Enter never deletes.
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus());
    // Esc = Cancel: closes without the action, focus returns to the trigger.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(within(document.body).queryByRole('alertdialog')).toBeNull());
    await expect(args.onAction).not.toHaveBeenCalled();
    // React Aria returns the focus one frame after the overlay is gone: wait for it.
    await waitFor(() => expect(trigger).toHaveFocus());
    // The action button runs the action and closes.
    await userEvent.click(trigger);
    await userEvent.click(await within(document.body).findByRole('button', { name: 'Delete' }));
    await expect(args.onAction).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(within(document.body).queryByRole('alertdialog')).toBeNull());
  },
};

/** Fails twice (an Error with a message, then without one), then succeeds. */
function FailingDelete() {
  const tries = useRef(0);
  const onAction = () =>
    new Promise((resolve, reject) => {
      const n = ++tries.current;
      setTimeout(() => (n === 1 ? reject(new Error('Anna Weber is editing the file.')) : n === 2 ? reject('offline') : resolve(undefined)), 50);
    });
  return (
    <DialogTrigger>
      <Button variant="danger">Delete file</Button>
      <AlertDialog title={examples.danger.title} actionLabel="Delete" onAction={onAction}>
        {examples.danger.text}
      </AlertDialog>
    </DialogTrigger>
  );
}

export const FailedTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: action failed',
  parameters: {
    // React Aria announces the end of a pending state with a node in its live region that points to the button by
    // aria-labelledby. The dialog was closed meanwhile, so the node points nowhere for a few seconds – an artifact of
    // the announcer outside the component, not of the dialog (as in the Dialog test).
    a11y: { config: { rules: [{ id: 'role-img-alt', enabled: false }] } },
  },
  render: () => <FailingDelete />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    const trigger = canvas.getByRole('button', { name: 'Delete file' });
    await userEvent.click(trigger);
    const dialog = await body.findByRole('alertdialog');
    const action = within(dialog).getByRole('button', { name: 'Delete' });
    // 1. Rejected with an Error: its message is announced, the dialog stays open, the focus stays on the action.
    await userEvent.click(action);
    await expect(await within(dialog).findByRole('alert')).toHaveTextContent('Anna Weber is editing the file.');
    await expect(action).toHaveFocus();
    // 2. Rejected without a message: the built-in text. Enter tries again.
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(within(dialog).getByRole('alert')).toHaveTextContent('Could not complete the action. Try again.'));
    // Closed and opened again: no old error.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull());
    await userEvent.click(trigger);
    const again = await body.findByRole('alertdialog');
    await expect(within(again).queryByRole('alert')).toBeNull();
    // 3. Resolved: it closes.
    await userEvent.click(within(again).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(body.queryByRole('alertdialog')).toBeNull());
  },
};
