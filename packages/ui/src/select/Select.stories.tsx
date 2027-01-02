import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Key } from 'react-aria-components';
import { expect, fn, waitFor, within } from 'storybook/test';
import { ArrowUpDown, Globe, MapPin, Moon, Sun, SunMoon } from 'lucide-react';
import { Select } from './Select';
import { ListBoxSection, Option } from '../listbox/ListBox';
import { focusOutlines, interactionTest, slot, stack, withForcedColors } from '../story-helpers';

const countries = [
  { id: 'de', name: 'Germany' },
  { id: 'at', name: 'Austria' },
  { id: 'ch', name: 'Switzerland' },
  { id: 'nl', name: 'Netherlands' },
  { id: 'fr', name: 'France' },
  { id: 'it', name: 'Italy' },
  { id: 'es', name: 'Spain' },
  { id: 'pl', name: 'Poland' },
];

const topics = ['Design', 'Code', 'Research', 'Marketing', 'Sales', 'Support'].map((name) => ({ id: name.toLowerCase(), name }));

const meta = {
  title: 'Components/Forms/Select',
  component: Select,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:beta'],
  args: {
    label: 'Country',
    description: 'Used for shipping and taxes.',
    placeholder: 'Select…',
    size: 'md',
    selectionMode: 'single',
    leadingIcon: 'none',
    clearable: false,
    isRequired: false,
    isDisabled: false,
    isReadOnly: false,
    isInvalid: false,
    errorMessage: 'Choose a country.',
    onChange: fn(),
    children: null,
  },
  argTypes: {
    label: { control: 'text' },
    labelPosition: { control: 'inline-radio', options: ['top', 'start'], description: 'start: the label in a 64 px column next to the field (sizes sm and md).' },
    description: { control: 'text' },
    placeholder: { control: 'text', description: 'Hint while empty. Clear the value to see it.' },
    errorMessage: { control: 'text', if: { arg: 'isInvalid', truthy: true } },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    selectionMode: { control: 'inline-radio', options: ['single', 'multiple'] },
    leadingIcon: slot({ none: undefined, globe: <Globe />, pin: <MapPin /> }),
    clearable: {
      control: 'boolean',
      if: { arg: 'selectionMode', eq: 'single' },
      description: 'Single only: clear button for optional fields. Multi always has clear-all.',
    },
    children: { control: false },
    items: { control: false },
    onChange: { control: false },
    overlay: {
      control: 'inline-radio',
      options: ['auto', 'popover', 'sheet', 'native'],
      description: 'auto: popover on desktop; below 640 px native picker (single) or Bottom Sheet (multi).',
    },
    commit: { control: 'inline-radio', options: ['live', 'onClose'], if: { arg: 'selectionMode', eq: 'multiple' } },
    onApply: { control: false },
    resultLabel: { control: false },
  },
  parameters: {
    medo: {
      figma: '112:324',
      subtitle: 'Choose one or several values from a list.',
      usage: {
        when: [
          'One value from about five to ten options.',
          'Several values in little space.',
          'A setting in a narrow panel next to other settings, also with two to four options.',
        ],
        whenNot: [
          'Two to four options in a form: use Radio, so people see all of them.',
          'More than ten options: use a Combobox.',
          'A list of actions: use a Menu.',
        ],
        do: [
          'Always show a label. Only a filter bar can do without.',
          'Order the options so that people can follow: by name, by size or by how often they are used.',
          'Let people empty a value that is optional.',
        ],
        dont: ['Write something into the placeholder that people still need later.', 'Lead to another page with a Select.'],
      },
      a11y: {
        keyboard: [
          ['Enter / Space / Down arrow', 'Opens the list.'],
          ['Up arrow / Down arrow', 'Moves through the options.'],
          ['Home / End', 'First or last option.'],
          ['Letters', 'Jumps to the matching option.'],
          ['Enter', 'Picks the option. Single closes the list, multiple stays open.'],
          ['Esc', 'Closes the list.'],
        ],
        notes: [
          'A hidden native select carries the value: it is submitted with the form, and autofill and validation keep working.',
          'Below 640 px a single Select opens the system picker, a multiple Select a Bottom Sheet.',
          'Help and error texts are linked to the field and read with it.',
          'Multiple: the values show as tags in one line (“+N” when they do not fit). Tags are display only; uncheck an option to remove it.',
        ],
        // Manual test with NVDA, VoiceOver and TalkBack (design.med-o.de, Screen reader testing).
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the field.', '“Country”, that it is a pop-up button or combo box, its value (“Germany”, or “Select…” while empty) and “Used for shipping and taxes.”'],
            ['Activate it.', 'That a list opened, and the selected or the first option. On the phone the system picker opens. Then pick “Austria” there and go on with the step “Set Selection mode”.'],
            ['Move down through the options (arrow keys; on the phone swipe right).', 'Each country, and its position (for example “2 of 8”) where the screen reader says it.'],
            ['Activate “Austria”.', 'The list closes; the focus is back on the field with the value “Austria”.'],
            ['Set Selection mode to “multiple” (`selectionMode`). Open the field and activate two options that are not selected yet.', 'Each option as selected or checked; the list stays open.'],
            ['Close the list (Esc; on the phone: Done).', 'The field with all its values.'],
            ['Set Selection mode to “single” and turn on Invalid (`isInvalid`). Go back to the field.', 'That it is invalid, then “Choose a country.”'],
          ],
        },
      },
      styling: {
        classes: [
          ['medo-select', 'Wrapper with label, field and description.'],
          ['medo-input medo-select__field', 'The field. Same look and sizes as a Text Field.'],
          ['medo-select__value', 'Selected value or placeholder.'],
          ['medo-select__tags', 'Tags of a multiple Select.'],
          ['medo-select__clear', 'Clear button.'],
          ['medo-listbox, medo-option', 'The list (see Listbox).'],
        ],
        states: ['data-open', 'data-placeholder', 'data-focus-visible', 'data-invalid', 'data-disabled', 'data-readonly'],
      },
    },
    docs: {
      description: {
        component: 'A field that opens a list of options. Built on React Aria Select. Same anatomy and sizes as a Text Field, plus a chevron.',
      },
    },
  },
  render: (args) => (
    /* key: switching single ↔ multiple needs a fresh component (different value type). */
    <Select
      key={args.selectionMode}
      /* A value from the start, so clear button and tags are visible. */
      defaultValue={args.selectionMode === 'multiple' ? ['de', 'at', 'ch'] : 'de'}
      {...args}
      items={countries}
    >
      {(item) => <Option id={item.id}>{item.name}</Option>}
    </Select>
  ),
  /* Fields fill their container: realistic form width; stories with parameters.width set their own. */
  decorators: [(Story, { parameters }) => <div style={{ maxInlineSize: parameters.width ?? 'var(--medo-size-width-xl)' }}>{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  parameters: { docs: { description: { story: 'Placeholder, value, error, disabled and read-only. Read-only can be read and focused, but not changed.' } } },
  render: () => (
    <div style={stack}>
      <Select label="Empty" items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="With value" defaultValue="de" clearable items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="Error" isInvalid errorMessage="Choose a country." items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="Disabled" isDisabled defaultValue="de" items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="Read-only" isReadOnly defaultValue="de" items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
    </div>
  ),
};

export const Sizes: Story = {
  parameters: { docs: { description: { story: 'Same sizes as Input: sm 32, md 40, lg 48. On mobile only lg (it opens the lg list).' } } },
  render: () => (
    <div style={stack}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Select key={size} label={`Size ${size}`} size={size} defaultValue="de" items={countries}>
          {(item) => <Option id={item.id}>{item.name}</Option>}
        </Select>
      ))}
    </div>
  ),
};

