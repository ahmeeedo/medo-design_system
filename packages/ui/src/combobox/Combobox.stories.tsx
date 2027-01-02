import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useAsyncList, type Key } from 'react-aria-components';
import { expect, fn, waitFor, within, type UserEventObject } from 'storybook/test';
import { Search, User } from 'lucide-react';
import { Combobox } from './Combobox';
import { ListBoxSection, Option } from '../listbox/ListBox';
import { interactionTest, overlaysSettled, resizeViewport, slot, stack, tokenColor, transitionsEnded } from '../story-helpers';

type Person = { id: string; name: string; role: string };

const people: Person[] = [
  { id: 'mueller', name: 'Anna Müller', role: 'Design' },
  { id: 'lorenz', name: 'Ben Lorenz', role: 'Engineering' },
  { id: 'cetin', name: 'Can Çetin', role: 'Engineering' },
  { id: 'dietrich', name: 'Dana Dietrich', role: 'Research' },
  { id: 'eriksson', name: 'Erik Eriksson', role: 'Product' },
  { id: 'fischer', name: 'Fiona Fischer', role: 'Design' },
  { id: 'garcia', name: 'Gabriel García', role: 'Marketing' },
  { id: 'hansen', name: 'Hanna Hansen', role: 'Support' },
  { id: 'ilic', name: 'Ivan Ilić', role: 'Engineering' },
  { id: 'jensen', name: 'Julia Jensen', role: 'Sales' },
  { id: 'kaya', name: 'Kemal Kaya', role: 'Product' },
  { id: 'lehmann', name: 'Lea Lehmann', role: 'Design' },
];

const initialTags = ['Design', 'Code', 'Research', 'Marketing', 'Sales', 'Support'].map((name) => ({ id: name.toLowerCase(), name }));

