'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select } from '../select/Select';
import { Option } from '../listbox/ListBox';
import { cx } from '../utils/cx';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';

export interface PaginationProps {
  /** Current page (1-based, controlled). */
  page?: number;
  /** Start page when uncontrolled. */
  defaultPage?: number;
  /** Called with the new page (apps). Not needed with `getPageHref`. */
  onChange?: (page: number) => void;
  /** Websites: every page becomes a real link (“?page=5”), so it can be shared and the back button works. Works with RouterProvider. */
  getPageHref?: (page: number) => string;
  /** Number of pages. Default: totalItems / pageSize. With 1 page nothing is shown. */
  totalPages?: number;
  /** Total count: shows the summary (“81–100 of 380”). */
  totalItems?: number;
  /** Rows per page. */
  pageSize?: number;
  /** Shows “Rows per page” (Select sm). */
  onPageSizeChange?: (pageSize: number) => void;
  /** Choices in “Rows per page”, e.g. [10, 20, 50]. */
  pageSizeOptions?: number[];
  /** auto: compact below 640 px. full: summary, rows per page and pages. compact: “Page 5 of 19” between two arrows (narrow panels). */
  variant?: 'auto' | 'full' | 'compact';
  /** Full only: md 40, lg 48 px. On a phone and in the compact form always lg. */
  size?: 'md' | 'lg';
  /** Name of the navigation region. */
  'aria-label'?: string;
  /** Texts (localize). */
  summary?: (from: number, to: number, total: number) => string;
  /** Label of the “Rows per page” select. */
  pageSizeLabel?: string;
  /** Accessible name of the previous page button. */
  previousLabel?: string;
  /** Accessible name of the next page button. */
  nextLabel?: string;
  /** Accessible name of a page item and the compact text. */
  pageLabel?: (page: number) => string;
  /** Text of the compact variant (“Page 5 of 19”). */
  compactLabel?: (page: number, totalPages: number) => string;
  className?: string;
}

/** Page numbers with ellipsis: max 7 items, first and last always, the current page with one neighbor each side. */
export function getPageItems(page: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  // Near the start or the end five pages in a row, so an ellipsis never hides a single page.
  if (page <= 4) return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
  if (page >= totalPages - 3) return [1, 'ellipsis', ...Array.from({ length: 5 }, (_, i) => totalPages - 4 + i)];
  return [1, 'ellipsis', page - 1, page, page + 1, 'ellipsis', totalPages];
}

/**
 * Pagination – move through long lists page by page. A navigation region:
 * buttons for apps (`onChange`) or real links for websites (`getPageHref`). Full on desktop, compact below 640 px.
 * After a change the app scrolls to the top of the list and focuses its heading. “Load more” is a Button, not a variant.
 */
