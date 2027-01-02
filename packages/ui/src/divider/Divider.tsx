import type { CSSProperties } from 'react';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';

export interface DividerProps extends RootProps<HTMLHRElement> {
  /** `horizontal`: between blocks below each other. `vertical`: between items in a row; takes the height of the row. */
  orientation?: 'horizontal' | 'vertical';
  /** The space beside the line already says enough: screen readers skip it. */
  isDecorative?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Divider – a thin line between two areas. It brings no space of its own: the gap of the Stack or Grid around it sets
 * the distance on both sides. No hooks, so it renders on the server.
 */
export function Divider({ orientation = 'horizontal', isDecorative = false, className, style, ...props }: DividerProps) {
  const classes = cx('medo-divider', `medo-divider--${orientation}`, className);
  const hidden = isDecorative || undefined;
  if (orientation === 'horizontal') return <hr {...props} aria-hidden={hidden} className={classes} style={style} />;
  // <hr> is always horizontal for a screen reader, unless aria-orientation says otherwise.
  return <hr {...props} aria-orientation="vertical" aria-hidden={hidden} className={classes} style={style} />;
}
