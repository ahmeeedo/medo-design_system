'use client';

import { useId, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { Link as AriaLink, useLocale, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { useMessages } from '../i18n/I18n';
import { Skeleton } from '../progress/Progress';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface BarListItem {
  /** What the row counts: “/pricing”, “Germany”. One line; a longer name is cut with an ellipsis. */
  label: string;
  /** The number. It sets the length of the bar; a number below zero has no bar. */
  value: number;
  /** Makes the row a link, to the place the number comes from. The whole row can be pressed. */
  href?: AriaLinkProps['href'];
  /** Tells two rows with the same label apart. */
  id?: string | number;
}

export interface BarListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, RefProp<HTMLDivElement> {
  /** The rows: a name and a number each. */
  items: BarListItem[];
  /** Heading of the names: “Top pages”. It names the list for screen readers; without it, set aria-label. */
  label?: ReactNode;
  /** Heading of the numbers: “Views”. */
  valueLabel?: ReactNode;
  /** How the numbers are formatted, such as `{ notation: 'compact' }` or `{ style: 'percent' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** `descending` puts the largest number first, `ascending` the smallest. `none` keeps the order of `items`, for steps that follow each other. */
  sort?: 'descending' | 'ascending' | 'none';
  /** The number of a full bar. Default: the largest number in the list. Set it when the numbers are shares of a whole, such as 100. */
  maxValue?: number;
  /** Shows placeholders in place of the rows while they load. */
  isLoading?: boolean;
  /** Shown in place of the rows when they could not be loaded. */
  errorMessage?: ReactNode;
  /** A way out of the error, such as a Button “Try again”. */
  errorAction?: ReactNode;
  /** Shown in place of the rows when there are none. Default: “No data yet”. */
  emptyText?: ReactNode;
}

const PLACEHOLDERS = ['100%', '72%', '48%'];

/**
 * BarList – a ranking: each row is a name, a number and a bar as long as its share of the largest number.
 * A list for screen readers, each row with its name and number; the bars are only a picture of the numbers.
 * A row with `href` is one link with the name and the number of the row.
 */
export function BarList({
  items,
  label,
  valueLabel,
  formatOptions,
  sort = 'descending',
  maxValue,
  isLoading = false,
  errorMessage,
  errorAction,
  emptyText,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  ...props
}: BarListProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const labelId = useId();
  const format = useMemo(() => new Intl.NumberFormat(locale, formatOptions), [locale, formatOptions]);
  // What is not a number, such as the result of 0 / 0, stands below the numbers in both orders and has no bar.
  const rows = useMemo(
    () => (sort === 'none' ? items : [...items].sort((a, b) => Number(Number.isNaN(a.value)) - Number(Number.isNaN(b.value)) || (sort === 'ascending' ? a.value - b.value : b.value - a.value))),
    [items, sort],
  );
  const full = maxValue ?? Math.max(0, ...items.map((item) => item.value).filter((value) => Number.isFinite(value)));
  const hasError = errorMessage !== undefined && errorMessage !== null && errorMessage !== false;
  const hasLinks = rows.some((item) => item.href !== undefined);
  return (
    <div {...props} aria-busy={isLoading || undefined} className={cx('medo-bar-list', hasLinks && 'medo-bar-list--links', className)}>
      {(label || valueLabel) && (
        <div className="medo-bar-list__head">
          <span id={labelId}>{label}</span>
          {valueLabel && <span>{valueLabel}</span>}
        </div>
      )}
      {isLoading ? (
        <div className="medo-bar-list__rows">
          {PLACEHOLDERS.map((width) => (
            <Skeleton key={width} width={width} height="var(--medo-space-8)" />
          ))}
          <span className="medo-visually-hidden">{m.common.loading}</span>
        </div>
      ) : hasError ? (
        <div className="medo-bar-list__message">
          <p>{errorMessage}</p>
          {errorAction}
        </div>
      ) : rows.length === 0 ? (
        <p className="medo-bar-list__message medo-bar-list__message--empty">{emptyText ?? m.stat.noData}</p>
      ) : (
        // The markers are off in CSS (list-style: none), so the role keeps the list for every screen reader.
        <ol role="list" className="medo-bar-list__rows" aria-label={ariaLabel} aria-labelledby={ariaLabelledby ?? (label && !ariaLabel ? labelId : undefined)}>
          {rows.map((item) => {
            const share = full > 0 ? Math.min(100, Math.max(0, (item.value / full) * 100)) : 0;
            const cells = (
              <>
                {share > 0 && <span className="medo-bar-list__bar" style={{ inlineSize: `${share}%` }} aria-hidden="true" />}
                <span className="medo-bar-list__label">{item.label}</span>
                <span className="medo-bar-list__value">{Number.isNaN(item.value) ? m.stat.noData : format.format(item.value)}</span>
              </>
            );
            return (
              <li key={item.id ?? item.label} className="medo-bar-list__row">
                {item.href !== undefined ? (
                  <AriaLink href={item.href} className="medo-bar-list__link">
                    {cells}
                  </AriaLink>
                ) : (
                  cells
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
