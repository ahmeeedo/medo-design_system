'use client';

/**
 * App header in its own module, apart from the website navigation (Navigation.tsx): a website shell does not load the
 * app navigation, even when another page of the app uses it.
 */
import type { ReactNode } from 'react';
import { Heading } from 'react-aria-components';
import { useScrolled } from './Navigation';
import type { RootProps } from '../utils/rootProps';

export interface AppHeaderProps extends RootProps<HTMLElement> {
  /** Page title, the same name as the current nav item. */
  title: ReactNode;
  /** Heading level of the title (default 1: the page title). */
  headingLevel?: 1 | 2 | 3;
  /** Mobile only: logo mark before the title (the side navigation is hidden there). */
  logo?: ReactNode;
  /** Search field (desktop). */
  search?: ReactNode;
  /** Notifications, account … */
  actions?: ReactNode;
}

/** App header: page title, search and actions. Navigation lives in the side navigation. */
export function AppHeader({ title, headingLevel = 1, logo, search, actions, ...props }: AppHeaderProps) {
  const scrolled = useScrolled();
  return (
    <header {...props} className="medo-app-header" data-scrolled={scrolled || undefined}>
      {logo && <div className="medo-app-header__logo">{logo}</div>}
      <Heading level={headingLevel} className="medo-app-header__title">
        {title}
      </Heading>
      {search && <div className="medo-app-header__search">{search}</div>}
      {actions && <div className="medo-app-header__actions">{actions}</div>}
    </header>
  );
}
