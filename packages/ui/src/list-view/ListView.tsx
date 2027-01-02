'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { GridList, GridListItem, useLocale, type GridListItemProps, type GridListProps } from 'react-aria-components';
import { ChevronRight } from 'lucide-react';
import { AvatarSizeContext } from '../avatar/Avatar';
import { Checkbox } from '../checkbox/Checkbox';
import { Skeleton } from '../progress/Progress';
import { cx } from '../utils/cx';
import { type RefProp, type RootProps, rootAttributes, useMergedRef } from '../utils/rootProps';
import { safeHref, safeRel } from '../utils/href';
import { useMessages } from '../i18n/I18n';

export interface ListViewProps<T> extends Omit<GridListProps<T>, 'className' | 'style' | 'layout' | 'keyboardNavigationBehavior'>, RefProp<HTMLDivElement> {
  /** Required: names the list (“Inbox”). */
  'aria-label'?: string;
  /**
   * plain: full-page lists (inbox). card: inside settings or dashboards (border, radius/lg). cards: records on
   * mobile (the cards of a table, use ListCard).
   */
  variant?: 'plain' | 'card' | 'cards';
  /** Shows 3 skeleton rows instead of the items (aria-busy). */
  isLoading?: boolean;
  /** Shown when there are no rows: an EmptyState with `size="inline"`. */
  emptyState?: ReactNode;
  /** ListRows, or a function that renders one item of `items`. */
  children?: GridListProps<T>['children'];
  className?: string;
}

/**
 * Gives the focus back to the control in a row that opened a layer: after Esc in the row's menu it belongs on the “…”
 * button. React Aria's grid takes it for the row when the menu goes, before the menu can return it.
 */
function useReturnToControl(isLoading: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  /** The row or control in the list that had the focus last. */
  const last = useRef<HTMLElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    /** The control the focus left the list from. */
    let left: HTMLElement | null = null;
    const onFocusOut = (e: FocusEvent) => {
      const control = e.target as HTMLElement;
      left = list.contains(e.relatedTarget as Node | null) || control.matches('[role="row"]') ? null : control;
    };
    const onFocusIn = (e: FocusEvent) => {
      last.current = e.target as HTMLElement;
      const control = left;
      left = null;
      // From nowhere: the focused element was removed. Someone who tabs back or clicks comes from another element.
      if (e.relatedTarget || !control?.isConnected || control.closest('[role="row"]') !== e.target) return;
      control.focus();
    };
    list.addEventListener('focusout', onFocusOut);
    list.addEventListener('focusin', onFocusIn);
    return () => {
      list.removeEventListener('focusout', onFocusOut);
      list.removeEventListener('focusin', onFocusIn);
    };
  }, [isLoading]); // the list is another element once it has loaded
  return [ref, last] as const;
}

/** How long the menu or the dialog that removed the last row may take to close. */
const LEAVING = 1000;

/**
 * What stands in place of the rows. When the last row goes and the focus was in it, the focus would fall to the start of
 * the page: it comes here instead, once the menu or the dialog that removed the row has closed.
 */
function EmptyPlace({ lastControl, children }: { lastControl: () => HTMLElement | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const control = lastControl();
    if (!control || control.isConnected) return;
    const start = performance.now();
    let frame = 0;
    const check = () => {
      if (document.activeElement === document.body) return ref.current?.focus({ preventScroll: true });
      if (performance.now() - start < LEAVING) frame = requestAnimationFrame(check);
    };
    // One frame later: a menu that closes gives the focus back first.
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
    // Only when it appears: rows that come back take it away again.
  }, []);
  return (
    <div ref={ref} tabIndex={-1} className="medo-list-view__empty">
      {children}
    </div>
  );
}

/**
 * List view – an interactive list of objects in apps: inbox, people, files, notifications, settings.
 * Built on React Aria GridList: ↑ ↓ move between rows, Enter opens a row, Tab reaches
 * the controls inside a row (menu, switch, buttons). `selectionMode="multiple"` shows a checkbox per row and a click
 * toggles the row – use it without `onAction` (React Aria would run the action on click instead).
 * Rows can have swipe actions on touch (`swipeActions`) – the same actions always sit in the row's “…” menu.
 * When people remove the last row, the focus goes to the `emptyState`.
 */
