'use client';

import { createContext, useContext, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Check, X } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RefProp, RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export type ListType = 'bullet' | 'number' | 'check' | 'cross';

const ListTypeContext = createContext<ListType>('bullet');

export interface ListProps extends Omit<HTMLAttributes<HTMLUListElement | HTMLOListElement>, 'children'>, RefProp<HTMLUListElement | HTMLOListElement> {
  /**
   * bullet: unordered points (ul). number: the order matters (ol). check: features, included first, or what to do
   * (ul). cross: what to avoid, under a heading that says so (ul).
   */
  type?: ListType;
  /** sm, md or lg, as the body text of the same size. Without it the list takes the size of the surrounding text. */
  size?: 'sm' | 'md' | 'lg';
  /** Number list: first number (e.g. a list that continues after a paragraph). */
  start?: number;
  /** 2–7 ListItems. A nested List inside an item is level 2 (max 2 levels). */
  children: ReactNode;
}

/**
 * List – a real list in running text: bullets, numbers, a feature list (check) or a list of what to avoid (cross).
 * Check and cross lists side by side, as do and don’t: name each by its heading (aria-labelledby) – the icons are
 * hidden from screen readers. Plain markup, no library needed. Markers are neutral (text/secondary) in their own column; long items
 * wrap flush with their first line. Level 2 (a List inside a ListItem) switches the marker: ring, “a.”.
 */
export function List({ type = 'bullet', size, start, className, style, children, ...props }: ListProps) {
  // One of the two; `start` is for the first one.
  const Tag = (type === 'number' ? 'ol' : 'ul') as 'ol';
  // The markers are CSS counters: start them where the native `start` attribute says.
  const counter = type === 'number' && start !== undefined ? { counterReset: `medo-list ${start - 1}` } : undefined;
  return (
    <ListTypeContext.Provider value={type}>
      <Tag
        {...props}
        ref={props.ref as Ref<HTMLOListElement>}
        start={type === 'number' ? start : undefined}
        style={{ ...counter, ...style }}
        // The markers are drawn in CSS (list-style: none) – some browser and screen reader combinations then drop the list semantics, so set the role.
        role="list"
        className={cx('medo-list', `medo-list--${type}`, size && `medo-list--${size}`, className)}
      >
        {children}
      </Tag>
    </ListTypeContext.Provider>
  );
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children'>, RefProp<HTMLLIElement> {
  /** The text of the item, optionally followed by a nested List. */
  children: ReactNode;
  /** Feature list (`check`) only: not included. Shows a cross, muted text and a hidden “Not included:” for screen readers. No effect in other types. */
  excluded?: boolean;
  /** Hidden prefix of excluded items. */
  excludedLabel?: string;
}

/** One item of a List. */
export function ListItem({ children, excluded, excludedLabel, className, ...props }: ListItemProps) {
  const m = useMessages();
  const type = useContext(ListTypeContext);
  const check = type === 'check';
  const cross = type === 'cross';
  return (
    <li {...props} className={cx('medo-list__item', check && excluded && 'medo-list__item--excluded', className)}>
      {(check || cross) && (
        <span className="medo-list__icon" aria-hidden="true">
          {cross || excluded ? <X /> : <Check />}
        </span>
      )}
      {check && excluded && <span className="medo-visually-hidden">{excludedLabel ?? m.list.notIncluded} </span>}
      {children}
    </li>
  );
}

export interface DescriptionListProps extends HTMLAttributes<HTMLDListElement>, RefProp<HTMLDListElement> {
  /**
   * details: the facts of a record, each value beside or below its term. sums: amounts that add up to a total, each
   * at the end of the line of its name.
   */
  variant?: 'details' | 'sums';
  /**
   * Details only. auto: stacked as soon as the list itself is narrower than 22.5 rem (360 px), as on a phone, in a Drawer or a
   * narrow column. horizontal and stacked set one of the two.
   */
  layout?: 'auto' | 'horizontal' | 'stacked';
  /** DescriptionItems. */
  children: ReactNode;
}

/** Description list – term–value pairs for details of a record, an order or a profile, and for the sums of an order. */
export function DescriptionList({ variant = 'details', layout = 'auto', className, children, ...props }: DescriptionListProps) {
  return (
    <dl {...props} className={cx('medo-dl', variant === 'sums' ? 'medo-dl--sums' : `medo-dl--${layout}`, className)}>
      {children}
    </dl>
  );
}

export interface DescriptionItemProps extends RootProps<HTMLDivElement> {
  /** The term (“Status”). */
  term: ReactNode;
  /** The value (“Active”). */
  children: ReactNode;
  /** Sums: a small word beside the term, such as “with VAT”. */
  hint?: ReactNode;
  /** Sums: a small line below the value, such as “Includes €10.92 VAT”. */
  note?: ReactNode;
  /** Sums: the row of the total. A line sets it apart, and it stands out. */
  isTotal?: boolean;
}

/** One pair of term and value (a div with dt and dd, valid inside dl). */
export function DescriptionItem({ term, children, hint, note, isTotal, ...props }: DescriptionItemProps) {
  return (
    <div {...props} className={cx('medo-dl__row', isTotal && 'medo-dl__row--total')}>
      <dt className="medo-dl__term">
        {term}
        {hint != null && (
          <>
            {' '}
            <span className="medo-dl__hint">{hint}</span>
          </>
        )}
      </dt>
      <dd className="medo-dl__value">
        {children}
        {note != null && <span className="medo-dl__note">{note}</span>}
      </dd>
    </div>
  );
}
