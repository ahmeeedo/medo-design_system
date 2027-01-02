'use client';

/**
 * Side navigation in its own module: it brings the Drawer (tablet) and the Avatar, which a website shell with a
 * SiteHeader and a NavList does not need. Bundlers drop unused exports per module, so in Navigation.tsx one SideNav
 * anywhere in an app put them into every page. The items, groups and the filter come from Navigation.tsx.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { PanelLeft } from 'lucide-react';
import { Avatar } from '../avatar/Avatar';
import { Drawer } from '../drawer/Drawer';
import { IconButton } from '../icon-button/IconButton';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';
import { NavFilterContext, NavVariantContext, SideNavContext, useNavFilter, type NavFilterOptions } from './Navigation';

const TABLET_QUERY = '(min-width: 40em) and (max-width: 63.99875em)';

export interface SideNavUser {
  /** Full name, also the source of the initials. */
  name: string;
  /** Second line under the name. */
  email?: string;
  /** Photo. Without it the Avatar shows the initials. */
  src?: string;
}

export interface SideNavProps extends RootProps<HTMLElement> {
  /** Full logo (expanded). */
  logo: ReactNode;
  /** Logo mark (collapsed, 32 px). */
  logoMark: ReactNode;
  /** NavItems, NavSections and NavGroups. Most used first. */
  children: ReactNode;
  /** Signed-in user at the bottom. */
  user?: SideNavUser;
  /** Collapsed to the 64 px rail (controlled). Remember it per user via onCollapsedChange. */
  isCollapsed?: boolean;
  /** Collapsed on first render, uncontrolled. */
  defaultCollapsed?: boolean;
  /** Called when people collapse or expand it. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Name of the navigation region. */
  'aria-label'?: string;
  /** Accessible name of the button that collapses it. Default: built-in text. */
  collapseLabel?: string;
  /** Accessible name of the button that expands it. Default: built-in text. */
  expandLabel?: string;
  /** Close button of the tablet drawer. */
  closeLabel?: string;
  /** A filter field above the tree when expanded and in the tablet drawer (see NavList). */
  filter?: boolean | NavFilterOptions;
}

/**
 * Side navigation for apps: 280 px with icons, counts, sections and groups;
 * collapses to a 64 px rail with tooltips. 640–1023 px: always a rail; expanding opens the full navigation
 * as a Drawer on the left. Below 640 px it is hidden – use the BottomTabBar there.
 */
export function SideNav({
  logo,
  logoMark,
  children,
  user,
  isCollapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  'aria-label': labelProp,
  collapseLabel: collapseLabelProp,
  expandLabel: expandLabelProp,
  closeLabel: closeLabelProp,
  filter,
  ...props
}: SideNavProps) {
  const m = useMessages();
  const label = labelProp ?? m.navigation.app;
  const collapseLabel = collapseLabelProp ?? m.navigation.collapse;
  const expandLabel = expandLabelProp ?? m.navigation.expand;
  const closeLabel = closeLabelProp ?? m.common.close;
  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
  const tablet = useMediaQuery(TABLET_QUERY);
  const [drawer, setDrawer] = useState(false);
  const [openGroup, setOpenGroup] = useState<string>();
  const collapsed = tablet || (isCollapsed ?? ownCollapsed);
  // The rail has no room for a filter; the tablet drawer shows it.
  const filtered = useNavFilter(filter, children);

  const expand = (group?: string) => {
    setOpenGroup(group);
    if (tablet) return setDrawer(true);
    if (isCollapsed === undefined) setOwnCollapsed(false);
    onCollapsedChange?.(false);
  };
  const collapse = () => {
    if (isCollapsed === undefined) setOwnCollapsed(true);
    onCollapsedChange?.(true);
  };
  useEffect(() => {
    if (!tablet) setDrawer(false);
  }, [tablet]);

  const toggle = (
    <IconButton
      variant="ghost"
      size="sm"
      icon={<PanelLeft />}
      aria-label={collapsed ? expandLabel : collapseLabel}
      aria-expanded={tablet ? drawer : !collapsed}
      onPress={() => (collapsed ? expand() : collapse())}
    />
  );

  return (
    <aside {...props} className={cx('medo-sidenav', collapsed && 'medo-sidenav--collapsed')}>
      <div className="medo-sidenav__panel">
        <div className="medo-sidenav__top">
          <div className="medo-sidenav__logo">{collapsed ? logoMark : logo}</div>
          {!collapsed && toggle}
        </div>
        <nav aria-label={label} className="medo-sidenav__nav">
          {!collapsed && filtered.field}
          <SideNavContext.Provider value={{ expand, openGroup }}>
            <NavVariantContext.Provider value={collapsed ? 'rail' : 'sidebar'}>
              <NavFilterContext.Provider value={collapsed ? { query: '', showAll: false } : filtered.context}>
                <ul className="medo-nav__list">{children}</ul>
              </NavFilterContext.Provider>
            </NavVariantContext.Provider>
          </SideNavContext.Provider>
          {!collapsed && filtered.status}
        </nav>
        <div className="medo-sidenav__bottom">
          {collapsed && toggle}
          {user && (
            <div className="medo-sidenav__user">
              <Avatar name={user.name} src={user.src} size="md" decorative={!collapsed} />
              {!collapsed && (
                <span className="medo-sidenav__user-text">
                  <span className="medo-sidenav__user-name">{user.name}</span>
                  {user.email && <span className="medo-sidenav__user-email">{user.email}</span>}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      {tablet && (
        // Tablet: the full navigation as a Drawer on the left. Choosing a page closes it.
        <Drawer side="left" size="sm" title={logo} aria-label={label} closeLabel={closeLabel} isOpen={drawer} onOpenChange={setDrawer}>
          <nav aria-label={label}>
            {filtered.field}
            <SideNavContext.Provider value={{ expand, openGroup, onNavigate: () => setDrawer(false) }}>
              <NavVariantContext.Provider value="sidebar">
                <NavFilterContext.Provider value={filtered.context}>
                  <ul className="medo-nav__list">{children}</ul>
                </NavFilterContext.Provider>
              </NavVariantContext.Provider>
            </SideNavContext.Provider>
            {filtered.status}
          </nav>
        </Drawer>
      )}
    </aside>
  );
}
