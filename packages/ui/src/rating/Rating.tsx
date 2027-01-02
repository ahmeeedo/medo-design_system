'use client';

import { useContext, useState, type CSSProperties, type ReactNode } from 'react';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup, RadioGroupStateContext, useLocale, type RadioGroupProps as AriaRadioGroupProps } from 'react-aria-components';
import { Star as StarIcon } from 'lucide-react';
import { FieldFooter, FieldLabel } from '../field/Field';
import { cx } from '../utils/cx';
import type { RefProp, RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export type RatingSize = 'sm' | 'md' | 'lg';

const STARS = [1, 2, 3, 4, 5];

/** One star: its outline, and above it the filled star or the first half of it. */
function Star({ fill }: { fill: 'empty' | 'half' | 'full' }) {
  return (
    <span className="medo-rating__star" data-fill={fill} aria-hidden="true">
      <StarIcon className="medo-rating__outline" />
      {fill !== 'empty' && <StarIcon className="medo-rating__fill" />}
    </span>
  );
}

export interface RatingProps extends RootProps<HTMLSpanElement> {
  /** The value from 0 to 5, such as an average. The stars show it to the nearest half star. */
  value: number;
  /** `sm`: 16 px, to show a value in a list. `md`: 24 px. `lg`: 32 px. */
  size?: RatingSize;
  /** Shows the number after the stars, so nobody has to count them. */
  showValue?: boolean;
  /** One star and the number, for a tight place such as a row of a table. */
  isCompact?: boolean;
  /** Text after the number, such as how many people rated. */
  children?: ReactNode;
  /** Your own words for screen readers. Default: the built-in text, such as “4.5 of 5 stars”. */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Rating – shows a value from 0 to 5 as stars. It is a picture with the value as its name. To ask for a rating, use
 * a `RatingField`.
 */
export function Rating({ value, size = 'md', showValue, isCompact, children, 'aria-label': ariaLabel, className, style, ...props }: RatingProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const shown = Math.min(5, Math.max(0, Number.isFinite(value) ? value : 0));
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(shown);
  const halves = Math.round(shown * 2) / 2;
  return (
    <span {...props} className={cx('medo-rating', `medo-rating--${size}`, className)} style={style}>
      <span className="medo-rating__stars" role="img" aria-label={ariaLabel ?? m.rating.value(number)}>
        {isCompact ? <Star fill="full" /> : STARS.map((n) => <Star key={n} fill={halves >= n ? 'full' : halves >= n - 0.5 ? 'half' : 'empty'} />)}
      </span>
      {/* The name of the picture says the number already. */}
      {(showValue || isCompact) && (
        <span className="medo-rating__value" aria-hidden="true">
          {number}
        </span>
      )}
      {children != null && <span className="medo-rating__meta">{children}</span>}
    </span>
  );
}

export interface RatingFieldProps extends Omit<AriaRadioGroupProps, 'children' | 'className' | 'style' | 'value' | 'defaultValue' | 'onChange' | 'orientation'>, RefProp<HTMLDivElement> {
  /** The question, such as “How was your visit?”. Without it set `aria-label`. */
  label?: ReactNode;
  /** Text under the stars, such as what one star and five stars mean. */
  description?: ReactNode;
  /** Message when no rating is chosen but one is needed. */
  errorMessage?: ReactNode;
  /** The chosen number of stars, 1 to 5; anything between is rounded. 0 means that nothing is chosen yet. */
  value?: number;
  /** The number of stars chosen at the start, 1 to 5; anything between is rounded. */
  defaultValue?: number;
  /** Called with the number of stars when people choose. */
  onChange?: (value: number) => void;
  /** `md`: stars of 24 px. `lg`: 32 px. On a phone always 32 px. */
  size?: 'md' | 'lg';
  className?: string;
}

/** The five stars of a RatingField. They read the choice from the group, and fill up to the star under the pointer. */
function Stars({ size }: { size: 'md' | 'lg' }) {
  const m = useMessages();
  const state = useContext(RadioGroupStateContext);
  const [hovered, setHovered] = useState(0);
  const shown = hovered || Number(state?.selectedValue ?? 0);
  return (
    <div className={cx('medo-rating', `medo-rating--${size}`, 'medo-rating--field')}>
      {STARS.map((n) => (
        <AriaRadio
          key={n}
          value={String(n)}
          aria-label={m.rating.stars(n)}
          className="medo-rating__option"
          onHoverStart={() => setHovered(n)}
          onHoverEnd={() => setHovered((before) => (before === n ? 0 : before))}
        >
          <Star fill={n <= shown ? 'full' : 'empty'} />
        </AriaRadio>
      ))}
    </div>
  );
}

/** The radio button of a number, or null for none: people rate in whole stars, so an average such as 4.5 is rounded. */
const option = (value: number) => {
  const stars = Math.min(5, Math.round(value));
  return stars >= 1 ? String(stars) : null;
};

/**
 * Rating Field – asks for a rating of one to five stars. It is a group of five radio buttons named “1 star” to
 * “5 stars”: arrow keys move and choose, and a choice cannot be taken back.
 */
export function RatingField({ label, description, errorMessage, value, defaultValue, onChange, size = 'md', className, ...props }: RatingFieldProps) {
  return (
    <AriaRadioGroup
      {...props}
      orientation="horizontal"
      value={value === undefined ? undefined : option(value)}
      defaultValue={defaultValue === undefined ? undefined : option(defaultValue)}
      onChange={(next) => onChange?.(Number(next))}
      className={cx('medo-field', 'medo-field--group', 'medo-rating-field', className)}
    >
      {label && <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>}
      <Stars size={size} />
      <FieldFooter description={description} errorMessage={errorMessage} rules={{ kind: 'choice' }} />
    </AriaRadioGroup>
  );
}
