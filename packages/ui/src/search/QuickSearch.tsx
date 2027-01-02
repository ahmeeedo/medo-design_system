'use client';

import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Autocomplete, Button as AriaButton, Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { Search } from 'lucide-react';
import { Badge } from '../badge/Badge';
import { Button } from '../button/Button';
import { Link } from '../link/Link';
import { ListBox, ListBoxMessage, OptionHighlightContext } from '../listbox/ListBox';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { containsText } from '../utils/highlight';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { SearchField } from './SearchField';
import { useMessages } from '../i18n/I18n';

export interface QuickSearchProps<T extends object> extends RootProps<HTMLDivElement> {
  /** Open or closed, controlled. Use with `onOpenChange`. */
  isOpen?: boolean;
  /** Open on first render, uncontrolled. */
  defaultOpen?: boolean;
  /** Called when it opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Opens with ⌘ K or Ctrl K (ignored while people type in another field). */
  shortcut?: boolean;
  /** The search term (controlled), e.g. to load suggestions from the server. */
  inputValue?: string;
  /** Called with the search term on every change. */
  onInputChange?: (value: string) => void;
  /** Filters the options on the client (contains, without case and accents). Off when the server filters. */
  clientFilter?: boolean;
  /** Empty field: Recent and Suggested. While typing: hits grouped by type (ListBoxSection), max 5 per group. */
  children: ReactNode | ((item: T) => ReactNode);
  /** Hits for a dynamic list; `children` then renders one of them. */
  items?: Iterable<T>;
  /** Opens the highlighted hit (Enter or a press). */
  onAction?: (key: React.Key) => void;
  /** “All results”: the search page with the same term. */
  allResultsHref?: (query: string) => string;
  /** Enter without a highlighted hit, and “Search all content” when nothing matches. */
  onSearch?: (query: string) => void;
  /** Results are on their way (server, lazy index): a loading row below the list, earlier results stay, never “No results”. */
  isLoading?: boolean;
  /** Text of the loading row. Default: built-in text (“Loading results…”). */
  loadingLabel?: string;
  /** Texts (localize). */
  'aria-label'?: string;
  /** Hint in the empty field. Default: built-in text. */
  placeholder?: string;
  /** Text of the Cancel button on mobile. Default: built-in text. */
  cancelLabel?: string;
  /** Accessible name of the list. Default: built-in text. */
  suggestionsLabel?: string;
  /** Text of the link to all results. Gets the search term. */
  allResultsLabel?: (query: string) => string;
  /** Text when nothing matches. Gets the search term. */
  noResultsLabel?: (query: string) => string;
  /** Text of the button that searches all content when nothing matches. Gets the search term. */
  searchAllLabel?: (query: string) => string;
  /** Texts of the key hints at the bottom, on desktop. */
  hints?: { navigate: string; open: string; close: string };
}

/**
 * Quick search – find and open pages, files and people from anywhere. A modal with
 * React Aria Autocomplete: focus stays in the field while ↑ ↓ move through the suggestions, Enter opens the
 * highlighted hit, Esc closes (also with text in the field) and focus returns to the trigger. Desktop: overlay 640 wide · mobile: full screen with Cancel.
 */
