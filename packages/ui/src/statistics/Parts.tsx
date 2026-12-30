'use client';

import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Focusable, useLocale } from 'react-aria-components';
import { Tooltip, TooltipTrigger } from '../tooltip/Tooltip';
import { cx } from '../utils/cx';

export interface Part {
  key: string | number;
  /** What the part stands for, in words: “Direct: 52%”. Screen readers hear it, and the tooltip shows it. */
  text: string;
  /** No picture: the part is only in the list for screen readers, such as a share of zero. */
  isHidden?: boolean;
  className?: string;
  style?: CSSProperties;
}

interface PartsProps {
  parts: Part[];
  className: string;
  /** Class of each list item, the box that takes the room of a part. */
  itemClassName: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

const STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity };

/**
 * Internal, for Category Bar and Tracker: a picture made of parts that each say what they stand for.
 * A list for screen readers. Each part is a picture with a name and shows it as a tooltip on hover and on focus.
 * The keyboard reaches the list with one Tab; the arrow keys, Home and End move between the parts.
 */
export function Parts({ parts, className, itemClassName, ...props }: PartsProps) {
  const { direction } = useLocale();
  const [current, setCurrent] = useState(0);
  const shown = parts.filter((part) => !part.isHidden);
  const tabStop = Math.min(current, shown.length - 1);
  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const step = STEP[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = Math.min(shown.length - 1, Math.max(0, tabStop + (direction === 'rtl' && Number.isFinite(step) ? -step : step)));
    event.currentTarget.querySelectorAll<HTMLElement>('[role="img"]')[next]?.focus();
  };
  return (
    // The markers are off in CSS (list-style: none), so the role keeps the list for every screen reader.
    <ul role="list" {...props} className={className} onKeyDown={onKeyDown}>
      {parts.map((part) => {
        if (part.isHidden) {
          return (
            <li key={part.key} className="medo-visually-hidden">
              {part.text}
            </li>
          );
        }
        const index = shown.indexOf(part);
        return (
          <li key={part.key} className={itemClassName} style={part.style}>
            <TooltipTrigger>
              <Focusable excludeFromTabOrder={index !== tabStop}>
                <span role="img" aria-label={part.text} className={cx('medo-stat-part', part.className)} onFocus={() => setCurrent(index)} />
              </Focusable>
              <Tooltip>{part.text}</Tooltip>
            </TooltipTrigger>
          </li>
        );
      })}
    </ul>
  );
}
