'use client';

import { useRef, type HTMLAttributes, type ReactNode } from 'react';
import { useLocale } from 'react-aria-components';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Badge, type BadgeTone } from '../badge/Badge';
import { useMessages } from '../i18n/I18n';
import { Skeleton } from '../progress/Progress';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { useFitText } from '../utils/useFitText';

export type StatTrend = 'up' | 'down' | 'flat';
export type StatTone = 'positive' | 'negative' | 'neutral';

export interface StatProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, RefProp<HTMLDivElement> {
  /** What the number counts, as a short noun: “Revenue”, “Open orders”. */
  label: ReactNode;
  /** The number. A number is formatted for the language of the page; a text is shown as it is. Without a value the Stat says that there is no data yet; 0 is a value. */
  value?: number | string | null;
  /** How a number is formatted, such as `{ style: 'currency', currency: 'EUR' }` or `{ notation: 'compact' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** How much the number changed, with its sign: “+8.2%”, “-4”. Shown as a Badge. */
  change?: ReactNode;
  /** Where the number went. Sets the arrow and the word screen readers hear. */
  trend?: StatTrend;
  /** Whether the change is good news. Follows the trend when it is not set; set it when down is good, as with returns. */
  tone?: StatTone;
  /** What the change compares with: “from last week”. */
  comparison?: ReactNode;
  /** Icon in front of the number (Lucide), decorative. */
  icon?: ReactNode;
  /** Size of the number: sm 20 px, md 30 px, lg 36 px. The label keeps its size. */
  size?: 'sm' | 'md' | 'lg';
  /** `value-first` puts the number above the label, for a page that shows off a number. Screen readers still hear the label first. */
  order?: 'label-first' | 'value-first';
  /** `inline` puts label and number on one line, for several numbers in little room. */
  layout?: 'stacked' | 'inline';
  /** The surface: `plain` has none, for a Stat inside a Card or a StatGroup row. `outlined` and `filled` make it a tile of its own. */
  variant?: 'plain' | 'outlined' | 'filled';
  /** Shows a placeholder in place of the number while it loads. */
  isLoading?: boolean;
  /** Shown in place of the number when it could not be loaded. */
  errorMessage?: ReactNode;
  /** A way out of the error, such as a Button “Try again”. */
  errorAction?: ReactNode;
  /** Shown in place of the number when there is no value. Default: “No data yet”. */
  emptyText?: ReactNode;
  /** Free area below the number: a Progress Bar, a small chart, a link. */
  children?: ReactNode;
}

const TONE: Record<StatTone, BadgeTone> = { positive: 'success', negative: 'danger', neutral: 'neutral' };
const FOLLOWS: Record<StatTrend, StatTone> = { up: 'positive', down: 'negative', flat: 'neutral' };
const ARROW = { up: <ArrowUp />, down: <ArrowDown />, flat: <Minus /> };

/**
 * Stat – one number people should see at a glance, with its label and, if wanted, how it changed.
 * The label is the term and the number its description (`dl`), so screen readers read them as a pair. The arrow of
 * the change has a word for screen readers, and the tone is never the only sign. Plain, it stands in a Card or in
 * a StatGroup row; outlined or filled, it is a tile of its own.
 */
export function Stat({
  label,
  value,
  formatOptions,
  change,
  trend,
  tone,
  comparison,
  icon,
  size = 'md',
  order = 'label-first',
  layout = 'stacked',
  variant = 'plain',
  isLoading = false,
  errorMessage,
  errorAction,
  emptyText,
  children,
  className,
  ...props
}: StatProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const hasError = errorMessage !== undefined && errorMessage !== null && errorMessage !== false;
  const isEmpty = value === undefined || value === null || value === '' || Number.isNaN(value);
  const text = typeof value === 'number' ? new Intl.NumberFormat(locale, formatOptions).format(value) : value;
  const shown = !isLoading && !hasError && !isEmpty;
  const valueRef = useRef<HTMLElement>(null);
  useFitText(valueRef, `${size} ${layout} ${shown ? text : ''}`);
  const hasChange = shown && (change !== undefined || trend !== undefined || comparison !== undefined);
  return (
    <div
      {...props}
      aria-busy={isLoading || undefined}
      className={cx('medo-stat', `medo-stat--${size}`, variant !== 'plain' && `medo-stat--${variant}`, order === 'value-first' && 'medo-stat--value-first', layout === 'inline' && 'medo-stat--inline', className)}
    >
      {icon && (
        <span className="medo-stat__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <dl className="medo-stat__body">
        <dt className="medo-stat__label">{label}</dt>
        <dd ref={valueRef} className={cx('medo-stat__value', !shown && !isLoading && 'medo-stat__value--message', hasError && 'medo-stat__value--error')}>
          {isLoading ? (
            <>
              <Skeleton width="60%" height="1em" />
              <span className="medo-visually-hidden">{m.common.loading}</span>
            </>
          ) : hasError ? (
            errorMessage
          ) : isEmpty ? (
            (emptyText ?? m.stat.noData)
          ) : (
            // bdi: on a page that runs from right to left the sign of a number keeps its place in front of it.
            <bdi>{text}</bdi>
          )}
        </dd>
        {hasError && errorAction && <dd className="medo-stat__change">{errorAction}</dd>}
        {hasChange && (
          <dd className="medo-stat__change">
            {(change !== undefined || trend) && (
              <Badge size="sm" tone={TONE[tone ?? (trend ? FOLLOWS[trend] : 'neutral')]} icon={trend ? ARROW[trend] : undefined}>
                {trend && <span className="medo-visually-hidden">{m.stat[trend]} </span>}
                {change !== undefined && <bdi>{change}</bdi>}
              </Badge>
            )}
            {comparison !== undefined && <span className="medo-stat__comparison">{comparison}</span>}
          </dd>
        )}
        {children && <dd className="medo-stat__extra">{children}</dd>}
      </dl>
    </div>
  );
}

export interface StatGroupProps extends HTMLAttributes<HTMLDivElement>, RefProp<HTMLDivElement> {
  /** What the numbers have in common, for screen readers: “This week”. */
  'aria-label'?: string;
  /** Plain Stats, five at most. */
  children: ReactNode;
}

/**
 * StatGroup – plain Stats that belong together, in one row with dividers. With less room the row becomes two
 * columns, then one, by the room it has and not by the screen. Stats as tiles of their own go into a Grid instead.
 */
export function StatGroup({ className, children, ...props }: StatGroupProps) {
  return (
    <div {...props} role="group" className={cx('medo-stat-group', className)}>
      <div className="medo-stat-group__list">{children}</div>
    </div>
  );
}