export function QuickSearch<T extends object>({
  isOpen,
  defaultOpen,
  onOpenChange,
  shortcut = true,
  inputValue,
  onInputChange,
  clientFilter = false,
  children,
  items,
  onAction,
  allResultsHref,
  onSearch,
  isLoading,
  loadingLabel: loadingLabelProp,
  'aria-label': ariaLabelProp,
  placeholder: placeholderProp,
  cancelLabel: cancelLabelProp,
  suggestionsLabel: suggestionsLabelProp,
  allResultsLabel: allResultsLabelProp,
  noResultsLabel: noResultsLabelProp,
  searchAllLabel: searchAllLabelProp,
  hints: hintsProp,
  ...props
}: QuickSearchProps<T>) {
  const m = useMessages();
  const ariaLabel = ariaLabelProp ?? m.common.search;
  const placeholder = placeholderProp ?? m.quickSearch.placeholder;
  const cancelLabel = cancelLabelProp ?? m.common.cancel;
  const suggestionsLabel = suggestionsLabelProp ?? m.quickSearch.suggestions;
  const allResultsLabel = allResultsLabelProp ?? m.quickSearch.allResults;
  const noResultsLabel = noResultsLabelProp ?? m.quickSearch.noResults;
  const searchAllLabel = searchAllLabelProp ?? m.quickSearch.searchAll;
  const loadingLabel = loadingLabelProp ?? m.quickSearch.loading;
  const hints = hintsProp ?? { navigate: m.quickSearch.navigate, open: m.quickSearch.open, close: m.common.close };
  const mobile = useMediaQuery(MOBILE_QUERY);
  const [innerOpen, setInnerOpen] = useState(defaultOpen ?? false);
  const open = isOpen ?? innerOpen;
  const setOpen = (value: boolean) => {
    if (isOpen === undefined) setInnerOpen(value);
    onOpenChange?.(value);
  };
  const [innerQuery, setInnerQuery] = useState('');
  const query = inputValue ?? innerQuery;
  const setQuery = (value: string) => {
    if (inputValue === undefined) setInnerQuery(value);
    onInputChange?.(value);
  };

  // ⌘ K or Ctrl K – not while typing in another field.
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const term = query.trim();
  const close = () => setOpen(false);
  // The list reports when nothing matches; “Search all content” then sits below it (a button may not live inside a listbox).
  const [empty, setEmpty] = useState(false);

  return (
    <ModalOverlay
      isOpen={open}
      onOpenChange={setOpen}
      isDismissable
      className={cx('medo-dialog-overlay', 'medo-quick-search-overlay', mobile && 'medo-quick-search-overlay--mobile')}
    >
      <Modal {...props} className={cx('medo-dialog', 'medo-quick-search', mobile && 'medo-quick-search--mobile')}>
        <Dialog aria-label={ariaLabel} className="medo-quick-search__dialog">
          <Autocomplete inputValue={query} onInputChange={setQuery} filter={clientFilter ? containsText : undefined}>
            <div className="medo-quick-search__bar">
              <SearchField
                aria-label={ariaLabel}
                placeholder={placeholder}
                size="lg"
                autoFocus
                onSubmit={(value) => value.trim() && onSearch?.(value.trim())}
                // Esc always closes, as the footer hint says. The field would only clear itself with text in it; × clears.
                // In an empty field the dialog closes by itself.
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) close();
                }}
                className="medo-quick-search__field"
              />
              {mobile && (
                <Button variant="text" size="lg" onPress={close}>
                  {cancelLabel}
                </Button>
              )}
            </div>
            {/* Scroll region: focusable, so keyboard users can scroll it too (the options use virtual focus). */}
            <div className="medo-quick-search__scroll" tabIndex={0} aria-label={suggestionsLabel} role="region" aria-busy={isLoading || undefined}>
              <OptionHighlightContext.Provider value={term}>
                <ListBox<T>
                  aria-label={ariaLabel}
                  size={mobile ? 'lg' : 'md'}
                  items={items}
                  onAction={(key) => {
                    onAction?.(key);
                    close();
                  }}
                  className="medo-quick-search__list"
                  // Only with a query: React Aria wraps the empty state in a nameless role="option" even when it renders nothing.
                  // While loading, the loading row below replaces “No results”.
                  renderEmptyState={term && !isLoading ? () => <EmptyReporter onChange={setEmpty} message={noResultsLabel(term)} /> : undefined}
                >
                  {children}
                </ListBox>
              </OptionHighlightContext.Provider>
              {/* Below the list: earlier results stay while new ones load. */}
              {isLoading && (
                <ListBoxMessage loading size={mobile ? 'lg' : 'md'}>
                  {loadingLabel}
                </ListBoxMessage>
              )}
              {empty && term && onSearch && !isLoading && (
                <AriaButton className="medo-quick-search__all" onPress={() => onSearch(term)}>
                  <Search aria-hidden="true" />
                  {searchAllLabel(term)}
                </AriaButton>
              )}
            </div>
          </Autocomplete>
          {!mobile && (
            <div className="medo-quick-search__footer">
              <span className="medo-quick-search__hint" aria-hidden="true">
                <Badge size="sm">↑ ↓</Badge>
                {hints.navigate}
              </span>
              <span className="medo-quick-search__hint" aria-hidden="true">
                <Badge size="sm">Enter</Badge>
                {hints.open}
              </span>
              <span className="medo-quick-search__hint" aria-hidden="true">
                <Badge size="sm">Esc</Badge>
                {hints.close}
              </span>
              {term && !empty && allResultsHref && (
                <Link variant="standalone" size="md" arrow href={allResultsHref(term)} className="medo-quick-search__all-results" onPress={close}>
                  {allResultsLabel(term)}
                </Link>
              )}
            </div>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

/** Renders the “no results” message and tells QuickSearch that the list is empty. */
function EmptyReporter({ message, onChange }: { message: string; onChange: (empty: boolean) => void }) {
  useLayoutEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return (
    <p role="status" className="medo-quick-search__message">
      {message}
    </p>
  );
}
