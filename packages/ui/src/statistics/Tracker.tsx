'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { useMessages } from '../i18n/I18n';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { Parts } from './Parts';

export type TrackerTone = 'success' | 'warning' | 'danger' | 'neutral';

export interface TrackerItem {
  /** What the block stands for: a day, a run, a check. “Dec 3”. */
  label: string;
  /** Its state in words: “Operational”, “Down for 12 minutes”, “No data”. It stands with the label in the tooltip and for screen readers, so the color is never the only sign. */
  status: string;
  /** State of the block, shown as a color and as a height: the worse the state, the lower the block. The product sets it; `neutral` is for a time without data. */
  tone?: TrackerTone;
  /** Tells two blocks with the same label apart. */
  id?: string | number;
}

export interface TrackerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>, RefProp<HTMLDivElement> {
  /** The blocks, the oldest first. About 30 fit a card on a phone; more need a wide place. */
  items: TrackerItem[];
  /** What the row shows, for screen readers: “Uptime, last 30 days”. */
  'aria-label'?: string;
  /** Text below the first block: “30 days ago”. */
  startLabel?: ReactNode;
  /** Text below the last block: “Today”. */
  endLabel?: ReactNode;
}

/**
 * Tracker – the state of something over time, as a row of blocks: uptime per day, the last runs of a job.
 * The state shows as a color and as a height, so color is never the only sign.
 * A list for screen readers, each block with its label and its state in words. Every block shows the same words as
 * a tooltip; the keyboard reaches the row with one Tab and moves between the blocks with the arrow keys, and on a
 * touch screen a finger that moves along the row shows the block below it.
 */
export function Tracker({ items, startLabel, endLabel, className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby, ...props }: TrackerProps) {
  const m = useMessages();
  return (
    <div {...props} className={cx('medo-tracker', className)}>
      <Parts
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="medo-tracker__blocks"
        itemClassName="medo-tracker__block"
        parts={items.map((item, index) => ({
          key: item.id ?? `${item.label}-${index}`,
          text: m.stat.part(item.label, item.status),
          className: `medo-stat-part--${item.tone ?? 'neutral'}`,
        }))}
      />
      {(startLabel || endLabel) && (
        <div className="medo-tracker__scale">
          <span>{startLabel}</span>
          <span>{endLabel}</span>
        </div>
      )}
    </div>
  );
}
