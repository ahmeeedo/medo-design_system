'use client';

/**
 * Bottom tab bar in its own module: “More” brings the Bottom Sheet, which a website shell does not need. Bundlers drop
 * unused exports per module, so in Navigation.tsx one tab bar anywhere in an app put it into every page.
 */
import type { ReactNode } from 'react';
import { Button as AriaButton, DialogTrigger, Link as AriaLink, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { Ellipsis } from 'lucide-react';
import { BadgeDot } from '../badge/Badge';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { cx } from '../utils/cx';
import { useMessages } from '../i18n/I18n';
import { containsCurrent, NavVariantContext } from './Navigation';

export interface BottomTabBarProps {
  /** 3–5 TabBarItems; the last can be TabBarMore. */
  children: ReactNode;
  'aria-label'?: string;
  /** mobile: only below 640 px (default) · always (e.g. in a native-like web app). */
  display?: 'mobile' | 'always';
}

/**
 * Bottom tab bar: the main destinations of an app on phones, in thumb reach.
 * Max 4 destinations + “More”. Fixed to the bottom with the safe area; set `--medo-toast-offset` so toasts stay above it.
 */
export function BottomTabBar({ children, 'aria-label': labelProp, display = 'mobile' }: BottomTabBarProps) {
  const m = useMessages();
  const label = labelProp ?? m.navigation.app;
  return (
    <nav aria-label={label} className={cx('medo-tab-bar', display === 'always' && 'medo-tab-bar--always')}>
      <ul className="medo-tab-bar__list">{children}</ul>
    </nav>
  );
}

export interface TabBarItemProps extends Omit<AriaLinkProps, 'children' | 'className' | 'style'> {
  /** Always visible – icons alone are ambiguous. */
  children: string;
  icon: ReactNode;
  isCurrent?: boolean;
  /** Something new (dot). Name it for screen readers with dotLabel. */
  dot?: boolean;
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

export interface TabBarMoreProps {
  /** Label of the button and title of the sheet. */
  label?: string;
  /** NavItems for the remaining destinations (rendered large in the Nav sheet). */
  children: ReactNode;
  closeLabel?: string;
}

/** “More”: opens the remaining destinations in the Nav sheet (Bottom Sheet). Shows “current” when one of them is. */
export function TabBarMore({ label: labelProp, children, closeLabel }: TabBarMoreProps) {
  const m = useMessages();
  const label = labelProp ?? m.common.more;
  const hasCurrent = containsCurrent(children);
  return (
    <li className="medo-tab-bar__entry">
      <DialogTrigger>
        <AriaButton className="medo-tab-bar-item" aria-haspopup="dialog" data-current={hasCurrent || undefined}>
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
