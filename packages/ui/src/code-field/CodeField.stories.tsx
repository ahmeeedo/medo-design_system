import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { CodeField } from './CodeField';
import { Button } from '../button/Button';
import { FieldErrors, Form } from '../form/Form';
import { Example, Examples, StateGrid, afterPending, interactionTest, resizeViewport, stack } from '../story-helpers';

const onChange = fn();
const onComplete = fn();

/** Stands for your server: 4829 is the right code. */
const check = (code: string) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (code.startsWith('4829') ? resolve() : reject(new Error('This code is not right. Check it or get a new one.'))), 900));

const meta = {
  title: 'Components/Forms/Code Field',
  component: CodeField,
  tags: ['autodocs', 'status:beta'],
  args: {
    label: 'Code',
    description: 'We sent it to anna@example.com.',
    length: 4,
    variant: 'boxes',
    size: 'md',
    characters: 'digits',
    isMasked: false,
    grouped: false,
    autoSubmit: true,
    isDisabled: false,
    isInvalid: false,
    onChange,
    onComplete,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    length: { control: 'inline-radio', options: [4, 6, 8] },
    variant: { control: 'inline-radio', options: ['boxes', 'field', 'lines'] },
    size: { control: 'inline-radio', options: ['md', 'lg'] },
    characters: { control: 'inline-radio', options: ['digits', 'alphanumeric'] },
    grouped: { if: { arg: 'length', neq: 4 } },
    value: { control: false },
    defaultValue: { control: false },
    onChange: { control: false },
    onComplete: { control: false },
  },
  parameters: {
    medo: {
      figma: '818:1821',
      subtitle: 'A short code from an email, a text message or an app, with one place per character.',
      usage: {
        when: ['To confirm a sign-in, an email address or a phone number with a code that was sent.', 'For a PIN of a few digits.'],
        whenNot: [
          'For a password: use a Text Field with `type="password"`.',
          'For a longer code with a fixed form, such as a license key: use a Text Field.',
          'For a number people work out themselves, such as an amount: use a Number Field.',
        ],
        do: [
          'Say in the description below the field where the code was sent, and that it is checked as soon as it is complete.',
          'Offer a way to get a new code right below the field.',
          'Keep the button that sends the form, so people can try again when the check fails.',
          'Use two groups for six or eight characters when people read the code off another screen.',
        ],
        dont: ['Empty the field after a wrong code. People want to see what they typed.', 'Ask for more than eight characters this way.'],
      },
      a11y: {
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Code, edit” with “We sent it to anna@example.com. The code is checked as soon as it is complete.”'],
            ['Type 4, 8, 2, 9.', 'Each digit as it is typed. The field is one text field, not four.'],
            ['Go to the heading “When the code is complete” and type 4829 into its field.', '“Checking the code”, then “The code is right”.'],
            ['Type 1111 into the same field.', '“Checking the code”, then “This code is not right. Check it or get a new one.” The field is invalid.'],
          ],
        },
        keyboard: [
          ['Tab', 'Moves to the field. It is one stop, whatever the number of places.'],
          ['Characters', 'Fill the places from the start. Characters the field does not take are left out. On a place that is filled the new character replaces the old one.'],
          ['Left arrow, Right arrow', 'Move from place to place, to correct a character in the middle. A press on a place does the same.'],
          ['Home, End', 'Move to the first place, or behind the last character.'],
          ['Backspace', 'Removes the last character, or the one on the place people moved to.'],
          ['Paste', 'Fills all places at once. Spaces and dashes of the pasted code are left out.'],
        ],
        notes: [
          'The field is one text input. The places only draw its characters and are hidden from screen readers.',
          'A phone offers the code from a text message above the keys, and password managers can fill it (`autocomplete="one-time-code"`).',
          'Digits bring up the number keys of a phone.',
          'A field that sends its form by itself says so: screen readers hear “The code is checked as soon as it is complete.” with the field. Say it in the description too.',
          'While the code is checked, the field is read-only and a status says “Checking the code”. The result is announced the same way.',
          'A wrong code stays in the field. The message says what to do.',
          'On a phone the places are 48 px. A long code shares the width of the screen.',
        ],
      },
      styling: {
        classes: [
          ['medo-code-field', 'The field with label, places and helper text.'],
          ['medo-code-field--boxes, --lines, --field', 'The look: a box per character, a line per character, or one plain field.'],
          ['medo-code-field--md, medo-code-field--lg', 'Places of 40 or 48 px.'],
          ['medo-code-field__box', 'Holds the input and the places.'],
          ['medo-code-field__place', 'One place. `data-filled`, `data-active` and `data-caret` say what it shows.'],
          ['medo-code-field__status', 'What the check says: “Checking the code” or “The code is right”. The message of a wrong code stands here only for screen readers.'],
        ],
        states: ['data-invalid', 'data-disabled', 'data-readonly', 'data-checking'],
      },
    },
    docs: {
      description: {
        component:
          'A Code Field takes a short code, four characters by default, six or eight when set. It comes in three looks: boxes, one plain field, or lines. It is one text field in every look, so people can paste the code, a phone offers it from a text message, and screen readers hear one field. When the last character is entered, `onComplete` gets the code. Return a promise from it to check the code in the background: the field says that it checks, and sends its form when the code is right. Inside a `Form` without `onComplete` the complete code sends the form, and the save of the form is the check.',
      },
    },
  },
  render: (args) => <CodeField key={`${args.length}${args.characters}`} {...args} />,
} satisfies Meta<typeof CodeField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Looks: Story = {
  name: 'Three looks',
  parameters: { docs: { description: { story: 'Boxes show at a glance how long the code is. One field is the calm form for a dense form. Lines are light and suit a screen with much room.' } } },
  render: () => (
    <Examples>
      <Example label="Boxes">
        <CodeField label="Code" defaultValue="48" />
      </Example>
      <Example label="One field">
        <CodeField label="Code" variant="field" defaultValue="48" />
      </Example>
      <Example label="Lines">
        <CodeField label="Code" variant="lines" defaultValue="48" />
      </Example>
    </Examples>
  ),
};

