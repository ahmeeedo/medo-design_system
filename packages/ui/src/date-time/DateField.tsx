'use client';

import { useContext, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode, type RefObject } from 'react';
import {
  DateField as AriaDateField,
  DateFieldStateContext,
  DateInput,
  DateSegment,
  TimeField as AriaTimeField,
  TimeFieldStateContext,
  type DateFieldProps as AriaDateFieldProps,
  type DateValue,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
  type ValidationResult,
  useLocale,
} from 'react-aria-components';
import { DateFormatter, getLocalTimeZone } from '@internationalized/date';
import { Clock } from 'lucide-react';
import { FieldFooter, FieldLabel, useClearError } from '../field/Field';
import { ListBox, Option } from '../listbox/ListBox';
import { Popover, PopoverTrigger } from '../popover/Popover';
import { InputAction } from '../text-field/TextField';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useHydrated } from '../utils/useHydrated';
import { useMessages, type Messages } from '../i18n/I18n';
import { StillField } from './BeforeHydration';

/**
 * U+202F (narrow no-break space, before AM/PM in en-US) becomes a plain space. ICU versions differ here – Node and
 * some browsers write U+202F, others a space –, so a field rendered on the server would not hydrate. Literals are
 * hidden from screen readers (React Aria), so they hear the same.
 */
const literalText = (text: string) => text.replace(/\u202f/g, ' ');

/** Texts that name the limit of a date or a time. */
export type LimitTexts = Pick<Messages['datePicker'], 'beforeMin' | 'afterMax' | 'unavailable'>;

const hasTime = (value: DateValue) => 'hour' in value;

/**
 * Messages that name the rule a date breaks, in the language of the app: React Aria's own come in the one of the
 * browser. A limit with a time says the time too. `reversed` is asked only when both limits are broken.
 */
export function useLimitMessages(t: LimitTexts, minValue?: DateValue | null, maxValue?: DateValue | null) {
  const { locale } = useLocale();
  const show = (limit: DateValue) =>
    new DateFormatter(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      ...(hasTime(limit) && { hour: '2-digit', minute: '2-digit' }),
      timeZone: getLocalTimeZone(),
    }).format(limit.toDate(getLocalTimeZone()));
  return ({ validationDetails: v }: ValidationResult) => {
    if (v.rangeUnderflow && minValue) return t.beforeMin(show(minValue));
    if (v.rangeOverflow && maxValue) return t.afterMax(show(maxValue));
    if (v.badInput) return t.unavailable;
    return undefined; // the built-in message of the field
  };
}

/**
 * A date with an empty part: React Aria keeps the last complete date, and a form would send it although the field
 * shows something else. The form asks for the rest instead. Also clears the message when the date is complete.
 */
function useCompleteDate(ref: RefObject<HTMLElement | null>, first: boolean) {
  const m = useMessages().validation;
  const date = useContext(DateFieldStateContext);
  const time = useContext(TimeFieldStateContext);
  const state = date ?? time;
  const parts = state?.segments.filter((segment) => segment.isEditable) ?? [];
  const empty = parts.filter((segment) => segment.isPlaceholder).length;
  const incomplete = first && empty > 0 && empty < parts.length;
  const was = useRef(false);
  // After every render: React Aria writes the validity of the field into its inputs each time.
  useEffect(() => {
    if (!first || !state || (!incomplete && !was.current)) return;
    const field = ref.current?.closest('.medo-field');
    const inputs = field?.querySelectorAll<HTMLInputElement>('input') ?? [];
    was.current = incomplete;
    if (!incomplete) return;
    for (const input of inputs) input.setCustomValidity(m.incompleteDate);
    state.updateValidation({
      isInvalid: true,
      validationErrors: [m.incompleteDate],
      validationDetails: { ...state.realtimeValidation.validationDetails, customError: true, valid: false },
    });
    // The field already shows another message (“Fill in this field.”): this one says what is missing now.
    const shown = state.displayValidation;
    if (shown.isInvalid && !shown.validationErrors.includes(m.incompleteDate)) state.commitValidation();
  });
  useClearError(ref, first ? state : null, state?.value);
}

/** One segment: a spinbutton, or a literal (separator) in the same character on server and browser. */
export function Segment({ segment }: { segment: ComponentProps<typeof DateSegment>['segment'] }) {
  const ref = useRef<HTMLDivElement>(null);
  const date = useContext(DateFieldStateContext);
  const time = useContext(TimeFieldStateContext);
  const segments = (date ?? time)?.segments;
  useCompleteDate(ref, segment.isEditable && segment.type === segments?.find((s) => s.isEditable)?.type);
  return (
    <DateSegment ref={ref} segment={segment} className="medo-date-segment">
      {segment.type === 'literal' ? literalText(segment.text) : undefined}
    </DateSegment>
  );
}

/**
 * The segments inside the Input look. Digits only; a complete segment jumps to the next one. Separators come
 * from the locale (de: TT.MM.JJJJ, 24 h) and are never typed. Styles: `medo-date-box`, `medo-date-segment`.
 */
export function DateSegments({ size = 'md', children }: { size?: 'md' | 'lg'; children?: ReactNode }) {
  return (
    <div className={cx('medo-input', `medo-input--${size}`, 'medo-date-box')}>
      <DateInput className="medo-date-input">{(segment) => <Segment segment={segment} />}</DateInput>
      {children}
    </div>
  );
}

interface FieldBase {
  /** Visible label. Without it set `aria-label`. */
  label?: ReactNode;
  /** Text under the field, linked to it for screen readers. */
  description?: ReactNode;
  /** A function gets the validation details (rangeUnderflow, rangeOverflow, badInput), so the message can name the rule. */
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  /** md 40, lg 48 px. On a phone always 48 px. */
  size?: 'md' | 'lg';
  className?: string;
}

