'use client';

import { Children, createContext, isValidElement, useContext, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger,
  Link as AriaLink,
  Modal,
  ModalOverlay,
  type LinkProps as AriaLinkProps,
  type PressEvent,
} from 'react-aria-components';
import { ChevronDown, Funnel, Menu as MenuIcon, X } from 'lucide-react';
import { BadgeCount, BadgeDot } from '../badge/Badge';
import { IconButton } from '../icon-button/IconButton';
import { Tooltip, TooltipLink, TooltipTrigger } from '../tooltip/Tooltip';
import { cx } from '../utils/cx';
import { type RefProp, type RootProps, useMergedRef } from '../utils/rootProps';
import { plain } from '../utils/highlight';
import { SearchField } from '../search/SearchField';
import { useMessages } from '../i18n/I18n';

/*
 * Navigation – med.o Design System
 * Navigation is always made of links in a named <nav> region; the current page has aria-current="page".
 * One NavItem renders in four forms, chosen by the container: header · sidebar · rail · sheet.
 * This module holds what a website shell needs (NavItem, NavGroup, NavList, NavSection, SkipLink, SiteHeader); the app
 * navigation lives in AppHeader.tsx, SideNav.tsx and BottomTabBar.tsx. Bundlers drop unused exports per module, so
 * while all lived here, one SideNav anywhere in an app put the Drawer and the Bottom Sheet into every page with a
 * SiteHeader. The contexts below are exported for those modules only, not from the package.
 */

export type NavVariant = 'header' | 'sidebar' | 'rail' | 'sheet';
export const NavVariantContext = createContext<NavVariant>('sidebar');

/** Side navigation: groups in the rail expand it (with the group open); links in the tablet drawer close it. */
export const SideNavContext = createContext<{ expand: (group?: string) => void; openGroup?: string; onNavigate?: () => void } | null>(null);

/** An overlay that holds nav links (the fullscreen menu): closes when one of them is chosen, also with client-side routing. */
const NavCloseContext = createContext<(() => void) | null>(null);

/** The filter of a NavList or SideNav: the normalized term (empty: no filter); showAll inside a group or section whose own label matches. */
export const NavFilterContext = createContext<{ query: string; showAll: boolean }>({ query: '', showAll: false });

/** Case and accents do not count: “Über” matches “uber”. */
const normalise = plain;

const itemMatches = (label: string, keywords: string | undefined, query: string) => normalise(`${label} ${keywords ?? ''}`).includes(query);

/** True when an item, a group or a section in `children` – or its label – matches the normalized query. */
function containsMatch(children: ReactNode, query: string): boolean {
  return Children.toArray(children).some((c) => {
    if (!isValidElement(c)) return false;
    const props = c.props as Partial<NavItemProps & NavGroupProps & NavSectionProps>;
    if (c.type === NavItem) return typeof props.children === 'string' && itemMatches(props.children, props.keywords, query);
    if (c.type === NavGroup) return normalise(props.label ?? '').includes(query) || containsMatch(props.children, query);
    if (c.type === NavSection) return normalise(props.title ?? '').includes(query) || containsMatch(props.children, query);
    return false;
  });
}

/** The current page in `children`, at any depth: its address, or its label for an item without one. */
function currentIn(children: ReactNode): string | undefined {
  for (const c of Children.toArray(children)) {
    if (!isValidElement(c)) continue;
    const props = c.props as Partial<NavItemProps & NavGroupProps & NavSectionProps>;
    if (c.type === NavGroup || c.type === NavSection) {
      const inside = currentIn(props.children);
      if (inside !== undefined) return inside;
    } else if (props.isCurrent) return props.href ?? String(props.children);
  }
  return undefined;
}

/** Options of the filter field above a NavList or SideNav. */
export interface NavFilterOptions {
  /** Name of the field. Default: built-in text (“Filter this menu”). */
  label?: string;
  /** Placeholder. Default: the label. */
  placeholder?: string;
}

/**
 * Filter field and state for a navigation tree. Enter opens the first match, and the filter clears when the current page
 * changes. Returns the field, the term for NavFilterContext and whether
 * anything matches; the caller places the field above its list and the status below it.
 */
