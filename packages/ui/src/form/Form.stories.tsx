import { useState } from 'react';
import { I18nProvider } from 'react-aria-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, waitFor, within } from 'storybook/test';
import { FieldErrors, Form, type FormProps } from './Form';
import { Alert } from '../alert/Alert';
import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { NumberField } from '../number-field/NumberField';
import { Option, Select } from '../select/Select';
import { TextField } from '../text-field/TextField';
import { ToastRegion, toast } from '../toast/Toast';
import { interactionTest } from '../story-helpers';

/**
 * A fake server: “taken@example.com” is registered, “Offline” as name loses the connection, invite code “OLD” has
 * expired (an error of the whole form). Everything else works after 300 ms.
 */
async function signUp(data: FormData) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  if (data.get('name') === 'Offline') throw new Error('Network');
  if (data.get('code') === 'OLD') throw new FieldErrors({}, 'This invite has expired. Ask the person who invited you for a new one.');
  if (data.get('email') === 'taken@example.com') throw new FieldErrors({ email: 'This email address is already registered. Sign in instead.' });
}

function SignUp() {
  const [done, setDone] = useState(false);
  if (done)
    return (
      <Alert tone="success" title="Account created" announce>
        We sent a confirmation link to your email address.
      </Alert>
    );
  return (
    <Form
      className="medo-stack medo-gap-fields"
      style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}
      onSave={async (data) => {
        await signUp(data);
        setDone(true);
      }}
    >
      {({ isPending }) => (
        <>
          <TextField label="Name" name="name" isRequired autoComplete="name" errorMessage="Enter your name." />
          <TextField label="Email" name="email" type="email" isRequired autoComplete="email" errorMessage="Enter a valid email address, e.g. name@example.com." />
          <TextField label="Invite code" name="code" description="From your invitation email." />
          <div>
            {/* A submit button is pending by itself while the form saves; the function is for the label. */}
            <Button type="submit">{isPending ? 'Creating account…' : 'Create account'}</Button>
          </div>
        </>
      )}
    </Form>
  );
}

