'use client';

import { useContext, useEffect, useLayoutEffect, useRef, useState, type ClipboardEvent, type CSSProperties, type FormEvent, type InputEvent, type KeyboardEvent, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { FieldErrorContext, Input as AriaInput, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { CircleCheck } from 'lucide-react';
import { clearErrorWhenValid, FieldFooter, FieldLabel } from '../field/Field';
import { FormPendingContext } from '../form/pending';
import { useMessages } from '../i18n/I18n';
import { Spinner } from '../progress/Progress';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface CodeFieldProps
  extends Omit<
      AriaTextFieldProps,
      'children' | 'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'pattern' | 'minLength' | 'maxLength'
    >,
    RefProp<HTMLDivElement> {
  /** Visible label, such as “Code” or “PIN”. */
  label?: ReactNode;
  /** Helper text below the field, such as where the code was sent. */
  description?: ReactNode;
  /** Message when the field is invalid. A rejected check shows its own message. */
  errorMessage?: ReactNode;
  /** The code. Letters are upper case; spaces and dashes of a pasted code are left out. */
  value?: string;
  /** The code the field starts with, when the app does not hold the value. */
  defaultValue?: string;
  /** Called with the code after every change. */
  onChange?: (code: string) => void;
  /**
   * Called with the code when its last character is entered. Return a promise to check the code in the background: the
   * field is locked and says that it checks until the promise settles. A rejected promise shows its message as the
   * error, and the code stays.
   */
  onComplete?: (code: string) => void | Promise<unknown>;
  /** false: a complete code does not send the form it stands in. People then press the button. */
  autoSubmit?: boolean;
  /** Number of characters, 4 to 8. */
  length?: number;
  /** boxes: one box per character. field: one plain field. lines: a line below each character. */
  variant?: 'boxes' | 'field' | 'lines';
  /** md 40, lg 48 px. On a phone always 48 px. */
  size?: 'md' | 'lg';
  /** digits brings up the number keys of a phone. alphanumeric takes letters and digits. */
  characters?: 'digits' | 'alphanumeric';
  /** Shows dots in place of the characters, for a PIN. */
  isMasked?: boolean;
  /** Shows a code of six or eight characters as two groups, which is easier to compare with a message. */
  grouped?: boolean;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/**
 * What is wrong with a complete code, for screen readers. The focus stays in the field while the code is checked, so
 * nobody would hear the message below the field. It stands in the status that said “Checking the code”. The message of
 * the server (Form, FieldErrors) comes through React Aria.
 */
function SpokenError({ failure, errorMessage }: { failure: ReactNode; errorMessage: ReactNode }) {
  const validation = useContext(FieldErrorContext);
  const fromServer = validation?.validationDetails.customError ? validation.validationErrors.join(' ') : '';
  const text = failure ?? (validation?.isInvalid ? fromServer || errorMessage : null);
  return text ? <span className="medo-visually-hidden">{text}</span> : null;
}

/**
 * A short code that people get by email, by text message or from an app. It is one text field: people type or paste the
 * code, a phone offers it from a text message, and screen readers hear one field. When the code is complete it can be
 * checked in the background, and the form is sent when it is right.
 */
export function CodeField({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  onComplete,
  autoSubmit = true,
  length = 4,
  variant = 'boxes',
  size = 'md',
  characters = 'digits',
  isMasked = false,
  grouped = false,
  className,
  ...props
}: CodeFieldProps) {
  const t = useMessages().codeField;
  const places = Math.min(8, Math.max(4, Math.round(length)));
  /** What counts as the code: only the characters the field takes, as many as it has places. */
  const clean = (text: string) => (characters === 'digits' ? text.replace(/\D/g, '') : text.replace(/[^0-9a-z]/gi, '').toUpperCase()).slice(0, places);

  const [own, setOwn] = useState(defaultValue ?? '');
  const code = clean(value ?? own);
  const input = useRef<HTMLInputElement>(null);
  const [isFocused, setFocused] = useState(false);
  /** Where the next character goes: on the place with this number. As many as the code has: behind the last one. */
  const [caret, setCaret] = useState(code.length);
  /** Where the caret goes after a change, once the field has its new value. */
  const nextCaret = useRef<number | null>(null);
  /** A character in the middle was deleted: the next one goes back into that gap instead of replacing its neighbor. */
  const fillsGap = useRef(false);
  /** The character that was just typed is none the field takes, so the code stays as it is. */
  const isRefused = useRef(false);
  /** The form is being reset. React Aria reports the value from the start as any change, but nobody entered that code. */
  const isReset = useRef(false);
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const onReset = () => {
      isReset.current = true;
      setTimeout(() => (isReset.current = false), 0);
    };
    // In the capture phase, so it is known before React Aria brings the value back.
    form.addEventListener('reset', onReset, true);
    return () => form.removeEventListener('reset', onReset, true);
  }, [props.form]);
  // The check of a complete code. `run` counts the checks, so a late answer for an older code is dropped.
  const run = useRef(0);
  const [checked, setChecked] = useState<'none' | 'checking' | 'right'>('none');
  const latest = useRef(code);
  latest.current = code;
  // What the check says counts only for the complete code it was made for.
  const check = code.length === places ? checked : 'none';
  const [failure, setFailure] = useState<ReactNode>(null);
  const formIsSaving = useContext(FormPendingContext);
  const isChecking = check === 'checking' || (formIsSaving && code.length === places);

  const fail = (reason: unknown) => setFailure(typeof reason === 'string' && reason ? reason : reason instanceof Error && reason.message ? reason.message : t.wrong);
  /** Sends the form the field stands in. A moment later, when React Aria has taken an older message back. */
  const send = () => {
    const el = input.current;
    if (!autoSubmit || !el?.form) return;
    setTimeout(() => {
      // A message of the server belongs to the old code: the new one is worth a new try (the rule of useClearError).
      el.dispatchEvent(new Event('change', { bubbles: true }));
      setTimeout(() => el.form?.requestSubmit(), 0);
    }, 0);
  };
  const complete = (next: string) => {
    const id = ++run.current;
    let result: void | Promise<unknown>;
    try {
      result = onComplete?.(next);
    } catch (reason) {
      fail(reason);
      return;
    }
    if (!result || typeof result.then !== 'function') {
      send();
      return;
    }
    setChecked('checking');
    result.then(
      () => {
        if (run.current !== id) return;
        // The app changed the code while it was checked: the answer belongs to the old one.
        if (latest.current !== next) return setChecked('none');
        setChecked('right');
        send();
      },
      (reason: unknown) => {
        if (run.current !== id) return;
        setChecked('none');
        if (latest.current === next) fail(reason);
      },
    );
  };
  const change = (text: string) => {
    const next = clean(text);
    if (next === code || isRefused.current) return;
    run.current++;
    setChecked('none');
    setFailure(null);
    setOwn(next);
    onChange?.(next);
    if (!isReset.current && next.length === places) complete(next);
  };

  /*
   * With places, one place is always the current one: the caret is not seen, the ring on the place is. On a filled
   * place its character is selected, so the browser replaces it with the next one that is typed. All of this is
   * selection in one real text field, so paste, autofill and the keys of a phone work as in any other.
   */
  const hasPlaces = variant !== 'field';
  const moveTo = (place: number) => {
    const el = input.current;
    const end = code.length;
    nextCaret.current = null;
    const at = Math.min(Math.max(0, place), end);
    // Setting a selection would take the focus in Safari.
    if (el && document.activeElement === el) el.setSelectionRange(at, fillsGap.current ? at : Math.min(at + 1, end));
    setCaret(at);
  };
  useLayoutEffect(() => {
    if (nextCaret.current === null) return;
    const place = nextCaret.current;
    // The code is complete again, so there is no gap left to fill.
    if (code.length === places) fillsGap.current = false;
    moveTo(place);
  });
  /** The browser moved the caret (a key of a phone, a screen reader): the place it stands on is the current one. */
  const followCaret = (event: SyntheticEvent<HTMLInputElement>) => {
    const el = event.currentTarget;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const last = el.value.length;
    // A change is on its way, and it says itself where the caret goes.
    if (nextCaret.current !== null || el.value !== code) return;
    // All of it is selected, to copy or replace it. Nothing is selected behind the last character.
    if ((last > 1 && start === 0 && end === last) || start === last) setCaret(last);
    else if (end - start === 1 || fillsGap.current) setCaret(start);
    else moveTo(start);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // In a complete code the ring stands on the last place, also when the caret is behind it.
    const current = Math.min(caret, places - 1);
    const target = { ArrowLeft: current - 1, ArrowRight: Math.min(current + 1, places - 1), Home: 0, End: code.length }[event.key];
    if (target === undefined || (event.shiftKey && (event.key === 'Home' || event.key === 'End'))) return;
    event.preventDefault();
    fillsGap.current = false;
    moveTo(target);
  };
  /** The text of the field is not seen, and it is narrower than the places: a press counts for the place below it. */
  const onPress = (event: MouseEvent<HTMLInputElement>) => {
    // The second press selects all, as in every text field. A click from a script or a screen reader can come without a
    // position; the caret then stays where it is.
    const box = event.currentTarget.getBoundingClientRect();
    if (event.detail !== 1 || event.clientY < box.top || event.clientY > box.bottom) return;
    const drawn = [...(event.currentTarget.parentElement?.querySelectorAll('.medo-code-field__place') ?? [])];
    const distance = (el: Element) => {
      const { left, right } = el.getBoundingClientRect();
      return Math.max(left - event.clientX, event.clientX - right, 0);
    };
    const nearest = drawn.reduce((best, el, i) => (distance(el) < distance(drawn[best]) ? i : best), 0);
    fillsGap.current = false;
    moveTo(nearest);
  };
  const onInput = (event: FormEvent<HTMLInputElement>) => {
    clearErrorWhenValid(event);
    if (!hasPlaces) return;
    const el = event.currentTarget;
    const { inputType = '', data } = event.nativeEvent as globalThis.InputEvent;
    const typed = clean(el.value);
    const start = clean(el.value.slice(0, el.selectionStart ?? el.value.length)).length;
    // Where onBeforeInput could not stop a character (the keys of some phones), it has replaced another one by now.
    isRefused.current = !!data && !clean(data);
    if (isRefused.current || typed === code) {
      // The code stays, so nothing is rendered. React puts the value back first, which moves the caret to the end.
      queueMicrotask(() => {
        isRefused.current = false;
        moveTo(start);
      });
      return;
    }
    if (inputType.startsWith('delete')) fillsGap.current = start < typed.length;
    nextCaret.current = start;
  };
  /** A character the field does not take would delete the one it replaces. */
  const onBeforeInput = (event: InputEvent<HTMLInputElement>) => {
    if (event.data && !clean(event.data)) event.preventDefault();
  };
  /** A whole code replaces what is there, wherever the caret stands. */
  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = clean(event.clipboardData.getData('text'));
    if (pasted.length < places || props.isReadOnly || isChecking) return;
    event.preventDefault();
    fillsGap.current = false;
    nextCaret.current = places;
    change(pasted);
  };

  // People are told before that the code is sent by itself (WCAG 3.2.2); screen readers hear it with the field.
  const told = autoSubmit ? (
    <>
      {description}
      <span className="medo-visually-hidden"> {t.sentWhenComplete}</span>
    </>
  ) : (
    description
  );
  const active = Math.min(caret, code.length, places - 1);
  const field = (
    <AriaInput
      ref={input}
      className={variant === 'field' ? 'medo-input__control medo-code-field__control' : 'medo-code-field__input'}
      spellCheck={false}
      autoCapitalize={characters === 'digits' ? 'off' : 'characters'}
      autoCorrect="off"
      onInput={onInput}
      onPaste={onPaste}
      {...(hasPlaces && { onBeforeInput, onClick: onPress, onKeyDown, onSelect: followCaret })}
    />
  );

  return (
    <AriaTextField
      autoComplete="one-time-code"
      {...props}
      value={code}
      onChange={change}
      type={isMasked ? 'password' : 'text'}
      inputMode={characters === 'digits' ? 'numeric' : 'text'}
      isReadOnly={props.isReadOnly || isChecking}
      // false counts as not set, so the field can still report a code that is not complete.
      isInvalid={props.isInvalid || failure !== null || undefined}
      validate={(text) => (text && text.length < places ? t.incomplete(places) : (props.validate?.(text) ?? null))}
      onFocusChange={(focused) => {
        setFocused(focused);
        props.onFocusChange?.(focused);
      }}
      className={cx('medo-field', 'medo-code-field', `medo-code-field--${variant}`, `medo-code-field--${size}`, className)}
      style={{ '--_length': places } as CSSProperties}
      data-checking={isChecking || undefined}
    >
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      {variant === 'field' ? (
        <div className={cx('medo-input', `medo-input--${size}`, 'medo-code-field__box')}>{field}</div>
      ) : (
        <div className="medo-code-field__box">
          {field}
          <span className="medo-code-field__places" aria-hidden="true">
            {Array.from({ length: places }, (_, i) => (
              <span
                key={i}
                className="medo-code-field__place"
                data-filled={i < code.length || undefined}
                data-active={(isFocused && !isChecking && i === active) || undefined}
                data-caret={(isFocused && !isChecking && i === active && (i === code.length || fillsGap.current)) || undefined}
                data-group-start={(grouped && places % 2 === 0 && places >= 6 && i === places / 2) || undefined}
              >
                {i < code.length ? isMasked ? <span className="medo-code-field__dot" /> : code[i] : null}
              </span>
            ))}
          </span>
        </div>
      )}
      <FieldFooter description={told} errorMessage={failure ?? errorMessage} />
      {/* Always in the page, so screen readers hear the text when it comes. */}
      <div className="medo-code-field__status" role="status">
        {isChecking ? (
          <>
            <Spinner size="sm" decorative />
            <span>{t.checking}</span>
          </>
        ) : check === 'right' ? (
          <span className="medo-code-field__right">
            <CircleCheck aria-hidden="true" />
            <span>{t.right}</span>
          </span>
        ) : code.length === places ? (
          <SpokenError failure={failure} errorMessage={errorMessage} />
        ) : null}
      </div>
    </AriaTextField>
  );
}