const meta = {
  title: 'Components/Forms/Combobox',
  component: Combobox,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:beta'],
  args: {
    label: 'Assignee',
    description: 'Type a name, e.g. “mul”.',
    placeholder: 'Search…',
    size: 'md',
    selectionMode: 'single',
    leadingIcon: 'none',
    isRequired: false,
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    errorMessage: 'Choose a person.',
    onChange: fn(),
    children: null,
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    placeholder: { control: 'text', description: 'Hint while empty. Clear the value to see it.' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    leadingIcon: slot({ none: undefined, search: <Search />, user: <User /> }),
    children: { control: false },
    items: { control: false },
    defaultItems: { control: false },
    onChange: { control: false },
    isLoading: { control: false },
    noResultsMessage: { control: false },
    onCreate: { control: false },
    overlay: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'], description: 'auto: popover on desktop, Bottom Sheet with search below 640 px.' },
    commit: { control: 'inline-radio', options: ['live', 'onClose'], if: { arg: 'selectionMode', eq: 'multiple' } },
    onApply: { control: false },
    resultLabel: { control: false },
  },
  parameters: {
    medo: {
      figma: '125:2936',
      subtitle: 'A Select you can type into. Typing filters the list. For long lists, people, places or tags.',
      usage: {
        when: [
          'More than about ten options: countries, people, places.',
          'People know what to type.',
          'New values that people invent, such as tags.',
        ],
        whenNot: ['Fewer than ten options: use a Select.', 'Any text: use a Text Field.', 'A search on a website: use Search.'],
        do: [
          'Say in the description what people can type.',
          'Show that results are loading.',
          'Show the best matches first, and only a few.',
        ],
        dont: ['Open the list before people type or press.', 'Take a value that is not in the list, unless people may add new ones.'],
      },
      a11y: {
        keyboard: [
          ['Letters', 'Filter the list.'],
          ['Down arrow / Alt + Down arrow', 'Opens the list.'],
          ['Up arrow / Down arrow', 'Moves through the options while the focus stays in the field.'],
          ['Enter', 'Picks the highlighted option.'],
          ['Esc', 'Closes the list.'],
          ['Backspace', 'Multiple: removes the last tag when the field is empty.'],
        ],
        notes: [
          'Screen readers hear how many options are available while typing.',
          'Leaving without a selection restores the last valid value.',
          'The bold match is for the eye only; the option name is read as usual.',
          'While `isLoading`, the list is marked busy (`aria-busy`) and the loading row is announced as a status.',
          'Below 640 px the list opens in a Bottom Sheet with its own search field.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Assignee”, combo box (or edit text), the value “Anna Müller”, then the description “Type a name …”.'],
            ['Delete the text, then type “mul”. On the phone the field opens a sheet with its own search field: type there.', 'How many options are available, for example “2 options available”.'],
            ['Move down to the first option (arrow key; on the phone swipe right into the list).', 'The person’s name. The bold match is not read separately.'],
            ['Activate it.', 'The list closes; the field has the name as its value.'],
            ['Delete the text, type “xyz”.', '“No results for “xyz”” or that no options are available.'],
            ['Leave the field.', 'The last chosen name is back in the field.'],
            ['Turn on Invalid (`isInvalid`), then go back to the field.', 'That it is invalid, then “Choose a person.”'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-field medo-combobox', 'Wrapper with label and field.'],
          ['medo-input medo-combobox__field', 'The field (Input look).'],
          ['medo-combobox__input', 'The text input.'],
          ['medo-combobox__tags-row, __more', 'Tags of a multiple Combobox and “+N”.'],
          ['medo-combobox__toggle', 'Chevron button.'],
          ['medo-listbox, medo-option', 'The list (see Listbox).'],
        ],
        states: ['data-open', 'data-hovered', 'data-invalid', 'data-disabled'],
      },
    },
    docs: {
      description: {
        component: 'Use a combobox when people choose from a long list by typing. Built on React Aria ComboBox; typing filters the list, the match is bold.',
      },
    },
  },
  render: (args) => (
    <Combobox
      key={args.selectionMode}
      /* A value from the start, so clear button and tags are visible. */
      defaultValue={args.selectionMode === 'multiple' ? ['mueller', 'lorenz', 'cetin', 'dietrich'] : 'mueller'}
      {...args}
      defaultItems={people}
    >
      {(item) => {
        const person = item as Person;
        return (
          <Option id={person.id} description={person.role}>
            {person.name}
          </Option>
        );
      }}
    </Combobox>
  ),
  /* Fields fill their container: realistic form width; stories with parameters.width set their own. */
  decorators: [(Story, { parameters }) => <div style={{ maxInlineSize: parameters.width ?? 'var(--medo-size-width-xl)' }}>{Story()}</div>],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { docs: { description: { story: 'Same states as Select. Read-only shows the value without chevron and clear.' } } },
  render: () => (
    <div style={stack}>
      <Combobox label="Empty" defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="With value" defaultValue="fischer" defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Error" isInvalid errorMessage="Choose a person." defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Disabled" isDisabled defaultValue="fischer" defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Read-only" isReadOnly defaultValue="fischer" defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={stack}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Combobox key={size} label={`Size ${size}`} size={size} leadingIcon={<Search />} defaultItems={people}>
          {(item) => <Option id={item.id}>{item.name}</Option>}
        </Combobox>
      ))}
    </div>
  ),
};

export const Multiple: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Chosen values become tags, the caret sits after them; overflow as “+N”. The list stays open and uses checkboxes. ' +
          'Backspace in the empty input removes the last tag; Shift+Tab reaches the tags, Delete removes one.',
      },
    },
  },
  render: () => (
    <div style={stack}>
      <Combobox label="Reviewers" selectionMode="multiple" defaultValue={['mueller', 'lorenz']} defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Reviewers" size="lg" selectionMode="multiple" defaultValue={['mueller', 'lorenz', 'cetin', 'dietrich']} defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
    </div>
  ),
};

