import { useActionState, useState } from 'react';
import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';
import { FieldErrors, Form, type FormProps } from './Form';
import { Alert } from '../alert/Alert';
import { Button } from '../button/Button';
import { Checkbox } from '../checkbox/Checkbox';
import { CodeField } from '../code-field/CodeField';
import { ColorField } from '../color-field/ColorField';
import { Combobox } from '../combobox/Combobox';
import { DateField, TimeField } from '../date-time/DateField';
import { DatePicker } from '../date-time/DatePicker';
import { NumberField } from '../number-field/NumberField';
import { Radio, RadioGroup } from '../radio/Radio';
import { RatingField } from '../rating/Rating';
import { Option, Select } from '../select/Select';
import { Switch } from '../switch/Switch';
import { TextField } from '../text-field/TextField';
import { ToastRegion, toast } from '../toast/Toast';
import { afterPending, interactionTest, resizeViewport } from '../story-helpers';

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
          'With an `action` instead of `onSave` the input stays too when it comes back with `validationErrors` or `formError`. A form that is sent before the page has its JavaScript is a new page: return the values from the action as well and give them to the fields as `defaultValue`.',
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

/** What the forms of the next test sent, and how the fake server answers. */
const server = { sent: [] as Record<string, unknown>[], answer: 'fail' as 'fail' | 'redirect' | 'ok' };
async function publish(data: FormData) {
  server.sent.push(Object.fromEntries(data));
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (server.answer === 'fail') throw new Error('Network');
  // What a server action of Next.js does after `redirect()`.
  if (server.answer === 'redirect') throw Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT;push;/orders/1;307;' });
}

function LeavingForm() {
  const [shown, setShown] = useState(true);
  return (
    <>
      <Button variant="secondary" onPress={() => setShown(!shown)}>
        Other page
      </Button>
      {shown && (
        <Form onSave={publish} className="medo-stack medo-gap-fields">
          <TextField name="title" label="Title" defaultValue="Report" />
          <Button type="submit" name="intent" value="draft" variant="secondary">
            Save draft
          </Button>
          <Button type="submit" name="intent" value="publish">
            Publish
          </Button>
        </Form>
      )}
      <ToastRegion />
    </>
  );
}

/** The form is gone when the save ends: the result is a Toast, and Retry sends the same input again. */
export const LeavingTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: leaving while it saves',
  parameters: afterPending,
  render: () => <LeavingForm />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    toast.clear();
    server.sent = [];
    server.answer = 'fail';
    const rejections = fn();
    const onRejection = (e: PromiseRejectionEvent) => {
      e.preventDefault();
      rejections((e.reason as { digest?: string }).digest);
    };
    window.addEventListener('unhandledrejection', onRejection);
    try {
      await userEvent.click(canvas.getByRole('button', { name: 'Publish' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Other page' }));
      const retry = await body.findByRole('button', { name: 'Retry' });
      server.answer = 'ok';
      await userEvent.click(retry);
      await waitFor(() => expect(server.sent).toHaveLength(2));
      // The pressed button is part of the data, the second time too.
      await expect(server.sent[1]).toEqual({ title: 'Report', intent: 'publish' });

      // A redirect is navigation: no error, and it goes on to the framework.
      server.answer = 'redirect';
      await userEvent.click(canvas.getByRole('button', { name: 'Other page' }));
      await userEvent.click(canvas.getByRole('button', { name: 'Save draft' }));
      await waitFor(() => expect(rejections).toHaveBeenCalledWith(expect.stringMatching(/^NEXT_REDIRECT/)));
      await waitFor(() => expect(canvas.getByRole('button', { name: 'Save draft' })).not.toHaveAttribute('data-pending'));
      await expect(body.queryByRole('button', { name: 'Retry' })).toBeNull();
      await expect(server.sent[2]).toEqual({ title: 'Report', intent: 'draft' });
    } finally {
      window.removeEventListener('unhandledrejection', onRejection);
      toast.clear();
    }
  },
};

/** A required Switch says why the form does not go on. */
export const RequiredSwitchTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: required switch',
  parameters: afterPending,
  render: () => (
    <Form onSave={fn()} className="medo-stack medo-gap-fields">
      <Switch name="terms" isRequired description="You can read them later.">
        Accept the terms
      </Switch>
      <Button type="submit">Send</Button>
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(canvas.getByText('Turn this on to continue.')).toBeVisible());
    await userEvent.click(canvas.getByRole('switch'));
    await waitFor(() => expect(canvas.queryByText('Turn this on to continue.')).toBeNull());
  },
};

const COUNTRIES = [
  { id: 'de', name: 'Germany' },
  { id: 'fr', name: 'France' },
  { id: 'es', name: 'Spain' },
  { id: 'it', name: 'Italy' },
];
const countries = COUNTRIES.map(({ id, name }) => (
  <Option key={id} id={id}>
    {name}
  </Option>
));