export const Lengths: Story = {
  name: 'Length and groups',
  parameters: { docs: { description: { story: 'Four places by default; `length` sets six or eight. With `grouped` a longer code stands in two groups, which is easier to compare with a message.' } } },
  render: () => (
    <Examples>
      <Example label="Four places">
        <CodeField label="Code" defaultValue="4829" />
      </Example>
      <Example label="Six places">
        <CodeField label="Code" length={6} defaultValue="482915" />
      </Example>
      <Example label="Eight places">
        <CodeField label="Code" length={8} defaultValue="48291530" />
      </Example>
      <Example label="Three and three">
        <CodeField label="Code" length={6} grouped defaultValue="482915" />
      </Example>
      <Example label="Four and four, as lines">
        <CodeField label="Code" length={8} grouped variant="lines" defaultValue="48291530" />
      </Example>
    </Examples>
  ),
};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Two sizes, as the fields beside it: 40 and 48 px. On a phone the places are always 48 px.' } } },
  render: () => (
    <Examples>
      <Example label="Medium, 40 px">
        <CodeField label="Code" defaultValue="4829" />
      </Example>
      <Example label="Large, 48 px">
        <CodeField label="Code" size="lg" defaultValue="4829" />
      </Example>
    </Examples>
  ),
};

export const Characters: Story = {
  name: 'What people type',
  parameters: {
    docs: { description: { story: 'Digits are the usual case. With `characters="alphanumeric"` the field takes letters too and shows them in upper case. With `isMasked` it shows dots, for a PIN.' } },
  },
  render: () => (
    <Examples>
      <Example label="Digits">
        <CodeField label="Code" defaultValue="4829" />
      </Example>
      <Example label="Letters and digits">
        <CodeField label="Access code" characters="alphanumeric" defaultValue="K7M2" />
      </Example>
      <Example label="Hidden">
        <CodeField label="PIN" isMasked autoComplete="off" defaultValue="4829" />
      </Example>
    </Examples>
  ),
};

