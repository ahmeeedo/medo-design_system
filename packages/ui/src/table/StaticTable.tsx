'use client';

/**
 * StaticTable in its own module: pages that show a simple or documentation table load only this, not the React Aria
 * table grid of Table.tsx. Bundlers drop unused exports per module, so while both lived in one file, one interactive
 * Table anywhere in an app put the grid into every page that showed a StaticTable.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
  className?: string;
  style?: CSSProperties;
}

/**
 * True while the element is wider inside than outside, i.e. it scrolls sideways.
 * Scrolling content must be reachable by keyboard (WCAG 2.1.1), so the container then becomes a focusable region.
 */
function useScrollsSideways<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(false);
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

/**
 * Static table – a native, non-interactive table with the Table look, or with variant="content" the look of a table in
 * documentation. For content and simple data. Numbers: className="medo-table__cell--number"; token names, IDs and
 * keys: className="medo-table__cell--code".
 * When it is wider than its container it scrolls sideways; the container then takes the keyboard focus
 * (arrow keys scroll) and is announced as a region named by the caption.
 */
export function StaticTable({ children, caption, captionHidden, density = 'standard', striped, plain, variant = 'data', className, style }: StaticTableProps) {
  const content = variant === 'content';
  const [ref, scrolls] = useScrollsSideways<HTMLDivElement>();
  const captionId = useId();
  const m = useMessages();
  const region = scrolls
    ? caption
      ? { role: 'region', tabIndex: 0, 'aria-labelledby': captionId }
      : { role: 'region', tabIndex: 0, 'aria-label': m.table.scrollRegion }
    : {};
  return (
    <div ref={ref} {...region} className={cx('medo-table-container', (plain || content) && 'medo-table-container--plain', className)} style={style}>
      <table
        className={cx(
          'medo-table',
          content && 'medo-table--content',
          !content && density === 'compact' && 'medo-table--compact',
          !content && striped && 'medo-table--striped',
        )}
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
