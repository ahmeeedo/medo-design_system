'use client';

import type { ReactNode } from 'react';
import { Input as AriaInput, NumberField as AriaNumberField, useLocale, type NumberFieldProps as AriaNumberFieldProps } from 'react-aria-components';
import { Minus, Plus } from 'lucide-react';
import { clearErrorWhenValid, FieldFooter, FieldLabel } from '../field/Field';
import { IconButton, type IconButtonProps } from '../icon-button/IconButton';
import type { InputSize } from '../text-field/TextField';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Visible label. Without it set `aria-label`, only where the context names the field (e.g. next to a Slider). */
  label?: ReactNode;
  /** Text under the field, linked to it for screen readers. */
  description?: ReactNode;
  /** Says what is wrong and how to fix it. Replaces the description while the field is invalid. */
  errorMessage?: ReactNode;
  /** Example of a value. Never the only label. */
  placeholder?: string;
  /** sm 32, md 40, lg 48 px. On a phone always 48 px. */
  size?: InputSize;
  /** Minus and plus beside the field, for small amounts people change by one or two (guests, items in a cart). */
  showButtons?: boolean;
  className?: string;
}

// React Aria names the two buttons in the language of the page (“Increase Guests”), so they set no aria-label.
const named = {} as Pick<IconButtonProps, 'aria-label'>;

/**
 * Number field – a number with format and limits. Built on React Aria
 * NumberField: formats with Intl (`formatOptions`: currency, percent, unit), clamps to min/max and rounds to the
 * step when the field is left, ↑ ↓ change by one step. Tabular figures.
 * With `showButtons` a press on minus or plus does the same, and holding it repeats the step.
 */
export function NumberField({ label, description, errorMessage, placeholder, size = 'md', showButtons = false, className, ...props }: NumberFieldProps) {
  const { locale } = useLocale();
  // The limits as the field shows them, for the built-in message (commitBehavior="validate").
  const show = (limit: number | undefined) => (limit == null ? undefined : new Intl.NumberFormat(locale, props.formatOptions ?? undefined).format(limit));
  const input = (
    <div className={cx('medo-input', `medo-input--${size}`)}>
      <AriaInput className="medo-input__control medo-number-field__control" placeholder={placeholder} onInput={clearErrorWhenValid} />
    </div>
  );
  return (
    <AriaNumberField {...props} className={cx('medo-field', 'medo-number-field', className)}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      {showButtons ? (
        <div className="medo-number-field__row">
          <IconButton {...named} slot="decrement" variant="secondary" size={size} icon={<Minus />} tooltip={false} />
          {input}
          <IconButton {...named} slot="increment" variant="secondary" size={size} icon={<Plus />} tooltip={false} />
        </div>
      ) : (
        input
      )}
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ min: show(props.minValue), max: show(props.maxValue) }} />
    </AriaNumberField>
  );
}