/** The field as plain HTML with the state attributes, as the component sets them. */
function drawn(look: 'boxes' | 'lines', state: { field?: Record<string, string>; code?: string; active?: number; status?: 'checking' | 'right'; error?: boolean }) {
  const code = state.code ?? '';
  const row: CSSProperties = { '--_length': 4 } as CSSProperties;
  return (
    <div className={`medo-field medo-code-field medo-code-field--${look} medo-code-field--md`} style={row} {...state.field}>
      <span className="medo-field__label">Code</span>
      <div className="medo-code-field__box">
        <span className="medo-code-field__places">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="medo-code-field__place"
              data-filled={i < code.length ? '' : undefined}
              data-active={state.active === i ? '' : undefined}
              data-caret={state.active === i && i === code.length ? '' : undefined}
            >
              {code[i]}
            </span>
          ))}
        </span>
      </div>
      {state.error && (
        <div className="medo-field__footer">
          <span className="medo-field__error">
            <span>This code is not right. Check it or get a new one.</span>
          </span>
        </div>
      )}
      <div className="medo-code-field__status">
        {state.status === 'checking' && <span>Checking the code</span>}
        {state.status === 'right' && <span className="medo-code-field__right">The code is right</span>}
      </div>
    </div>
  );
}

export const States: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The focus ring stands on the place that takes the next character. While the code is checked the places are locked, and a right code says so. An error marks all places and says what to do; the code stays.',
      },
    },
  },
  render: () => (
    <StateGrid
      states={(
        [
          ['Default', {}],
          ['Focus', { active: 0 }],
          ['While typing', { code: '48', active: 2 }],
          ['Checking', { code: '4829', field: { 'data-readonly': '', 'data-checking': '' }, status: 'checking' }],
          ['Right', { code: '4829', field: { 'data-readonly': '' }, status: 'right' }],
          ['Error', { code: '4829', field: { 'data-invalid': '' }, error: true }],
          ['Disabled', { field: { 'data-disabled': '' } }],
        ] as [string, Parameters<typeof drawn>[1]][]
      ).map(([label, state]) => [
        label,
        <>
          {drawn('boxes', state)}
          {drawn('lines', state)}
        </>,
      ])}
    />
  ),
};

export const Checking: Story = {
  name: 'When the code is complete',
  parameters: {
    docs: {
      description: {
        story:
          'Type 4829 for a right code, any other four digits for a wrong one. `onComplete` returns a promise: the field is locked and says that it checks. A right code is confirmed, and a field inside a form then sends the form. A wrong code stays with the message of the rejected promise.',
      },
      source: { code: `<CodeField label="Code" onComplete={(code) => checkOnTheServer(code)} />` },
    },
  },
  render: () => <CodeField label="Code" description="We check it as soon as it is complete." onComplete={check} />,
};

function SignIn({ onSave, autoSubmit }: { onSave: (code: string) => void; autoSubmit?: boolean }) {
  return (
    <Form
      style={{ ...stack, maxInlineSize: 'var(--medo-size-width-xl)' }}
      onSave={async (data) => {
        const code = String(data.get('code'));
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (code !== '482915') throw new FieldErrors({ code: 'This code is not right. Check it or get a new one.' });
        onSave(code);
      }}
    >
      <CodeField label="Code" name="code" length={6} grouped isRequired autoSubmit={autoSubmit} description="We sent it to anna@example.com. We check it as soon as it is complete." />
      <Button type="submit">Sign in</Button>
    </Form>
  );
}

const saved = fn();