function CreatableDemo() {
  const [tags, setTags] = useState(initialTags);
  const [value, setValue] = useState<Key[]>(['design']);
  return (
    <Combobox
      label="Tags"
      description="Type a new tag and choose “Add …”."
      selectionMode="multiple"
      value={value}
      onChange={setValue}
      defaultItems={tags}
      onCreate={(text) => {
        const id = text.toLowerCase().replace(/\s+/g, '-');
        setTags((list) => (list.some((t) => t.id === id) ? list : [...list, { id, name: text }]));
        return id;
      }}
    >
      {(item) => <Option id={item.id}>{item.name}</Option>}
    </Combobox>
  );
}

export const Creatable: Story = {
  name: 'Create new values',
  parameters: {
    docs: { description: { story: 'Multi only, off by default: an “Add …” row appears for text without an exact match. Use it where new values make sense (tags).' } },
  },
  render: () => <CreatableDemo />,
};

/** Fake server: filters after 600 ms. */
const search = (text: string, signal: AbortSignal) =>
  new Promise<Person[]>((resolve, reject) => {
    const id = setTimeout(() => {
      const q = text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();
      resolve(
        people.filter((p) =>
          p.name
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '')
            .toLowerCase()
            .includes(q),
        ),
      );
    }, 600);
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

function ServerDemo() {
  const list = useAsyncList<Person>({
    async load({ signal, filterText = '' }) {
      // Search from 2 characters, 300 ms debounce.
      if (filterText.trim().length < 2) return { items: [] };
      await new Promise((r) => setTimeout(r, 300));
      if (signal.aborted) return { items: [] };
      return { items: await search(filterText, signal) };
    },
  });
  return (
    <Combobox
      label="Assignee"
      description="Server search from 2 characters."
      leadingIcon={<Search />}
      items={list.items}
      inputValue={list.filterText}
      onInputChange={list.setFilterText}
      isLoading={list.isLoading}
      noResultsMessage={(text) => (text.length < 2 ? 'Type at least 2 characters' : `No results for “${text}”`)}
    >
      {(item) => (
        <Option id={item.id} description={item.role}>
          {item.name}
        </Option>
      )}
    </Combobox>
  );
}

export const Server: Story = {
  name: 'Server search',
  parameters: {
    docs: {
      description: {
        story:
          'Data from a server: pass `items`, `inputValue`, `onInputChange` and `isLoading` (e.g. from React Aria useAsyncList). ' +
          'Start at 2 characters, 300 ms debounce, previous results stay while loading.',
      },
    },
  },
  render: () => <ServerDemo />,
};

export const Mobile: Story = {
  name: 'On mobile',
  parameters: {
    docs: {
      description: {
        story:
          'Below 640 px (`overlay="auto"`) the field opens a Bottom Sheet: search on top, fixed 90% height so it does not jump with the keyboard, options lg. ' +
          'Single closes on tap; multi has “Done” (or a result button with `commit="onClose"`). Forced here with `overlay="sheet"`.',
      },
    },
  },
  render: () => (
    <div style={stack}>
      <Combobox label="Assignee" overlay="sheet" defaultValue="mueller" defaultItems={people}>
        {(item) => (
          <Option id={item.id} description={item.role}>
            {item.name}
          </Option>
        )}
      </Combobox>
      <Combobox label="Reviewers" overlay="sheet" selectionMode="multiple" defaultValue={['mueller', 'lorenz', 'cetin']} defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  args: { defaultValue: null },
  play: async ({ canvas, userEvent, args }) => {
    const input = canvas.getByRole('combobox', { name: /Assignee/ });
    await userEvent.clear(input);
    // Typing filters the list (match anywhere); ↓ + Enter picks.
    await userEvent.type(input, 'fisch');
    const body = within(document.body);
    const list = await body.findByRole('listbox');
    await waitFor(() => expect(within(list).getAllByRole('option')).toHaveLength(1));
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(input).toHaveValue('Fiona Fischer');
    await expect(args.onChange).toHaveBeenLastCalledWith('fischer');
  },
};

export const LoadingTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: loading',
  // Server search while the next results load: the earlier results stay, the list is busy, a status row says so.
  render: () => (
    <div style={stack}>
      {(['popover', 'sheet'] as const).map((overlay) => (
        <Combobox key={overlay} label={overlay === 'popover' ? 'Assignee' : 'Reviewer'} overlay={overlay} items={people.slice(0, 2)} isLoading>
          {(item) => <Option id={item.id}>{item.name}</Option>}
        </Combobox>
      ))}
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    // The ellipsis of the language: none before it in English, a space in German.
    const loading = document.documentElement.lang === 'de' ? 'Wird geladen …' : 'Loading…';
    await userEvent.click(canvas.getByRole('combobox', { name: /Assignee/ }));
    await userEvent.keyboard('{ArrowDown}');
    let list = await body.findByRole('listbox');
    await expect(list).toHaveAttribute('aria-busy', 'true');
    await expect(within(list).getAllByRole('option')).toHaveLength(2);
    await expect(within(list.closest<HTMLElement>('.medo-listbox-popover')!).getByRole('status')).toHaveTextContent(loading);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());
    // The Bottom Sheet: the same.
    await userEvent.click(canvas.getByRole('button', { name: /Reviewer/ }));
    const sheet = await body.findByRole('dialog');
    list = within(sheet).getByRole('listbox');
    await expect(list).toHaveAttribute('aria-busy', 'true');
    await expect(within(sheet).getByRole('status')).toHaveTextContent(loading);
  },
};