export function useNavFilter(filter: boolean | NavFilterOptions | undefined, children: ReactNode) {
  const m = useMessages();
  const [term, setTerm] = useState('');
  const query = filter ? normalise(term.trim()) : '';
  // The page has changed: the filter has done its work, and the whole tree is back.
  const current = filter ? currentIn(children) : undefined;
  const [lastCurrent, setLastCurrent] = useState(current);
  if (current !== lastCurrent) {
    setLastCurrent(current);
    if (term) setTerm('');
  }
  // Enter opens the first match, without a way through the list.
  const fieldRef = useRef<HTMLDivElement>(null);
  const openFirst = () => {
    if (query) fieldRef.current?.parentElement?.querySelector<HTMLElement>('.medo-nav__list a[href]')?.click();
  };
  const options = typeof filter === 'object' && filter ? filter : {};
  const label = options.label ?? m.navigation.filter;
  const field = filter ? (
    <div ref={fieldRef} className="medo-nav-filter">
      <SearchField aria-label={label} placeholder={options.placeholder ?? label} icon={<Funnel />} value={term} onChange={setTerm} onSubmit={openFirst} />
    </div>
  ) : null;
  const none = Boolean(query) && !containsMatch(children, query);
  const status = filter ? (
    // Always in the DOM, so screen readers hear the message when it appears.
    <p role="status" className="medo-nav-filter__status">
      {none ? m.navigation.noMatch : ''}
    </p>
  ) : null;
  return { field, status, context: { query, showAll: false } };
}

/** How deep a NavGroup sits (0 at the top) and whether it is inside a header dropdown. Sidebar and sheet allow two levels. */
const NavGroupDepthContext = createContext<{ depth: number; inHeader: boolean }>({ depth: 0, inHeader: false });

// Bundlers replace process.env.NODE_ENV at build time; without one, process may not exist.
declare const process: { env: { NODE_ENV?: string } } | undefined;

/* ---------- Nav item ---------- */

export interface NavItemProps extends Omit<AriaLinkProps, 'children' | 'className' | 'style'>, RefProp<HTMLAnchorElement> {
  /** Required. A noun of 1 or 2 words, the same name in header, sidebar, tab bar and page title. */
  children: string;
  /** Other words people look for, such as “dropdown” for Select: the filter of the menu finds the item by them. Never shown. */
  keywords?: string;
  /** Sidebar, rail and sheet: icon before the label (decorative). Header items have no icon. */
  icon?: ReactNode;
  /** Icon after the label (decorative), e.g. ExternalLink for a page on another site. Hidden in the rail. */
  endIcon?: ReactNode;
  /** Sidebar and sheet: a Badge (size sm) after the label, e.g. the status of a page that is not Stable. Part of the link's name. Hidden in the rail and the header. */
  badge?: ReactNode;
  /** target="_blank" adds rel="noopener noreferrer" and this hidden text. Default: built-in text (“(opens in a new tab)”). */
  newTabLabel?: string;
  /** The current page (exactly one). Marked with aria-current="page" and action/selected. */
  isCurrent?: boolean;
  /** Number in the item (Badge count, neutral). */
  count?: number;
  /** Screen-reader text of the count (“3 unread”, “12 projects”). */
  countLabel?: string;
  /** The count is new or unread: in the rail it turns into a dot. Plain totals (“12 projects”) are hidden there. */
  unread?: boolean;
}

/**
 * One navigation link. Built on React Aria Link, so client-side routing works
 * with any router through RouterProvider. The container decides the form (header, sidebar, rail, sheet).
 */
