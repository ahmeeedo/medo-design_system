import type { Meta, StoryObj } from '@storybook/react-vite';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, fn, waitFor, within } from 'storybook/test';
import { I18nProvider } from 'react-aria-components';
import { isWeekend, parseDate, parseDateTime, parseTime, parseZonedDateTime, Time } from '@internationalized/date';
import { Calendar, RangeCalendar } from './Calendar';
import { DateField, TimeField } from './DateField';
import { DatePicker, DateRangePicker } from './DatePicker';
import { TextField } from '../text-field/TextField';
import { Card } from '../card/Card';
import { interactionTest, Examples, resizeViewport, semantic } from '../story-helpers';

const stack: React.CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-fields)', alignContent: 'start' };
const columns: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 'var(--medo-layout-gap-group)', alignItems: 'start' };
const card: React.CSSProperties = {
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-surface-raised)',
};

const day = parseDate('2026-10-12');
const slots = ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45'].map((t) => ({
  value: parseTime(t),
  isDisabled: t === '09:45',
  reason: t === '09:45' ? 'Booked' : undefined,
}));

const meta = {
  title: 'Components/Forms/Date & Time',
  component: DatePicker,
  // locale-de: also tested in German (Vitest project “storybook-de”).
  tags: ['autodocs', 'locale-de', 'status:beta'],
  args: {
    label: 'Appointment date',
    description: '',
    size: 'md',
    granularity: 'day',
    showWeekNumbers: false,
    isRequired: false,
    isDisabled: false,
    overlay: 'auto',
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    description: { control: 'text' },
    size: { control: 'inline-radio', options: ['md', 'lg'], description: 'md 40 (desktop), lg 48 (touch).' },
    granularity: { control: 'inline-radio', options: ['day', 'minute'], description: 'minute: date and time, with a time field in the panel.' },
    showWeekNumbers: { control: 'boolean', description: 'ISO week numbers in the calendar (open it).' },
    overlay: { control: 'inline-radio', options: ['auto', 'popover', 'sheet'], description: 'auto: Bottom Sheet below 640 px (open the calendar).' },
    isRequired: { control: 'boolean' },
    isDisabled: { control: 'boolean' },
    errorMessage: semantic,
    texts: semantic,
    'aria-label': semantic,
    value: { control: false },
    defaultValue: { control: false },
    minValue: { control: false },
    maxValue: { control: false },
    placeholderValue: { control: false },
    isDateUnavailable: { control: false },
    onChange: { control: false },
  },
  parameters: {
    medo: {
      figma: '324:26',
      subtitle: 'Type a date or pick it: date, range, time and date + time, formatted by locale.',
      usage: {
        when: [
          'A date people know, such as a birthday: a field to type.',
          'An appointment or a deadline: a field with a calendar.',
          'A period, such as in a report.',
          'A time, or a date with a time.',
        ],
        whenNot: ['Only “Last 7 days” and the like: use a Select.', 'A date many years ago: leave out the calendar.'],
        do: [
          'Say which dates are possible, before people choose.',
          'Name the rule in the error: “Choose a date from 10/12/2026 on.”',
          'Offer common periods in dashboards and filters.',
        ],
        dont: ['Format dates yourself. The language of the app does it.', 'Show a clock face to choose a time.'],
      },
      a11y: {
        screenReader: {
          steps: [
            ['Go to the heading “Playground”, then to the date field.', '“Appointment date”, then the first part of the date: “day, 12” or “month, 10 – October”, depending on the language. Day, month and year are separate fields.'],
            ['Next element, twice.', 'The other two parts of the date, the last one “year, 2026”.'],
            ['Next element, then activate “Open calendar”.', 'A dialog “Appointment date” with the heading “October 2026”; the focus is on Monday 12 October.'],
            ['Close / Esc.', 'The focus is back on “Open calendar”.'],
            ['Turn on Required (`isRequired`), then go back to the date field.', '“Appointment date” with “required”.'],
            ['Turn off Required and turn on Disabled (`isDisabled`). Go to the date field with the next element (not Tab).', 'The field and “Open calendar” with “unavailable”, “dimmed” or “disabled”. Tab skips them.'],
          ],
        },
        keyboard: [
          ['Digits', 'Fill the segment; a complete segment jumps to the next.'],
          ['Up arrow / Down arrow', 'Change the segment.'],
          ['Left arrow / Right arrow', 'Move between segments.'],
          ['Backspace', 'Clears the segment.'],
          ['Alt + Down arrow', 'Opens the calendar.'],
          ['Arrow keys / Page Up / Page Down', 'In the calendar: day, week, month; with Shift: year.'],
        ],
        notes: [
          'Each segment is a spinbutton with its own name (day, month, year).',
          'Order, separators, week start and 12/24 h come from the locale.',
          'Today has a ring; the selected day is filled.',
          'Below 640 px the calendar opens in a Bottom Sheet.',
        ],
      },
      styling: {
        classes: [
          ['medo-input medo-date-box', 'The field (Input look).'],
          ['medo-date-input, medo-date-segment', 'Segments of the date or time.'],
          ['medo-calendar, medo-calendar--range', 'Calendar and range calendar; `--lg` for touch.'],
          ['medo-calendar__day', 'One day.'],
          ['medo-date-panel, __presets, __time', 'Popover content with presets and time.'],
          ['medo-time-slots', 'List of time slots.'],
        ],
        states: [
          'data-selected',
          'data-selection-start',
          'data-selection-end',
          'data-today',
          'data-unavailable',
          'data-outside-month',
          'data-invalid',
          'data-placeholder',
          'data-focus-visible',
          'data-disabled',
        ],
      },
    },
    docs: {
      description: {
        component:
          'Use these fields to enter dates, ranges and times: typing first, the calendar as a helper. Built on React Aria; values are `@internationalized/date` objects (`parseDate("2026-10-12")`, `toString()` for your API), so there are no time-zone shifts.',
      },
    },
  },
  render: (args) => (
    <I18nProvider locale="en-GB">
      <DatePicker
        key={args.granularity}
        {...args}
        defaultValue={args.granularity === 'minute' ? parseDateTime('2026-10-12T09:30') : day}
        description={args.description || undefined}
      />
    </I18nProvider>
  ),
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Fields: Story = {
  name: 'Fields',
  parameters: {
    docs: {
      description: {
        story: 'One field per value. Never three selects. The placeholder shows the format until filled (de: TT.MM.JJJJ). Error and disabled like the Input.',
      },
    },
  },
  render: () => (
    <Examples>
      <I18nProvider locale="de-DE">
        {/* lang: screen readers read the German texts with a German voice (WCAG 3.1.2). */}
        <div style={stack} lang="de">
          <DatePicker label="Date" defaultValue={day} />
          <DateRangePicker label="Period" defaultValue={{ start: day, end: parseDate('2026-10-21') }} />
          <TimeField label="Time" defaultValue={parseTime('09:30')} />
          <DatePicker label="Start" granularity="minute" defaultValue={parseDateTime('2026-10-12T09:30')} />
          <DatePicker label="Empty" />
          <DatePicker label="Error" defaultValue={day} isInvalid errorMessage="Choose a date from 13.10.2026 on." />
          <DatePicker label="Disabled" defaultValue={day} isDisabled />
        </div>
      </I18nProvider>
    </Examples>
  ),
};

export const CalendarStory: Story = {
  name: 'Calendar',
  parameters: {
    docs: {
      description: {
        story:
          'Click the month and year to switch to the month grid, the year for the year grid. Today has a ring, the selected day is filled. Arrow keys day/week, Page Up/Down month, Shift + Page Up/Down year. md 40 for popovers, lg 48 for touch. Optional ISO week numbers.',
      },
    },
  },
  render: () => (
    <Examples>
      <I18nProvider locale="en-GB">
        <div style={stack}>
          <div style={card}>
            <Calendar aria-label="Appointment date" defaultValue={day} onChange={fn()} />
          </div>
          <div style={card}>
            <Calendar aria-label="Appointment date" defaultValue={day} showWeekNumbers onChange={fn()} />
          </div>
        </div>
      </I18nProvider>
    </Examples>
  ),
};

export const Range: Story = {
  name: 'Date range',
  parameters: {
    docs: {
      description: {
        story:
          'Two months side by side on desktop, one on mobile. The first click sets the start, the second the end; hovering previews the range. `presets` adds the default list (Today … Last month) or your own, for dashboards and filters.',
      },
    },
  },
  render: () => (
    <I18nProvider locale="en-GB">
      <div style={stack}>
        <div style={{ ...card, inlineSize: 'max-content', maxInlineSize: '100%' }}>
          <RangeCalendar aria-label="Period" defaultValue={{ start: parseDate('2026-09-29'), end: parseDate('2026-10-12') }} onChange={fn()} />
        </div>
        <DateRangePicker label="Period" presets defaultValue={{ start: parseDate('2026-09-29'), end: parseDate('2026-10-12') }} onChange={fn()} />
      </div>
    </I18nProvider>
  ),
};

export const DateAndTime: Story = {
  name: 'Date and time',
  parameters: {
    docs: {
      description: {
        story:
          'Date + time in one field (`granularity="minute"`, the panel adds a time field) or a separate time field. Time is typed (HH:MM, 24 h in de). For bookings `slots` adds a clock button with fixed times; booked slots stay visible, disabled, with the reason.',
      },
    },
  },
  render: () => (
    <I18nProvider locale="de-DE">
      <div style={columns} lang="de">
        <DatePicker label="Start" granularity="minute" defaultValue={parseDateTime('2026-10-16T09:30')} onChange={fn()} />
        <TimeField label="Time" slots={slots} defaultValue={new Time(9, 30)} onChange={fn()} />
        <TimeField label="Time (typing only)" onChange={fn()} />
      </div>
    </I18nProvider>
  ),
};

export const Validation: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Unavailable days are disabled in the calendar and checked again when typed. The message names the rule. Never just “invalid date”. Here: from 12 October 2026 on, no weekends, until 31 December 2026. A fixed date, so the example looks the same every day.',
      },
    },
  },
  render: () => {
    return (
      <I18nProvider locale="en-GB">
        <div style={stack}>
          <DatePicker
            label="Delivery date"
            minValue={parseDate('2026-10-12')}
            maxValue={parseDate('2026-12-31')}
            isDateUnavailable={(d) => isWeekend(d, 'en-GB')}
            texts={{ unavailable: 'We don’t deliver on weekends. Choose a weekday.' }}
            defaultValue={parseDate('2026-10-01')}
            validationBehavior="aria"
          />
          <DateRangePicker label="Period" defaultValue={{ start: parseDate('2026-10-21'), end: parseDate('2026-10-14') }} validationBehavior="aria" />
        </div>
      </I18nProvider>
    );
  },
};