export const InAForm: Story = {
  name: 'In a sign-in',
  parameters: {
    docs: {
      description: {
        story:
          'The second step of a sign-in. The right code is 482915. Inside a `Form` the complete code sends the form without a press, and the save of the form is the check: the button shows that it waits, and a wrong code comes back as the error of the field.',
      },
    },
  },
  render: () => <SignIn onSave={saved} />,
};

/* ---------- Tests ---------- */

const places = (root: Element) => [...root.querySelectorAll('.medo-code-field__place')];
const shown = (root: Element) => places(root).map((p) => p.textContent);

export const Test: Story = {
  ...interactionTest,
  name: 'Interaction test: typing',
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <CodeField label="Code" onChange={onChange} onComplete={onComplete} />
      <CodeField label="Access code" characters="alphanumeric" length={6} />
      <CodeField label="PIN" isMasked defaultValue="48" />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' }) as HTMLInputElement;
    const field = input.closest('.medo-code-field')!;
    onComplete.mockClear();

    await step('one text field with four places; the places are a drawing', async () => {
      await expect(places(field)).toHaveLength(4);
      await expect(field.querySelector('.medo-code-field__places')).toHaveAttribute('aria-hidden', 'true');
      await expect(input).toHaveAttribute('inputmode', 'numeric');
      await expect(input).toHaveAttribute('autocomplete', 'one-time-code');
      // Screen readers hear with the field that the code is sent by itself.
      await expect(input).toHaveAccessibleDescription('The code is checked as soon as it is complete.');
    });

    await step('a press on a place reaches the field, also on the dot of a hidden character', async () => {
      // The field lies over its places. A place that took the press itself would leave the field without the focus:
      // only the gaps between the places would work.
      const under = (el: Element) => {
        const { left, top, width, height } = el.getBoundingClientRect();
        return document.elementFromPoint(left + width / 2, top + height / 2);
      };
      for (const place of places(field)) await expect(under(place)).toBe(input);
      const pin = canvas.getByLabelText('PIN');
      for (const place of places(pin.closest('.medo-code-field')!)) await expect(under(place)).toBe(pin);
    });

    await step('digits fill the places from the start; the next place has the ring and the caret', async () => {
      await userEvent.click(input);
      await expect(places(field)[0]).toHaveAttribute('data-active');
      await expect(places(field)[0]).toHaveAttribute('data-caret');
      await userEvent.keyboard('4x8 ');
      // Letters and spaces are left out.
      await expect(input).toHaveValue('48');
      await expect(shown(field)).toEqual(['4', '8', '', '']);
      await expect(places(field)[2]).toHaveAttribute('data-active');
      await expect(places(field)[0]).not.toHaveAttribute('data-active');
      await expect(onChange).toHaveBeenLastCalledWith('48');
      await expect(onComplete).not.toHaveBeenCalled();
    });

    await step('the last character reports the code once; no more is taken', async () => {
      await userEvent.keyboard('29');
      await expect(onComplete).toHaveBeenCalledTimes(1);
      await expect(onComplete).toHaveBeenLastCalledWith('4829');
      await userEvent.keyboard('7');
      await expect(input).toHaveValue('4829');
      await expect(onComplete).toHaveBeenCalledTimes(1);
      // Complete: the ring stays on the last place, without a caret.
      await expect(places(field)[3]).toHaveAttribute('data-active');
      await expect(places(field)[3]).not.toHaveAttribute('data-caret');
      await userEvent.keyboard('{Backspace}');
      await expect(shown(field)).toEqual(['4', '8', '2', '']);
    });

    await step('a pasted code fills all places; its spaces and dashes are left out', async () => {
      await userEvent.clear(input);
      await userEvent.click(input);
      await userEvent.paste('73-51 ');
      await expect(input).toHaveValue('7351');
      await expect(onComplete).toHaveBeenLastCalledWith('7351');
    });

    await step('letters and digits are taken in upper case', async () => {
      const access = canvas.getByRole('textbox', { name: 'Access code' });
      await userEvent.type(access, 'k7-m2qx');
      await expect(access).toHaveValue('K7M2QX');
      await expect(access).toHaveAttribute('inputmode', 'text');
      await expect(places(access.closest('.medo-code-field')!)).toHaveLength(6);
    });

    await step('a hidden code is a password field and shows dots', async () => {
      const pin = canvas.getByLabelText('PIN');
      await expect(pin).toHaveAttribute('type', 'password');
      const drawnPlaces = places(pin.closest('.medo-code-field')!);
      await expect(drawnPlaces[0].querySelector('.medo-code-field__dot')).not.toBeNull();
      await expect(drawnPlaces[0]).toHaveTextContent('');
    });
  },
};

