'use client';

import { useContext, type ReactNode } from 'react';
import { RadioButton, RadioField, RadioGroup as AriaRadioGroup, Text, type RadioFieldProps, type RadioGroupProps as AriaRadioGroupProps } from 'react-aria-components';
import { FieldFooter, FieldLabel } from '../field/Field';
import { ChoiceSizeContext, type ChoiceSize } from '../checkbox/Checkbox';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface RadioProps extends Omit<RadioFieldProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** The label. */
  children?: ReactNode;
  /** Text under the label, for example what the option means or why it is disabled. */
  description?: ReactNode;
  /** Set it on the RadioGroup; here only for a single option that differs. */
  size?: ChoiceSize;
  className?: string;
}

/** One option of a RadioGroup. */
export function Radio({ children, description, size, className, ...props }: RadioProps) {
  const groupSize = useContext(ChoiceSizeContext);
  return (
    <RadioField {...props} className={cx('medo-choice', 'medo-radio', `medo-choice--${size ?? groupSize}`, className)}>
      <RadioButton className="medo-choice__button">
        <span className="medo-choice__control" aria-hidden="true" />
        {children && <span className="medo-choice__label">{children}</span>}
      </RadioButton>
      {description && (
        <Text slot="description" className="medo-choice__description">
          {description}
        </Text>
      )}
    </RadioField>
  );
}

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Group label (rendered like a legend). Without it set `aria-label`, only where the context names the group (e.g. an Accordion title). */
  label?: ReactNode;
  /** Text under the group label. */
  description?: ReactNode;
  /** Message when the group is invalid. Says how to fix it. */
  errorMessage?: ReactNode;
  /** md (16 px circle, 14 px text), lg (20 px circle, 16 px text). On a phone always lg. */
  size?: ChoiceSize;
  /** The Radio items, 2–4. */
  children: ReactNode;
  className?: string;
}

/**
 * Pick exactly one of 2–4 visible options (5 or more: use a Select).
 * Arrow keys move and select; a choice cannot be removed again.
 */
export function RadioGroup({ label, description, errorMessage, size = 'md', children, className, ...props }: RadioGroupProps) {
  return (
    <AriaRadioGroup {...props} className={cx('medo-field', 'medo-field--group', className)}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <ChoiceSizeContext.Provider value={size}>
        <div className="medo-field__options">{children}</div>
      </ChoiceSizeContext.Provider>
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ kind: 'choice' }} />
    </AriaRadioGroup>
  );
}