/* ---------- Contract: the popover and the Bottom Sheet behave the same in a form ---------- */

function ContractForm({ overlay }: { overlay: 'popover' | 'sheet' }) {
  const [data, setData] = useState('');
  return (
    <form
      style={stack}
      onSubmit={(e) => {
        e.preventDefault();
        setData(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Combobox label="Assignee" name="assignee" isRequired errorMessage="Choose a person." defaultItems={people} defaultValue="mueller" overlay={overlay}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Reviewer" name="reviewer" isReadOnly defaultItems={people} defaultValue="lorenz" overlay={overlay}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Backup" name="backup" isRequired errorMessage="Choose a backup." defaultItems={people} overlay={overlay}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <div style={{ display: 'flex', gap: 'var(--medo-layout-gap-inline)' }}>
        <button type="submit">Save</button>
        <button type="reset">Reset</button>
      </div>
      <output aria-label="Form data">{data}</output>
    </form>
  );
}

/** Picks a person in the field with this label – the one step that differs between the two variants. */
const pick: Record<'popover' | 'sheet', (canvas: ReturnType<typeof within>, user: UserEventObject, label: string, search: string, person: string) => Promise<void>> = {
  popover: async (canvas, user, label, search) => {
    const input = canvas.getByRole('combobox', { name: new RegExp(label) });
    await user.clear(input);
    await user.type(input, search);
    await user.keyboard('{ArrowDown}{Enter}');
  },
  sheet: async (canvas, user, label, search, person) => {
    await user.click(canvas.getByRole('button', { name: new RegExp(label) }));
    const sheet = await within(document.body).findByRole('dialog');
    await user.type(sheet.querySelector('input')!, search);
    await user.click(await within(sheet).findByRole('option', { name: new RegExp(person) }));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  },
};

const contract = (overlay: 'popover' | 'sheet'): Story => ({
  ...interactionTest,
  name: `Contract test: ${overlay}`,
  tags: ['!autodocs', '!locale-de'],
  render: () => <ContractForm overlay={overlay} />,
  // Same expectations for both: required, form data, change, reset and read-only.
  play: async ({ canvas, userEvent }) => {
    const data = () => canvas.getByRole('status', { name: 'Form data' });
    const save = () => userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    // 1. Required and empty: not submitted, the message names what to do, the focus goes to the field.
    await save();
    await expect(await canvas.findByText('Choose a backup.')).toBeInTheDocument();
    await expect(data()).toHaveTextContent('');
    await waitFor(() => expect(document.activeElement?.closest('.medo-field')).toHaveTextContent(/Backup/));
    // 2. Filled: the form data carries every value under its name.
    await pick[overlay](canvas, userEvent, 'Backup', 'hans', 'Hanna Hansen');
    await save();
    await waitFor(() => expect(data()).toHaveTextContent('assignee=mueller&reviewer=lorenz&backup=hansen'));
    await expect(canvas.queryByText('Choose a backup.')).toBeNull();
    // 3. A new choice is submitted.
    await pick[overlay](canvas, userEvent, 'Assignee', 'fisch', 'Fiona Fischer');
    await save();
    await waitFor(() => expect(data()).toHaveTextContent('assignee=fischer'));
    // 4. Reset returns every field to its default value.
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await pick[overlay](canvas, userEvent, 'Backup', 'hans', 'Hanna Hansen');
    await save();
    await waitFor(() => expect(data()).toHaveTextContent('assignee=mueller&reviewer=lorenz&backup=hansen'));
    // 5. Read-only: shown and submitted, but it does not open. First wait until the last list has closed (it fades out).
    const overlayRole = overlay === 'popover' ? 'listbox' : 'dialog';
    await waitFor(() => expect(within(document.body).queryByRole(overlayRole)).toBeNull());
    const reviewer = canvas.getByRole(overlay === 'popover' ? 'combobox' : 'button', { name: /Reviewer/ });
    await userEvent.click(reviewer);
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(within(document.body).queryByRole(overlayRole)).toBeNull();
  },
});

export const ContractPopover = contract('popover');
export const ContractSheet = contract('sheet');

export const StaticSheetTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: static options in the sheet',
  // Option and ListBoxSection elements instead of items + render function, in the Bottom Sheet.
  render: () => (
    <Combobox label="Department" overlay="sheet" defaultValue="design">
      <ListBoxSection title="Product">
        <Option id="design">Design</Option>
        <Option id="engineering">Engineering</Option>
      </ListBoxSection>
      <ListBoxSection title="Business">
        <Option id="sales">Sales</Option>
      </ListBoxSection>
    </Combobox>
  ),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: /Department/ });
    await expect(trigger).toHaveAccessibleName(/Design/);
    await userEvent.click(trigger);
    const sheet = await within(document.body).findByRole('dialog');
    await userEvent.type(sheet.querySelector('input')!, 'sal');
    await waitFor(() => expect(within(sheet).getAllByRole('option')).toHaveLength(1));
    await userEvent.click(within(sheet).getByRole('option', { name: 'Sales' }));
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveAccessibleName(/Sales/);
  },
};

