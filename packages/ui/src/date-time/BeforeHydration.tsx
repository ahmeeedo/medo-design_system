'use client';

/**
 * What the date components show in the HTML of the server, until React has taken over. Internal.
 *
 * They read the clock on every render: a calendar for today, a field because `@internationalized/date` starts every
 * conversion with `new Date()`, also for a date the app gives it. Two things go wrong with that on a server. The day
 * there can be another one than where people are, so the browser draws something else. And frameworks that store the HTML
 * (Next.js with `cacheComponents`) refuse to build a page that reads the clock outside of Suspense. React Aria has no way
 * to hand in the time, so the server draws a picture instead: the same markup and classes, hence the same size, with the
 * date the app gave, and without a clock. “Today” comes from the browser.
 *
 * Nothing in this file may call `today()`, `now()`, `toDate()`, `new Date()` or `Date.now()`. The consumer test
 * (scripts/test-consumers.mjs) builds a page with every date component and fails otherwise.
 */
import { type ReactNode, type Ref } from 'react';
import { TextField as AriaTextField, useLocale, type DateValue, type TimeValue, type ValidationResult } from 'react-aria-components';
import {
  CalendarDate,
  createCalendar,
  DateFormatter,
  getWeeksInMonth,
  GregorianCalendar,
  isSameDay,
  isSameMonth,
  maxDate,
  minDate,
  startOfMonth,
  startOfWeek,
  toCalendar,
  toCalendarDate,
} from '@internationalized/date';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../button/Button';
import { FieldFooter, FieldLabel } from '../field/Field';
import { IconButton } from '../icon-button/IconButton';
import { cx } from '../utils/cx';
import { rootAttributes } from '../utils/rootProps';
import type { CalendarTexts } from './Calendar';

const MINUTE = 60_000;

/** The date and time as they stand in the value, as a UTC date: to be formatted in UTC. */
function wallTime(value: DateValue | TimeValue) {
  const date = new Date(0);
  if ('day' in value) {
    const { era, year, month, day } = toCalendar(value, new GregorianCalendar());
    date.setUTCFullYear(era === 'BC' ? 1 - year : year, month - 1, day);
  }
  if ('hour' in value) date.setUTCHours(value.hour, value.minute, value.second);
  return date;
}

/* ---------- Fields ---------- */

/** How an empty part is asked for, in the languages of the library. React Aria has the same words, but does not share them. */
const PLACEHOLDERS: Record<string, Record<string, string>> = {
  en: { year: 'yyyy', month: 'mm', day: 'dd' },
  de: { year: 'jjjj', month: 'mm', day: 'tt' },
};
const TIME = ['hour', 'minute', 'second'];

interface FieldFormat {
  granularity?: string;
  hourCycle?: 12 | 24;
  hideTimeZone?: boolean;
  shouldForceLeadingZeros?: boolean;
}

/** The parts of a date or a time as React Aria writes them: editable ones and the separators between them. */
function partsOf(value: DateValue | TimeValue | null, sample: DateValue | TimeValue | null | undefined, kind: 'date' | 'time', format: FieldFormat, locale: string) {
  const given = value ?? sample;
  const granularity = format.granularity ?? (kind === 'time' || (given && 'hour' in given) ? 'minute' : 'day');
  const digits = format.shouldForceLeadingZeros === false ? 'numeric' : '2-digit';
  const all: [string, Intl.DateTimeFormatOptions][] = [
    ['year', { year: 'numeric' }],
    ['month', { month: digits }],
    ['day', { day: digits }],
    ['hour', { hour: digits }],
    ['minute', { minute: '2-digit' }],
    ['second', { second: '2-digit' }],
  ];
  const names = all.map(([name]) => name);
  const shown = all.slice(kind === 'time' ? names.indexOf('hour') : 0, names.indexOf(granularity) + 1);
  const zone = given && 'timeZone' in given && TIME.includes(granularity) && !format.hideTimeZone ? given : undefined;
  const formatter = new DateFormatter(locale, {
    ...Object.assign({}, ...shown.map(([, options]) => options)),
    ...(format.hourCycle && { hour12: format.hourCycle === 12 }),
    timeZone: zone?.timeZone ?? 'UTC',
    ...(zone && { timeZoneName: 'short' }),
  });
  const time = given ? wallTime(given).getTime() : 0;
  const placeholders = PLACEHOLDERS[new Intl.Locale(locale).language] ?? PLACEHOLDERS.en;
  return formatter.formatToParts(new Date(time - (zone?.offset ?? 0))).map(({ type, value: text }) => {
    const isLiteral = type === 'literal';
    // The name of the time zone comes with the time: it is never asked for.
    const isAsked = !isLiteral && type !== 'timeZoneName';
    const empty = TIME.includes(type) ? '––' : (placeholders[type] ?? text);
    return { type, isLiteral, isPlaceholder: isAsked && !value, text: isLiteral ? text.replace(/\u202f/g, ' ') : value || !isAsked ? text : empty };
  });
}