const meta = {
  title: 'Components/Forms/Form',
  // The props table documents Form; the fields are written in the story.
  component: Form as React.ComponentType<Partial<FormProps>>,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:experimental'],
  parameters: {
    medo: {
      subtitle: 'React Aria Form with the error rules: errors at the field, the whole form’s errors above it, the input always kept.',
      usage: {
        when: ['Everything that people send: a sign-up, settings, a step of an order.'],
        whenNot: ['Filters and settings that work right away. They need no button.'],
        do: [
          'Show an error at its field, also when the server finds it.',
          'Show an error above the form only when it belongs to no field.',
          'Say in a Toast that saving failed, and offer Retry.',
          'Say in every message what to do: “Sign in instead”.',
          'Keep what people typed when saving fails.',
        ],
        dont: ['List all errors above the form.', 'Disable the button until everything is filled in.'],
      },
      a11y: {
        screenReader: {
          steps: [
            ['Go to the heading “Errors from the server”, then through the form.', '“Name, required”, “Email, required”, “Invite code” with “From your invitation email.”, then “Create account, button”.'],
            ['Activate “Create account” with empty fields.', 'The focus goes to “Name” with “Enter your name.”, and “2 fields need attention” is read.'],
            ['Fill in a name and “taken@example.com”, then activate “Create account”.', 'After saving: the focus goes to “Email” with “This email address is already registered. Sign in instead.”'],
            ['Use a valid email and the invite code “OLD”, then activate “Create account”.', 'A message above the fields takes the focus: “This invite has expired. Ask the person who invited you for a new one.”'],
          ],
        },
        keyboard: [['Enter', 'In a single-line field: submits the form.']],
        notes: [
          'On submit with errors the focus goes to the first invalid field; its message is read with it.',
          'Screen readers also hear how many fields need attention (“2 fields need attention”): a polite announcement, nothing visible.',
          'An error of the whole form takes the focus, so it is read first.',
          'When saving fails, the Toast is read and the focus stays on the button. F6 leads to Retry.',
          'A server message disappears once its field was changed and left.',
        ],
      },
      styling: {
        classes: [
          ['medo-form', 'The form. It has no layout of its own: space the fields with `medo-gap-fields`.'],
          ['medo-form__error', 'Holds the Alert for an error of the whole form.'],
        ],
        states: ['data-pending'],
      },
    },
    docs: {
      description: {
        component:
          'Use `Form` for every form that is submitted. Errors appear at the field, also those the server finds; problems of the whole form appear above it. Built on React Aria Form. Try it: “taken@example.com” is registered, “Offline” as name fails to save, invite code “OLD” has expired.',
      },
    },
  },
  render: () => <SignUp />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ServerErrors: Story = {
  name: 'Errors from the server',
};

export const SubmitButton: Story = {
  name: 'Submit button',
  parameters: {
    docs: {
      description: {
        story:
          'A Button with `type="submit"` follows its form: while `onSave` runs it shows the spinner and ignores a second press. This also works outside the form, when the button names it with `form` (the footer of a Dialog, a header bar). Set `isPending` only when the button should follow something else.',
      },
    },
  },
  render: () => (
    <div className="medo-stack medo-gap-content" style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      <Form id="workspace-form" className="medo-stack medo-gap-fields" onSave={() => new Promise((resolve) => setTimeout(resolve, 600))}>
        <TextField label="Workspace name" name="workspace" defaultValue="Design" />
        <div>
          <Button type="submit">Save changes</Button>
        </div>
      </Form>
      <div>
        <Button type="submit" form="workspace-form" variant="secondary">
          Save from outside
        </Button>
      </div>
    </div>
  ),
};

/** Every rule a field can break, without an errorMessage. */
function BuiltInMessages() {
  return (
    <Form className="medo-stack medo-gap-fields" style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }} onSave={() => {}}>
      <TextField label="Name" name="name" isRequired />
      <TextField label="Email" name="email" type="email" defaultValue="anna" />
      <TextField label="Website" name="website" type="url" defaultValue="example" />
      <TextField label="Password" name="password" type="password" minLength={12} />
      <TextField label="Invoice number" name="invoice" pattern="INV-[0-9]+" defaultValue="42" />
      <NumberField label="Budget" name="budget" minValue={100} defaultValue={50} commitBehavior="validate" formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} />
      <Select label="Role" name="role" isRequired>
        <Option id="member">Member</Option>
        <Option id="admin">Admin</Option>
      </Select>
      <Checkbox name="terms" isRequired>
        I accept the terms
      </Checkbox>
      <div>
        <Button type="submit">Send</Button>
      </div>
    </Form>
  );
}

export const BuiltInMessagesStory: Story = {
  name: 'Built-in messages',
  parameters: {
    docs: {
      description: {
        story:
          'Without an `errorMessage` a field says which of its rules is broken and what to do: required, email, web address, too short or too long, out of range, wrong format. The texts are part of the built-in texts (`validation`), in the language of the app and not of the browser. Press Send to see them.',
      },
    },
  },
  render: () => <BuiltInMessages />,
};

