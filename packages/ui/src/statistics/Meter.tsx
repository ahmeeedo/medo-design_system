'use client';

import { useId, type CSSProperties, type ReactNode } from 'react';
import { Label, Meter as AriaMeter, useLocale, type MeterProps as AriaMeterProps } from 'react-aria-components';
import { useMessages } from '../i18n/I18n';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export type MeterTone = 'brand' | 'success' | 'warning' | 'danger';

export interface MeterProps extends Omit<AriaMeterProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** What is measured: “Storage used”. A bar shows it above the track; a ring keeps it for screen readers. Without it, set aria-label. */
  label?: ReactNode;
  /** Helper below a bar: the numbers behind the value (“6.4 of 10 GB”) or what the target is. */
  description?: ReactNode;
  /** `bar`: a track with a fill. `ring`: a circle with the value in the middle, for a tile or beside a Stat. */
  shape?: 'bar' | 'ring';
  /** Bar: md 8 px, sm 4 px. Ring: sm 48 px, md 72 px, lg 96 px. */
  size?: 'sm' | 'md' | 'lg';
  /** Color of the value. The product sets it, such as warning when storage runs out; the Meter has no thresholds of its own. */
  tone?: MeterTone;
  /** A mark on the bar at this value, for a goal or a limit. Without a description the Meter writes it below the bar (“Target: 750”), so the mark is never the only sign. */
  target?: number;
  /** Show the value: next to the label of a bar, in the middle of a ring. */
  showValue?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** The ring is drawn in a box of 100 units; the stroke is about a ninth of it, as in the bar of 8 px on a ring of 72 px. */
const STROKE = 11;
const RADIUS = 50 - STROKE / 2;

/**
 * Meter – a measured value in a known range: storage used, a goal reached, a score.
 * Built on React Aria Meter: role meter with value and value text. A Progress Bar is for a task that runs,
 * a Meter for a value that just is. The bar looks like the Progress Bar; the ring fits a tile or stands beside a Stat.
 */
export function Meter({
  label,
  description,
  shape = 'bar',
  size = 'md',
  tone = 'brand',
  target,
  showValue = true,
  className,
  style,
  ...props
}: MeterProps) {
  const m = useMessages();
  const { locale } = useLocale();
  const descriptionId = useId();
  const { minValue = 0, maxValue = 100, formatOptions } = props;
  const span = maxValue - minValue || 1;
  const hasTarget = shape === 'bar' && target !== undefined && Number.isFinite(target);
  const targetShare = hasTarget ? Math.min(100, Math.max(0, ((target - minValue) / span) * 100)) : 0;
  // The mark speaks the way the value does: a share of the range by default, the number itself with formatOptions.
  const targetText = hasTarget
    ? m.meter.target(formatOptions ? new Intl.NumberFormat(locale, formatOptions).format(target) : new Intl.NumberFormat(locale, { style: 'percent' }).format((target - minValue) / span))
    : undefined;
  const isRing = shape === 'ring';
  const helper = isRing ? undefined : (description ?? targetText);
  const hasDescription = helper !== undefined && helper !== null && helper !== false;
  return (
    <AriaMeter
      {...props}
      aria-describedby={hasDescription ? descriptionId : undefined}
      className={cx('medo-meter', `medo-meter--${shape}`, `medo-meter--${isRing ? size : size === 'sm' ? 'sm' : 'md'}`, tone !== 'brand' && `medo-meter--${tone}`, !isRing && 'medo-progress', !isRing && size === 'sm' && 'medo-progress--sm', className)}
      style={style}
    >
      {({ percentage, valueText }) =>
        isRing ? (
          <>
            {label && <Label className="medo-visually-hidden">{label}</Label>}
            <svg className="medo-meter__ring" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
              <circle className="medo-meter__ring-track" cx="50" cy="50" r={RADIUS} strokeWidth={STROKE} />
              {percentage > 0 && <circle className="medo-meter__ring-value" cx="50" cy="50" r={RADIUS} strokeWidth={STROKE} pathLength={100} strokeDasharray={`${Math.min(100, percentage)} 100`} />}
            </svg>
            {showValue && (
              <span className="medo-meter__ring-text" aria-hidden="true">
                {valueText}
              </span>
            )}
          </>
        ) : (
          <>
            {(label || showValue) && (
              <div className="medo-progress__header">
                {label && <Label className="medo-progress__label">{label}</Label>}
                {showValue && <span className="medo-progress__value">{valueText}</span>}
              </div>
            )}
            <div className="medo-meter__bar">
              <div className="medo-progress__track">
                <div className="medo-progress__fill" style={{ inlineSize: `${percentage}%` }} />
              </div>
              {hasTarget && <span className="medo-meter__target" style={{ insetInlineStart: `${targetShare}%` }} />}
            </div>
            {hasDescription && (
              <div id={descriptionId} className="medo-progress__description">
                {helper}
              </div>
            )}
          </>
        )
      }
    </AriaMeter>
  );
}
