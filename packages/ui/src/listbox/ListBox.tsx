'use client';

import { createContext, useContext, type ReactNode } from 'react';
import {
  Collection,
  ComboBoxStateContext,
  Header,
  ListBox as AriaListBox,
  ListBoxItem,
  ListBoxSection as AriaListBoxSection,
  Text,
  type ListBoxItemProps,
  type ListBoxProps as AriaListBoxProps,
} from 'react-aria-components';
import { Check } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RefProp, RootProps } from '../utils/rootProps';
import { Spinner } from '../progress/Progress';
import { Highlight as SharedHighlight } from '../utils/highlight';

export type ListBoxSize = 'md' | 'lg';

const ListBoxSizeContext = createContext<ListBoxSize>('md');

export interface ListBoxProps<T> extends Omit<AriaListBoxProps<T>, 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** md on desktop, lg in the Bottom Sheet. On a phone always lg. */
  size?: ListBoxSize;
  /** While options load (server search): the list is marked busy (`aria-busy`). Show the loading row with `ListBoxMessage`. */
  isLoading?: boolean;
  /** Options and sections, or a function that renders one item of `items`. */
  children?: AriaListBoxProps<T>['children'];
  className?: string;
}

/**
 * Listbox – the list behind Select, Combobox and Bottom Sheet.
 * Built on React Aria ListBox: arrow keys, type-ahead, Home/End; sections and separators.
 */
export function ListBox<T extends object>({ size = 'md', isLoading, render, className, ...props }: ListBoxProps<T>) {
  return (
    <ListBoxSizeContext.Provider value={size}>
      <AriaListBox
        {...props}
        // React Aria drops aria-busy on the list, so it goes onto the element through the render function.
        render={
          isLoading ? (domProps, values) => (render ? render({ ...domProps, 'aria-busy': true }, values) : <div {...domProps} aria-busy="true" />) : render
        }
        className={cx('medo-listbox', `medo-listbox--${size}`, className)}
      />
    </ListBoxSizeContext.Provider>
  );
}

export interface OptionProps extends Omit<ListBoxItemProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Label. Long labels wrap; keep them short and put details into the description. */
  children: ReactNode;
  /** Second line in text/secondary. */
  description?: ReactNode;
  /** Decorative leading icon. */
  icon?: ReactNode;
}

/** Option – one row in a Listbox. Single: check on the right. Multi: checkbox on the left. */
export function Option({ children, description, icon, textValue, ...props }: OptionProps) {
  const size = useContext(ListBoxSizeContext);
  return (
    <ListBoxItem {...props} textValue={textValue ?? (typeof children === 'string' ? children : undefined)} className="medo-option">
      {({ isSelected, selectionMode }) => (
        <>
          {selectionMode === 'multiple' && (
            <span
              className={cx('medo-choice', 'medo-checkbox', `medo-choice--${size}`, 'medo-option__checkbox')}
              data-selected={isSelected || undefined}
              aria-hidden="true"
            >
              <span className="medo-choice__control">{isSelected && <Check />}</span>
            </span>
          )}
          {icon && (
            <span className="medo-option__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          {/* Label and description form the name together, so the name holds all visible text (WCAG 2.5.3, axe
              label-content-name-mismatch). Typeahead and the Select field still use the label alone (textValue). */}
          <Text slot="label" className="medo-option__content">
            <span className="medo-option__label">
              <Highlight>{children}</Highlight>
            </span>
            {description && (
              <>
                <span className="medo-visually-hidden">, </span>
                {/* The leading space keeps label and description apart as words for tools that read the visible text. */}
                <span className="medo-option__description">
                  {' '}
                  {description}
                </span>
              </>
            )}
          </Text>
          {selectionMode !== 'multiple' && isSelected && (
            <span className="medo-option__check" aria-hidden="true">
              <Check />
            </span>
          )}
        </>
      )}
    </ListBoxItem>
  );
}

export interface ListBoxSectionProps<T> extends RefProp<HTMLElement> {
  /** Group heading (overline). Use headings only with two or more groups. Without a title, set aria-label. */
  title?: ReactNode;
  'aria-label'?: string;
  /** The Options, or a function that renders one item of `items`. */
  children: ReactNode | ((item: T) => ReactNode);
  items?: Iterable<T>;
  /** Key of the group; only needed with `items`. */
  id?: string;
}

/**
 * A group of options with a heading (announced as the name of the group).
 * Groups are divided by a line automatically (a separator element is not allowed inside a listbox).
 */
export function ListBoxSection<T extends object>({ title, children, items, id, ...props }: ListBoxSectionProps<T>) {
  return (
    <AriaListBoxSection {...props} id={id} className="medo-listbox__section">
      {title && <Header className="medo-listbox__header">{title}</Header>}
      {typeof children === 'function' ? <Collection items={items}>{children}</Collection> : children}
    </AriaListBoxSection>
  );
}

export interface ListBoxMessageProps extends RootProps<HTMLDivElement> {
  /** The text: “No results …” or “Loading…”. */
  children: ReactNode;
  /** Loading row: a Spinner before the text. */
  loading?: boolean;
  /** Outside a ListBox (a row below the list): the size of that list. Inside, the list sets it. */
  size?: ListBoxSize;
}

/** Message row for empty and loading states, so a popup is never empty. Announced as status. */
export function ListBoxMessage({ children, loading, size: sizeProp, ...props }: ListBoxMessageProps) {
  const listSize = useContext(ListBoxSizeContext);
  const size = sizeProp ?? listSize;
  return (
    <div {...props} className={cx('medo-listbox__message', loading && 'medo-listbox__message--loading')} role="status">
      {/* Decorative: the status text already says that it loads. */}
      {loading && <Spinner size={size === 'lg' ? 'md' : 'sm'} tone="neutral" decorative />}
      {children}
    </div>
  );
}

/* ---------- Match highlight (Combobox) ---------- */

/** Search text to highlight, for lists filtered outside a ComboBox (e.g. the search in a Bottom Sheet, Quick search). */
export const OptionHighlightContext = createContext<string | null>(null);

/**
 * Inside a Combobox: shows the typed text in bold within the option label (contains match,
 * case and accent insensitive, “mul” → “Müller”). Visual only; screen readers read plain text.
 */
function Highlight({ children }: { children: ReactNode }) {
  const combo = useContext(ComboBoxStateContext);
  const external = useContext(OptionHighlightContext);
  let query = (external ?? combo?.inputValue ?? '').trim();
  // The input shows the chosen value (single): nothing to highlight then.
  if (combo?.selectedItems.some((item) => item?.textValue === query)) query = '';
  if (!query || typeof children !== 'string') return <>{children}</>;
  return <SharedHighlight text={children} query={query} as="span" className="medo-option__match" />;
}