export const MultipleStatesTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: multiple, focus and disabled',
  // In multi mode the input sits next to the tags, one level deeper than in single mode.
  render: () => (
    <div style={stack}>
      <Combobox label="Reviewers" selectionMode="multiple" defaultValue={['mueller', 'lorenz']} defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
      <Combobox label="Approvers" selectionMode="multiple" isDisabled defaultValue={['cetin']} defaultItems={people}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Combobox>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [reviewers, approvers] = [...canvasElement.querySelectorAll('.medo-combobox__field')];
    // Disabled: the disabled background, like a single field.
    await transitionsEnded(approvers);
    await expect(getComputedStyle(approvers).backgroundColor).toBe(tokenColor('--medo-color-action-disabled', canvasElement));
    // Focused with the list closed: focus border and ring.
    canvas.getByRole('combobox', { name: /Reviewers/ }).focus();
    await expect(within(document.body).queryByRole('listbox')).toBeNull();
    await transitionsEnded(reviewers);
    await expect(getComputedStyle(reviewers).borderColor).toBe(tokenColor('--medo-color-focus-ring', canvasElement));
    await expect(getComputedStyle(reviewers).boxShadow).not.toBe('none');
  },
};

const CITIES = ['Berlin', 'Bern', 'Hamburg', 'Hamm', 'Munich'].map((name) => ({ id: `city_${name.toLowerCase()}`, name }));