export function NavItem({ children, keywords, icon, endIcon, badge, newTabLabel, isCurrent, count, countLabel, unread, ...props }: NavItemProps) {
  const m = useMessages();
  const variant = useContext(NavVariantContext);
  const newTab = props.target === '_blank';
  const sideNav = useContext(SideNavContext);
  const closeOverlay = useContext(NavCloseContext);
  const filter = useContext(NavFilterContext);
  const rail = variant === 'rail';
  const showBadge = Boolean(badge) && (variant === 'sidebar' || variant === 'sheet');
  // Filtered out: not rendered (the filter only runs in the sidebar and the sheet).
  if (filter.query && !filter.showAll && !itemMatches(children, keywords, filter.query)) return null;
  const content = (
    <>
      {icon && variant !== 'header' && (
        <span className="medo-nav-item__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={rail ? 'medo-visually-hidden' : 'medo-nav-item__label'}>
        {children}
        {newTab && <span className="medo-visually-hidden"> {newTabLabel ?? m.common.newTab}</span>}
        {/* A pause before the badge, so the name reads “Slider, Beta”. */}
        {showBadge && <span className="medo-visually-hidden">,</span>}
      </span>
      {showBadge && <span className="medo-nav-item__badge">{badge}</span>}
      {endIcon && !rail && (
        <span className="medo-nav-item__icon medo-nav-item__end-icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
      {count !== undefined &&
        (rail ? (
          unread && count > 0 && <BadgeDot tone="danger" label={countLabel ?? String(count)} className="medo-nav-item__dot" />
        ) : (
          <BadgeCount count={count} tone="neutral" size="sm" label={countLabel ?? String(count)} />
        ))}
    </>
  );
  const linkProps = {
    ...props,
    rel: newTab ? (props.rel ?? 'noopener noreferrer') : props.rel,
    onPress: (e: PressEvent) => {
      props.onPress?.(e);
      sideNav?.onNavigate?.();
      closeOverlay?.();
    },
    'aria-current': isCurrent ? ('page' as const) : undefined,
    className: cx('medo-nav-item', `medo-nav-item--${variant}`),
  };
  return (
    <li className="medo-nav__entry">
      {rail ? (
        // Collapsed: the label appears as tooltip on hover and focus.
        <TooltipTrigger>
          <TooltipLink {...linkProps}>{content}</TooltipLink>
          <Tooltip placement="end">{children}</Tooltip>
        </TooltipTrigger>
      ) : (
        <AriaLink {...linkProps}>{content}</AriaLink>
      )}
    </li>
  );
}

/* ---------- Group (dropdown in the header, accordion elsewhere) ---------- */

export interface NavGroupProps extends RootProps<HTMLLIElement> {
  /** Label of the group button. */
  label: string;
  /** Sidebar, rail and sheet: icon before the label. */
  icon?: ReactNode;
  /**
   * NavItems. In the sidebar and the sheet also NavGroups for a second level (Components, Actions, Button), never
   * deeper, or NavSections, which title the parts of a long group without a level of their own.
   */
  children: ReactNode;
  /** Open at start. Default: open when it contains the current page (sidebar, sheet). */
  defaultOpen?: boolean;
}

/** True when a NavItem child – or a NavItem in a nested NavGroup or NavSection – is the current page. */
export function containsCurrent(children: ReactNode): boolean {
  return Children.toArray(children).some((c) => {
    if (!isValidElement(c)) return false;
    const props = (c as ReactElement<NavItemProps & NavGroupProps>).props;
    return c.type === NavGroup || c.type === NavSection ? containsCurrent(props.children) : Boolean(props.isCurrent);
  });
}

/**
 * A group of links behind a disclosure button (aria-expanded), never a menu.
 * Header: a dropdown panel on the popover surface; Tab moves through the links, Esc or a click outside closes.
 * Sidebar and sheet: opens in place, up to two levels; a nested group indents one more step.
 * A group shows “current” only while it is closed. Header and rail: one level.
 */
export function NavGroup({ label, icon, children, defaultOpen, ref, ...props }: NavGroupProps) {
  const variant = useContext(NavVariantContext);
  const sideNav = useContext(SideNavContext);
  const filter = useContext(NavFilterContext);
  const { depth, inHeader } = useContext(NavGroupDepthContext);
  const tooDeep = depth > 1 || (depth > 0 && inHeader);
  useEffect(() => {
    if (!tooDeep || (typeof process !== 'undefined' && process.env.NODE_ENV === 'production')) return;
    console.warn(`@med-o/ui: NavGroup “${label}” is nested too deep. Sidebar and sheet take two levels, header and rail one.`);
  }, [tooDeep, label]);
  const hasCurrent = containsCurrent(children);
  const [open, setOpen] = useState(defaultOpen ?? (variant !== 'header' && (hasCurrent || sideNav?.openGroup === label)));
  // A page reached from elsewhere (a link in the content, the search) opens its group; leaving a group closes nothing.
  const [hadCurrent, setHadCurrent] = useState(hasCurrent);
  if (hasCurrent !== hadCurrent) {
    setHadCurrent(hasCurrent);
    if (hasCurrent && variant !== 'header') setOpen(true);
  }
  const panelId = useId();
  const itemRef = useRef<HTMLLIElement>(null);
  const mergedRef = useMergedRef(itemRef, ref);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const floating = variant === 'header';

  // Header dropdown: Esc, a click outside or focus leaving closes it.
  useEffect(() => {
    if (!floating || !open) return;
    const item = itemRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => !item?.contains(e.target as Node) && setOpen(false);
    const onFocusOut = (e: FocusEvent) => e.relatedTarget && !item?.contains(e.relatedTarget as Node) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    item?.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
      item?.removeEventListener('focusout', onFocusOut);
    };
  }, [floating, open]);

  // Filter: a group without a match disappears; one with a match stays open; a matching label shows all its items.
  const labelMatch = Boolean(filter.query) && normalise(label).includes(filter.query);
  if (filter.query && !filter.showAll && !labelMatch && !containsMatch(children, filter.query)) return null;
  const isOpen = (Boolean(filter.query) && !floating) || open;

  // Rail: the group cannot open in 64 px – pressing it expands the sidebar with the group open.
  if (variant === 'rail') {
    return (
      <li {...props} ref={mergedRef} className="medo-nav__entry">
        <TooltipTrigger>
          <AriaButton
            className="medo-nav-item medo-nav-item--rail"
            data-current={hasCurrent || undefined}
            onPress={() => {
              setOpen(true);
              sideNav?.expand(label);
            }}
          >
            <span className="medo-nav-item__icon" aria-hidden="true">
              {icon}
            </span>
            <span className="medo-visually-hidden">{label}</span>
          </AriaButton>
          <Tooltip placement="end">{label}</Tooltip>
        </TooltipTrigger>
      </li>
    );
  }

  return (
    <li {...props} ref={mergedRef} className={cx('medo-nav__entry', 'medo-nav-group', floating && 'medo-nav-group--floating')}>
      <AriaButton
        ref={buttonRef}
        aria-expanded={isOpen}
        aria-controls={panelId}
        data-current={(hasCurrent && !isOpen) || undefined}
        onPress={() => setOpen((o) => !o)}
        className={cx('medo-nav-item', `medo-nav-item--${variant}`, 'medo-nav-group__button')}
      >
        {icon && !floating && (
          <span className="medo-nav-item__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="medo-nav-item__label">{label}</span>
        <ChevronDown className="medo-nav-group__chevron" aria-hidden="true" />
      </AriaButton>
      <NavVariantContext.Provider value={floating ? 'sidebar' : variant}>
        <NavGroupDepthContext.Provider value={{ depth: depth + 1, inHeader: inHeader || floating }}>
          {/* Closed lists stay in the page, so opening and closing can move: visibility takes them out of the tab
              order and away from screen readers. Header: the panel itself; elsewhere a fold around the list. */}
          {floating ? (
            <ul id={panelId} data-open={isOpen || undefined} className="medo-nav__list medo-nav-group__panel">
              <NavFilterContext.Provider value={{ query: filter.query, showAll: filter.showAll || labelMatch }}>{children}</NavFilterContext.Provider>
            </ul>
          ) : (
            <div className="medo-nav-group__fold" data-open={isOpen || undefined}>
              <ul id={panelId} className="medo-nav__list medo-nav-group__list">
                <NavFilterContext.Provider value={{ query: filter.query, showAll: filter.showAll || labelMatch }}>{children}</NavFilterContext.Provider>
              </ul>
            </div>
          )}
        </NavGroupDepthContext.Provider>
      </NavVariantContext.Provider>
    </li>
  );
}

/* ---------- Nav list ---------- */

export interface NavListProps extends RootProps<HTMLElement> {
  /** Form of the items: header (a row), sidebar, rail or sheet. */
  variant?: NavVariant;
  /** Name of the navigation region (“Footer”, “Account”). */
  'aria-label': string;
  /** NavItems, NavGroups and NavSections. */
  children: ReactNode;
  /**
   * Sidebar and sheet: a filter field above the tree (“Filter this menu”). Typing hides items that do not match,
   * opens groups with a match and says “No pages match” when nothing does. Enter opens the first match, and the field
   * clears when the current page changes. For long trees, such as docs.
   */
  filter?: boolean | NavFilterOptions;
  className?: string;
}

/** A named navigation region with items of one form, for navigation outside the ready-made headers and bars. */
export function NavList({ variant = 'sidebar', 'aria-label': label, children, filter, className, ...props }: NavListProps) {
  const filtered = useNavFilter((variant === 'sidebar' || variant === 'sheet') && filter, children);
  return (
    <nav {...props} aria-label={label} className={className}>
      {filtered.field}
      <NavVariantContext.Provider value={variant}>
        <NavFilterContext.Provider value={filtered.context}>
          <ul className={cx('medo-nav__list', variant === 'header' && 'medo-nav__list--row', variant === 'rail' && 'medo-nav__list--rail')}>{children}</ul>
        </NavFilterContext.Provider>
      </NavVariantContext.Provider>
      {filtered.status}
    </nav>
  );
}

/* ---------- Section (sidebar) ---------- */

export interface NavSectionProps extends RootProps<HTMLLIElement> {
  /** Overline heading (“Workspace”). In the rail the section is divided by a line. */
  title: string;
  /** The NavItems and NavGroups of the section. */
  children: ReactNode;
}

/** A titled section of the side navigation. */
export function NavSection({ title, children, ...props }: NavSectionProps) {
  const variant = useContext(NavVariantContext);
  const filter = useContext(NavFilterContext);
  const id = useId();
  const titleMatch = Boolean(filter.query) && normalise(title).includes(filter.query);
  if (filter.query && !filter.showAll && !titleMatch && !containsMatch(children, filter.query)) return null;
  return (
    <li {...props} className="medo-nav__entry medo-nav-section">
      {variant === 'rail' ? (
        <span className="medo-nav-section__divider" role="presentation" />
      ) : (
        <span id={id} className="medo-nav-section__title">
          {title}
        </span>
      )}
      <ul className="medo-nav__list" aria-labelledby={variant === 'rail' ? undefined : id} aria-label={variant === 'rail' ? title : undefined}>
        <NavFilterContext.Provider value={{ query: filter.query, showAll: filter.showAll || titleMatch }}>{children}</NavFilterContext.Provider>
      </ul>
    </li>
  );
}

/* ---------- Skip link ---------- */

export interface SkipLinkProps extends RootProps<HTMLAnchorElement> {
  /** Id target of the main content. */
  href?: string;
  /** Text of the link. Default: built-in text (“Skip to content”). */
  children?: string;
}

/** “Skip to content”: the first focusable element on every page (WCAG 2.4.1). Visible on focus only. */
export function SkipLink({ href = '#main', children, ...props }: SkipLinkProps) {
  const m = useMessages();
  return (
    <a {...props} href={href} className="medo-skip-link">
      {children ?? m.navigation.skipToContent}
    </a>
  );
}

/* ---------- Action links (header actions that navigate) ---------- */

export interface NavAction {
  /** Text of the button or link. */
  label: string;
  /** Usually a link (“Log in”, “Get started”). */
  href?: string;
  /** Runs on press, for an action without a page of its own. */
  onPress?: (e: PressEvent) => void;
  /** primary (max one), secondary or ghost. */
  variant?: 'primary' | 'secondary' | 'ghost';
}

/** Link (or press action) with the Button look – the actions of the website header. */
function ActionLink({ action, size, className }: { action: NavAction; size: 'sm' | 'md' | 'lg'; className?: string }) {
  const closeOverlay = useContext(NavCloseContext);
  return (
    <AriaLink
      href={action.href}
      onPress={(e) => {
        action.onPress?.(e);
        closeOverlay?.();
      }}
      className={cx('medo-button', `medo-button--${action.variant ?? 'ghost'}`, `medo-button--${size}`, className)}>
      <span className="medo-button__label">{action.label}</span>
    </AriaLink>
  );
}

/* ---------- Website header ---------- */

export interface SiteHeaderProps extends RootProps<HTMLElement> {
  /** Logo link with a name (“med.o home”). */
  logo: ReactNode;
  /** NavItems and NavGroups. Max 5 links; more go into a group. */
  children: ReactNode;
  /** start: links after the logo (default). center: links in the middle of the header. */
  align?: 'start' | 'center';
  /**
   * Right side of the header. A list: max 2 actions, at most one primary (last); on mobile the primary stays in the
   * bar and all are pinned at the bottom of the menu (lg). Free content (search, links, a menu): shown from 768 px.
   */
  actions?: NavAction[] | ReactNode;
  /** Below 768 px: content next to the menu button, e.g. a search button. Default: the primary action of a list. */
  compactActions?: ReactNode;
  /** Extra sections in the fullscreen menu, between the links and the pinned actions: resources, a theme select, a docs tree. */
  menuContent?: ReactNode;
  /** Pinned at the bottom of the fullscreen menu, after the actions of a list: free content such as a theme select or a feedback button (size lg). */
  menuActions?: ReactNode;
  /** Icon of the menu button below 768 px. Default: the menu (hamburger) icon. */
  menuIcon?: ReactNode;
  /**
   * Below 768 px: the menu button with its fullscreen menu. Default: true. Set false for a site whose menu opens from
   * a bottom bar (`BottomTabBar` with a `TabBarButton`); the header then shows the logo and the compact actions.
   */
  compactMenu?: boolean;
  /** Name of the navigation region. */
  'aria-label'?: string;
  /** Mobile: label of the menu button and title of the fullscreen menu. */
  menuLabel?: string;
  /** Close button of the fullscreen menu. Default: built-in text. */
  closeLabel?: string;
  /**
   * Lines logo and actions up with a Container of this size, for pages with centered content. Default: the logo sits at
   * the edge of the window.
   */
  contentSize?: 'md' | 'lg' | 'xl';
  /** auto: menu button below 768 px (CSS, so static pages do not jump). desktop and mobile force one of the two, e.g. for previews. */
  layout?: 'auto' | 'desktop' | 'mobile';
  /** No background at the top of the page, so a backdrop (`gradient/aurora`) or a hero image runs through the header; once the page scrolls, the surface at 80% with a blur. */
  translucent?: boolean;
}

/**
 * Website header: logo, links, actions. Sticky, with a divider once the page scrolls.
 * Below 768 px only the logo, the compact actions and a menu button remain; the menu opens fullscreen.
 * Both layouts are rendered and CSS shows one (layout="auto"), so prerendered pages are right before hydration.
 */
export function SiteHeader({
  logo,
  children,
  align = 'start',
  actions = [],
  compactActions,
  menuContent,
  menuActions,
  menuIcon,
  compactMenu = true,
  'aria-label': labelProp,
  menuLabel: menuLabelProp,
  closeLabel: closeLabelProp,
  contentSize,
  layout = 'auto',
  translucent = false,
  ...props
}: SiteHeaderProps) {
  const m = useMessages();
  const label = labelProp ?? m.navigation.main;
  const menuLabel = menuLabelProp ?? m.navigation.menu;
  const closeLabel = closeLabelProp ?? m.common.close;
  const scrolled = useScrolled();
  const list = Array.isArray(actions) ? (actions as NavAction[]) : null;
  const primary = list?.find((a) => a.variant === 'primary');
  const wideActions = list ? (
    list.length > 0 ? (
      list.map((a) => <ActionLink key={a.label} action={a} size="md" />)
    ) : null
  ) : (
    (actions as ReactNode)
  );
  const narrowActions = compactActions ?? (primary ? <ActionLink action={primary} size="sm" className="medo-keep-size" /> : null);
  return (
    <header
      {...props}
      className={cx(
        'medo-site-header',
        `medo-site-header--${align}`,
        layout !== 'auto' && `medo-site-header--${layout === 'mobile' ? 'compact' : 'wide'}`,
        translucent && 'medo-site-header--translucent',
        contentSize && `medo-site-header--content medo-site-header--content-${contentSize}`,
      )}
      data-scrolled={scrolled || undefined}
    >
      <div className="medo-site-header__logo">{logo}</div>
      {layout !== 'mobile' && (
        <>
          <nav aria-label={label} className="medo-site-header__nav medo-site-header__wide">
            <NavVariantContext.Provider value="header">
              <ul className="medo-nav__list medo-nav__list--row">{children}</ul>
            </NavVariantContext.Provider>
          </nav>
          {wideActions && <div className="medo-site-header__actions medo-site-header__wide">{wideActions}</div>}
        </>
      )}
      {layout !== 'desktop' && (
        <div className="medo-site-header__actions medo-site-header__narrow">
          {narrowActions}
          {compactMenu && (
            <NavFullscreen logo={logo} actions={list ?? []} menuContent={menuContent} menuActions={menuActions} menuIcon={menuIcon} aria-label={label} menuLabel={menuLabel} closeLabel={closeLabel}>
              {children}
            </NavFullscreen>
          )}
        </div>
      )}
    </header>
  );
}

/** Fullscreen menu of the website on mobile: large links, groups inline, extra sections, actions at the bottom. */
function NavFullscreen({
  logo,
  actions,
  menuContent,
  menuActions,
  menuIcon,
  children,
  'aria-label': label,
  menuLabel,
  closeLabel,
}: Required<Pick<SiteHeaderProps, 'logo' | 'children' | 'aria-label' | 'menuLabel' | 'closeLabel'>> & {
  actions: NavAction[];
  menuContent?: ReactNode;
  menuActions?: ReactNode;
  menuIcon?: ReactNode;
}) {
  // Primary first when stacked – in thumb reach.
  const ordered = [...actions].sort((a, b) => Number(b.variant === 'primary') - Number(a.variant === 'primary'));
  return (
    <DialogTrigger>
      <IconButton variant="ghost" size="md" icon={menuIcon ?? <MenuIcon />} aria-label={menuLabel} tooltip={false} />
      <ModalOverlay className="medo-nav-fullscreen-overlay">
        <Modal className="medo-nav-fullscreen">
          <AriaDialog aria-label={menuLabel} className="medo-nav-fullscreen__dialog">
            {({ close }) => (
              // Choosing a link (page, extra section or action) closes the menu – a client-side router keeps the page.
              <NavCloseContext.Provider value={close}>
                <div className="medo-nav-fullscreen__header">
                  <div className="medo-site-header__logo">{logo}</div>
                  <IconButton variant="ghost" size="md" icon={<X />} aria-label={closeLabel} tooltip={false} onPress={close} />
                </div>
                {/* Links and extra sections scroll together; the actions stay pinned at the bottom. */}
                <div className="medo-nav-fullscreen__body">
                  <nav aria-label={label} className="medo-nav-fullscreen__nav">
                    <NavVariantContext.Provider value="sheet">
                      <ul className="medo-nav__list">{children}</ul>
                    </NavVariantContext.Provider>
                  </nav>
                  {menuContent && <div className="medo-nav-fullscreen__content">{menuContent}</div>}
                </div>
                {(ordered.length > 0 || menuActions) && (
                  <div className="medo-nav-fullscreen__actions">
                    {ordered.map((a) => (
                      <ActionLink key={a.label} action={a.variant === 'ghost' || !a.variant ? { ...a, variant: 'secondary' } : a} size="lg" />
                    ))}
                    {menuActions}
                  </div>
                )}
              </NavCloseContext.Provider>
            )}
          </AriaDialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  );
}

/* ---------- Helpers ---------- */

/** True once the page has scrolled – for a divider under a sticky header (SiteHeader and AppHeader use it). */
export function useScrolled() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return scrolled;
}
