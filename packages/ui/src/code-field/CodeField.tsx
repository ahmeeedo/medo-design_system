'use client';

import { useContext, useRef, useState, type CSSProperties, type ReactNode, type SyntheticEvent } from 'react';
import { Input as AriaInput, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { CircleCheck } from 'lucide-react';
import { clearErrorWhenValid, FieldFooter, FieldLabel } from '../field/Field';
import { FormPendingContext } from '../form/pending';
import { useMessages } from '../i18n/I18n';
import { Spinner } from '../progress/Progress';
import { cx } from '../utils/cx';

export interface CodeFieldProps extends Omit<
  AriaTextFieldProps,
  'children' | 'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode' | 'pattern' | 'minLength' | 'maxLength'
> {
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
    if (next === code) return;
    run.current++;
    setChecked('none');
    setFailure(null);
    setOwn(next);
    onChange?.(next);
    if (next.length === places) complete(next);
  };
  /** With places the caret always stands after the last character, so the places can show where the next one goes. */
  const keepCaretAtTheEnd = (event: SyntheticEvent<HTMLInputElement>) => {
    const el = event.currentTarget;
    const end = el.value.length;
    const all = el.selectionStart === 0 && el.selectionEnd === end;
    if (!all && (el.selectionStart !== end || el.selectionEnd !== end)) el.setSelectionRange(end, end);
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
  const active = Math.min(code.length, places - 1);
  const field = (
    <AriaInput
      ref={input}
      className={variant === 'field' ? 'medo-input__control medo-code-field__control' : 'medo-code-field__input'}
      spellCheck={false}
      autoCapitalize={characters === 'digits' ? 'off' : 'characters'}
      autoCorrect="off"
      onInput={clearErrorWhenValid}
      onSelect={variant === 'field' ? undefined : keepCaretAtTheEnd}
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
                data-caret={(isFocused && !isChecking && i === code.length) || undefined}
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
        ) : null}
      </div>
    </AriaTextField>
  );
}