export const Multiple: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Tags in one line, overflow as “+N”; the field height stays the same. The list stays open, checkboxes on the left. Clear-all is always there.',
      },
    },
  },
  render: () => (
    <div style={stack}>
      <Select label="Topics" selectionMode="multiple" defaultValue={['design', 'code', 'research', 'marketing']} items={topics}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="Topics" size="lg" selectionMode="multiple" defaultValue={['design', 'code']} items={topics}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
    </div>
  ),
};

export const Groups: Story = {
  name: 'Groups and icons',
  parameters: { docs: { description: { story: 'Options with icon, description, group headings (divided by a line). Open it to see the list.' } } },
  render: () => (
    <Select label="Shipping region" leadingIcon={<Globe />} defaultValue="de">
      <ListBoxSection title="Europe">
        <Option id="de">Germany</Option>
        <Option id="at" description="Prices incl. 20 % VAT">
          Austria
        </Option>
      </ListBoxSection>
      <ListBoxSection title="Other">
        <Option id="row" description="Shipped from the Netherlands">
          Rest of the world
        </Option>
      </ListBoxSection>
    </Select>
  ),
};

/** Fake result count for the filter demo: 37 people per team. */
function TeamFilter() {
  const [applied, setApplied] = useState<Key[]>([]);
  return (
    <div style={stack}>
      <Select
        label="Team"
        selectionMode="multiple"
        overlay="sheet"
        commit="onClose"
        items={topics}
        onApply={setApplied}
        resultLabel={(value) => (value.length ? `Show ${value.length * 37} results` : 'Show all results')}
      >
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <p role="status" style={{ margin: 0, font: 'var(--medo-typography-body-sm)', color: 'var(--medo-color-text-secondary)' }}>
        Applied filter: {applied.length ? applied.join(', ') : 'none'}
      </p>
    </div>
  );
}

export const Mobile: Story = {
  name: 'On mobile',
  parameters: {
    docs: {
      description: {
        story:
          'Below 640 px (`overlay="auto"`) a simple Select uses the system picker, multi opens a Bottom Sheet. Forced here with `overlay`. ' +
          '**Live** (forms): “3 selected” + Done. **On close** (filters): `onApply` runs once when the sheet closes, any way, if the selection changed; ' +
          'the primary button shows the result count, Reset sits below.',
      },
    },
  },
  render: () => (
    <div style={stack}>
      <Select label="Country (native picker)" overlay="native" defaultValue="de" items={countries}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <Select label="Topics (sheet, live)" selectionMode="multiple" overlay="sheet" defaultValue={['design', 'code']} items={topics}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
      <TeamFilter />
    </div>
  ),
};

