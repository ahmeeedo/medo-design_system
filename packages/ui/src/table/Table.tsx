'use client';

import { type CSSProperties, type ReactNode } from 'react';
import {
  Cell as AriaCell,
  Checkbox as AriaCheckbox,
  Collection,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
  useTableOptions,
  type CellProps as AriaCellProps,
  type ColumnProps as AriaColumnProps,
  type RowProps as AriaRowProps,
  type TableBodyProps as AriaTableBodyProps,
  type TableHeaderProps as AriaTableHeaderProps,
  type TableProps as AriaTableProps,
} from 'react-aria-components';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Minus } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { safeHref, safeRel } from '../utils/href';

type Density = 'standard' | 'compact';

/* ---------- Interactive table: React Aria Table (grid) ---------- */

export interface TableProps extends Omit<AriaTableProps, 'className' | 'style'>, RefProp<HTMLTableElement> {
  /** Row height: standard, compact (dense data, more rows on screen). */
  density?: Density;
  /** Bar above the header: search (Input sm 240), filter, ColumnsMenu, primary action on the right (Buttons sm). */
  toolbar?: ReactNode;
  /** Bar below the rows, usually Pagination. */
  footer?: ReactNode;
  /** Every second row tinted. Helps reading wide rows across. */
  striped?: boolean;
  /** Without the border and radius, e.g. inside a card. */
  plain?: boolean;
  /** While rows load or refresh: the table is marked busy for screen readers. Show Skeleton rows on the first load, keep the old rows on a refresh. */
  isLoading?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Table – interactive data table. Built on React Aria Table:
 * arrow keys move between cells, Space selects, Enter opens, sortable headers announce the order.
 * Data logic (sorting, filtering, paging) stays in your code or a headless table library.
 * It does not stack on narrow screens (a grid keeps its rows and columns for the arrow keys): below 640 px show the
 * records as List view cards instead.
 */
export function Table({ density = 'standard', striped, plain, toolbar, footer, isLoading, className, style, ...props }: TableProps) {
  const table = <AriaTable {...props} className={cx('medo-table', density === 'compact' && 'medo-table--compact', striped && 'medo-table--striped')} />;
  if (!toolbar && !footer) {
    return (
      <div className={cx('medo-table-container', plain && 'medo-table-container--plain', className)} style={style} aria-busy={isLoading || undefined}>
        {table}
      </div>
    );
  }
  // Toolbar – rows – footer in one bordered surface; only the table scrolls.
  return (
    <div className={cx('medo-table-frame', plain && 'medo-table-frame--plain', className)} style={style} aria-busy={isLoading || undefined}>
      {toolbar && <div className="medo-table__toolbar">{toolbar}</div>}
      <div className="medo-table-container medo-table-container--plain">{table}</div>
      {footer && <div className="medo-table__footer">{footer}</div>}
    </div>
  );
}

/** Checkbox for row selection (slot="selection"), styled like Checkbox md. */
function SelectionCheckbox() {
  return (
    <AriaCheckbox slot="selection" className="medo-choice medo-checkbox medo-choice--md medo-choice__button">
      {({ isSelected, isIndeterminate }) => (
        <span className="medo-choice__control" aria-hidden="true">
          {isIndeterminate ? <Minus /> : isSelected ? <Check /> : null}
        </span>
      )}
    </AriaCheckbox>
  );
}

/** The header row with the Columns. Adds the selection column by itself when rows can be selected. */
export function TableHeader<T extends object>({ columns, children, ...props }: Omit<AriaTableHeaderProps<T>, 'className'> & RefProp<HTMLTableSectionElement>) {
  const { selectionBehavior, selectionMode, allowsDragging } = useTableOptions();
  return (
    <AriaTableHeader {...props} className="medo-table__header">
      {allowsDragging && <AriaColumn className="medo-table__column medo-table__column--utility" />}
      {selectionBehavior === 'toggle' && selectionMode !== 'none' && (
        <AriaColumn className="medo-table__column medo-table__column--utility">{selectionMode === 'multiple' && <SelectionCheckbox />}</AriaColumn>
      )}
      <Collection items={columns}>{children}</Collection>
    </AriaTableHeader>
  );
}

export interface ColumnProps extends Omit<AriaColumnProps, 'className' | 'children'>, RefProp<HTMLTableCellElement> {
  /** The column title: one or two words. */
  children: ReactNode;
  /** end: numbers, amounts and dates, right-aligned with tabular figures. */
  align?: 'start' | 'end';
}

/** Header cell. With allowsSorting it is a button: ascending → descending → ascending. */
export function Column({ children, align = 'start', ...props }: ColumnProps) {
  return (
    // The announcement of a sorting names the column, so it needs the title as text.
    <AriaColumn textValue={typeof children === 'string' ? children : undefined} {...props} data-align={align} className="medo-table__column">
      {({ allowsSorting, sortDirection }) => (
        <span className="medo-table__column-inner">
          {children}
          {allowsSorting &&
            (sortDirection === 'ascending' ? (
              <ArrowUp className="medo-table__sort" aria-hidden="true" />
            ) : sortDirection === 'descending' ? (
              <ArrowDown className="medo-table__sort" aria-hidden="true" />
            ) : (
              <ArrowUpDown className="medo-table__sort" aria-hidden="true" />
            ))}
        </span>
      )}
    </AriaColumn>
  );
}

/** The Rows, or a function that renders one item of `items`. `renderEmptyState` shows an Empty State when there are none. */
export function TableBody<T extends object>(props: Omit<AriaTableBodyProps<T>, 'className'> & RefProp<HTMLTableSectionElement>) {
  return <AriaTableBody {...props} className="medo-table__body" />;
}

/** One row with a Cell per Column. Adds the checkbox by itself when rows can be selected. */
export function Row<T extends object>({ id, columns, children, ...props }: Omit<AriaRowProps<T>, 'className'> & RefProp<HTMLTableRowElement>) {
  const { selectionBehavior, selectionMode, allowsDragging } = useTableOptions();
  return (
    <AriaRow id={id} {...props} href={safeHref(props.href)} rel={safeRel(props.target, props.rel)} className="medo-table__row">
      {allowsDragging && <AriaCell className="medo-table__cell medo-table__cell--utility" />}
      {selectionBehavior === 'toggle' && selectionMode !== 'none' && (
        <AriaCell className="medo-table__cell medo-table__cell--utility">
          <SelectionCheckbox />
        </AriaCell>
      )}
      <Collection items={columns}>{children}</Collection>
    </AriaRow>
  );
}

export interface CellProps extends Omit<AriaCellProps, 'className'>, RefProp<HTMLTableCellElement> {
  /** The same as the Column: end for numbers, amounts and dates. */
  align?: 'start' | 'end';
  /** false: on one line, for IDs, dates and codes that are hard to read when broken. The table scrolls instead. */
  wrap?: boolean;
}

/** One cell of a Row. */
export function Cell({ align = 'start', wrap = true, ...props }: CellProps) {
  return <AriaCell {...props} data-align={align} data-nowrap={wrap ? undefined : true} className="medo-table__cell" />;
}
