'use client';

/**
 * Bottom tab bar in its own module: “More” brings the Bottom Sheet, which a website shell does not need. Bundlers drop
 * unused exports per module, so in Navigation.tsx one tab bar anywhere in an app put it into every page.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { Button as AriaButton, DialogTrigger, Link as AriaLink, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Ellipsis } from 'lucide-react';
import { BadgeDot } from '../badge/Badge';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { cx } from '../utils/cx';
import { type RefProp, type RootProps, useMergedRef } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';
import { containsCurrent, NavVariantContext } from './Navigation';

export interface BottomTabBarProps extends RootProps<HTMLElement> {
  /** 3–5 entries: TabBarItems for destinations, TabBarButtons for what opens in a sheet; the last can be TabBarMore. */
  children: ReactNode;
  /** Name of the navigation region. Default: built-in text (“App”). */
  'aria-label'?: string;
  /** mobile: only below 640 px (default); always (e.g. in a native-like web app). */
  display?: 'mobile' | 'always';
  /** fixed: a bar across the bottom edge (default); floating: a rounded bar above the content, with a gap to the edges. */
  variant?: 'fixed' | 'floating';
  /**
   * The bar leaves downwards while the page scrolls down and returns when it scrolls up, at the top of the page and
   * when it takes the focus. For pages to read; the bar of an app stays. Follows the scrolling of the page (window).
   */
  hideOnScroll?: boolean;
  className?: string;
}

/** Scrolled less than this since the last change of direction: not a decision to hide or show. */
const SCROLL_SLACK = 8;

/**
 * Bottom tab bar: the main destinations of an app on phones, in thumb reach.
 * Max 4 destinations + “More”. Fixed to the bottom with the safe area; set `--medo-toast-offset` so toasts stay above it.
 * `variant="floating"` lifts it off the edge as a rounded bar; `hideOnScroll` gives the screen to the content while
 * people read on.
 */
export function BottomTabBar({ children, 'aria-label': labelProp, display = 'mobile', variant = 'fixed', hideOnScroll, className, ref: refProp, ...props }: BottomTabBarProps) {
  const m = useMessages();
  const label = labelProp ?? m.navigation.app;
  const ref = useRef<HTMLElement>(null);
  const mergedRef = useMergedRef(ref, refProp);

  useEffect(() => {
    const bar = ref.current;
    if (!hideOnScroll || !bar) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < SCROLL_SLACK) return;
      // Down hides it. Not at the top of the page, not while it has the focus, not while an entry shows its sheet.
      const busy = bar.contains(document.activeElement) || bar.querySelector('[aria-expanded="true"]');
      bar.toggleAttribute('data-hidden', y > last && y > bar.offsetHeight && !busy);
      last = y;
    };
    const show = () => bar.removeAttribute('data-hidden');
    window.addEventListener('scroll', onScroll, { passive: true });
    bar.addEventListener('focusin', show);
    return () => {
      window.removeEventListener('scroll', onScroll);
      bar.removeEventListener('focusin', show);
      show();
    };
  }, [hideOnScroll]);

  return (
    <nav
      {...props}
      ref={mergedRef}
      aria-label={label}
      className={cx('medo-tab-bar', display === 'always' && 'medo-tab-bar--always', variant === 'floating' && 'medo-tab-bar--floating', className)}
    >
      <ul className="medo-tab-bar__list">{children}</ul>
    </nav>
  );
}

export interface TabBarItemProps extends Omit<AriaLinkProps, 'children' | 'className' | 'style'>, RefProp<HTMLAnchorElement> {
  /** Always visible, because icons alone are ambiguous. */
  children: string;
  /** Lucide icon above the label. */
  icon: ReactNode;
  /** The open page: sets `aria-current="page"` and marks the entry. */
  isCurrent?: boolean;
  /** Something new (dot). Name it for screen readers with dotLabel. */
  dot?: boolean;
  /** What the dot means, for screen readers. Default “new”. */
  dotLabel?: string;
}

/** One destination of the bottom tab bar: icon in a pill indicator, label below. */
export function TabBarItem({ children, icon, isCurrent, dot, dotLabel = 'new', ...props }: TabBarItemProps) {
  return (
    <li className="medo-tab-bar__entry">
      <AriaLink {...props} aria-current={isCurrent ? 'page' : undefined} className="medo-tab-bar-item">
        <TabBarIcon icon={icon} dot={dot} dotLabel={dotLabel} />
        <span className="medo-tab-bar-item__label">{children}</span>
      </AriaLink>
    </li>
  );
}

export interface TabBarButtonProps extends Omit<AriaButtonProps, 'children' | 'className' | 'style'>, RefProp<HTMLButtonElement> {
  /** Always visible, because icons alone are ambiguous. */
  children: string;
  /** Lucide icon above the label. */
  icon: ReactNode;
  /** What the button opened is showing (a sheet, a dialog): the entry is marked. A DialogTrigger around it sets this by itself. */
  isExpanded?: boolean;
}

/**
 * An entry that does something instead of leading to a page: it opens a sheet with the menu, the search or the
 * sections of the page. Put it in a DialogTrigger with a BottomSheet, or open the layer from `onPress`.
 */
export function TabBarButton({ children, icon, isExpanded, ...props }: TabBarButtonProps) {
  return (
    <li className="medo-tab-bar__entry">
      <AriaButton {...props} aria-expanded={isExpanded ?? props['aria-expanded']} className="medo-tab-bar-item">
        <TabBarIcon icon={icon} />
        <span className="medo-tab-bar-item__label">{children}</span>
      </AriaButton>
    </li>
  );
}

function TabBarIcon({ icon, dot, dotLabel }: { icon: ReactNode; dot?: boolean; dotLabel?: string }) {
  return (
    <span className="medo-tab-bar-item__indicator">
      <span className="medo-tab-bar-item__icon" aria-hidden="true">
        {icon}
      </span>
      {dot && <BadgeDot tone="danger" label={dotLabel} className="medo-tab-bar-item__dot" />}
    </span>
  );
}

export interface TabBarMoreProps extends RootProps<HTMLButtonElement> {
  /** Label of the button and title of the sheet. */
  label?: string;
  /** NavItems for the remaining destinations (rendered large in the Nav sheet). */
  children: ReactNode;
  /** Accessible name of the close button of the sheet. Default: built-in text. */
  closeLabel?: string;
}

/** “More”: opens the remaining destinations in the Nav sheet (Bottom Sheet). Shows “current” when one of them is. */
export function TabBarMore({ label: labelProp, children, closeLabel, ...props }: TabBarMoreProps) {
  const m = useMessages();
  const label = labelProp ?? m.common.more;
  const hasCurrent = containsCurrent(children);
  return (
    <li className="medo-tab-bar__entry">
      <DialogTrigger>
        <AriaButton {...props} className="medo-tab-bar-item" aria-haspopup="dialog" data-current={hasCurrent || undefined}>
          <TabBarIcon icon={<Ellipsis />} />
          <span className="medo-tab-bar-item__label">{label}</span>
        </AriaButton>
        <BottomSheet title={label} closeLabel={closeLabel}>
          <nav aria-label={label} className="medo-nav-sheet">
            <NavVariantContext.Provider value="sheet">
              <ul className="medo-nav__list">{children}</ul>
            </NavVariantContext.Provider>
          </nav>
        </BottomSheet>
      </DialogTrigger>
    </li>
  );
}
