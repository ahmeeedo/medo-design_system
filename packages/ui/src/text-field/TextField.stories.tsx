import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Eye, Mail, Search, X } from 'lucide-react';
import { I18nProvider } from 'react-aria-components';
import { InputAction, TextField } from './TextField';
import { interactionTest, slot, spokenPhrases, stack, StateGrid, tokenColor, transitionsEnded } from '../story-helpers';

/**
 * What a screen reader says for the fields in the screen reader test (Virtual Screen Reader). The password field has
 * no role here – there is no ARIA role for it; real screen readers say “password” or “secure text field”. So its label
 * and its help text (after the button) are read on their own as well.
 */
const TEXT_FIELD_PHRASES = [
  'textbox, Email, We only use it for the login.',
  'textbox, Name, required',
  'textbox, Postcode, 1234, Enter a postcode with 5 digits, e.g. 12345., invalid',
  'textbox, Customer number, K-1042, read only',
  'textbox, Company, med.o, disabled',
  'Password',
  'Password, At least 12 characters.',
  'button, Show password',
  'At least 12 characters.',
];

const meta = {
  title: 'Components/Forms/Text Field',
  component: TextField,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:beta'],
  args: {
    label: 'Email',
    placeholder: 'name@example.com',
    description: 'We only use it for the login.',
    size: 'md',
    isRequired: false,
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    errorMessage: 'Enter a valid email address.',
    leadingIcon: 'none',
    trailing: 'none',
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
    description: { control: 'text' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    leadingIcon: slot({ none: undefined, search: <Search />, mail: <Mail /> }),
    trailing: slot({ none: undefined, 'show password': <InputAction aria-label="Show password" icon={<Eye />} /> }),
  },
  parameters: {
    medo: {
      figma: '79:2',
      subtitle: 'Label, input and helper or error text as one unit.',
      usage: {
        when: ['Short text: names, emails, addresses.', 'Longer text, such as a message.'],
        whenNot: [
          'A choice from known values: use a Select or a Combobox.',
          'An amount with a format or limits: use a Number Field.',
          'Dates and times: use Date & Time.',
        ],
        do: [
          'Always show a label.',
          'Say how to fix an error, when people leave the field or send the form.',
          'Give people the keyboard that fits: digits for a postcode, the @ for an email.',
        ],
        dont: [
          'Use the placeholder as the label.',
          'Show an error while people are still typing.',
          'Stop people from copying and pasting.',
        ],
      },
      a11y: {
        keyboard: [
          ['Tab', 'Moves the focus to the field.'],
          ['Enter', 'Submits the surrounding form (single line).'],
        ],
        notes: [
          'Label, description and error text are linked to the input.',
          'An error disappears as soon as the input is valid; new errors show on blur or submit.',
          '`characterLimit` shows a counter and announces the remaining characters after a pause.',
          'On a phone the text is 16 px in every size, so the browser does not zoom into the field.',
        ],
        // Steps for the manual test; simple components are also tested automatically (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Email, edit text” (or text field), then “We only use it for the login.”'],
            ['Type “anna@example.com”, then move to the previous and next element.', 'The typed text is read back; nothing is announced twice.'],
            ['Turn on Required (`isRequired`), then go back to the field.', '“Email” and that it is required.'],
            ['Turn off Required and turn on Invalid (`isInvalid`). Go back to the field.', 'That it is invalid, then “Enter a valid email address.”'],
            ['Turn off Invalid and turn on Disabled (`isDisabled`). Go back to the field with the next element (not Tab).', 'The field with “unavailable”, “dimmed” or “disabled”. Tab skips it.'],
            ['Turn off Disabled and set Trailing to “show password” (`trailing`). Go to the field, then to the button after it.', 'The field, then “Show password, button”.'],
          ],
          // Checked on every change by the test ScreenReaderTest (Virtual Screen Reader).
          automated: TEXT_FIELD_PHRASES,
        },
      },
      styling: {
        classes: [
          ['medo-field', 'Wrapper with label, input and footer.'],
          ['medo-field__label, __footer, __description, __error', 'Label and helper texts.'],
          ['medo-input medo-input--{size}', 'The input frame; `sm`, `md`, `lg`. Hover and focus follow `:hover` and `:focus`, or `data-hovered` and `data-focused` on the frame.'],
          ['medo-input__control, __icon, __action', 'Input, leading icon, trailing action.'],
          ['medo-textarea', 'Multi-line field.'],
        ],
        states: ['data-hovered', 'data-focused', 'data-invalid', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component:
          'Label, input and helper or error text. ' +
          'Always a visible label (a placeholder is no label). On a phone every field is 48 px high with 16 px text, whatever the size. ' +
          'Built on React Aria `TextField`: label, description and error are connected for screen readers automatically.',
      },
    },
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Fields fill their container: keep the demos at a realistic form width. */
const narrow = [
  (Story: () => React.ReactElement) => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <Story />
    </div>
  ),
];

export const Playground: Story = { decorators: narrow };

export const Sizes: Story = {
  decorators: narrow,
  render: (args) => (
    <div style={stack}>
      <TextField {...args} multiline={false} size="sm" label="Small (32)" />
      <TextField {...args} size="md" label="Medium (40)" />
      <TextField {...args} size="lg" label="Large (48, mobile)" />
    </div>
  ),
};

export const States: Story = {
  decorators: narrow,
  render: (args) => (
    <div style={stack}>
      <TextField {...args} label="Default" />
      <TextField {...args} label="Required" isRequired />
      <TextField {...args} label="Invalid" defaultValue="name@" isInvalid errorMessage="Enter a valid email address, e.g. name@example.com." />
      <TextField {...args} label="Read-only" defaultValue="anna@example.com" isReadOnly />
      <TextField {...args} label="Disabled" defaultValue="anna@example.com" isDisabled />
    </div>
  ),
};

/** A plain HTML field with the classes and state attributes – the same CSS as the component. */
const plainField = (state: string, input: object = {}, attrs: object = {}) => (
  <div className="medo-field" style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
    <label className="medo-field__label">Email</label>
    <div className="medo-input medo-input--md" {...attrs}>
      <input className="medo-input__control" defaultValue="anna@example.com" aria-label={state} {...input} />
    </div>
  </div>
);

export const InteractiveStates: Story = {
  name: 'Interactive states',
  parameters: {
    docs: {
      description: {
        story:
          'Every state at a glance: a picture, rendered as plain HTML. Hover and focus follow the pointer and the focus; a preview or another framework sets `data-hovered` and `data-focused` on `medo-input`. To try the field, use the Playground.',
      },
    },
  },
  render: () => (
    <StateGrid
      states={[
        ['Default', plainField('Default')],
        ['Hover', plainField('Hover', {}, { 'data-hovered': '' })],
        ['Focus', plainField('Focus', {}, { 'data-focused': '' })],
        ['Invalid', plainField('Invalid', { 'aria-invalid': 'true' })],
        ['Read-only', plainField('Read-only', { readOnly: true })],
        ['Disabled', plainField('Disabled', { disabled: true })],
      ]}
    />
  ),
};

/** A password: the field brings the button that shows it. */
const PasswordField = () => <TextField label="Password" type="password" description="At least 12 characters." />;

export const IconsAndActions: Story = {
  decorators: narrow,
  name: 'Icons and actions',
  render: () => (
    <div style={stack}>
      <TextField label="Search" placeholder="Search projects" leadingIcon={<Search />} type="search" />
      <TextField label="Email" placeholder="name@example.com" leadingIcon={<Mail />} type="email" />
      <PasswordField />
    </div>
  ),
};

export const Textarea: Story = {
  decorators: narrow,
  render: () => (
    <div style={stack}>
      <TextField label="Message" multiline placeholder="e.g. goals, timeline, budget" description="Grows with the text up to 8 lines." characterLimit={200} />
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  decorators: narrow,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Email' });
    // Label and helper text are wired up for screen readers.
    await expect(input).toHaveAccessibleDescription('We only use it for the login.');
    await userEvent.type(input, 'name@example.com');
    await expect(input).toHaveValue('name@example.com');
  },
};

export const StatesTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: focus and hover over other states',
  decorators: narrow,
  render: () => (
    <div style={stack}>
      <TextField label="Customer number" defaultValue="K-1042" isReadOnly />
      <TextField label="Postcode" defaultValue="1234" isInvalid errorMessage="Enter a postcode with 5 digits, e.g. 12345." />
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const frame = (name: string) => canvas.getByRole('textbox', { name }).closest('.medo-input')!;
    const border = async (el: Element) => (await transitionsEnded(el), getComputedStyle(el).borderColor);
    // A focused read-only field shows the focus border, like any other focused field.
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Customer number' })).toHaveFocus();
    await expect(await border(frame('Customer number'))).toBe(tokenColor('--medo-color-focus-ring', canvasElement));
    // Hover does not replace the error border.
    await userEvent.hover(frame('Postcode'));
    await expect(await border(frame('Postcode'))).toBe(tokenColor('--medo-color-border-danger', canvasElement));
  },
};

