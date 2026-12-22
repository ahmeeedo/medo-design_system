'use client';

import { useEffect, type ReactNode } from 'react';
import { FieldError, Label, Text, type ValidationResult } from 'react-aria-components';
import { CircleAlert } from 'lucide-react';
import { useMessages } from '../i18n/I18n';
import type { Messages } from '../i18n/messages';

// Bundlers replace process.env.NODE_ENV at build time; without one, process may not exist.
declare const process: { env: { NODE_ENV?: string } } | undefined;

/** Label with the visual required marker. The field itself is announced as required. */
export function FieldLabel({ children, isRequired }: { children: ReactNode; isRequired?: boolean }) {
  return (
    <Label className="medo-field__label">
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
  /** text (default): typed into; choice: picked from options; check: a single checkbox. */
  kind?: 'text' | 'choice' | 'check';
  type?: string;
  minLength?: number;
  maxLength?: number;
  min?: string;
  max?: string;
}

/** The built-in message for the rule a field breaks; undefined when there is none (a date outside its range). */
function builtInMessage({ validationDetails: v }: ValidationResult, rules: FieldRules, m: Messages['validation']) {
  if (v.valueMissing) return rules.kind === 'choice' ? m.requiredChoice : rules.kind === 'check' ? m.requiredCheck : m.required;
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
}: {
  description?: ReactNode;
  /** A function gets the validation details (rangeUnderflow, badInput …) to name the rule. */
  errorMessage?: ReactNode | ((validation: ValidationResult) => ReactNode);
  /** The rules of the field, for the built-in message when there is no errorMessage. */
  rules?: FieldRules;
  children?: ReactNode;
}) {
  return (
    <div className="medo-field__footer">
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
  return (
    <FieldError className="medo-field__error">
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
