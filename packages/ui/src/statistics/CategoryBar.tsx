'use client';

import { useMemo, type CSSProperties, type HTMLAttributes } from 'react';
import { useLocale } from 'react-aria-components';
import { useMessages } from '../i18n/I18n';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { Parts } from './Parts';

export interface CategoryBarItem {
  /** Name of the part: “Direct”, “Search”. */
  label: string;
  /** Its number. The length of the part is its share of the sum; a number of zero or less has no part in the bar. */
  value: number;
  /** Tells two parts with the same label apart. */
  id?: string | number;
}

export interface CategoryBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, RefProp<HTMLDivElement> {
  /**
   * The parts of the whole, in a fixed order: each part takes the next color for data, so a part keeps its color as long
   * as its place stays. Eight parts have a color of their own. A ninth stands in the neutral color; with more, the
   * parts from the ninth on are one part “Other”.
   */
  items: CategoryBarItem[];
  /** What the whole is, for screen readers: “Visits by source”. */
  'aria-label'?: string;
  /** Without it each part shows its share of the sum in percent. With it the numbers themselves, such as `{ style: 'currency', currency: 'EUR' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** `list` names each part with its number below the bar. `none` shows the bar alone, for a place where the numbers stand beside it. */
  legend?: 'list' | 'none';
}

/** What a number adds to the whole: nothing below zero, and nothing when it is not a number, such as the result of 0 / 0. */
const amount = ({ value }: CategoryBarItem) => (value > 0 ? value : 0);

/** The colors for data: `color-data-1` to `color-data-8`. */
const COLORS = 8;

/**
 * CategoryBar – the parts of a number, side by side in one bar, with a legend that names each part and its share.
 * A list for screen readers, each part with its name and number. Every part shows the same words as a tooltip, and
 * the keyboard reaches the bar with one Tab and moves between the parts with the arrow keys.
 */
export function CategoryBar({ items, formatOptions, legend = 'list', className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, ...props }: CategoryBarProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const parts = useMemo(() => {
    const format = new Intl.NumberFormat(locale, formatOptions ?? { style: 'percent', maximumFractionDigits: 0 });
    // More parts than colors: what comes after the eighth stands in the neutral color, several of them as one part.
    const rest = items.slice(COLORS);
    const kept: CategoryBarItem[] = rest.length > 1 ? [...items.slice(0, COLORS), { id: 'medo-other', label: m.stat.other, value: rest.reduce((sum, item) => sum + amount(item), 0) }] : items;
    const total = kept.reduce((sum, item) => sum + amount(item), 0);
    return kept.map((item, index) => {
      const value = amount(item);
      const text = Number.isNaN(item.value) ? m.stat.noData : format.format(formatOptions ? item.value : total > 0 ? value / total : 0);
      return { key: item.id ?? item.label, label: item.label, share: total > 0 ? value / total : 0, text, color: index < COLORS ? `var(--medo-color-data-${index + 1})` : 'var(--medo-color-data-neutral)' };
    });
  }, [items, formatOptions, locale, m]);
  return (
    <div {...props} className={cx('medo-category-bar', className)}>
      <Parts
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="medo-category-bar__bar"
        itemClassName="medo-category-bar__part"
        parts={parts.map((part) => ({
          key: part.key,
          text: m.stat.part(part.label, part.text),
          isHidden: part.share <= 0,
          // A share of the room: the numbers themselves can be fractions, and a sum below one would leave the bar short.
          style: { flexGrow: part.share * 100, '--_color': part.color } as CSSProperties,
        }))}
      />
      {legend === 'list' && (
        // The same words as in the bar, so screen readers get them once: from the bar.
        <ul className="medo-category-bar__legend" aria-hidden="true">
          {parts.map((part) => (
            <li key={part.key} className="medo-category-bar__entry">
              <span className="medo-category-bar__dot" style={{ '--_color': part.color } as CSSProperties} />
              <span className="medo-category-bar__name">{part.label}</span>
              <span className="medo-category-bar__value">{part.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
