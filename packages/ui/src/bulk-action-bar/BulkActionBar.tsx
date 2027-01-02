'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button as AriaButton, Toolbar } from 'react-aria-components';
import { Ellipsis, X } from 'lucide-react';
import { Button } from '../button/Button';
import { IconButton } from '../icon-button/IconButton';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '../menu/Menu';
import { cx } from '../utils/cx';
import { type RootProps, useMergedRef } from '../utils/rootProps';
import { observeSize } from '../utils/observeSize';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';

export interface BulkAction {
  /** Verb (“Export”, “Archive”, “Delete”). */
  label: string;
  onAction: () => void;
  /** danger: destructive. Confirm it in an Alert Dialog or offer Undo in a Toast. Mobile: ghost danger. */
  variant?: 'default' | 'danger';
  /** Icon for the “…” menu (actions that do not fit in the bar). */
  icon?: ReactNode;
}

export interface BulkActionBarProps extends RootProps<HTMLDivElement> {
  /** Number of selected items. 0 hides the bar. */
  count: number;
  /** Desktop shows 3, mobile 2 (with more: 1 and “…”); the rest go into the “…” menu. Most important first, destructive last. */
  actions: BulkAction[];
  /** Clears the selection (× and Esc). */
  onClear: () => void;
  /** auto: a floating dark bar on desktop, a full-width bar at the bottom below 640 px. desktop and mobile set one of the two. */
  variant?: 'auto' | 'desktop' | 'mobile';
  /** Texts (localize). */
  countLabel?: (count: number) => string;
  /** Accessible name of the × that clears the selection. Default: built-in text. */
  clearLabel?: string;
  /** Accessible name of the “…” menu with the other actions. Default: built-in text. */
  moreLabel?: string;
  'aria-label'?: string;
  className?: string;
}

/**
 * Bulk action bar – actions for the selected rows of a Table or List view.
 * Appears with ≥ 1 selected item and floats, so selecting never shifts the layout. A toolbar: the count is
 * announced, Esc or × clears the selection. Render it right after the list, so Tab reaches it next.
 */