/** The error of the field before it moves the button away from under the pointer: the press counts all the same. */
export const MovedButtonTest: Story = {
  ...interactionTest,
  name: 'Moved button test',
  tags: ['!autodocs', '!locale-de'],
  play: async ({ canvas, userEvent }) => {
    const email = canvas.getByRole('textbox', { name: /Email/ });
    const button = canvas.getByRole('button', { name: 'Create account' });
    /** Presses in the middle of the button and releases at the same place, or `away` from it. */
    const press = async (away = 0) => {
      const box = button.getBoundingClientRect();
      const at = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2, button: 0, pointerType: 'mouse', pointerId: 1, detail: 1 };
      await fireEvent.pointerDown(button, at);
      await fireEvent.mouseDown(button, at);
      button.focus();
      await waitFor(() => expect(button.getBoundingClientRect().top).toBeGreaterThan(at.clientY));
      const end = { ...at, clientY: at.clientY + away };
      const under = document.elementFromPoint(end.clientX, end.clientY) ?? document.body;
      await fireEvent.pointerUp(under, end);
      await fireEvent.mouseUp(under, end);
      await new Promise((resolve) => setTimeout(resolve, 50));
    };
    let tries = 0;
    canvas.getByRole('textbox', { name: /Name/ }).addEventListener('invalid', () => tries++);

    await userEvent.type(email, 'anna');
    await press(-200);
    await expect(tries).toBe(0); // dragged off: no press

    await userEvent.clear(email);
    await userEvent.type(email, 'anna@example.com');
    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByText(/Enter a valid email address/)).toBeNull());
    await userEvent.clear(email);
    await userEvent.type(email, 'anna');
    await press();
    await expect(tries).toBe(1);
    await waitFor(() => expect(canvas.getByRole('textbox', { name: /Name/ })).toHaveFocus());
  },
};

/** Saving fails: a Toast with Retry, the input stays, and the next try closes the Toast. */
export const SaveFailedTest: Story = {
  ...interactionTest,
  name: 'Save failed test',
  tags: ['!autodocs', '!locale-de'],
  render: function Render() {
    const [tries, setTries] = useState(0);
    return (
      <>
        <Form
          className="medo-stack medo-gap-fields"
          onSave={async () => {
            setTries(tries + 1);
            if (tries === 0) throw new Error('Network');
          }}
        >
          <TextField label="Workspace name" name="workspace" defaultValue="Design" />
          <div>
            <Button type="submit">Save changes</Button>
          </div>
        </Form>
        <p>Tries: {tries}</p>
        <ToastRegion />
      </>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }));
    const message = 'Could not save. Your input is kept. Try again.';
    await waitFor(() => expect(body.getByText(message).closest('.medo-toast')).toBeInTheDocument());
    await expect(document.querySelector('.medo-form__error')).toBeNull();
    await expect(canvas.getByRole('textbox', { name: 'Workspace name' })).toHaveValue('Design');
    await userEvent.click(body.getByRole('button', { name: 'Retry' }));
    await expect(await canvas.findByText('Tries: 2')).toBeInTheDocument();
    await waitFor(() => expect(body.queryByText(message)).toBeNull());
    toast.clear();
  },
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Checks the English messages word for word – the German run covers the other story.
  tags: ['!autodocs', '!locale-de'],
  parameters: {
    // React Aria announces the end of a pending state with a node that points to the button by aria-labelledby. The
    // confirmation replaced the form meanwhile, so the node points nowhere for a few seconds – an artifact of the
    // announcer outside the component (as in the Dialog test).
    a11y: { config: { rules: [{ id: 'role-img-alt', enabled: false }] } },
  },
  play: async ({ canvas, userEvent }) => {
    const name = canvas.getByRole('textbox', { name: /Name/ });
    const email = canvas.getByRole('textbox', { name: /Email/ });
    const send = () => userEvent.click(canvas.getByRole('button', { name: 'Create account' }));
    const announcement = () => canvasElement().querySelector('[aria-live="polite"]')?.textContent ?? '';
    const canvasElement = () => name.closest('form')!;

    // 1. Empty: errors at the fields, focus on the first, screen readers hear the count.
    await send();
    await waitFor(() => expect(name).toHaveFocus());
    await expect(canvas.getByText('Enter your name.')).toBeInTheDocument();
    await waitFor(() => expect(announcement()).toMatch(/^2 fields need attention/));

    // 2. The server knows the email: its message at the field, the focus there, the input kept.
    await userEvent.type(name, 'Anna Müller');
    await userEvent.type(email, 'taken@example.com');
    await send();
    await expect(await canvas.findByText('This email address is already registered. Sign in instead.')).toBeInTheDocument();
    await waitFor(() => expect(email).toHaveFocus());
    await expect(name).toHaveValue('Anna Müller');
    await waitFor(() => expect(announcement()).toMatch(/^1 field needs attention/));
    // Changing the field and leaving it removes the server message.
    await userEvent.clear(email);
    await userEvent.type(email, 'anna@example.com');
    await userEvent.tab();
    await waitFor(() => expect(canvas.queryByText('This email address is already registered. Sign in instead.')).toBeNull());

    // 3. An error of the whole form: an Alert above the fields, focused.
    await userEvent.type(canvas.getByRole('textbox', { name: /Invite code/ }), 'OLD');
    await send();
    const expired = await canvas.findByText('This invite has expired. Ask the person who invited you for a new one.');
    await waitFor(() => expect(expired.closest('.medo-form__error')).toHaveFocus());

    // 4. Saving fails (network) in an app without a ToastRegion: “could not save” above the fields, the input stays.
    await userEvent.clear(canvas.getByRole('textbox', { name: /Invite code/ }));
    await userEvent.clear(name);
    await userEvent.type(name, 'Offline');
    await send();
    const failed = await canvas.findByText('Could not save. Your input is kept. Try again.');
    await waitFor(() => expect(failed.closest('.medo-form__error')).toHaveFocus());
    await expect(email).toHaveValue('anna@example.com');

    // 5. Works: confirmation.
    await userEvent.clear(name);
    await userEvent.type(name, 'Anna Müller');
    await send();
    await expect(await canvas.findByText('Account created')).toBeInTheDocument();
  },
};