export const Mobile: Story = {
  name: 'On mobile',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'Below 640 px everything grows: field lg 48, calendar lg with 48 px days in the Bottom Sheet (handle, close, “Done”). Typing still works with the numeric keyboard. Here forced with `overlay="sheet"`. Open the calendar.',
      },
    },
  },
  render: () => (
    <I18nProvider locale="en-GB">
      <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
        <DatePicker label="Date of birth" size="lg" overlay="sheet" defaultValue={parseDate('1990-05-17')} onChange={fn()} />
      </div>
    </I18nProvider>
  ),
};

export const Locales: Story = {
  parameters: {
    docs: {
      description: {
        story: 'Order, separators, placeholders and 12/24 h come from the locale. Never hard-coded: de TT.MM.JJJJ, en-GB DD/MM/YYYY, en-US MM/DD/YYYY.',
      },
    },
  },
  render: () => (
    <div style={columns}>
      {(['de-DE', 'en-GB', 'en-US'] as const).map((locale) => (
        <I18nProvider key={locale} locale={locale}>
          <div style={stack} lang={locale}>
            <DateField label={`Date (${locale})`} />
            <DatePicker label={`Start (${locale})`} granularity="minute" defaultValue={parseDateTime('2026-10-12T15:30')} />
          </div>
        </I18nProvider>
      ))}
    </div>
  ),
};