/* ---------- Date field ---------- */

export interface DateFieldProps<T extends DateValue> extends Omit<AriaDateFieldProps<T>, 'children' | 'className' | 'style'>, FieldBase, RefProp<HTMLDivElement> {}

/**
 * Date field – type a date without a calendar. React Aria DateField: every segment is a
 * spinbutton (“day”, “month”, “year”), Up arrow / Down arrow change it, Left arrow / Right arrow move, Backspace clears, a pasted date fills all.
 * `granularity="minute"` adds the time. For a calendar use DatePicker.
 */
export function DateField<T extends DateValue>({ label, description, errorMessage, size = 'md', className, ...props }: DateFieldProps<T>) {
  const messages = useLimitMessages(useMessages().datePicker, props.minValue, props.maxValue);
  const classes = cx('medo-field', 'medo-date-field', className);
  const value = props.value !== undefined ? props.value : (props.defaultValue ?? null);
  if (!useHydrated()) {
    return (
      <StillField
        {...props}
        rootRef={props.ref}
        parts={[{ value, name: props.name }]}
        label={label}
        description={description}
        errorMessage={errorMessage ?? messages}
        size={size}
        className={classes}
      />
    );
  }
  return (
    <AriaDateField<T> shouldForceLeadingZeros {...props} className={classes}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <DateSegments size={size} />
      <FieldFooter description={description} errorMessage={errorMessage ?? messages} />
    </AriaDateField>
  );
}

/* ---------- Time field ---------- */

export interface TimeSlot {
  /** The time of the slot. */
  value: TimeValue;
  /** Booked slots stay visible, disabled, with the reason (“Booked”). */
  isDisabled?: boolean;
  /** Why it is disabled (“Booked”), shown next to the time. */
  reason?: string;
}

export interface TimeFieldProps extends Omit<AriaTimeFieldProps<TimeValue>, 'children' | 'className' | 'style'>, FieldBase, RefProp<HTMLDivElement> {
  /** Optional fixed times (e.g. every 15 min). Adds a clock button that opens them. No clock faces. */
  slots?: TimeSlot[];
  /** Name of the clock button and the list. */
  slotsLabel?: string;
}

/**
 * Time field – type a time. HH:MM, 24 h in de – from the locale. Typing only;
 * with `slots` a clock button opens a list of fixed times (bookings), booked ones disabled with a reason.
 */
export function TimeField({
  label,
  description,
  errorMessage,
  size = 'md',
  slots,
  slotsLabel: slotsLabelProp,
  className,
  defaultValue,
  onChange,
  ...props
}: TimeFieldProps) {
  const m = useMessages();
  const slotsLabel = slotsLabelProp ?? m.datePicker.availableTimes;
  // Controlled inside, so a picked slot shows also when the app passes only defaultValue.
  const [inner, setInner] = useState<TimeValue | null>(defaultValue ?? null);
  const value = props.value !== undefined ? props.value : inner;
  const change = (v: TimeValue | null) => {
    setInner(v);
    onChange?.(v);
  };
  const { locale } = useLocale();
  const format = useMemo(
    () => new DateFormatter(locale, { hour: '2-digit', minute: '2-digit', hourCycle: props.hourCycle === 12 ? 'h12' : props.hourCycle === 24 ? 'h23' : undefined }),
    [locale, props.hourCycle],
  );
  const key = (v?: TimeValue | null) => (v ? `${v.hour}:${v.minute}` : '');
  const text = (v: TimeValue) => format.format(new Date(2000, 0, 1, v.hour, v.minute));
  const messages = ({ validationDetails: v }: ValidationResult) => {
    if (v.rangeUnderflow && props.minValue) return m.datePicker.timeBeforeMin(text(props.minValue));
    if (v.rangeOverflow && props.maxValue) return m.datePicker.timeAfterMax(text(props.maxValue));
    return undefined;
  };
  const classes = cx('medo-field', 'medo-date-field', 'medo-time-field', className);
  const slotsButton = <InputAction icon={<Clock />} aria-label={slotsLabel} isDisabled={props.isDisabled || props.isReadOnly} />;
  if (!useHydrated()) {
    return (
      <StillField
        {...props}
        rootRef={props.ref}
        kind="time"
        parts={[{ value, name: props.name }]}
        label={label}
        description={description}
        errorMessage={errorMessage ?? messages}
        size={size}
        className={classes}
        action={slots && slotsButton}
      />
    );
  }

  return (
    <AriaTimeField shouldForceLeadingZeros {...props} value={value} onChange={change} className={classes}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <DateSegments size={size}>
        {slots && (
          <PopoverTrigger>
            {slotsButton}
            <Popover size="auto" aria-label={slotsLabel} placement="bottom end" className="medo-time-slots">
              {(close) => (
                <ListBox
                  aria-label={slotsLabel}
                  size={size}
                  autoFocus
                  selectionMode="single"
                  selectedKeys={value ? [key(value)] : []}
                  disabledKeys={slots.filter((s) => s.isDisabled).map((s) => key(s.value))}
                  onSelectionChange={(keys) => {
                    const slot = slots.find((s) => keys !== 'all' && keys.has(key(s.value)));
                    if (slot) change(slot.value);
                    close();
                  }}
                >
                  {slots.map((s) => (
                    <Option key={key(s.value)} id={key(s.value)} textValue={text(s.value)} description={s.isDisabled ? s.reason : undefined}>
                      {text(s.value)}
                    </Option>
                  ))}
                </ListBox>
              )}
            </Popover>
          </PopoverTrigger>
        )}
      </DateSegments>
      <FieldFooter description={description} errorMessage={errorMessage ?? messages} />
    </AriaTimeField>
  );
}
