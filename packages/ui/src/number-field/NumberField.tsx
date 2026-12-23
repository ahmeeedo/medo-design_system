'use client';

import type { ReactNode } from 'react';
import { Input as AriaInput, NumberField as AriaNumberField, useLocale, type NumberFieldProps as AriaNumberFieldProps } from 'react-aria-components';
import { FieldFooter, FieldLabel } from '../field/Field';
import type { InputSize } from '../text-field/TextField';
import { cx } from '../utils/cx';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'children' | 'className' | 'style'> {
  /** Visible label. Without it set `aria-label`, only where the context names the field (e.g. next to a Slider). */
  label?: ReactNode;
  /** Help text under the field, linked to it for screen readers. */
  description?: ReactNode;
  /** Says what is wrong and how to fix it. Replaces the description while the field is invalid. */
  errorMessage?: ReactNode;
  /** Example of a value. Never the only label. */
  placeholder?: string;
  /** sm 32, md 40, lg 48 px. lg on mobile and touch. */
  size?: InputSize;
  className?: string;
}

/**
 * Number field – a number with format and limits. Built on React Aria
 * NumberField: formats with Intl (`formatOptions`: currency, percent, unit), clamps to min/max and rounds to the
 * step when the field is left, ↑ ↓ change by one step. Tabular figures.
 */
export function NumberField({ label, description, errorMessage, placeholder, size = 'md', className, ...props }: NumberFieldProps) {
  const { locale } = useLocale();
  // The limits as the field shows them, for the built-in message (commitBehavior="validate").
  const show = (limit: number | undefined) => (limit === undefined ? undefined : new Intl.NumberFormat(locale, props.formatOptions).format(limit));
  return (
    <AriaNumberField {...props} className={cx('medo-field', 'medo-number-field', className)}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <div className={cx('medo-input', `medo-input--${size}`)}>
        <AriaInput className="medo-input__control medo-number-field__control" placeholder={placeholder} />
      </div>
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ min: show(props.minValue), max: show(props.maxValue) }} />
    </AriaNumberField>
  );
}