/** The press of a finger or a mouse on a place. The field lies over all of them, so it gets the press with its position. */
const pressOn = (user: { pointer: (input: { keys: string; target: Element; coords: { clientX: number; clientY: number } }[]) => Promise<unknown> }, input: Element, place: Element) => {
  const { left, top, width, height } = place.getBoundingClientRect();
  return user.pointer([{ keys: '[MouseLeft]', target: input, coords: { clientX: left + width / 2, clientY: top + height / 2 } }]);
};
const active = (root: Element) => places(root).findIndex((p) => p.hasAttribute('data-active'));

export const CorrectTest: Story = {
  ...interactionTest,
  name: 'Interaction test: correcting a character',
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <CodeField label="Boxes" length={6} onComplete={onComplete} />
      <CodeField label="Lines" variant="lines" length={6} characters="alphanumeric" onComplete={onComplete} />
      <CodeField label="One field" variant="field" length={6} onComplete={onComplete} />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    for (const name of ['Boxes', 'Lines']) {
      const input = canvas.getByRole('textbox', { name }) as HTMLInputElement;
      const field = input.closest('.medo-code-field')!;
      onComplete.mockClear();

      await step(`${name}: the arrow keys, Home and End move the ring over the places`, async () => {
        await userEvent.click(input);
        await userEvent.keyboard('1289');
        await expect(active(field)).toBe(4);
        await userEvent.keyboard('{ArrowLeft}');
        await waitFor(() => expect(active(field)).toBe(3));
        await userEvent.keyboard('{ArrowLeft}');
        await waitFor(() => expect(active(field)).toBe(2));
        await userEvent.keyboard('{Home}');
        await waitFor(() => expect(active(field)).toBe(0));
        await userEvent.keyboard('{ArrowLeft}');
        await expect(active(field)).toBe(0);
        await userEvent.keyboard('{ArrowRight}');
        await waitFor(() => expect(active(field)).toBe(1));
        await userEvent.keyboard('{End}');
        await waitFor(() => expect(active(field)).toBe(4));
      });

      await step(`${name}: a character typed on a filled place replaces it, and the ring goes on`, async () => {
        await userEvent.keyboard('{ArrowLeft}{ArrowLeft}3');
        await expect(input).toHaveValue('1239');
        await waitFor(() => expect(active(field)).toBe(3));
        await userEvent.keyboard('4');
        await expect(input).toHaveValue('1234');
        await waitFor(() => expect(active(field)).toBe(4));
        await userEvent.keyboard('57');
        await expect(input).toHaveValue('123457');
        await expect(onComplete).toHaveBeenLastCalledWith('123457');
      });

      await step(`${name}: a press on a place moves there, in a complete code too`, async () => {
        await pressOn(userEvent, input, places(field)[1]);
        await waitFor(() => expect(active(field)).toBe(1));
        await userEvent.keyboard('8');
        await expect(input).toHaveValue('183457');
        await expect(onComplete).toHaveBeenLastCalledWith('183457');
        await waitFor(() => expect(active(field)).toBe(2));
      });

      await step(`${name}: a character the field does not take changes nothing`, async () => {
        await userEvent.keyboard('-');
        await expect(input).toHaveValue('183457');
        await expect(active(field)).toBe(2);
      });

      await step(`${name}: a place that was deleted in the middle is filled again there`, async () => {
        await userEvent.keyboard('{Backspace}');
        await expect(input).toHaveValue('18457');
        // The caret stands before the character that moved up.
        await waitFor(() => expect(places(field)[2]).toHaveAttribute('data-caret'));
        await userEvent.keyboard('3');
        await expect(input).toHaveValue('183457');
      });

      await step(`${name}: a whole code that is pasted on one place replaces all`, async () => {
        await pressOn(userEvent, input, places(field)[3]);
        await userEvent.paste('90 80 70');
        await expect(input).toHaveValue('908070');
        await expect(onComplete).toHaveBeenLastCalledWith('908070');
      });
    }

    await step('one field moves its caret as any text field', async () => {
      const input = canvas.getByRole('textbox', { name: 'One field' }) as HTMLInputElement;
      await userEvent.click(input);
      await userEvent.keyboard('1239{ArrowLeft}{Backspace}5');
      await expect(input).toHaveValue('1259');
    });
  },
};

