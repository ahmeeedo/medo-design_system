'use client';

import { useContext, type ReactNode } from 'react';
import {
  Link as AriaLink,
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  TooltipTriggerStateContext,
  type LinkProps as AriaLinkProps,
  type TooltipProps as AriaTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components';
import { Key } from '../key/Key';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';

export { formatShortcut, resolveShortcut } from '../utils/shortcut';

export interface TooltipTriggerProps extends TooltipTriggerComponentProps {
  /** Milliseconds from hover to the tooltip. Keyboard focus shows it at once. */
  delay?: number;
  /** Milliseconds until it closes after the pointer leaves. */
  closeDelay?: number;
}

/**
 * Wraps a focusable trigger (e.g. Button, IconButton) and its Tooltip.
 * Timing: 500 ms delay on hover, 100 ms close delay, instant on keyboard focus.
 * React Aria handles warm-up between neighbors, Escape and touch (no tooltip on touch).
 */
export function TooltipTrigger({ delay = 500, closeDelay = 100, ...props }: TooltipTriggerProps) {
  return <AriaTooltipTrigger delay={delay} closeDelay={closeDelay} {...props} />;
}

export interface TooltipProps extends Omit<AriaTooltipProps, 'children' | 'className'>, RefProp<HTMLDivElement> {
  /** A few words, at most one sentence. No links or buttons. */
  children: ReactNode;
  /** Keyboard shortcut as people see it, shown as keys after the text: “⌘ C”, “Ctrl C”. `formatShortcut('Mod+C')` writes it. */
  shortcut?: string;
  className?: string;
}

/** Tooltip – short label on hover or focus. Top, 8 px offset, flips if needed. */
export function Tooltip({ children, shortcut, placement = 'top', offset = 8, className, ...props }: TooltipProps) {
  return (
    <AriaTooltip {...props} placement={placement} offset={offset} className={cx('medo-tooltip', className)}>
      <span>{children}</span>
      {shortcut && (
        <kbd className="medo-tooltip__shortcut medo-shortcut medo-shortcut--inverse">
          {shortcut.split(' ').map((label, index) => (
            <Key key={index} variant="inverse" size="sm">
              {label}
            </Key>
          ))}
        </kbd>
      )}
    </AriaTooltip>
  );
}

/**
 * Link as a tooltip trigger. React Aria's Link takes focus but not hover from a TooltipTrigger –
 * this opens the tooltip on hover too. Internal (Navigation rail, Breadcrumbs), not exported from the package.
 */
export function TooltipLink(props: AriaLinkProps) {
  const tooltip = useContext(TooltipTriggerStateContext);
  return <AriaLink {...props} onHoverStart={() => tooltip?.open()} onHoverEnd={() => tooltip?.close()} />;
}