export const InteractionTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  play: async ({ canvas, userEvent, args }) => {
    // Typing first: digits fill the segments, each segment jumps to the next.
    const day = canvas.getAllByRole('spinbutton')[0];
    await userEvent.click(day);
    await userEvent.keyboard('03');
    await expect(day).toHaveAttribute('aria-valuenow', '3');
    await expect(canvas.getAllByRole('spinbutton')[1]).toHaveFocus();
    // The calendar is a helper: open it, move one day with →, Enter picks it and closes.
    await userEvent.click(canvas.getByRole('button', { name: /Open calendar/ }));
    const dialog = await within(document.body).findByRole('dialog');
    await waitFor(() => expect(within(dialog).getByRole('grid')).toContainElement(document.activeElement as HTMLElement));
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
    await expect(day).toHaveAttribute('aria-valuenow', '4');
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const LiteralsTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: 12-hour times render the same on server and browser',
  render: () => (
    <I18nProvider locale="en-US">
      <div style={stack} lang="en">
        <DateField label="Date field" granularity="minute" defaultValue={parseDateTime('2026-10-12T15:30')} />
        <TimeField label="Time field" defaultValue={new Time(15, 30)} />
        <DatePicker label="Date picker" granularity="minute" defaultValue={parseDateTime('2026-10-12T15:30')} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement }) => {
    // ICU writes U+202F before “PM” in some engines and a space in others: the literal is always a plain space, so
    // React hydrates a field rendered on the server.
    const fields = canvasElement.querySelectorAll('.medo-date-input');
    await expect(fields).toHaveLength(3);
    for (const field of fields) {
      const literals = [...field.querySelectorAll('[data-type="literal"]')].map((el) => el.textContent);
      await expect(literals.at(-1)).toBe(' ');
      await expect(literals.join('')).not.toMatch(/\u202f/);
      // The literals stay hidden from screen readers; the time period is a spinbutton of its own.
      for (const el of field.querySelectorAll('[data-type="literal"]')) await expect(el).toHaveAttribute('aria-hidden', 'true');
      await expect(field.querySelector('[data-type="dayPeriod"]')).toHaveTextContent('PM');
    }
  },
};