const checked = fn(check);

export const CheckTest: Story = {
  ...interactionTest,
  name: 'Interaction test: the check',
  tags: ['!autodocs'],
  render: () => <CodeField label="Code" onComplete={checked} />,
  play: async ({ canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' }) as HTMLInputElement;
    const field = input.closest('.medo-code-field')!;
    const status = canvas.getByRole('status');

    await step('while the code is checked the field is locked and says so', async () => {
      await userEvent.type(input, '4829');
      await waitFor(() => expect(status).toHaveTextContent('Checking the code'));
      await expect(input).toHaveAttribute('readonly');
      await expect(field).toHaveAttribute('data-checking');
      // No place shows a caret while the field is locked.
      await expect(field.querySelector('[data-caret], [data-active]')).toBeNull();
    });

    await step('a right code says so', async () => {
      await waitFor(() => expect(status).toHaveTextContent('The code is right'), { timeout: 3000 });
      await expect(input).not.toHaveAttribute('readonly');
      await expect(input).not.toHaveAttribute('aria-invalid');
    });

    await step('a wrong code stays, with the message of the check', async () => {
      await userEvent.clear(input);
      await expect(status).toBeEmptyDOMElement();
      await userEvent.type(input, '1111');
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'), { timeout: 3000 });
      await expect(input).toHaveAccessibleDescription(expect.stringContaining('This code is not right. Check it or get a new one.'));
      await expect(input).toHaveValue('1111');
      // The focus stays in the field, so the same status that said “Checking the code” says the message. It is shown
      // once, below the field.
      await expect(status).toHaveTextContent('This code is not right. Check it or get a new one.');
      await expect(status.getBoundingClientRect().height).toBeLessThanOrEqual(1);
      await waitFor(() => expect(field.querySelector('.medo-field__error')).toBeVisible());
      // The message goes with the next change.
      await userEvent.type(input, '{Backspace}');
      await waitFor(() => expect(input).not.toHaveAttribute('aria-invalid'));
      await expect(status).toBeEmptyDOMElement();
    });
  },
};

/** A check that says nothing when the code is wrong, so the field has to bring its own words. */
const silentCheck = (code: string) => new Promise<void>((resolve, reject) => setTimeout(() => (code === '4829' ? resolve() : reject()), 300));

export const GermanTest: Story = {
  ...interactionTest,
  name: 'Interaction test: German',
  tags: ['!autodocs'],
  render: () => (
    <I18nProvider locale="de-DE">
      <CodeField label="Bestätigungscode" onComplete={silentCheck} />
    </I18nProvider>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const input = canvas.getByRole('textbox', { name: 'Bestätigungscode' }) as HTMLInputElement;
    const status = canvas.getByRole('status');

    await step('screen readers hear in German that the code is checked by itself', async () => {
      await expect(input).toHaveAccessibleDescription(expect.stringContaining('Der Code wird geprüft, sobald er vollständig ist.'));
    });

    await step('the check and its result speak German', async () => {
      await userEvent.type(input, '4829');
      await waitFor(() => expect(status).toHaveTextContent('Code wird geprüft'));
      await waitFor(() => expect(status).toHaveTextContent('Der Code stimmt'), { timeout: 3000 });
    });

    await step('a wrong code without a message of the check gets the built-in one', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, '1111');
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'), { timeout: 3000 });
      await expect(input).toHaveAccessibleDescription(expect.stringContaining('Dieser Code stimmt nicht. Bitte prüfen oder einen neuen anfordern.'));
    });
  },
};