export const LabelStart: Story = {
  name: 'Label at the start',
  parameters: {
    docs: {
      description: {
        story:
          'For compact settings, such as a theme select at the bottom of a sidebar: `labelPosition="start"` puts the label in a 64 px column next to the field, centered on it. Helper and error text stay below the field. Use it in sizes sm and md; forms keep the label above.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--medo-layout-gap-fields)', maxInlineSize: 'var(--medo-size-width-xl)' }}>
      <Select label="Theme" labelPosition="start" size="sm" defaultValue="system" leadingIcon={<SunMoon />}>
        <Option id="system" icon={<SunMoon />}>
          System
        </Option>
        <Option id="light" icon={<Sun />}>
          Light
        </Option>
        <Option id="dark" icon={<Moon />}>
          Dark
        </Option>
      </Select>
      <Select label="Language" labelPosition="start" size="sm" defaultValue="en" leadingIcon={<Globe />}>
        <Option id="en">English</Option>
        <Option id="de">German</Option>
      </Select>
    </div>
  ),
  play: async ({ canvas }) => {
    // The label still names the field.
    await expect(canvas.getByRole('button', { name: /Theme/ })).toBeInTheDocument();
    const field = canvas.getByText('Theme').closest('.medo-field')!;
    await expect(getComputedStyle(field).display).toBe('grid');
  },
};

export const WithoutVisibleLabel: Story = {
  name: 'Without visible label',
  parameters: {
    docs: {
      description: {
        story:
          'In filter bars and toolbars the context names the field: no visible label, `aria-label` instead and a placeholder that says what it filters (“Type”). Everywhere else keep the visible label.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--medo-layout-gap-inline)' }}>
      <Select aria-label="Type" placeholder="Type" size="sm" selectionMode="multiple">
        <Option id="pdf">PDF</Option>
        <Option id="word">Word</Option>
        <Option id="video">Video</Option>
      </Select>
      <Select aria-label="Sort by" size="sm" leadingIcon={<ArrowUpDown />} defaultValue="relevance">
        <Option id="relevance">Relevance</Option>
        <Option id="newest">Newest</Option>
      </Select>
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole('button', { name: /Country/ });
    await expect(trigger).toHaveTextContent('Germany');
    trigger.focus();
    // ↓ opens the list; typing jumps; Enter picks and closes.
    await userEvent.keyboard('{ArrowDown}');
    const body = within(document.body);
    const list = await body.findByRole('listbox');
    await waitFor(() => expect(list).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard('Fra');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(body.queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveTextContent('France');
    await expect(args.onChange).toHaveBeenLastCalledWith('fr');
  },
};

export const HighContrastTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'One focus ring in high contrast mode',
  render: () => (
    <div style={stack}>
      {(['popover', 'native'] as const).map((overlay) => (
        <Select key={overlay} label={overlay} overlay={overlay} defaultValue="de" items={countries}>
          {(item) => <Option id={item.id}>{item.name}</Option>}
        </Select>
      ))}
    </div>
  ),
  play: async ({ canvasElement, userEvent }) => {
    await withForcedColors(async () => {
      for (const field of canvasElement.querySelectorAll('.medo-select__field')) {
        await userEvent.tab();
        await expect(focusOutlines(canvasElement)).toHaveLength(1);
        await expect(focusOutlines(field)).toHaveLength(1);
      }
    });
  },
};

export const TagNamesTest: Story = {
  ...interactionTest,
  // Checks the English text word for word.
  tags: ['!autodocs', '!locale-de'],
  name: 'Interaction test: names of the tags',
  render: () => (
    <div style={{ maxInlineSize: 'var(--medo-size-width-sm)' }}>
      <Select label="Topics" selectionMode="multiple" defaultValue={['design', 'code', 'research', 'marketing']} items={topics}>
        {(item) => <Option id={item.id}>{item.name}</Option>}
      </Select>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // The name holds the visible tags and “+N” in their order, then what “+N” stands for (WCAG 2.5.3).
    const trigger = canvas.getByRole('button', { name: /Topics/ });
    const more = await waitFor(() => {
      const el = [...canvasElement.querySelectorAll('.medo-select__tags > .medo-tag')].at(-1)!;
      expect(el.textContent).toMatch(/^\+\d/);
      return el;
    });
    const shown = [...canvasElement.querySelectorAll('.medo-select__tags > .medo-tag .medo-select__tag-label')].map((el) => el.textContent);
    const rest = ['Design', 'Code', 'Research', 'Marketing'].slice(shown.length);
    await expect(more.querySelector('[aria-hidden]')).toHaveTextContent(`+${rest.length}`);
    // The browser puts a space before each hidden comma (“Design , 3 more”); screen readers do not read it.
    await expect(trigger).toHaveAccessibleName(new RegExp([...shown, `${rest.length} more: ${rest[0]}`, ...rest.slice(1)].join('\\s*,\\s*')));
  },
};
