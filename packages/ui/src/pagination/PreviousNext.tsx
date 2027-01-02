'use client';

import type { ReactNode } from 'react';
import { Link as AriaLink } from 'react-aria-components';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';

export interface PreviousNextPage {
  /** Where the link leads. */
  href: string;
  /** The name of the page. */
  title: ReactNode;
}

export interface PreviousNextProps extends RootProps<HTMLElement> {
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
export function PreviousNext({ previous, next, variant = 'plain', 'aria-label': ariaLabel, previousLabel, nextLabel, className, ...props }: PreviousNextProps) {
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
    <nav {...props} aria-label={ariaLabel ?? m.pagination.previousNext} className={cx('medo-previous-next', `medo-previous-next--${variant}`, className)}>
      {previous && link('previous', previous, previousLabel ?? m.pagination.previousShort)}
      {next && link('next', next, nextLabel ?? m.pagination.nextShort)}
    </nav>
  );
}