const sentLate = fn();

function Held() {
  const [code, setCode] = useState('');
  return (
    <form
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        sentLate();
      }}
    >
      <CodeField label="Code" value={code} onChange={setCode} onComplete={check} />
      <Button variant="secondary" onPress={() => setCode('')}>
        Start again
      </Button>
    </form>
  );
}

export const LateAnswerTest: Story = {
  ...interactionTest,
  name: 'Interaction test: a late answer',
  tags: ['!autodocs'],
  render: () => <Held />,
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    const status = canvas.getByRole('status');
    await userEvent.type(input, '4829');
    await waitFor(() => expect(status).toHaveTextContent('Checking the code'));
    // The app empties the field while the code is checked: the answer belongs to the old code and is dropped.
    await userEvent.click(canvas.getByRole('button', { name: 'Start again' }));
    await expect(input).toHaveValue('');
    await expect(status).toBeEmptyDOMElement();
    sentLate.mockClear();
    await new Promise((resolve) => setTimeout(resolve, 1200));
    await expect(status).toBeEmptyDOMElement();
    await expect(input).not.toHaveAttribute('readonly');
    // And the form is not sent for a code that is no longer there.
    await expect(sentLate).not.toHaveBeenCalled();
  },
};

export const FormTest: Story = {
  ...interactionTest,
  name: 'Interaction test: in a form',
  tags: ['!autodocs'],
  render: () => (
    <div style={stack}>
      <SignIn onSave={saved} />
      <SignIn onSave={saved} autoSubmit={false} />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const [input, manual] = canvas.getAllByRole('textbox', { name: /Code/ }) as HTMLInputElement[];
    const [button, manualButton] = canvas.getAllByRole('button', { name: /Sign in|Saving/ });
    saved.mockClear();

    await step('a code that is not complete is not sent and says what is missing', async () => {
      await userEvent.type(input, '482');
      await userEvent.click(button);
      await waitFor(() => expect(input).toHaveAttribute('aria-invalid', 'true'));
      await expect(input).toHaveAccessibleDescription(expect.stringContaining('Enter all 6 characters.'));
      await expect(saved).not.toHaveBeenCalled();
    });

    await step('a wrong code is sent by itself and comes back as the error of the field; the code stays', async () => {
      await userEvent.type(input, '000');
      // No press: the complete code sends the form, and the field is locked while the form saves.
      await waitFor(() => expect(input.closest('.medo-code-field')).toHaveAttribute('data-checking'));
      await waitFor(() => expect(input).toHaveAccessibleDescription(expect.stringContaining('This code is not right.')), { timeout: 3000 });
      await expect(input).toHaveValue('482000');
      // The focus was in the field all the time, so the status says the message of the server too.
      await expect(input.closest('.medo-code-field')!.querySelector('[role="status"]')).toHaveTextContent('This code is not right.');
      await expect(saved).not.toHaveBeenCalled();
    });

    await step('the right code sends the form without a press', async () => {
      await userEvent.clear(input);
      await userEvent.type(input, '482915');
      await waitFor(() => expect(saved).toHaveBeenLastCalledWith('482915'), { timeout: 3000 });
    });

    await step('with autoSubmit off the complete code waits for the button', async () => {
      saved.mockClear();
      await userEvent.type(manual, '482915');
      await new Promise((resolve) => setTimeout(resolve, 900));
      await expect(saved).not.toHaveBeenCalled();
      // The field then says nothing about sending by itself.
      await expect(manual).toHaveAccessibleDescription('We sent it to anna@example.com. We check it as soon as it is complete.');
      await userEvent.click(manualButton);
      await waitFor(() => expect(saved).toHaveBeenLastCalledWith('482915'), { timeout: 3000 });
    });
  },
};