export function Pagination({
  page: pageProp,
  defaultPage = 1,
  onChange,
  getPageHref,
  totalPages: totalPagesProp,
  totalItems,
  pageSize = 20,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100],
  variant = 'auto',
  size = 'md',
  'aria-label': ariaLabelProp,
  summary: summaryProp,
  pageSizeLabel: pageSizeLabelProp,
  previousLabel: previousLabelProp,
  nextLabel: nextLabelProp,
  pageLabel: pageLabelProp,
  compactLabel: compactLabelProp,
  className,
}: PaginationProps) {
  const m = useMessages();
  const ariaLabel = ariaLabelProp ?? m.pagination.label;
  const summary = summaryProp ?? m.pagination.summary;
  const pageSizeLabel = pageSizeLabelProp ?? m.pagination.pageSize;
  const previousLabel = previousLabelProp ?? m.pagination.previous;
  const nextLabel = nextLabelProp ?? m.pagination.next;
  const pageLabel = pageLabelProp ?? m.pagination.page;
  const compactLabel = compactLabelProp ?? m.pagination.pageOf;
  const [innerPage, setInnerPage] = useState(defaultPage);
  const mobile = useMediaQuery(MOBILE_QUERY);
  const totalPages = totalPagesProp ?? (totalItems !== undefined ? Math.ceil(totalItems / pageSize) : 1);
  const page = Math.min(Math.max(pageProp ?? innerPage, 1), Math.max(totalPages, 1));
  const compact = variant === 'compact' || (variant === 'auto' && mobile);
  const itemSize = compact ? 'lg' : size;
  const statusId = useId();
  const navRef = useRef<HTMLElement>(null);

  // One page: nothing to navigate.
  if (totalPages <= 1) return null;

  const go = (p: number) => {
    if (pageProp === undefined) setInnerPage(p);
    onChange?.(p);
    // “Next” on the second-last page becomes disabled and drops focus. If the app did not move focus
    // (to the list heading), keep it in the pagination: on the current page, or on the other arrow.
    requestAnimationFrame(() => {
      const nav = navRef.current;
      if (!nav || (document.activeElement && document.activeElement !== document.body)) return;
      (nav.querySelector<HTMLElement>('[aria-current="page"]') ?? nav.querySelector<HTMLElement>('.medo-button:not([data-disabled])'))?.focus();
    });
  };

  /** A page item, previous or next: a link on websites, a button in apps. */
  const item = (target: number, props: { className: string; 'aria-label': string; 'aria-current'?: 'page'; isDisabled?: boolean; children: ReactNode }) =>
    getPageHref ? (
      <AriaLink {...props} href={props.isDisabled ? undefined : getPageHref(target)} onPress={() => go(target)} />
    ) : (
      <AriaButton {...props} onPress={() => go(target)} />
    );

  const step = (target: number, label: string, icon: ReactNode) =>
    item(target, {
      className: cx('medo-button', 'medo-button--icon-only', 'medo-button--ghost', `medo-button--${itemSize}`),
      'aria-label': label,
      isDisabled: target < 1 || target > totalPages,
      children: (
        <span className="medo-button__icon" aria-hidden="true">
          {icon}
        </span>
      ),
    });

  const from = (page - 1) * pageSize + 1;
  const to = totalItems !== undefined ? Math.min(page * pageSize, totalItems) : page * pageSize;

  return (
    <nav ref={navRef} aria-label={ariaLabel} className={cx('medo-pagination', compact ? 'medo-pagination--compact' : 'medo-pagination--full', className)}>
      {compact ? (
        <>
          {step(page - 1, previousLabel, <ChevronLeft />)}
          {/* Polite live region: the new page is announced after a change. */}
          <p role="status" className="medo-pagination__compact-label">
            {compactLabel(page, totalPages)}
          </p>
          {step(page + 1, nextLabel, <ChevronRight />)}
        </>
      ) : (
        <>
          {(totalItems !== undefined || onPageSizeChange) && (
            <div className="medo-pagination__info">
              {totalItems !== undefined && (
                <p id={statusId} role="status" className="medo-pagination__summary">
                  {summary(from, to, totalItems)}
                </p>
              )}
              {onPageSizeChange && (
                <Select
                  label={pageSizeLabel}
                  size="sm"
                  selectedKey={pageSize}
                  onSelectionChange={(key) => key != null && onPageSizeChange(Number(key))}
                  className="medo-pagination__size"
                >
                  {pageSizeOptions.map((n) => (
                    <Option key={n} id={n}>
                      {String(n)}
                    </Option>
                  ))}
                </Select>
              )}
            </div>
          )}
          <ul className="medo-pagination__pages" role="list">
            <li>{step(page - 1, previousLabel, <ChevronLeft />)}</li>
            {getPageItems(page, totalPages).map((p, i) =>
              p === 'ellipsis' ? (
                // Text, not a button – hidden from screen readers (the page names say where they jump).
                <li key={`e${i}`} className={cx('medo-page-item', 'medo-page-item--ellipsis', `medo-page-item--${itemSize}`)} aria-hidden="true">
                  …
                </li>
              ) : (
                <li key={p}>
                  {item(p, {
                    className: cx('medo-button', 'medo-button--ghost', `medo-button--${itemSize}`, 'medo-page-item', `medo-page-item--${itemSize}`),
                    'aria-label': pageLabel(p),
                    'aria-current': p === page ? 'page' : undefined,
                    children: p,
                  })}
                </li>
              ),
            )}
            <li>{step(page + 1, nextLabel, <ChevronRight />)}</li>
          </ul>
        </>
      )}
    </nav>
  );
}

export interface PreviousNextPage {
  /** Where the link leads. */
  href: string;
  /** The name of the page. */
  title: ReactNode;
}

export interface PreviousNextProps {
  /** The page before this one: where it leads (`href`) and its name (`title`). Leave it out on the first page. */
  previous?: PreviousNextPage;
  /** The page after this one: where it leads (`href`) and its name (`title`). Leave it out on the last page. */
  next?: PreviousNextPage;
  /** plain: two links under a small label, with a line above them. cards: each link is a card that is pressable as a whole. */
  variant?: 'plain' | 'cards';
  /** Name of the navigation region. Default: built-in text. */
  'aria-label'?: string;
  /** The small label above the name of the previous page. Default: built-in text (“Previous”). */
  previousLabel?: string;
  /** The small label above the name of the next page. Default: built-in text (“Next”). */
  nextLabel?: string;
  className?: string;
}

/**
 * Previous and next – two links at the end of a page that follows another one: docs, articles, the steps of a guide.
 * Each names the page it leads to. Pages of one list with numbers are the job of Pagination.
 */
export function PreviousNext({ previous, next, variant = 'plain', 'aria-label': ariaLabel, previousLabel, nextLabel, className }: PreviousNextProps) {
  const m = useMessages();
  if (!previous && !next) return null;
  const link = (kind: 'previous' | 'next', page: PreviousNextPage, label: string) => (
    <AriaLink href={page.href} rel={kind === 'previous' ? 'prev' : 'next'} className={cx('medo-previous-next__link', `medo-previous-next__link--${kind}`)}>
      <span className="medo-previous-next__label" aria-hidden="true">
        {label}
      </span>
      <span className="medo-previous-next__title">
        {/* For assistive technology the link reads “Previous: Colors”. */}
        <span className="medo-visually-hidden">{label}: </span>
        {page.title}
      </span>
      <span className="medo-previous-next__icon" aria-hidden="true">
        {kind === 'previous' ? <ArrowLeft /> : <ArrowRight />}
      </span>
    </AriaLink>
  );
  return (
    <nav aria-label={ariaLabel ?? m.pagination.previousNext} className={cx('medo-previous-next', `medo-previous-next--${variant}`, className)}>
      {previous && link('previous', previous, previousLabel ?? m.pagination.previousShort)}
      {next && link('next', next, nextLabel ?? m.pagination.nextShort)}
    </nav>
  );
}
