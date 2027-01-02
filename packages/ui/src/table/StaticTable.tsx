'use client';

/**
 * StaticTable in its own module: pages that show a simple or documentation table load only this, not the React Aria
 * table grid of Table.tsx. Bundlers drop unused exports per module, so while both lived in one file, one interactive
 * Table anywhere in an app put the grid into every page that showed a StaticTable.
 */
import { Children, Fragment, isValidElement, useEffect, useId, useRef, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { cx } from '../utils/cx';
import { type RootProps, useMergedRef } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

type Density = 'standard' | 'compact';

export interface StaticTableProps extends RootProps<HTMLDivElement> {
  /** thead / tbody / tr / th / td as usual. Use <th scope="row"> for row headers. */
  children: ReactNode;
  /** Visible caption or, with captionHidden, a name for screen readers. */
  caption?: ReactNode;
  /** The caption is only read by screen readers, when a heading above names the table. */
  captionHidden?: boolean;
  /** Row height: standard, compact (dense data, more rows on screen). */
  density?: Density;
  /** Every second row tinted. Helps reading wide rows across. */
  striped?: boolean;
  /** Without the border and radius, e.g. inside a card. */
  plain?: boolean;
  /**
   * data: the Table look (header on a subtle surface, fixed row heights). content: a table in documentation and
   * running text. It has no frame and no header fill, a line below each row, sits flush with the text, and its rows
   * are as high as their content. A content table may leave out the header row. Density, striped and plain do not
   * apply to content.
   */
  variant?: 'data' | 'content';
  /**
   * Narrower than 640 px (the table's container, not the window): one block per row, each cell beside its column
   * header. Default: on for a content table with three or more columns, off otherwise. false keeps the grid, e.g. for
   * a comparison table, which then scrolls sideways.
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

type Child = { children?: ReactNode; colSpan?: number; rowSpan?: number };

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
 * The header of each column as the last header row shows it. A cell with colSpan names each of its columns; a cell
 * with rowSpan from a row above keeps its column in the rows it spans.
 */
function columnHeaders(rows: ReactElement<Child>[]): string[] {
  let headers: string[] = [];
  // Per column: the rows a cell from above still spans.
  const held: number[] = [];
  for (const row of rows) {
    const above = headers;
    headers = [];
    let column = 0;
    const carry = () => {
      for (; held[column] > 0; column++) {
        headers[column] = above[column];
        held[column]--;
      }
    };
    for (const cell of elementsOf(row.props.children)) {
      carry();
      const text = textOf(cell.props.children).replace(/\s+/g, ' ').trim();
      for (let i = Math.max(1, Number(cell.props.colSpan) || 1); i > 0; i--, column++) {
        headers[column] = text;
        held[column] = Math.max(1, Number(cell.props.rowSpan) || 1) - 1;
      }
    }
    carry();
  }
  return headers;
}

/**
 * The labels of the stacked layout: the column headers as CSS custom properties --_label-1 … on the table; each cell
 * shows the one of its column (table.css). Read from the children while rendering, so the server HTML has them – no
 * shift after hydration. An empty header gives no label and --_inset-n: 0, so the cells of that column take the full
 * width. No <thead>: no labels.
 */
function columnLabels(children: ReactNode): CSSProperties {
  const head = elementsOf(children).find((child) => child.type === 'thead');
  const vars: Record<string, string> = {};
  columnHeaders(head ? elementsOf(head.props.children) : [])
    .slice(0, LABELED_COLUMNS)
    .forEach((label, i) => {
      // A CSS string: quotes and backslashes escaped.
      if (label) vars[`--_label-${i + 1}`] = `"${label.replace(/["\\]/g, '\\$&')}"`;
      else vars[`--_inset-${i + 1}`] = '0';
    });
  return vars as CSSProperties;
}

/**
 * The number of columns: the cells of the first row, which spans them all (a cell with rowSpan sits in the first
 * row) – of the header, or of the body when there is no header. 0 when the rows are components: their cells cannot be
 * read here.
 */
function columnCount(children: ReactNode): number {
  const sections = elementsOf(children);
  const section = sections.find((child) => child.type === 'thead') ?? sections.find((child) => child.type === 'tbody');
  const row = section ? elementsOf(section.props.children)[0] : undefined;
  if (!row) return 0;
  return elementsOf(row.props.children).reduce((count, cell) => count + Math.max(1, Number(cell.props.colSpan) || 1), 0);
}

/**
 * Static table – a native, non-interactive table with the Table look, or with variant="content" the look of a table in
 * documentation. For content and simple data. Numbers: className="medo-table__cell--number"; token names, IDs and
 * keys: className="medo-table__cell--code".
 * When it is wider than its container it scrolls sideways; the container then takes the keyboard focus
 * (arrow keys scroll) and is announced as a region named by the caption.
 * Stacked (stack, default for content with three or more columns): below 640 px of its container each row is one
 * block and each cell shows its column header beside its value. It stays a native table with the same header
 * association, so a screen reader announces the header once, as in the grid; the visible labels are generated content
 * with an empty alternative text. Labels follow the column position: cells with colSpan in the body would shift them.
 */
export function StaticTable({ children, caption, captionHidden, density = 'standard', striped, plain, variant = 'data', stack, className, style, ref: refProp, ...props }: StaticTableProps) {
  const content = variant === 'content';
  // Two columns fit a phone as they are; from three on a content table stacks, and so does one whose columns cannot be counted.
  const columns = columnCount(children);
  const stacks = stack ?? (content && (columns === 0 || columns > 2));
  const labels = stacks ? columnLabels(children) : undefined;
  const labeled = labels !== undefined && Object.keys(labels).some((name) => name.startsWith('--_label-'));
  const [ref, scrolls] = useScrollsSideways<HTMLDivElement>();
  const mergedRef = useMergedRef(ref, refProp);
  const captionId = useId();
  const m = useMessages();
  const region = scrolls
    ? caption
      ? { role: 'region', tabIndex: 0, 'aria-labelledby': captionId }
      : { role: 'region', tabIndex: 0, 'aria-label': m.table.scrollRegion }
    : {};
  return (
    <div
      {...props}
      ref={mergedRef}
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
        // With labels the stacked cells show label and value side by side (table.css).
        data-labeled={labeled ? '' : undefined}
        style={labels}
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