interface FieldPart {
  /** The value to show and, with a name, to send. */
  value: DateValue | TimeValue | null;
  name?: string;
}

interface StillFieldProps extends FieldFormat {
  rootRef?: Ref<HTMLDivElement>;
  kind?: 'date' | 'time';
  /** One date or time; two for a range. */
  parts: FieldPart[];
  placeholderValue?: DateValue | TimeValue | null;
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  size: 'md' | 'lg';
  className: string;
  /** The button at the end of the field. */
  action?: ReactNode;
  name?: string;
  form?: string;
  isRequired?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

/** A date or time field before the hydration. The values are in the form already, so it can be sent without JavaScript. */
export function StillField({
  rootRef,
  kind = 'date',
  parts,
  placeholderValue,
  label,
  description,
  errorMessage,
  size,
  className,
  action,
  name,
  form,
  isRequired,
  isInvalid,
  isDisabled,
  isReadOnly,
  granularity,
  hourCycle,
  hideTimeZone,
  shouldForceLeadingZeros,
  ...props
}: StillFieldProps) {
  const { locale } = useLocale();
  // As in the field of React Aria: the id names the box, the data attributes stand on the field around it.
  const { id, ...data } = rootAttributes(props);
  const format = { granularity, hourCycle, hideTimeZone, shouldForceLeadingZeros };
  return (
    // A text field gives the label, the helper text and the messages of the server their places.
    <AriaTextField
      {...data}
      ref={rootRef}
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
      name={name}
      isRequired={isRequired}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      className={className}
    >
      {label && <FieldLabel isRequired={isRequired}>{label}</FieldLabel>}
      <div id={id} className={cx('medo-input', `medo-input--${size}`, 'medo-date-box')}>
        {parts.map(({ value }, i) => [
          i > 0 && (
            <span key="dash" className="medo-date-box__dash" aria-hidden="true">
              –
            </span>
          ),
          <div key={i} className="medo-date-input" data-disabled={isDisabled || undefined} data-invalid={isInvalid || undefined}>
            {partsOf(value, placeholderValue, kind, format, locale).map((part, n) => (
              <span key={n} className="medo-date-segment" data-type={part.isLiteral ? 'literal' : part.type} data-placeholder={part.isPlaceholder || undefined}>
                {part.text}
              </span>
            ))}
          </div>,
        ])}
        {action}
      </div>
      <FieldFooter description={description} errorMessage={errorMessage} />
      {parts.map((part, i) => part.name && <input key={i} type="hidden" name={part.name} form={form} value={part.value?.toString() ?? ''} disabled={isDisabled} />)}
    </AriaTextField>
  );
}

/* ---------- Calendar ---------- */

interface StillCalendarProps {
  rootRef?: Ref<HTMLDivElement>;
  /** The day the calendar opens on. Without one it opens on today, and only the browser knows when that is. */
  focused: DateValue | null | undefined;
  /** The chosen day, or the first and the last one. */
  selected?: { start: DateValue; end: DateValue } | null;
  isRange?: boolean;
  months: number;
  /** The second month is only there where the window is not that of a phone. */
  isSecondMonthForDesktop?: boolean;
  size: 'md' | 'lg';
  showWeekNumbers?: boolean;
  texts: CalendarTexts;
  weeksInMonth?: number;
  className: string;
  minValue?: DateValue | null;
  maxValue?: DateValue | null;
  firstDayOfWeek?: Parameters<typeof startOfWeek>[2];
  isDateUnavailable?: (date: DateValue, anchorDate: CalendarDate | null) => boolean;
  isDisabled?: boolean;
  isoWeek: (date: CalendarDate) => number;
  'aria-label'?: string;
}

/** A calendar before the hydration: the month of the date the app gave, or an empty month with the height of any. */
export function StillCalendar({
  rootRef,
  focused,
  selected,
  isRange,
  months,
  isSecondMonthForDesktop,
  size,
  showWeekNumbers,
  texts: t,
  weeksInMonth,
  className,
  minValue,
  maxValue,
  firstDayOfWeek,
  isDateUnavailable,
  isDisabled,
  isoWeek,
  ...props
}: StillCalendarProps) {
  const { locale } = useLocale();
  const system = createCalendar(new DateFormatter(locale).resolvedOptions().calendar as Parameters<typeof createCalendar>[0]);
  const day = (value: DateValue) => toCalendar(toCalendarDate(value), system);
  const min = minValue && day(minValue);
  const max = maxValue && day(maxValue);

  // The first month, as React Aria chooses it.
  let first = focused ? day(focused) : undefined;
  if (first && min) first = maxDate(first, min)!;
  if (first && max) first = minDate(first, max)!;
  first = first && startOfMonth(first);
  if (first && max) first = minDate(first, startOfMonth(max).subtract({ months: months - 1 }))!;

  const buttonSize = size === 'lg' ? 'lg' : 'sm';
  const monthTitle = new DateFormatter(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const title = (date?: CalendarDate) => (date ? monthTitle.format(wallTime(date)) : '\u00a0');
  const weekday = new DateFormatter(locale, { weekday: 'short', timeZone: 'UTC' });
  // Every week has the same names, so any will do.
  const week = startOfWeek(new CalendarDate(2001, 1, 1), locale, firstDayOfWeek);
  const list = Array.from({ length: months }, (_, i) => ({ date: first?.add({ months: i }), isLate: i > 0 && isSecondMonthForDesktop }));
  const from = selected && day(selected.start);
  const to = selected && day(selected.end);

  const cell = (date: CalendarDate, month: CalendarDate, column: number) => {
    const isOutside = !isSameMonth(date, month);
    const isOut = (min && date.compare(min) < 0) || (max && date.compare(max) > 0) || isOutside || isDisabled;
    return (
      <td key={column}>
        <div
          className="medo-calendar__cell"
          data-outside-month={isOutside || undefined}
          data-disabled={isOut || undefined}
          data-unavailable={isDateUnavailable?.(date, null) || undefined}
          data-selected={(!isOutside && from && to && date.compare(from) >= 0 && date.compare(to) <= 0) || undefined}
          data-selection-start={(isRange && from && isSameDay(date, from)) || undefined}
          data-selection-end={(isRange && to && isSameDay(date, to)) || undefined}
        >
          <span className="medo-calendar__day" data-week={showWeekNumbers && column === 0 ? isoWeek(date.add({ days: 3 })) : undefined}>
            {date.day}
          </span>
        </div>
      </td>
    );
  };

  return (
    <div {...rootAttributes(props)} ref={rootRef} className={className} role="group" aria-label={props['aria-label']}>
      <div className="medo-calendar__body">
        <div className="medo-calendar__headers">
          {list.map(({ date, isLate }, i) => (
            <div key={i} className={cx('medo-calendar__header', 'medo-keep-size', isLate && 'medo-calendar__late')}>
              <Button slot={null} variant="ghost" size={buttonSize} endIcon={<ChevronDown />} aria-label={t.chooseMonth(title(date))} className="medo-calendar__title">
                {title(date)}
              </Button>
              <div className="medo-calendar__nav">
                {i === 0 && <IconButton slot={null} size={buttonSize} icon={<ChevronLeft />} aria-label={t.previousMonth} />}
                {i === 0 && isSecondMonthForDesktop && (
                  <IconButton slot={null} size={buttonSize} icon={<ChevronRight />} aria-label={t.nextMonth} className="medo-calendar__sole" />
                )}
                {i === months - 1 && <IconButton slot={null} size={buttonSize} icon={<ChevronRight />} aria-label={t.nextMonth} />}
              </div>
            </div>
          ))}
        </div>
        <div className="medo-calendar__months">
          {list.map(({ date, isLate }, i) => {
            const rows = weeksInMonth ?? (date ? getWeeksInMonth(date, locale, firstDayOfWeek) : 6);
            const start = date && startOfWeek(date, locale, firstDayOfWeek);
            return (
              <div key={i} className={cx('medo-calendar__month', showWeekNumbers && 'medo-calendar__month--weeks', isLate && 'medo-calendar__late')}>
                {showWeekNumbers && (
                  <span className="medo-calendar__weeks-label" aria-hidden="true">
                    {t.weekNumber}
                  </span>
                )}
                <table className="medo-calendar__grid" cellPadding={0}>
                  <thead aria-hidden="true">
                    <tr>
                      {Array.from({ length: 7 }, (_, d) => (
                        <th key={d} className="medo-calendar__weekday">
                          {weekdayText(weekday.format(wallTime(week.add({ days: d }))))}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: rows }, (_, row) => (
                      <tr key={row}>
                        {Array.from({ length: 7 }, (_, d) =>
                          date && start ? (
                            cell(start.add({ weeks: row, days: d }), date, d)
                          ) : (
                            <td key={d}>
                              <div className="medo-calendar__cell" />
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** “Mo”, “Tu”: two letters, without the dot some languages add. */
export const weekdayText = (day: string) => day.replace(/\.$/, '').slice(0, 2);