export function ListView<T extends object>({ variant = 'plain', isLoading = false, emptyState, className, children, items, ref: refProp, ...props }: ListViewProps<T>) {
  const [ref, last] = useReturnToControl(isLoading);
  const mergedRef = useMergedRef(ref, refProp);
  if (isLoading) {
    return (
      <div {...rootAttributes(props)} ref={mergedRef} role="list" aria-busy="true" aria-label={props['aria-label']} className={cx('medo-list-view', `medo-list-view--${variant}`, className)}>
        {Array.from({ length: 3 }, (_, i) =>
          variant === 'cards' ? (
            <div key={i} role="listitem" className="medo-list-card medo-list-card--loading">
              <span className="medo-list-card__content">
                <Skeleton width="50%" />
                <Skeleton width="35%" />
                <Skeleton width="70%" />
              </span>
            </div>
          ) : (
            <div key={i} role="listitem" className="medo-list-row medo-list-row--loading">
              <span className="medo-list-row__leading">
                <Skeleton shape="circle" width={40} height={40} />
              </span>
              <span className="medo-list-row__main">
                <span className="medo-list-row__content">
                  <Skeleton width="40%" />
                  <Skeleton width="70%" />
                </span>
              </span>
            </div>
          ),
        )}
      </div>
    );
  }
  return (
    <GridList<T>
      {...props}
      ref={mergedRef}
      items={items}
      // Tab reaches the controls inside a row.
      keyboardNavigationBehavior="tab"
      renderEmptyState={emptyState ? () => <EmptyPlace lastControl={() => last.current}>{emptyState}</EmptyPlace> : undefined}
      className={cx('medo-list-view', `medo-list-view--${variant}`, className)}
    >
      {children}
    </GridList>
  );
}

export interface ListRowProps extends Omit<GridListItemProps, 'children' | 'className' | 'style' | 'textValue'>, RefProp<HTMLDivElement> {
  /** Required. One line, most important word first. Also the row's accessible name. */
  title: string;
  /** One line (2-line row) or two lines (`lines={3}`). */
  description?: ReactNode;
  /** 3: description up to two lines (row 88). Default: 1 without, 2 with a description. */
  lines?: 2 | 3;
  /** Avatar (sized automatically: sm in 1-line rows, lg otherwise), an icon tile (ListRowIcon) or a 40 px thumbnail. */
  leading?: ReactNode;
  /** Meta text (time, size) in caption. */
  meta?: ReactNode;
  /**
   * A line item: the key number at the end of the title line, such as a price. Strong, and it never wraps. A row with
   * an amount or with controls has a larger picture, lets a long title wrap and has no action of its own.
   */
  amount?: ReactNode;
  /**
   * A line item: a line of controls below the text. The quantity as a Number Field with buttons (`size="sm"`) and at
   * most one quiet action: a Button (`variant="text"`, `size="sm"`), or an Icon Button (`variant="ghost"`) where the
   * row is too narrow for words.
   */
  controls?: ReactNode;
  /** One trailing type per list: Badge, Menu (“…”), Switch or max 2 Button sm. With buttons the row has no action. */
  trailing?: ReactNode;
  /** Shows a chevron, because the row leads to another page (href). */
  chevron?: boolean;
  /** New or unread: title and excerpt strong, meta in brand, dot below the meta, “Unread” for screen readers. */
  unread?: boolean;
  /** Screen-reader word for unread rows. */
  unreadLabel?: string;
  /**
   * Touch only. end: swipe toward the start (left in LTR, such as Delete). start: swipe toward the end (a safe
   * action, such as Archive). Always put the same actions into the row's “…” menu: swipe is a shortcut, never the
   * only way.
   */
  swipeActions?: { start?: SwipeAction; end?: SwipeAction };
}

export interface SwipeAction {
  /** Short verb (“Delete”, “Archive”). */
  label: string;
  /** Lucide icon above the label. */
  icon: ReactNode;
  /** Runs on a full swipe or a tap on the revealed action. Delete: remove at once and offer “Undo” in a Toast. */
  onAction: () => void;
  /** danger: the solid danger color (Delete). primary: the primary action color (Archive). */
  tone?: 'danger' | 'primary';
}

/**
 * One row of a List view: something in front, the content, something at the end. Height 48, 64 or 88 by lines. With
 * `amount` or `controls` it is a line item: a product in a cart, a position of an order.
 */