export const SubmitButtonTest: Story = {
  ...interactionTest,
  ...SubmitButton,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: submit button',
  parameters: {
    // As in the interaction test above: the announcer of an earlier pending state can outlive its button.
    a11y: { config: { rules: [{ id: 'role-img-alt', enabled: false }] } },
  },
  play: async ({ canvas, userEvent }) => {
    const inside = canvas.getByRole('button', { name: /Save changes/ });
    const outside = canvas.getByRole('button', { name: /Save from outside/ });
    await expect(inside).not.toHaveAttribute('data-pending');
    await userEvent.click(inside);
    // Both belong to the form, so both show that it saves; neither got isPending.
    await waitFor(() => expect(inside).toHaveAttribute('data-pending'));
    await expect(outside).toHaveAttribute('data-pending');
    await expect(inside.querySelector('.medo-spinner')).not.toBeNull();
    await waitFor(() => expect(inside).not.toHaveAttribute('data-pending'), { timeout: 3000 });
    await waitFor(() => expect(outside).not.toHaveAttribute('data-pending'));
    // The button outside submits the same form.
    await userEvent.click(outside);
    await waitFor(() => expect(outside).toHaveAttribute('data-pending'));
    await waitFor(() => expect(outside).not.toHaveAttribute('data-pending'), { timeout: 3000 });
  },
};

export const BuiltInMessagesTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: built-in messages',
  parameters: {
    // As in the interaction test above: the announcer of an earlier pending state can outlive its button.
    a11y: { config: { rules: [{ id: 'role-img-alt', enabled: false }] } },
  },
  render: () => (
    <>
      <I18nProvider locale="en-US">
        <BuiltInMessages />
      </I18nProvider>
      <I18nProvider locale="de-DE">
        <Form onSave={() => {}}>
          <TextField label="Vorname" name="vorname" isRequired />
          <Button type="submit">Senden</Button>
        </Form>
      </I18nProvider>
    </>
  ),
  play: async ({ canvas, userEvent }) => {
    // Too short is left out: browsers apply minlength only to real typing, not to a test's.
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    for (const message of [
      'Fill in this field.',
      'Enter an email address like name@example.com.',
      'Enter a web address like https://example.com.',
      'Check the format of this entry.',
      'Enter €100 or more.',
      'Choose an option.',
      'Check this box to continue.',
    ]) {
      await expect(await canvas.findByText(message)).toBeInTheDocument();
    }
    // The language of the app, whatever the browser speaks.
    await userEvent.click(canvas.getByRole('button', { name: 'Senden' }));
    await expect(await canvas.findByText('Bitte dieses Feld ausfüllen.')).toBeInTheDocument();
  },
};
