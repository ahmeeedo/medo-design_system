'use client';

import { forwardRef, useContext, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react';
import { Focusable, TooltipTriggerStateContext, useLocale } from 'react-aria-components';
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
 * The picture of one part. A part has no action of its own, so the focus alone shows its words: from the keyboard,
 * from a click and from a finger. A control never shows its tooltip on touch; a part has nothing else to show.
 */
const Picture = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(function Picture({ onFocus, ...props }, ref) {
  const tooltip = useContext(TooltipTriggerStateContext);
  return (
    <span
      {...props}
      ref={ref}
      role="img"
      onFocus={(event) => {
        onFocus?.(event);
        tooltip?.open(true);
      }}
    />
  );
});

/**
 * Internal, for Category Bar and Tracker: a picture made of parts that each say what they stand for.
 * A list for screen readers. Each part is a picture with a name and shows it as a tooltip on hover and on focus.
 * The keyboard reaches the list with one Tab; the arrow keys, Home and End move between the parts. On a touch
 * screen a finger that taps a part or moves along the list shows the tooltip of the part below it.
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
  // The pointer of a mouse hovers; a finger or a pen has no hover, so the part below it takes the focus.
  const onTouch = (event: PointerEvent<HTMLUListElement>) => {
    if (event.pointerType === 'mouse') return;
    const part = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[role="img"]');
    if (part && event.currentTarget.contains(part)) part.focus({ preventScroll: true });
  };
  return (
    // The markers are off in CSS (list-style: none), so the role keeps the list for every screen reader.
    <ul role="list" {...props} className={className} onKeyDown={onKeyDown} onPointerDown={onTouch} onPointerMove={onTouch}>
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
                <Picture aria-label={part.text} className={cx('medo-stat-part', part.className)} onFocus={() => setCurrent(index)} />
              </Focusable>
              <Tooltip>{part.text}</Tooltip>
            </TooltipTrigger>
          </li>
        );
      })}
    </ul>
  );
}
