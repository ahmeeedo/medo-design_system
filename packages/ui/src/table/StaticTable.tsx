'use client';

/**
 * StaticTable in its own module: pages that show a simple or documentation table load only this, not the React Aria
 * table grid of Table.tsx. Bundlers drop unused exports per module, so while both lived in one file, one interactive
 * Table anywhere in an app put the grid into every page that showed a StaticTable.
 */
import { Children, Fragment, isValidElement, useEffect, useId, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { useMessages } from '../i18n/I18n';

type Density = 'standard' | 'compact';

export interface StaticTableProps {
  /** thead / tbody / tr / th / td as usual. Use <th scope="row"> for row headers. */
  children: ReactNode;
  /** Visible caption or, with captionHidden, a name for screen readers. */
  caption?: ReactNode;
  captionHidden?: boolean;
  /** Row height: standard · compact (dense data, more rows on screen). */
  density?: Density;
  /** Every second row tinted – helps reading wide rows across. */
  striped?: boolean;
  /** Without the border and radius, e.g. inside a card. */
  plain?: boolean;
  /**
   * data: the Table look (header on surface/subtle, fixed row heights) · content: a table in documentation and running
   * text – no frame and no header fill, a line below each row, flush with the text, rows as high as their content.
   * A content table may leave out the header row. Density, striped and plain do not apply to content.
   */
  variant?: 'data' | 'content';
  /**
   * Narrower than 640 px (the table's container, not the window): one block per row, each cell under its column
   * header. Default: on for content, off for data. false keeps the grid, e.g. for a comparison table, which then
   * scrolls sideways.
   */
  stack?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * True while the element is wider inside than outside, i.e. it scrolls sideways.
 * Scrolling content must be reachable by keyboard (WCAG 2.1.1), so the container then becomes a focusable region.
 * Starts as true: the server cannot measure, so its HTML gives the region a tab stop in case it scrolls, and the
 * browser removes it once it measures that nothing scrolls. A tab stop that goes away is less harmful than a scroll
 * area that cannot be reached before hydration (axe `scrollable-region-focusable`), as in CodeBlock.
 */
function useScrollsSideways<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    check();
    return () => observer.disconnect();
  }, []);
  return [ref, scrolls] as const;
}

type Child = { children?: ReactNode; colSpan?: number };

/** The text of a node, e.g. a header cell, as one line. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<Child>(node)) return textOf(node.props.children);
  return '';
}

/** Elements of a children list, with fragments opened. */
function elementsOf(children: ReactNode): ReactElement<Child>[] {
  return Children.toArray(children).flatMap((child) =>
    !isValidElement<Child>(child) ? [] : child.type === Fragment ? elementsOf(child.props.children) : [child],
  );
}

/** As many as table.css has :nth-child rules for. */
const LABELED_COLUMNS = 12;

/**
 * The labels of the stacked layout: the column headers of the last header row as CSS custom properties --_label-1 …
 * on the table; each cell shows the one of its column (table.css). Read from the children while rendering, so the
 * server HTML has them – no shift after hydration. A header with colSpan names each of its columns. No <thead>: no labels.
 */
function columnLabels(children: ReactNode): CSSProperties {
  const head = elementsOf(children).find((child) => child.type === 'thead');
  const rows = head ? elementsOf(head.props.children) : [];
  const row = rows[rows.length - 1];
  if (!row) return {};
  const labels = elementsOf(row.props.children).flatMap((cell) =>
    Array<string>(Math.max(1, Number(cell.props.colSpan) || 1)).fill(textOf(cell.props.children).replace(/\s+/g, ' ').trim()),
  );
  const vars: Record<string, string> = {};
  labels.slice(0, LABELED_COLUMNS).forEach((label, i) => {
    // A CSS string: quotes and backslashes escaped. An empty header leaves the property out – no label.
    if (label) vars[`--_label-${i + 1}`] = `"${label.replace(/["\\]/g, '\\$&')}"`;
  });
  return vars as CSSProperties;
}

/**
 * Static table – a native, non-interactive table with the Table look, or with variant="content" the look of a table in
 * documentation. For content and simple data. Numbers: className="medo-table__cell--number"; token names, IDs and
 * keys: className="medo-table__cell--code".
 * When it is wider than its container it scrolls sideways; the container then takes the keyboard focus
 * (arrow keys scroll) and is announced as a region named by the caption.
 * Stacked (stack, default for content): below 640 px of its container each row is one block and each cell shows its
 * column header above its value. It stays a native table with the same header association, so a screen reader
 * announces the header once, as in the grid; the visible labels are generated content with an empty alternative text.
 * Labels follow the column position: cells with colSpan in the body would shift them.
 */
export function StaticTable({ children, caption, captionHidden, density = 'standard', striped, plain, variant = 'data', stack, className, style }: StaticTableProps) {
  const content = variant === 'content';
  const stacks = stack ?? content;
  const [ref, scrolls] = useScrollsSideways<HTMLDivElement>();
  const captionId = useId();
  const m = useMessages();
  const region = scrolls
    ? caption
      ? { role: 'region', tabIndex: 0, 'aria-labelledby': captionId }
      : { role: 'region', tabIndex: 0, 'aria-label': m.table.scrollRegion }
    : {};
  return (
    <div
      ref={ref}
      {...region}
      className={cx('medo-table-container', (plain || content) && 'medo-table-container--plain', stacks && 'medo-table-container--stack', className)}
      style={style}
    >
      <table
        className={cx(
          'medo-table',
          content && 'medo-table--content',
          !content && density === 'compact' && 'medo-table--compact',
          !content && striped && 'medo-table--striped',
          stacks && 'medo-table--stack',
        )}
        style={stacks ? columnLabels(children) : undefined}
      >
        {caption && (
          <caption id={captionId} className={captionHidden ? 'medo-visually-hidden' : undefined}>
            {caption}
          </caption>
        )}
        {children}
      </table>
    </div>
  );
}
