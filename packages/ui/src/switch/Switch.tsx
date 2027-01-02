'use client';

import type { ReactNode } from 'react';
import { SwitchButton, SwitchField, Text, type SwitchFieldProps } from 'react-aria-components';
import { Check, LoaderCircle, X } from 'lucide-react';
import { FieldErrorText } from '../field/Field';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface SwitchProps extends Omit<SwitchFieldProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Label. Describes the setting, never the state (“Notifications”, not “On”). */
  children: ReactNode;
  /** Text under the label: what changes when it is on. */
  description?: ReactNode;
  /** Error text shown when the switch is invalid, such as a required one that is off. Default: built-in text. */
  errorMessage?: ReactNode;
  /** md (36 × 20 px), lg (44 × 24 px). On a phone always lg. */
  size?: 'md' | 'lg';
  /** start: label first, switch at the end (settings lists). end: switch first (forms). */
  labelPosition?: 'start' | 'end';
  /** While the change is being saved: the field is marked busy (`aria-busy`), the switch cannot be toggled meanwhile. */
  isLoading?: boolean;
  className?: string;
}

/** Switch – on / off with immediate effect. */
export function Switch({
  children,
  description,
  errorMessage,
  size = 'md',
  labelPosition = 'end',
  isLoading,
  isReadOnly,
  render,
  className,
  ...props
}: SwitchProps) {
  return (
    <SwitchField
      {...props}
      isReadOnly={isReadOnly || isLoading}
      // React Aria drops aria-busy on the field, so it goes onto the element through the render function.
      render={
        isLoading ? (domProps, values) => (render ? render({ ...domProps, 'aria-busy': true }, values) : <div {...domProps} aria-busy="true" />) : render
      }
      className={cx('medo-switch', `medo-switch--${size}`, `medo-switch--label-${labelPosition}`, className)}
    >
      <SwitchButton className="medo-switch__button">
        {({ isSelected }) => (
          <>
            <span className="medo-switch__track" aria-hidden="true">
              <span className="medo-switch__thumb">
                {isLoading ? <LoaderCircle className="medo-switch__spinner" /> : isSelected ? <Check /> : <X />}
              </span>
            </span>
            <span className="medo-switch__label">{children}</span>
          </>
        )}
      </SwitchButton>
      {description && (
        <Text slot="description" className="medo-switch__description">
          {description}
        </Text>
      )}
      <FieldErrorText errorMessage={errorMessage} rules={{ kind: 'switch' }} />
    </SwitchField>
  );
}