export const ReadOnlyTest: Story = {
  ...interactionTest,
  // Literal, so the story index (and the tag filters of the test projects) see it too.
  tags: ['!autodocs'],
  name: 'Interaction test: a read-only date has the surface of a read-only text field',
  render: () => (
    <div style={stack}>
      <TextField label="Text field" defaultValue="Read-only" isReadOnly />
      <DateField label="Date field" defaultValue={parseDate('2026-10-12')} isReadOnly />
      <TimeField label="Time field" defaultValue={new Time(15, 30)} isReadOnly />
      <DatePicker label="Date picker" defaultValue={parseDate('2026-10-12')} isReadOnly />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [text, ...dates] = [...canvasElement.querySelectorAll('.medo-input')].map((field) => getComputedStyle(field).backgroundColor);
    await expect(dates).toEqual([text, text, text]);
  },
};

export const RangeOnAPhoneTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'A range with times fits a phone',
  render: () => (
    <div data-testid="place" style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
      <DateRangePicker label="Booking" granularity="minute" />
    </div>
  ),
  play: async ({ canvas }) => {
    const place = canvas.getByTestId('place').getBoundingClientRect();
    for (const part of canvas.getAllByRole('spinbutton')) {
      await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(place.right);
    }
    await expect(canvas.getByRole('button').getBoundingClientRect().right).toBeLessThanOrEqual(place.right);
  },
};

