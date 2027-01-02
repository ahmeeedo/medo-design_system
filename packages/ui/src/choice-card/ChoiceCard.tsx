'use client';

import { useContext, type ReactNode } from 'react';
import { CheckboxButton, CheckboxField, RadioButton, RadioField, RadioGroupStateContext, Text, type RadioFieldProps } from 'react-aria-components';
import { Check } from 'lucide-react';
import { ChoiceSizeContext } from '../checkbox/Checkbox';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useHasShown } from '../utils/useHasShown';

export interface ChoiceCardProps extends Omit<RadioFieldProps, 'children' | 'className' | 'style' | 'render' | 'value'>, RefProp<HTMLDivElement> {
  /** What the group gets when this card is chosen. */
  value: string;
  /** The title: names the choice in a few words. */
  children: ReactNode;
  /** One or two lines below the title that say what the choice means. */
  description?: ReactNode;
  /** One icon before the title (decorative; the title names the choice). */
  icon?: ReactNode;
  /** One Badge (sm, neutral) beside the title, for example “Popular”. */
  badge?: ReactNode;
  /** Short text at the end of the first line, for example a price. No control: the card is one control. */
  trailing?: ReactNode;
  /** false hides the radio button or the checkbox: the card then shows a choice by its edge and surface alone. Set it on all cards of a group, and say in the label of the group whether one or several can be chosen. */
  showControl?: boolean;
  /** Extra class on the root element – for layout (margin, width), not to restyle the component. */
  className?: string;
}

/**
 * A choice as a card: a title with an explanation, an icon, a Badge or a value. Stands inside a RadioGroup (one of
 * the cards) or a CheckboxGroup (several); the group gives the label, the error message and the name in a form.
 */
export function ChoiceCard({ children, description, icon, badge, trailing, showControl = true, className, ...props }: ChoiceCardProps) {
  const inRadioGroup = useContext(RadioGroupStateContext) !== null;
  const size = useContext(ChoiceSizeContext);
  const shown = useHasShown();
  const classes = cx(
    'medo-choice',
    inRadioGroup ? 'medo-radio' : 'medo-checkbox',
    `medo-choice--${size}`,
    'medo-choice-card',
    !showControl && 'medo-choice-card--plain',
    !!icon && 'medo-choice-card--icon',
    className,
  );

  const lead = (isSelected?: boolean) => (
    <>
      {showControl && (
        <span className="medo-choice__control" aria-hidden="true" data-appears={shown.current || undefined}>
          {!inRadioGroup && isSelected ? <Check /> : null}
        </span>
      )}
      {icon && (
        <span className="medo-choice-card__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="medo-choice-card__title">
        {children}
        {badge && ' '}
        {badge}
      </span>
    </>
  );
  const rest = (description || trailing) && (
    <Text slot="description" elementType="div" className="medo-choice-card__details">
      {description && <span className="medo-choice-card__description">{description}</span>}
      {description && trailing && ' '}
      {trailing && <span className="medo-choice-card__trailing">{trailing}</span>}
    </Text>
  );

  if (inRadioGroup) {
    return (
      <RadioField {...props} className={classes}>
        <RadioButton className="medo-choice-card__button">{lead()}</RadioButton>
        {rest}
      </RadioField>
    );
  }
  return (
    <CheckboxField {...props} className={classes}>
      <CheckboxButton className="medo-choice-card__button">{({ isSelected }) => lead(isSelected)}</CheckboxButton>
      {rest}
    </CheckboxField>
  );
}