export function ListRow({ title, description, lines, leading, meta, amount, controls, trailing, chevron, unread, unreadLabel, swipeActions, ...props }: ListRowProps) {
  const m = useMessages();
  const rowLines = description ? (lines ?? 2) : 1;
  const swipe = swipeActions?.start || swipeActions?.end;
  const isItem = amount != null || controls != null;
  return (
    <GridListItem
      {...props}
      href={safeHref(props.href)}
      rel={safeRel(props.target, props.rel)}
      textValue={title}
      className={cx('medo-list-row', `medo-list-row--lines-${rowLines}`, isItem && 'medo-list-row--item', unread && 'medo-list-row--unread', swipe && 'medo-list-row--swipe')}
    >
      {({ selectionMode }) => {
        const content = (
          <>
            {selectionMode !== 'none' && (
              <span className="medo-list-row__check">
                <Checkbox slot="selection" />
              </span>
            )}
            {leading && (
              // Avatars size themselves: sm in 1-line rows, lg in 2–3 lines.
              <AvatarSizeContext.Provider value={rowLines === 1 ? 'sm' : 'lg'}>
                <span className="medo-list-row__leading">{leading}</span>
              </AvatarSizeContext.Provider>
            )}
            <span className="medo-list-row__main">
              <span className="medo-list-row__content">
                <span className="medo-list-row__title">
                  {unread && <span className="medo-visually-hidden">{unreadLabel ?? m.listView.unread}: </span>}
                  {title}
                </span>
                {description && <span className="medo-list-row__description">{description}</span>}
              </span>
              {amount != null && <span className="medo-list-row__amount">{amount}</span>}
              {(meta || unread) && (
                <span className="medo-list-row__meta">
                  {meta && <span className="medo-list-row__meta-text">{meta}</span>}
                  {unread && <span className="medo-list-row__dot" aria-hidden="true" />}
                </span>
              )}
              {trailing && <span className="medo-list-row__trailing">{trailing}</span>}
              {chevron && (
                <span className="medo-list-row__chevron" aria-hidden="true">
                  <ChevronRight />
                </span>
              )}
              {controls != null && <span className="medo-list-row__controls">{controls}</span>}
            </span>
          </>
        );
        return swipe ? <Swipeable actions={swipeActions!}>{content}</Swipeable> : content;
      }}
    </GridListItem>
  );
}

/* ---------- Swipe ---------- */

const SWIPE = {
  action: 88, // revealed action width – snaps open from here
  lock: 8, // px before the direction is decided
  full: 0.5, // share of the row width that triggers at once
  flick: 0.5, // px per ms
};

/** Only one row is open at a time. */
let closeOpenRow: (() => void) | null = null;

function Swipeable({ actions, children }: { actions: { start?: SwipeAction; end?: SwipeAction }; children: ReactNode }) {
  const { direction } = useLocale();
  const rtl = direction === 'rtl';
  const surface = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ x: number; y: number; t: number; base: number; lock: 'x' | 'y' | null; id: number; buzzed: boolean } | null>(null);
  const [offset, setOffset] = useState(0); // logical: < 0 reveals the end action, > 0 the start action
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const open = offset !== 0 && !dragging;

  const close = () => setOffset(0);

  // An open row closes on a tap elsewhere, on scroll and on Esc.
  useEffect(() => {
    if (!open) return;
    closeOpenRow?.();
    closeOpenRow = close;
    const row = surface.current?.closest('.medo-list-row');
    const onDown = (e: Event) => !row?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('scroll', close, true);
    document.addEventListener('keydown', onKey);
    return () => {
      if (closeOpenRow === close) closeOpenRow = null;
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('scroll', close, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const width = () => surface.current?.getBoundingClientRect().width ?? 0;
  const actionFor = (value: number) => (value < 0 ? actions.end : value > 0 ? actions.start : undefined);

  const trigger = (action: SwipeAction, side: number) => {
    // The row slides out (250 ms, accelerating), then the action runs – the app removes the row and shows “Undo”.
    setLeaving(true);
    setOffset(side * width());
    window.setTimeout(() => {
      action.onAction();
      setLeaving(false);
      setOffset(0);
    }, 250);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === 'mouse') return; // touch and pen only – mouse and keyboard use the “…” menu
    drag.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, base: offset, lock: null, id: e.pointerId, buzzed: false };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = (e.clientX - d.x) * (rtl ? -1 : 1);
    const dy = e.clientY - d.y;
    if (!d.lock) {
      if (Math.abs(dy) > SWIPE.lock && Math.abs(dy) > Math.abs(dx)) d.lock = 'y';
      else if (Math.abs(dx) > SWIPE.lock) {
        d.lock = 'x';
        setDragging(true);
        surface.current?.setPointerCapture(e.pointerId);
        // A swipe is not a press: cancel the row's press so it does not open.
        e.currentTarget.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: e.pointerId, pointerType: e.pointerType }));
      }
    }
    if (d.lock !== 'x') return;
    let next = d.base + dx;
    // No action on that side: resist (rubber band) instead of revealing an empty area.
    if (!actionFor(next)) next = next / 4;
    // A short haptic tick when the full-swipe threshold is crossed (where supported).
    const past = Math.abs(next) >= width() * SWIPE.full && !!actionFor(next);
    if (past && !d.buzzed) navigator.vibrate?.(10);
    d.buzzed = past;
    setOffset(next);
  };

  const onPointerEnd = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.lock !== 'x') return;
    setDragging(false);
    const action = actionFor(offset);
    const velocity = ((e.clientX - d.x) * (rtl ? -1 : 1)) / Math.max(1, e.timeStamp - d.t);
    const side = Math.sign(offset);
    if (!action) return close();
    if (Math.abs(offset) >= width() * SWIPE.full || (Math.abs(velocity) > SWIPE.flick && Math.sign(velocity) === side && Math.abs(offset) > SWIPE.action / 2))
      return trigger(action, side);
    setOffset(Math.abs(offset) >= SWIPE.action ? side * SWIPE.action : 0);
  };

  const revealed = actionFor(offset);
  return (
    <>
      {revealed && (
        // Visual shortcut for touch; keyboard and screen readers use the “…” menu, so it is hidden from them.
        <span
          className={cx(
            'medo-list-row__swipe-action',
            `medo-list-row__swipe-action--${offset < 0 ? 'end' : 'start'}`,
            `medo-list-row__swipe-action--${revealed.tone ?? 'primary'}`,
          )}
          style={{ inlineSize: Math.abs(offset) }}
          aria-hidden="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            trigger(revealed, Math.sign(offset));
          }}
        >
          <span className="medo-list-row__swipe-label">
            {revealed.icon}
            {revealed.label}
          </span>
        </span>
      )}
      <span
        ref={surface}
        className={cx('medo-list-row__surface', dragging && 'medo-list-row__surface--dragging', leaving && 'medo-list-row__surface--leaving')}
        style={{ transform: offset ? `translateX(${rtl ? -offset : offset}px)` : undefined }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={(e) => {
          // Our own cancel (to stop the press) must not end the swipe.
          if (!e.isTrusted) return;
          onPointerEnd(e);
        }}
      >
        {children}
        {/* While open, a tap on the row closes it instead of opening the row. */}
        {open && (
          <span
            className="medo-list-row__swipe-shield"
            aria-hidden="true"
            onPointerDown={(e) => {
              e.stopPropagation();
              close();
            }}
          />
        )}
      </span>
    </>
  );
}