export const NarrowTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: a calendar fits a narrow card',
  render: () => (
    <I18nProvider locale="en-GB">
      <div style={stack}>
        {['lg', 'xl', '3xl'].map((width) => (
          <div key={width} style={{ inlineSize: `var(--medo-size-width-${width})`, maxInlineSize: '100%' }}>
            <Card title="Book an appointment">
              <Calendar aria-label={`Medium, ${width}`} defaultValue={parseDate('2026-09-12')} />
              <Calendar aria-label={`Large, ${width}`} size="lg" defaultValue={parseDate('2026-09-12')} />
              <Calendar aria-label={`With weeks, ${width}`} showWeekNumbers defaultValue={parseDate('2026-09-12')} />
            </Card>
          </div>
        ))}
        {/* A popover hugs its calendar. */}
        <div data-testid="hug" style={{ ...card, inlineSize: 'fit-content' }}>
          <Calendar aria-label="Hugged" defaultValue={parseDate('2026-09-12')} />
        </div>
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas, canvasElement }) => {
    const check = async (at: string) => {
      for (const calendar of canvasElement.querySelectorAll('.medo-calendar')) {
        const name = `${calendar.getAttribute('aria-label')} ${at}`;
        const place = calendar.parentElement!.getBoundingClientRect();
        const box = calendar.getBoundingClientRect();
        await expect(box.right, name).toBeLessThanOrEqual(place.right + 0.5);
        // The last day, and the button for the next month, stand inside the padding.
        const inner = box.right - parseFloat(getComputedStyle(calendar).paddingInlineEnd) + 0.5;
        for (const part of calendar.querySelectorAll('.medo-calendar__cell, .medo-calendar__nav, .medo-calendar__nav button')) {
          await expect(part.getBoundingClientRect().right, name).toBeLessThanOrEqual(inner);
        }
        // Every day stays a target of 24 px (WCAG 2.5.8).
        await expect(calendar.querySelector('.medo-calendar__cell')!.getBoundingClientRect().width, name).toBeGreaterThanOrEqual(24);
      }
    };
    await check('on a desktop');
    // Where there is room a day keeps its size: 7 × 40 and the padding.
    await expect(canvas.getByTestId('hug').querySelector('.medo-calendar')!.getBoundingClientRect().width).toBe(312);
    try {
      for (const width of [390, 320]) if (await resizeViewport(width)) await check(`at ${width} px`);
    } finally {
      await resizeViewport(1200);
    }
  },
};

export const TodayTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: a calendar without a date keeps its height',
  render: () => (
    <I18nProvider locale="en-GB">
      <div style={stack}>
        <Calendar aria-label="Appointment" />
        <Calendar aria-label="With a date" defaultValue={parseDate('2026-09-12')} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [calendar, dated] = canvasElement.querySelectorAll('.medo-calendar');
    await expect(calendar.querySelector('[data-today]')).not.toBeNull();
    const { height } = calendar.getBoundingClientRect();
    for (let i = 0; i < 4; i++) {
      await userEvent.click(canvas.getAllByRole('button', { name: 'Next month' })[0]);
      await expect(calendar.querySelectorAll('tbody tr')).toHaveLength(6);
      await expect(calendar.getBoundingClientRect().height).toBe(height);
    }
    // The server knows this month, so it has the weeks it needs.
    await expect(dated.querySelectorAll('tbody tr')).toHaveLength(5);
  },
};

export const RangeTitlesTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: the titles of two months name the months below them',
  render: () => (
    <I18nProvider locale="en-GB">
      <div style={stack}>
        <RangeCalendar aria-label="Period" visibleMonths={2} defaultValue={{ start: parseDate('2026-09-29'), end: parseDate('2026-10-12') }} />
        <RangeCalendar aria-label="Until today" visibleMonths={2} defaultFocusedValue={parseDate('2026-10-12')} maxValue={parseDate('2026-10-12')} />
      </div>
    </I18nProvider>
  ),
  play: async ({ canvasElement, userEvent }) => {
    const titles = (calendar: Element) => [...calendar.querySelectorAll('.medo-calendar__title')].map((title) => title.textContent);
    const [period, past] = canvasElement.querySelectorAll('.medo-calendar');
    await expect(titles(period)).toEqual(['September 2026', 'October 2026']);
    // A press in the second month moves the focus there, and the months stay where they are.
    await userEvent.click(within(period.querySelectorAll<HTMLElement>('.medo-calendar__month')[1]).getByText('15'));
    await expect(titles(period)).toEqual(['September 2026', 'October 2026']);
    // The last possible day is in the second month.
    await expect(titles(past)).toEqual(['September 2026', 'October 2026']);
  },
};

