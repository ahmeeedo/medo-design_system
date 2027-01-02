'use client';

import type { CSSProperties, HTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export interface SparklineProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, RefProp<HTMLSpanElement> {
  /** The numbers, the oldest first. A line needs two or more; bars are for numbers of zero or more. */
  values: number[];
  /** `line`: how a number moved. `bars`: amounts that stand for themselves, such as orders per day. */
  type?: 'line' | 'bars';
  /** Bars: which one stands out, while the others step back in a lighter color. `last` is the newest, `highest` the largest; `none` shows all alike. */
  emphasis?: 'last' | 'highest' | 'none';
  /** What the picture shows, in words: “Revenue of the last 7 days, rising”. Without it the picture is hidden from screen readers, which is right when the text beside it already says the same. */
  'aria-label'?: string;
}

/** The line is drawn in a box of 100 by 100 units that stretches to the size of the Sparkline. */
const BOX = 100;

/** A curve through the points that is level at each of them, so it never swings above or below a number. */
function curve(points: [number, number][]) {
  return points.reduce((path, [x, y], index) => {
    if (index === 0) return `M${x} ${y}`;
    const [beforeX, beforeY] = points[index - 1];
    const middle = (beforeX + x) / 2;
    return `${path} C${middle} ${beforeY} ${middle} ${y} ${x} ${y}`;
  }, '');
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Sparkline – a small picture of how a number moved, without axes, numbers or interaction: a line or a few bars
 * beside a Stat. It is a picture: say what it shows in `aria-label`, or let the text beside it say so.
 * For a chart people read point by point, use a chart.
 */
export function Sparkline({ values, type = 'line', emphasis = 'last', className, 'aria-label': ariaLabel, ...props }: SparklineProps) {
  const numbers = values.filter((value) => Number.isFinite(value));
  const max = Math.max(0, ...numbers);
  const picture = ariaLabel ? ({ role: 'img', 'aria-label': ariaLabel } as const) : ({ 'aria-hidden': true } as const);
  if (type === 'bars') {
    const marked = emphasis === 'last' ? numbers.length - 1 : emphasis === 'highest' ? numbers.indexOf(max) : -1;
    return (
      <span {...props} {...picture} className={cx('medo-sparkline', 'medo-sparkline--bars', className)} style={{ '--_count': Math.max(1, numbers.length), ...props.style } as CSSProperties}>
        {numbers.map((value, index) => (
          <span
            key={index}
            className={cx('medo-sparkline__bar', emphasis !== 'none' && (index === marked ? 'medo-sparkline__bar--strong' : 'medo-sparkline__bar--muted'))}
            style={{ blockSize: `${max > 0 ? round((Math.max(0, value) / max) * 100) : 0}%` }}
          />
        ))}
      </span>
    );
  }
  const low = Math.min(...numbers);
  const span = Math.max(...numbers) - low;
  // One number or none has no course: a level line for one, nothing for none.
  const course = numbers.length === 1 ? [numbers[0], numbers[0]] : numbers;
  const points = course.map((value, index): [number, number] => [round((index / (course.length - 1)) * BOX), round(span > 0 ? BOX - ((value - low) / span) * BOX : BOX / 2)]);
  return (
    <span {...props} {...picture} className={cx('medo-sparkline', 'medo-sparkline--line', className)}>
      <svg viewBox={`0 0 ${BOX} ${BOX}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {points.length > 0 && <path d={curve(points)} vectorEffect="non-scaling-stroke" />}
      </svg>
    </span>
  );
}