// The password stories stand before the screen reader test: after the Virtual Screen Reader has run, typed keys no longer reach a field of the next story.
export const Password: Story = {
  decorators: narrow,
  parameters: {
    docs: {
      description: {
        story:
          'With `type="password"` the field hides the text as dots and brings a button that shows it. A second press hides it again, and so does sending the form. A hint says when Caps Lock is on. A new password shows its rule from the start, as help below the field.',
      },
    },
  },
  render: () => (
    <div style={stack}>
      <TextField label="Password" type="password" autoComplete="current-password" defaultValue="harbor-2026" />
      <TextField label="New password" type="password" autoComplete="new-password" description="At least 12 characters." />
    </div>
  ),
};

const sent = fn();

export const PasswordTest: Story = {
  ...interactionTest,
  name: 'Interaction test: password',
  // The texts of the button and the hint are asked for in English here; the German ones have their own field below.
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div style={stack}>
      <form
        style={stack}
        onSubmit={(event) => {
          event.preventDefault();
          sent(Object.fromEntries(new FormData(event.currentTarget)));
        }}
      >
        <TextField label="Password" name="password" type="password" autoComplete="current-password" />
        <TextField label="PIN" type="password" trailing={<InputAction aria-label="Clear" icon={<X />} />} />
        <TextField label="Email" type="email" />
        <button type="submit">Sign in</button>
      </form>
      <I18nProvider locale="de-DE">
        <div data-testid="german">
          <TextField label="Passwort" type="password" autoComplete="current-password" />
        </div>
      </I18nProvider>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const password = canvas.getByLabelText('Password') as HTMLInputElement;

    await step('a password is hidden, is not corrected or capitalized, and brings the button that shows it', async () => {
      await expect(password).toHaveAttribute('type', 'password');
      await expect(password).toHaveAttribute('spellcheck', 'false');
      await expect(password).toHaveAttribute('autocapitalize', 'none');
      await userEvent.type(password, 'harbor-2026');
      await expect(password).toHaveValue('harbor-2026');
      await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
      await expect(password).toHaveAttribute('type', 'text');
      await expect(password).toHaveValue('harbor-2026');
      // The name of the button says what the next press does.
      await userEvent.click(canvas.getByRole('button', { name: 'Hide password' }));
      await expect(password).toHaveAttribute('type', 'password');
      await expect(canvas.getByRole('button', { name: 'Show password' })).toBeInTheDocument();
    });

    await step('a shown password is hidden again when the form is sent', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
      await expect(password).toHaveAttribute('type', 'text');
      await userEvent.click(canvas.getByRole('button', { name: 'Sign in' }));
      await waitFor(() => expect(sent).toHaveBeenLastCalledWith(expect.objectContaining({ password: 'harbor-2026' })));
      await waitFor(() => expect(password).toHaveAttribute('type', 'password'));
    });

    await step('a hint says when Caps Lock is on, and goes when the field is left', async () => {
      await userEvent.click(password);
      await userEvent.keyboard('{CapsLock}a');
      await waitFor(() => expect(canvas.getAllByText('Caps Lock is on.').length).toBe(2));
      // Screen readers hear it from a region that is always in the page.
      await expect(canvas.getAllByText('Caps Lock is on.').some((el) => el.getAttribute('aria-live') === 'polite')).toBe(true);
      await userEvent.tab();
      await waitFor(() => expect(canvas.queryByText('Caps Lock is on.')).toBeNull());
      // Back in the field the next key shows it again; then the key is turned off.
      await userEvent.click(password);
      await userEvent.keyboard('a');
      await waitFor(() => expect(canvas.getAllByText('Caps Lock is on.').length).toBe(2));
      await userEvent.keyboard('{CapsLock}b');
      await waitFor(() => expect(canvas.queryByText('Caps Lock is on.')).toBeNull());
    });

    await step('an action of your own takes the place of the button, and other fields have none', async () => {
      await expect(canvas.getAllByRole('button', { name: /password/ })).toHaveLength(1);
      await expect(canvas.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
      await expect(canvas.getByLabelText('PIN')).toHaveAttribute('type', 'password');
    });

    await step('in German the button and the hint speak German', async () => {
      const german = within(canvas.getByTestId('german'));
      await userEvent.click(german.getByRole('button', { name: 'Passwort anzeigen' }));
      await expect(german.getByRole('button', { name: 'Passwort verbergen' })).toBeInTheDocument();
      await userEvent.click(german.getByLabelText('Passwort'));
      await userEvent.keyboard('{CapsLock}a');
      await waitFor(() => expect(german.getAllByText('Die Feststelltaste ist an.').length).toBe(2));
      await userEvent.keyboard('{CapsLock}');
    });
  },
};

export const ScreenReaderTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  render: () => (
    <div style={stack}>
      <TextField label="Email" description="We only use it for the login." />
      <TextField label="Name" isRequired />
      <TextField label="Postcode" defaultValue="1234" isInvalid errorMessage="Enter a postcode with 5 digits, e.g. 12345." />
      <TextField label="Customer number" defaultValue="K-1042" isReadOnly />
      <TextField label="Company" defaultValue="med.o" isDisabled />
      <PasswordField />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(await spokenPhrases(canvasElement)).toEqual(TEXT_FIELD_PHRASES);
  },
};

/** An empty field of a database is null, whatever the type says: an empty field, not an error. */
export const NullValueTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: value null',
  render: () => <TextField label="Company" value={null as unknown as string} characterLimit={80} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Company' })).toHaveValue('');
  },
};