/** Search on the server, as in the docs: the app owns the text and gets new options for each search. */
function CitySearch() {
  const [text, setText] = useState('');
  const [value, setCity] = useState<Key | null>(null);
  const items = CITIES.filter((city) => city.name.toLowerCase().includes(text.toLowerCase()));
  return (
    <Combobox label="City" items={items} inputValue={text} onInputChange={setText} value={value} onChange={setCity}>
      {(city: (typeof CITIES)[number]) => <Option id={city.id}>{city.name}</Option>}
    </Combobox>
  );
}

/** The field shows the chosen option, not the search that led to it or its id. */
export const ServerTextTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: text of a server search',
  render: () => <CitySearch />,
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    const input = canvas.getByRole('combobox', { name: 'City' });
    await userEvent.type(input, 'ham');
    await userEvent.click(await body.findByRole('option', { name: 'Hamburg' }));
    await waitFor(() => expect(input).toHaveValue('Hamburg'));
    // A search without a choice: the chosen option comes back.
    await userEvent.clear(input);
    await userEvent.type(input, 'ber');
    await userEvent.tab();
    await waitFor(() => expect(input).not.toHaveValue('ber'));
    // On a phone, after a search whose results do not hold the chosen option.
    if (!(await resizeViewport(390))) return;
    try {
      const open = () => canvas.getByRole('button', { name: /City/ });
      await userEvent.click(open());
      await userEvent.type(within(await body.findByRole('dialog')).getByRole('textbox'), 'ham');
      await userEvent.click(await body.findByRole('option', { name: 'Hamburg' }));
      await waitFor(() => expect(open()).toHaveAccessibleName('City Hamburg'));
      await userEvent.click(open());
      await userEvent.type(within(await body.findByRole('dialog')).getByRole('textbox'), 'mun');
      await overlaysSettled();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
      await expect(open()).toHaveAccessibleName('City Hamburg');
    } finally {
      await resizeViewport(1200);
    }
  },
};

/**
 * A field from edge to edge: the list stays inside the window. When it stood out, the page moved sideways to the marked
 * option, and that scroll closed the list while people typed.
 */
export const EdgeTest: Story = {
  ...interactionTest,
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: list of a field as wide as the window',
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ position: 'fixed', inset: '0 0 auto' }}>
      <Combobox label="City">
        <Option id="berlin">Berlin</Option>
        <Option id="hamburg">Hamburg</Option>
      </Combobox>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'City' }), 'ham');
    // Offsets, because the list still grows while it opens.
    const list = (await within(document.body).findByRole('listbox')).closest<HTMLElement>('.medo-listbox-popover')!;
    await expect(list.offsetLeft).toBeGreaterThan(0);
    await expect(list.offsetLeft + list.offsetWidth).toBeLessThan(window.innerWidth);
  },
};

export const UmlautTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Search without umlauts, Alt and arrow down',
  render: () => (
    <Combobox label="Customer">
      <Option id="mueller">Müller</Option>
      <Option id="gross">Groß</Option>
      <Option id="schmidt">Schmidt</Option>
    </Combobox>
  ),
  play: async ({ canvas, userEvent }) => {
    const body = within(document.body);
    const input = canvas.getByRole('combobox', { name: 'Customer' });
    await userEvent.type(input, 'muller');
    await expect(await body.findByRole('option', { name: 'Müller' })).toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.type(input, 'gross');
    await expect(await body.findByRole('option', { name: 'Groß' })).toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    await waitFor(() => expect(body.getAllByRole('option')).toHaveLength(3));
  },
};