/** What the form shows is what it sends: before and after a reset. */
export const ResetTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: reset',
  parameters: afterPending,
  render: () => (
    <Form className="medo-stack medo-gap-fields" onSave={(data) => void server.sent.push({ all: [...data] })}>
      <TextField name="name" label="Name" defaultValue="Ada" />
      <Select name="country" label="Country" defaultValue="de">
        {countries}
      </Select>
      <Select name="visited" label="Visited" selectionMode="multiple" defaultValue={['fr', 'es']}>
        {countries}
      </Select>
      <Combobox name="next" label="Next" defaultValue="it">
        {countries}
      </Combobox>
      <Combobox name="wishes" label="Wishes" selectionMode="multiple" defaultValue={['de', 'it']}>
        {countries}
      </Combobox>
      <Combobox name="locked" label="Locked" defaultValue="de" isDisabled>
        {countries}
      </Combobox>
      <Button type="reset" variant="secondary">
        Reset
      </Button>
      <Button type="submit">Save</Button>
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    const expected = [
      ['name', 'Ada'],
      ['country', 'de'],
      ['visited', 'fr'],
      ['visited', 'es'],
      ['next', 'it'],
      ['wishes', 'de'],
      ['wishes', 'it'],
    ];
    const save = async () => {
      server.sent = [];
      await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
      await waitFor(() => expect(server.sent).toHaveLength(1));
      return server.sent[0].all;
    };
    try {
      for (const width of [1200, 390]) {
        const resized = await resizeViewport(width);
        if (width !== 1200 && !resized) return;
        await expect(await save()).toEqual(expected);
        await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
        await new Promise((resolve) => setTimeout(resolve, 50));
        await expect(await save()).toEqual(expected);
      }
    } finally {
      await resizeViewport(1200);
    }
  },
};

/** The picker of the phone follows the rules of the field: a message of the server goes with a new choice. */
export const PhonePickerTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: picker of the phone',
  parameters: afterPending,
  render: () => (
    <Form
      className="medo-stack medo-gap-fields"
      onSave={async (data) => {
        server.sent.push(Object.fromEntries(data));
        if (data.get('country') === 'fr') throw new FieldErrors({ country: 'We do not deliver to France yet.' });
      }}
    >
      <TextField name="email" label="Email" isRequired />
      <Select name="country" label="Country" overlay="native" isRequired>
        {countries}
      </Select>
      <Button type="submit">Send</Button>
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    server.sent = [];
    const send = canvas.getByRole('button', { name: 'Send' });
    const country = canvas.getByRole('combobox', { name: 'Country' });
    await userEvent.click(send);
    // The first field of the form, not the picker.
    await waitFor(() => expect(canvas.getByRole('textbox', { name: 'Email' })).toHaveFocus());
    await userEvent.type(canvas.getByRole('textbox', { name: 'Email' }), 'ada@example.com');
    await userEvent.click(send);
    await waitFor(() => expect(country).toHaveFocus());
    await userEvent.selectOptions(country, 'fr');
    await userEvent.click(send);
    await waitFor(() => expect(canvas.getByText('We do not deliver to France yet.')).toBeVisible());
    await userEvent.selectOptions(country, 'de');
    await waitFor(() => expect(canvas.queryByText('We do not deliver to France yet.')).toBeNull());
    await userEvent.click(send);
    await waitFor(() => expect(server.sent.at(-1)).toEqual({ email: 'ada@example.com', country: 'de' }));
  },
};

/** Dates: no half date is sent, limits are named in the language of the app, and a message goes with a value that fits. */
export const DatesTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: dates',
  parameters: afterPending,
  render: () => (
    <I18nProvider locale="de-DE">
      <Form className="medo-stack medo-gap-fields" onSave={(data) => void server.sent.push(Object.fromEntries(data))}>
        <DatePicker name="due" label="Fällig" isRequired />
        <DatePicker label="Start" granularity="minute" minValue={new CalendarDateTime(2026, 3, 5, 14)} defaultValue={new CalendarDateTime(2026, 3, 5, 10)} />
        <DateField label="Geburtstag" minValue={new CalendarDate(1900, 1, 1)} defaultValue={new CalendarDate(1899, 5, 4)} />
        <TimeField label="Abholung" minValue={new Time(9)} defaultValue={new Time(8)} />
        <Combobox name="country" label="Land" isRequired>
          {countries}
        </Combobox>
        <Button type="submit">Speichern</Button>
      </Form>
    </I18nProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    server.sent = [];
    const save = canvas.getByRole('button', { name: 'Speichern' });
    await userEvent.click(save);
    for (const text of [
      'Bitte ein Datum ab dem 05.03.2026, 14:00 wählen.',
      'Bitte ein Datum ab dem 01.01.1900 wählen.',
      'Bitte eine Uhrzeit ab 09:00 wählen.',
      'Bitte eine Option wählen.',
    ])
      await waitFor(() => expect(canvas.getByText(text)).toBeVisible());

    // An option that fits clears the message at once, before the field is left.
    await userEvent.type(canvas.getByRole('combobox', { name: 'Land' }), 'Ger');
    await userEvent.click(await within(document.body).findByRole('option', { name: 'Germany' }));
    await waitFor(() => expect(canvas.queryByText('Bitte eine Option wählen.')).toBeNull());

    const parts = within(canvas.getByRole('group', { name: 'Fällig' })).getAllByRole('spinbutton');
    await userEvent.click(parts[0]);
    await userEvent.keyboard('05');
    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByText('Bitte alle Teile ausfüllen oder das Feld leeren.')).toBeVisible());
    await userEvent.click(parts[1]);
    await userEvent.keyboard('032026');
    await waitFor(() => expect(canvas.queryByText('Bitte alle Teile ausfüllen oder das Feld leeren.')).toBeNull());
    // An emptied part of a complete date is not sent as the date before.
    await userEvent.click(parts[0]);
    await userEvent.keyboard('{Backspace}{Backspace}');
    await userEvent.click(save);
    await waitFor(() => expect(canvas.getByText('Bitte alle Teile ausfüllen oder das Feld leeren.')).toBeVisible());
    await expect(server.sent).toEqual([]);
  },
};