export function BulkActionBar({
  count,
  actions,
  onClear,
  variant = 'auto',
  countLabel: countLabelProp,
  clearLabel: clearLabelProp,
  moreLabel: moreLabelProp,
  'aria-label': ariaLabelProp,
  className,
  ref,
  ...props
}: BulkActionBarProps) {
  const m = useMessages();
  const countLabel = countLabelProp ?? m.bulkActionBar.count;
  const clearLabel = clearLabelProp ?? m.bulkActionBar.clear;
  const moreLabel = moreLabelProp ?? m.bulkActionBar.more;
  const ariaLabel = ariaLabelProp ?? m.bulkActionBar.label;
  const mobile = useMediaQuery(MOBILE_QUERY);
  const isMobile = variant === 'mobile' || (variant === 'auto' && mobile);
  const visible = count > 0;
  // Where focus came from (a row checkbox): it goes back there when the bar disappears under it. A screen reader can jump
  // straight to the bar; then the focus goes to the list before it, never to the top of the page.
  const returnTo = useRef<HTMLElement | null>(null);
  const focusInside = useRef(false);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (visible || !focusInside.current) return;
    focusInside.current = false;
    const target = returnTo.current?.isConnected ? returnTo.current : focusableBefore(statusRef.current);
    target?.focus();
  }, [visible]);

  // Mobile has room for two buttons next to × and the count: with more actions, or when the two are too wide (long
  // words, large text), the first stays and “…” takes the rest.
  const barRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRef(barRef, ref);
  const [tight, setTight] = useState(0);
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || !isMobile) return;
    const check = () => {
      if (bar.scrollWidth > bar.clientWidth + 1) setTight(bar.clientWidth);
      else setTight((width) => (bar.clientWidth > width ? 0 : width));
    };
    check();
    return observeSize(bar, check);
  }, [isMobile, visible, actions.length]);
  const max = isMobile ? (actions.length > 2 || tight ? 1 : 2) : 3;
  const shown = actions.slice(0, max);
  const more = actions.slice(max);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented) {
      e.preventDefault();
      onClear();
    }
  };

  const overflow =
    more.length > 0 &&
    (isMobile ? (
      <MenuTrigger>
        <MenuButton aria-label={moreLabel} size="lg" />
        <OverflowMenu actions={more} />
      </MenuTrigger>
    ) : (
      <MenuTrigger>
        <AriaButton aria-label={moreLabel} className="medo-toast__button medo-toast__close">
          <Ellipsis aria-hidden="true" />
        </AriaButton>
        <OverflowMenu actions={more} />
      </MenuTrigger>
    ));

  return (
    <>
      {/* Always mounted, so the count is announced reliably (a new live region is often missed). */}
      <span ref={statusRef} role="status" className="medo-visually-hidden">
        {visible ? countLabel(count) : ''}
      </span>
      {visible && (
        // The wrapper handles Esc and remembers where focus came from (events bubble from the toolbar).
        <div
          className="medo-bulk-bar-host"
          onKeyDown={onKeyDown}
          onFocus={(e) => {
            focusInside.current = true;
            const from = e.relatedTarget as HTMLElement | null;
            if (from && !e.currentTarget.contains(from)) returnTo.current = from;
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) focusInside.current = false;
          }}
        >
          <Toolbar
            {...props}
            ref={mergedRef}
            aria-label={ariaLabel}
            className={cx('medo-bulk-bar', isMobile ? 'medo-bulk-bar--mobile' : 'medo-bulk-bar--desktop', className)}
          >
            {isMobile ? (
              <>
                <span className="medo-bulk-bar__start">
                  <IconButton variant="ghost" size="lg" icon={<X />} aria-label={clearLabel} tooltip={false} onPress={onClear} />
                  <span className="medo-bulk-bar__count">{countLabel(count)}</span>
                </span>
                <span className="medo-bulk-bar__actions">
                  {shown.map((a) => (
                    <Button key={a.label} variant={a.variant === 'danger' ? 'ghost-danger' : 'ghost'} size="lg" onPress={a.onAction}>
                      {a.label}
                    </Button>
                  ))}
                  {overflow}
                </span>
              </>
            ) : (
              <>
                <span className="medo-bulk-bar__count">{countLabel(count)}</span>
                <span className="medo-bulk-bar__divider" aria-hidden="true" />
                {shown.map((a) => (
                  <AriaButton key={a.label} className="medo-toast__button medo-toast__action" onPress={a.onAction}>
                    {a.label}
                  </AriaButton>
                ))}
                {overflow}
                <span className="medo-bulk-bar__divider" aria-hidden="true" />
                <AriaButton aria-label={clearLabel} className="medo-toast__button medo-toast__close" onPress={onClear}>
                  <X aria-hidden="true" />
                </AriaButton>
              </>
            )}
          </Toolbar>
        </div>
      )}
    </>
  );
}

/** The last element before `node` that Tab reaches: the list the bar belongs to, as the bar stands right after it. */
function focusableBefore(node: HTMLElement | null) {
  if (!node) return undefined;
  const all = node.ownerDocument.querySelectorAll<HTMLElement>('a[href], button:enabled, input:enabled, select:enabled, textarea:enabled, [tabindex="0"]');
  return [...all].reverse().find((el) => el.tabIndex >= 0 && node.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING && !el.closest('[inert]') && el.getClientRects().length > 0);
}

function OverflowMenu({ actions }: { actions: BulkAction[] }) {
  return (
    <Menu onAction={(key) => actions[Number(key)]?.onAction()}>
      {actions.map((a, i) => (
        <MenuItem key={i} id={i} icon={a.icon} variant={a.variant === 'danger' ? 'danger' : 'default'}>
          {a.label}
        </MenuItem>
      ))}
    </Menu>
  );
}