/** Leading icon in a 40 px tile (settings rows). Decorative – the title carries the meaning. */
export interface ListRowIconProps extends RootProps<HTMLSpanElement> {
  /** The icon (decorative; the row's or the text's title names it). */
  children: ReactNode;
  /** In a ListRow the tile takes the row's leading size. Outside a list, in a feature grid or an empty state, choose one: md 40 px, lg 48 px. */
  size?: 'md' | 'lg';
  /** neutral: subtle surface with a secondary icon (settings rows). brand: subtle brand surface with a brand icon (features). */
  tone?: 'neutral' | 'brand';
}

/** The icon tile: in a ListRow as `leading`, or on its own next to a title (feature lists). */
export function ListRowIcon({ children, size, tone = 'neutral', ...props }: ListRowIconProps) {
  return (
    <span {...props} className={cx('medo-list-row__icon', size && `medo-list-row__icon--${size}`, tone === 'brand' && 'medo-list-row__icon--brand')} aria-hidden="true">
      {children}
    </span>
  );
}

export interface ListCardProps extends Omit<GridListItemProps, 'children' | 'className' | 'style' | 'textValue'>, RefProp<HTMLDivElement> {
  /** Required. The record (“INV-2026-0140”). Also the card's accessible name. */
  title: string;
  /** Key number on the right of the title (amount, count). Strong, never truncated. */
  amount?: ReactNode;
  /** Second line, e.g. the owner with an Avatar (sized xs automatically). */
  description?: ReactNode;
  /** Bottom left: date or other meta in caption. */
  meta?: ReactNode;
  /** Bottom right: status as Badge sm with dot. */
  status?: ReactNode;
}

/**
 * List card – a record as a card, the mobile form of a table row. Use inside
 * `<ListView variant="cards">`: the whole card opens the record (`href` or `onAction`); in selection mode
 * a checkbox lg shows and a tap toggles the card.
 */
export function ListCard({ title, amount, description, meta, status, ...props }: ListCardProps) {
  return (
    <GridListItem {...props} href={safeHref(props.href)} rel={safeRel(props.target, props.rel)} textValue={title} className="medo-list-card">
      {({ selectionMode }) => (
        <>
          {selectionMode !== 'none' && (
            <span className="medo-list-card__check">
              <Checkbox slot="selection" size="lg" />
            </span>
          )}
          <span className="medo-list-card__content">
            <span className="medo-list-card__top">
              <span className="medo-list-card__title">{title}</span>
              {amount && <span className="medo-list-card__amount">{amount}</span>}
            </span>
            {description && (
              <AvatarSizeContext.Provider value="xs">
                <span className="medo-list-card__description">{description}</span>
              </AvatarSizeContext.Provider>
            )}
            {(meta || status) && (
              <span className="medo-list-card__bottom">
                <span className="medo-list-card__meta">{meta}</span>
                {status}
              </span>
            )}
          </span>
        </>
      )}
    </GridListItem>
  );
}
