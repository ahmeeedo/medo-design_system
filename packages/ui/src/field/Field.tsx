'use client';

import { useEffect, useRef, type FormEvent, type ReactNode, type RefObject } from 'react';
import { FieldError, Label, Text, type ValidationResult } from 'react-aria-components';
import { CircleAlert } from 'lucide-react';
import { useMessages } from '../i18n/I18n';
import type { Messages } from '../i18n/messages';
import { useHasShown } from '../utils/useHasShown';
import type { RootProps } from '../utils/rootProps';

// Bundlers replace process.env.NODE_ENV at build time; without one, process may not exist.
declare const process: { env: { NODE_ENV?: string } } | undefined;

/** Label with the visual required marker. The field itself is announced as required. */
export function FieldLabel({ children, isRequired, ...props }: { children: ReactNode; isRequired?: boolean } & RootProps<HTMLLabelElement>) {
  return (
    <Label {...props} className="medo-field__label">
      {children}
      {isRequired && (
        <span className="medo-field__required" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  );
}

/** What a field asks for, so the built-in message can name it. Minimum and maximum of a number come formatted. */
export interface FieldRules {
  /** text (default): typed into; choice: picked from options; check: a single checkbox; switch: a switch. */
  kind?: 'text' | 'choice' | 'check' | 'switch';
  type?: string;
  minLength?: number;
  maxLength?: number;
  min?: string;
  max?: string;
}

/** The built-in message for the rule a field breaks; undefined when there is none (a date outside its range). */
function builtInMessage({ validationDetails: v }: ValidationResult, rules: FieldRules, m: Messages['validation']) {
  if (v.valueMissing) return { text: m.required, choice: m.requiredChoice, check: m.requiredCheck, switch: m.requiredSwitch }[rules.kind ?? 'text'];
  if (v.typeMismatch) return rules.type === 'email' ? m.email : rules.type === 'url' ? m.url : m.format;
  if (v.tooShort && rules.minLength !== undefined) return m.minLength(rules.minLength);
  if (v.tooLong && rules.maxLength !== undefined) return m.maxLength(rules.maxLength);
  if (v.rangeUnderflow && rules.min !== undefined) return m.min(rules.min);
  if (v.rangeOverflow && rules.max !== undefined) return m.max(rules.max);
  if (v.patternMismatch) return m.format;
  return undefined;
}

/** Helper text and error message. The error replaces the helper text when the field is invalid. */
export function FieldFooter({
  description,
  errorMessage,
  rules,
  children,
  ...props
}: RootProps<HTMLDivElement> & {
  description?: ReactNode;
  /** A function gets the validation details (rangeUnderflow, badInput …) to name the rule. */
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  /** The rules of the field, for the built-in message when there is no errorMessage. */
  rules?: FieldRules;
  children?: ReactNode;
}) {
  return (
    <div {...props} className="medo-field__footer">
      {description && (
        <Text slot="description" className="medo-field__description">
          {description}
        </Text>
      )}
      <FieldErrorText errorMessage={errorMessage} rules={rules} />
      {children}
    </div>
  );
}

/**
 * The error message with its icon, inside a field. Without an `errorMessage` the built-in text of the broken rule
 * shows, in the language of the app; the browser's own message comes last. Without any text nothing is shown and the
 * helper text stays – an icon alone explains nothing.
 */
export function FieldErrorText({ errorMessage, rules = {} }: { errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode); rules?: FieldRules }) {
  const m = useMessages().validation;
  const shown = useHasShown();
  return (
    <FieldError className="medo-field__error" data-appears={shown.current || undefined}>
      {(validation) => {
        // Messages from `validate` or the server (Form validationErrors) are specific – they win over the general
        // errorMessage, which describes the field's own rules (required, type, min/max).
        const specific = validation.validationDetails.customError ? validation.validationErrors.join(' ') : '';
        const own = typeof errorMessage === 'function' ? errorMessage(validation) : errorMessage;
        const text = specific || own || builtInMessage(validation, rules, m) || validation.validationErrors.join(' ');
        return text ? (
          <>
            <CircleAlert aria-hidden="true" />
            <span>{text}</span>
          </>
        ) : (
          <MissingErrorWarning />
        );
      }}
    </FieldError>
  );
}

/** Development only: an invalid field needs a message that says what is wrong and how to fix it. */
function MissingErrorWarning() {
  useEffect(() => {
    if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return;
    console.warn('@med-o/ui: a field is invalid without an error message. Pass errorMessage, e.g. “Enter a valid email address.”');
  }, []);
  return null;
}

/**
 * “Reward early, punish late”: an error disappears as soon as the input is valid while typing –
 * new errors still only appear on blur or submit. React Aria commits validation on the native
 * change event (blur), so a valid input dispatches it early. Without this the error text vanished
 * on the next mousedown, the layout shifted and the click on e.g. “Save” missed its target.
 * Checked after the render, when React Aria has updated custom validity (validate functions).
 */
export function clearErrorWhenValid(e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
  const el = e.currentTarget;
  requestAnimationFrame(() => {
    if (el.validity.valid && el.closest('[data-invalid]')) el.dispatchEvent(new Event('change'));
  });
}

/** The state of a React Aria field, as far as its messages are concerned. */
interface FieldState {
  displayValidation: ValidationResult;
  commitValidation: () => void;
}

/**
 * The same rule for a field whose value is not typed as text but chosen or put together (Combobox, dates): its error
 * goes as soon as a new value fits, not only when the field is left. Otherwise the message goes with the next press,
 * and what lies below moves away from under the pointer.
 */
export function useClearError(root: RefObject<Element | null>, state: FieldState | null, value: unknown) {
  const key = value == null ? '' : Array.isArray(value) ? value.join('\u0000') : String(value);
  const before = useRef(key);
  useEffect(() => {
    if (before.current === key) return;
    before.current = key;
    if (!state?.displayValidation.isInvalid) return;
    const controls = root.current?.closest('.medo-field')?.querySelectorAll<HTMLInputElement>('input, select') ?? [];
    // A message of the server belongs to the old value: a new one is worth a new try.
    if ([...controls].every((el) => el.validity.valid || el.validity.customError)) state.commitValidation();
  });
}
