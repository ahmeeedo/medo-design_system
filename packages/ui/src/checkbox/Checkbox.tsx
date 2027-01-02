'use client';

import { createContext, useContext, type ReactNode } from 'react';
import {
  CheckboxButton,
  CheckboxField,
  CheckboxGroup as AriaCheckboxGroup,
  Text,
  type CheckboxFieldProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
} from 'react-aria-components';
import { Check, Minus } from 'lucide-react';
import { FieldErrorText, FieldFooter, FieldLabel } from '../field/Field';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useHasShown } from '../utils/useHasShown';

export type ChoiceSize = 'md' | 'lg';
export const ChoiceSizeContext = createContext<ChoiceSize>('md');

export interface CheckboxProps extends Omit<CheckboxFieldProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Label. A press on it toggles the checkbox. */
  children?: ReactNode;
  /** Second line below the label. */
  description?: ReactNode;
  /** A single checkbox only (e.g. “Accept the terms”): shown when it is invalid. In a CheckboxGroup the group has the message. */
  errorMessage?: ReactNode;
  /** md (16 px box, 14 px text), lg (20 px box, 16 px text). On a phone always lg. Inherits from a group. */
  size?: ChoiceSize;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/** Checkbox – on its own or inside a CheckboxGroup. */
export function Checkbox({ children, description, errorMessage, size, className, ...props }: CheckboxProps) {
  const groupSize = useContext(ChoiceSizeContext);
  const shown = useHasShown();
  return (
    <CheckboxField {...props} className={cx('medo-choice', 'medo-checkbox', `medo-choice--${size ?? groupSize}`, className)}>
      <CheckboxButton className="medo-choice__button">
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className="medo-choice__control" aria-hidden="true" data-appears={shown.current || undefined}>
              {isIndeterminate ? <Minus /> : isSelected ? <Check /> : null}
            </span>
            {children && <span className="medo-choice__label">{children}</span>}
          </>
        )}
      </CheckboxButton>
      {description && (
        <Text slot="description" className="medo-choice__description">
          {description}
        </Text>
      )}
      {/* In a CheckboxGroup React Aria gives no validation here: nothing renders, the group shows its message. */}
      <FieldErrorText errorMessage={errorMessage} rules={{ kind: 'check' }} />
    </CheckboxField>
  );
}

export interface CheckboxGroupProps extends Omit<AriaCheckboxGroupProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Group label (rendered like a legend). Without it set `aria-label`, only where the context names the group (e.g. an Accordion title). */
  label?: ReactNode;
  /** Text below the label, e.g. “Select all that apply.” */
  description?: ReactNode;
  /** Shown when the group is invalid, e.g. “Select at least one topic.” */
  errorMessage?: ReactNode;
  /** md or lg for all checkboxes in the group. On a phone always lg. */
  size?: ChoiceSize;
  /** vertical (default) or horizontal for 2–3 short options. */
  orientation?: 'vertical' | 'horizontal';
  /** The Checkboxes. */
  children: ReactNode;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/** Several checkboxes with one label, helper and error text. */
export function CheckboxGroup({ label, description, errorMessage, size = 'md', orientation = 'vertical', children, className, ...props }: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup {...props} className={cx('medo-field', 'medo-field--group', className)} data-orientation={orientation}>
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <ChoiceSizeContext.Provider value={size}>
        <div className="medo-field__options">{children}</div>
      </ChoiceSizeContext.Provider>
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ kind: 'choice' }} />
    </AriaCheckboxGroup>
  );
}
