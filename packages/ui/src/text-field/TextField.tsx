'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Input as AriaInput,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  type ButtonProps as AriaButtonProps,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { Eye, EyeOff } from 'lucide-react';
import { clearErrorWhenValid, FieldFooter, FieldLabel } from '../field/Field';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export type InputSize = 'sm' | 'md' | 'lg';

interface TextFieldBaseProps extends Omit<AriaTextFieldProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /**
   * Visible label. Always set one: a placeholder is no label. Without it set `aria-label`, only where the context
   * names the field (a table row, a filter bar), like Select and NumberField.
   */
  label?: ReactNode;
  /** Helper text below the field. Replaced by the error message when invalid. */
  description?: ReactNode;
  /** Error text shown when the field is invalid (isInvalid or failed validation). */
  errorMessage?: ReactNode;
  /** Example of the expected input (“name@example.com”). Disappears when typing. Never put needed information here. */
  placeholder?: string;
  /** Decorative icon before the text (hidden from screen readers). */
  leadingIcon?: ReactNode;
  /** Trailing action, such as a button that clears the field. A field with `type="password"` brings its own button that shows the password; a trailing action given here takes its place. */
  trailing?: ReactNode;
  /** Soft limit: typing beyond is allowed, the counter turns red. Validate on submit. */
  characterLimit?: number;
  /** sm 32, md 40, lg 48 px. On a phone always 48 px. Multi-line: md or lg only. */
  size?: InputSize;
  /** Multi-line text (Textarea): min 3 rows, grows up to 8 rows. */
  multiline?: boolean;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/** Multi-line text has no sm: a small box is too tight to write in. */
type SizeRule = { multiline?: false } | { multiline: true; size?: Exclude<InputSize, 'sm'> };

export type TextFieldProps = TextFieldBaseProps & SizeRule;

/** Text input with label, helper and error text (Field + Input / Textarea). */
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  size = 'md',
  leadingIcon,
  trailing,
  multiline,
  characterLimit,
  className,
  onChange,
  ...props
}: TextFieldProps) {
  const [length, setLength] = useState((props.value ?? props.defaultValue ?? '').length);
  // An empty field of a database arrives as null: treated as empty, like a native input does.
  const value = props.value === null ? '' : props.value;
  const count = value?.length ?? length;

  // A password: hidden as dots, with a button that shows it. Hidden again when the form is sent, so the browser
  // does not keep it as plain text. A hint says when Caps Lock is on.
  const t = useMessages().textField;
  const isPassword = props.type === 'password' && !multiline;
  const hasOwnButton = isPassword && trailing === undefined;
  const input = useRef<HTMLInputElement>(null);
  const [isShown, setShown] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  useEffect(() => {
    const form = isShown ? input.current?.form : null;
    if (!form) return;
    const hide = () => {
      if (input.current) input.current.type = 'password';
      setShown(false);
    };
    form.addEventListener('submit', hide);
    return () => form.removeEventListener('submit', hide);
  }, [isShown]);
  const readCapsLock = isPassword ? (event: KeyboardEvent<HTMLInputElement>) => setCapsLock(event.getModifierState('CapsLock')) : undefined;

  return (
    <AriaTextField
      {...(isPassword ? { autoCapitalize: 'none' as const, spellCheck: 'false' } : null)}
      {...props}
      type={hasOwnButton && isShown ? 'text' : props.type}
      value={value}
      className={cx('medo-field', className)}
      onChange={(value) => {
        setLength(value.length);
        onChange?.(value);
      }}
    >
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      {multiline ? (
        <AriaTextArea className={cx('medo-textarea', `medo-textarea--${size === 'lg' ? 'lg' : 'md'}`)} placeholder={placeholder} onInput={clearErrorWhenValid} />
      ) : (
        <div className={cx('medo-input', `medo-input--${size}`)}>
          {leadingIcon && (
            <span className="medo-input__icon" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <AriaInput
            ref={input}
            className="medo-input__control"
            placeholder={placeholder}
            onInput={clearErrorWhenValid}
            onKeyDown={readCapsLock}
            onKeyUp={readCapsLock}
            onBlur={isPassword ? () => setCapsLock(false) : undefined}
          />
          {hasOwnButton ? (
            <InputAction icon={isShown ? <EyeOff /> : <Eye />} aria-label={isShown ? t.hidePassword : t.showPassword} isDisabled={props.isDisabled} onPress={() => setShown((shown) => !shown)} />
          ) : (
            trailing
          )}
        </div>
      )}
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ type: props.type, minLength: props.minLength, maxLength: props.maxLength }}>
        {characterLimit !== undefined && <CharacterCount count={count} limit={characterLimit} />}
        {capsLock && (
          <span className="medo-field__note" aria-hidden="true">
            {t.capsLock}
          </span>
        )}
      </FieldFooter>
      {/* Always in the page, so screen readers hear the hint when it comes. */}
      {isPassword && (
        <span className="medo-visually-hidden" aria-live="polite">
          {capsLock ? t.capsLock : ''}
        </span>
      )}
    </AriaTextField>
  );
}

/** Visible counter plus a calm announcement for screen readers, one second after typing stops (not on every key). */
function CharacterCount({ count, limit }: { count: number; limit: number }) {
  const m = useMessages();
  const over = count - limit;
  const text = over > 0 ? m.textField.tooMany(over) : m.textField.counter(count, limit);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    const id = setTimeout(
      () => setAnnouncement(over > 0 ? m.textField.charactersTooMany(over) : m.textField.charactersLeft(limit - count)),
      1000,
    );
    return () => clearTimeout(id);
  }, [count, limit, over, m]);

  return (
    <>
      <span className="medo-field__counter" data-over={over > 0 || undefined} aria-hidden="true">
        {text}
      </span>
      <span className="medo-visually-hidden" aria-live="polite">
        {announcement}
      </span>
    </>
  );
}

export interface InputActionProps extends Omit<AriaButtonProps, 'className' | 'children'>, RefProp<HTMLButtonElement> {
  /** Required: icon-only buttons need an accessible name. */
  'aria-label': string;
  /** The icon (decorative; the name comes from aria-label). */
  icon: ReactNode;
}

/** Icon button inside an input, e.g. clear or show password. */
export function InputAction({ icon, ...props }: InputActionProps) {
  return (
    <AriaButton {...props} className="medo-input__action">
      {icon}
    </AriaButton>
  );
}