/** The date components as a server draws them: a Date that refuses to tell the time stands for Next.js with `cacheComponents`. */
function serverHtml(page: React.ReactNode) {
  const RealDate = globalThis.Date;
  const refuse = () => {
    throw new Error('The clock was read while the server draws the page.');
  };
  class NoClock extends RealDate {
    constructor(...args: [] | [number]) {
      if (!args.length) refuse();
      super(...(args as [number]));
    }
    static now = refuse as () => number;
  }
  globalThis.Date = NoClock as DateConstructor;
  try {
    return renderToString(page);
  } finally {
    globalThis.Date = RealDate;
  }
}

const serverPage = (
  <I18nProvider locale="en-US">
    <div style={stack}>
      <DatePicker label="Empty" description="Any day" isRequired />
      <DatePicker label="Value" name="start" defaultValue={day} />
      <DatePicker label="Date and time" granularity="minute" defaultValue={parseDateTime('2026-10-12T15:30')} />
      <DatePicker label="Time zone" defaultValue={parseZonedDateTime('2026-10-12T15:30[America/Los_Angeles]')} />
      <DatePicker label="Invalid" defaultValue={day} isInvalid errorMessage="Choose another day." />
      <DateRangePicker label="Range" defaultValue={{ start: day, end: parseDate('2026-10-21') }} presets />
      <DateField label="Field" />
      <TimeField label="Time" defaultValue={parseTime('09:30')} slots={slots} />
      <Calendar aria-label="Today" />
      <Calendar aria-label="Month" size="lg" defaultValue={day} showWeekNumbers />
      <RangeCalendar aria-label="Range from today" />
      <RangeCalendar aria-label="Chosen range" defaultValue={{ start: parseDate('2026-09-29'), end: day }} />
    </div>
  </I18nProvider>
);

export const ServerTest: Story = {
  ...interactionTest,
  tags: ['!autodocs'],
  name: 'Interaction test: the HTML of the server',
  render: () => <div data-testid="page" />,
  play: async ({ canvas, step }) => {
    const host = canvas.getByTestId('page');
    /** Where every field and calendar stands, and what it says. */
    const look = () =>
      [...host.querySelectorAll('.medo-field, .medo-calendar')].map((el) => {
        const { top, left, width, height } = el.getBoundingClientRect();
        const text = [...el.querySelectorAll('.medo-field__label, .medo-date-segment, .medo-field__footer')].map((part) => part.textContent!.replace(/[\u2066\u2069]/g, '')).join('');
        return `${Math.round(top)} ${Math.round(left)} ${Math.round(width)} ${Math.round(height)} ${text}`;
      });

    for (const width of [1200, 390]) {
      if (!(await resizeViewport(width)) && width !== 1200) break;
      await step(`at ${width} px it is drawn without the clock, and nothing moves when React takes over`, async () => {
        host.innerHTML = serverHtml(serverPage);
        const before = look();
        await expect(before).toHaveLength(12);
        // A form that is sent before that has the value.
        await expect(host.querySelector('input[name="start"]')).toHaveValue('2026-10-12');
        const errors: unknown[] = [];
        const root = hydrateRoot(host, serverPage, { onRecoverableError: (error) => errors.push(error) });
        await waitFor(() => expect(host.querySelectorAll('[role="spinbutton"]').length).toBeGreaterThan(0));
        await expect(look()).toEqual(before);
        await expect(errors).toEqual([]);
        // “Today” comes from the browser.
        await expect(host.querySelector('[data-today]')).not.toBeNull();
        root.unmount();
      });
    }
    await resizeViewport(1200);
  },
};