export const LooksTest: Story = {
  ...interactionTest,
  name: 'Interaction test: looks and phone',
  tags: ['!autodocs'],
  // The story before leaves the announcer of its pending button in the page for a moment.
  parameters: afterPending,
  render: () => (
    <div style={stack}>
      <CodeField label="Boxes" length={8} grouped defaultValue="4829" />
      <CodeField label="Lines" variant="lines" />
      <CodeField label="Short" variant="field" />
      <CodeField label="Long" variant="field" length={8} />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const boxes = canvas.getByLabelText('Boxes').closest('.medo-code-field')!;
    const lines = canvas.getByLabelText('Lines').closest('.medo-code-field')!;
    const width = (el: Element) => el.getBoundingClientRect().width;

    await step('boxes have an edge all around, lines only below; two groups stand further apart', async () => {
      const box = getComputedStyle(places(boxes)[0]);
      const line = getComputedStyle(places(lines)[0]);
      await expect(box.borderTopWidth).not.toBe('0px');
      await expect(line.borderTopWidth).toBe('0px');
      await expect(line.borderBottomWidth).not.toBe('0px');
      const [a, b, , d, e] = places(boxes).map((p) => p.getBoundingClientRect());
      await expect(e.left - d.right).toBeGreaterThan(b.left - a.right);
    });

    await step('a press on a line reaches the field as well', async () => {
      const input = canvas.getByLabelText('Lines');
      for (const place of places(lines)) {
        const { left, top, width, height } = place.getBoundingClientRect();
        await expect(document.elementFromPoint(left + width / 2, top + height / 2)).toBe(input);
      }
    });

    await step('one field is a plain input without places, as wide as its code needs', async () => {
      const short = canvas.getByLabelText('Short');
      const long = canvas.getByLabelText('Long');
      await expect(short.closest('.medo-code-field')!.querySelector('.medo-code-field__places')).toBeNull();
      await expect(getComputedStyle(short).opacity).toBe('1');
      await expect(width(long.closest('.medo-input')!)).toBeGreaterThan(width(short.closest('.medo-input')!));
      await userEvent.type(long, '48 29-15 30 7');
      await expect(long).toHaveValue('48291530');
    });

    await step('on a phone the places are 48 px high, and a long code shares the width without sideways scrolling', async () => {
      try {
        if (!(await resizeViewport(320))) return;
        const all = places(boxes).map((p) => p.getBoundingClientRect());
        await expect(Math.round(all[0].height)).toBe(48);
        await expect(all[0].width).toBeLessThan(48);
        await expect(all[7].right).toBeLessThanOrEqual(320);
        await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
        // A short code keeps places of 48 px.
        await expect(Math.round(places(lines)[0].getBoundingClientRect().width)).toBe(48);
      } finally {
        await resizeViewport(1200);
      }
    });
  },
};

export const ResetTest: Story = {
  ...interactionTest,
  name: 'Interaction test: reset',
  tags: ['!autodocs'],
  parameters: afterPending,
  render: () => (
    <form
      style={stack}
      onSubmit={(event) => {
        event.preventDefault();
        sentLate();
      }}
    >
      <CodeField label="Code" name="code" defaultValue="4829" onComplete={onComplete} />
      <Button type="reset" variant="secondary">
        Reset
      </Button>
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Code' });
    await userEvent.clear(input);
    await userEvent.type(input, '12');
    sentLate.mockClear();
    onComplete.mockClear();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(input).toHaveValue('4829');
    // Nobody entered this code: it is not checked and its form is not sent.
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(onComplete).not.toHaveBeenCalled();
    await expect(sentLate).not.toHaveBeenCalled();
  },
};