interface ActionState {
  errors?: Record<string, string>;
  formError?: string;
  saved?: boolean;
}

/** A form with an action, as a server action of Next.js is used: the result comes back as state. */
function ActionForm() {
  const [state, action] = useActionState(async (before: ActionState, data: FormData): Promise<ActionState> => {
    server.sent.push(Object.fromEntries(data));
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (server.sent.length === 1) return { errors: { name: 'This name is taken.', plan: 'This plan is sold out.', stars: 'Choose fewer stars.' } };
    if (server.sent.length === 2) return { formError: 'The offer has expired.' };
    return { saved: true };
  }, {});
  return (
    <Form action={action} validationErrors={state.errors} formError={state.formError} className="medo-stack medo-gap-fields">
      <TextField label="Name" name="name" />
      <RadioGroup label="Plan" name="plan" defaultValue="free">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
      <RatingField label="Rating" name="stars" />
      <Combobox label="City" name="city">
        {countries}
      </Combobox>
      <ColorField label="Color" name="color" />
      <CodeField label="Code" name="code" autoSubmit={false} />
      <Checkbox name="news" value="yes">
        News
      </Checkbox>
      <Button type="submit">Send</Button>
      <Button type="reset" variant="secondary">
        Reset
      </Button>
      {state.saved && <p>Saved</p>}
    </Form>
  );
}

/** React resets a form when its action ends, also when it ends with errors. Then what people typed has to stay. */
export const ActionTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: an action that comes back with errors',
  parameters: afterPending,
  render: () => <ActionForm />,
  play: async ({ canvas, userEvent, step }) => {
    server.sent = [];
    const send = canvas.getByRole('button', { name: 'Send' });
    const name = canvas.getByRole('textbox', { name: 'Name' });
    // lint-tokens-ignore: the value people enter, not a color of the UI.
    const filled = { name: 'Ada', plan: 'pro', stars: '4', city: 'de', color: '#7139BF', code: '4829', news: 'yes' };
    const values = () => Object.fromEntries(new FormData(name.closest('form')!));

    await userEvent.type(name, 'Ada');
    await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }));
    await userEvent.click(canvas.getByRole('radio', { name: '4 stars' }));
    await userEvent.type(canvas.getByRole('combobox', { name: 'City' }), 'Ger');
    await userEvent.click(await within(document.body).findByRole('option', { name: 'Germany' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Color' }), filled.color);
    await userEvent.type(canvas.getByRole('textbox', { name: 'Code' }), '4829');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'News' }));
    await expect(values()).toEqual(filled);

    await step('errors at the fields: every message shows, and everything that was entered stays', async () => {
      await userEvent.click(send);
      await waitFor(() => expect(server.sent).toEqual([filled]));
      for (const text of ['This name is taken.', 'This plan is sold out.', 'Choose fewer stars.']) await waitFor(() => expect(canvas.getByText(text)).toBeVisible());
      // Three fields, although the stars alone are five radio buttons.
      await waitFor(() => expect(canvas.getByText(/3 fields need attention/)).toBeInTheDocument());
      await expect(values()).toEqual(filled);
      await expect(name).toHaveValue('Ada');
      await expect(canvas.getByRole('radio', { name: '4 stars' })).toBeChecked();
    });

    await step('an error of the whole form: everything stays as well', async () => {
      // A message of the server goes with a new value, and then the form can be sent again.
      await userEvent.type(name, ' L');
      await userEvent.click(canvas.getByRole('radio', { name: 'Free' }));
      await userEvent.click(canvas.getByRole('radio', { name: '3 stars' }));
      await userEvent.click(send);
      await waitFor(() => expect(canvas.getByText('The offer has expired.')).toBeVisible());
      await expect(values()).toEqual({ ...filled, name: 'Ada L', plan: 'free', stars: '3' });
    });

    await step('without errors the form is empty again, as React does it', async () => {
      await userEvent.click(send);
      await waitFor(() => expect(canvas.getByText('Saved')).toBeVisible());
      await waitFor(() => expect(name).toHaveValue(''));
      await expect(values()).toEqual({ name: '', plan: 'free', city: '', color: '', code: '' });
    });

    await step('the button that resets the form still does', async () => {
      await userEvent.type(name, 'Grace');
      await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
      await waitFor(() => expect(name).toHaveValue(''));
    });
  },
};
