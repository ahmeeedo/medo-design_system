'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Header,
  Keyboard,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Popover,
  SubmenuTrigger,
  Text,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuTriggerProps as AriaMenuTriggerProps,
} from 'react-aria-components';
import { Check, ChevronRight, Ellipsis } from 'lucide-react';
import { BottomSheet } from '../bottom-sheet/BottomSheet';
import { IconButton } from '../icon-button/IconButton';
import { formatShortcut } from '../tooltip/Tooltip';
import { cx } from '../utils/cx';
import type { RefProp, RootProps } from '../utils/rootProps';
import { MOBILE_QUERY, useMediaQuery } from '../utils/useMediaQuery';
import { useMessages } from '../i18n/I18n';

type MenuSize = 'md' | 'lg';

/** md: desktop popover · lg: mobile sheet (no shortcuts); push opens a submenu as second view in the sheet. */
interface MenuMode {
  size: MenuSize;
  push?: (title: ReactNode, children: ReactNode) => void;
}
const MenuModeContext = createContext<MenuMode>({ size: 'md' });

export interface MenuTriggerProps extends Omit<AriaMenuTriggerProps, 'children'> {
  /** The trigger (default: an ellipsis Icon Button) and the Menu. Without a trigger, pass `label`. */
  children: ReactNode;
}

/** Opens a Menu from a trigger (React Aria MenuTrigger). Focus returns to the trigger. */
export function MenuTrigger(props: MenuTriggerProps) {
  return <AriaMenuTrigger {...props} />;
}

export interface MenuButtonProps extends RootProps<HTMLButtonElement> {
  /** Names the button with its object: “More actions for Q3-Report.pdf”. */
  'aria-label': string;
  /** Size of the Icon Button. On a phone always 48 px. */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Default trigger: ghost Icon Button with an ellipsis. The name includes the object
 * (“More actions for Q3-Report.pdf”); it looks pressed while the menu is open.
 */
export function MenuButton({ 'aria-label': label, size = 'md', ...props }: MenuButtonProps) {
  return <IconButton {...props} variant="ghost" size={size} icon={<Ellipsis />} aria-label={label} />;
}

export interface MenuProps<T> extends Omit<AriaMenuProps<T>, 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Mobile sheet title: the object the actions apply to (“Q3-Report.pdf”). */
  title?: ReactNode;
  /** auto: popover on desktop, Bottom Sheet below 640 px. popover and sheet set one of the two. */
  overlay?: 'auto' | 'popover' | 'sheet';
  /** MenuItems, MenuSections and Submenus, or a function that renders one item of `items`. */
  children?: AriaMenuProps<T>['children'];
  className?: string;
}

/**
 * Menu – a list of actions. Built on React Aria Menu: arrow keys, Enter runs the item,
 * Esc closes, type to jump, Home/End. Every item has an icon, labels start with a verb; danger items last.
 * Not for values (Select) or site navigation (disclosure pattern).
 */
export function Menu<T extends object>({ title, overlay = 'auto', className, ...props }: MenuProps<T>) {
  const mobile = useMediaQuery(MOBILE_QUERY);
  const sheet = overlay === 'sheet' || (overlay === 'auto' && mobile);
  if (sheet) return <SheetMenu title={title} className={className} {...props} />;
  return (
    <Popover placement="bottom end" offset={4} className="medo-menu-popover">
      <MenuModeContext.Provider value={{ size: 'md' }}>
        <AriaMenu {...props} className={cx('medo-menu', 'medo-menu--md', className)} />
      </MenuModeContext.Provider>
    </Popover>
  );
}

/** Runs when the content of the sheet is gone, however it closed (an item, the scrim, Esc): the next opening starts with the first view. */
function OnLeave({ run }: { run: () => void }) {
  const latest = useRef(run);
  latest.current = run;
  useEffect(() => () => latest.current(), []);
  return null;
}

/** Mobile: Bottom Sheet with lg items; a submenu replaces the list as a second view with a back button. */
function SheetMenu<T extends object>({ title, className, ...props }: Omit<MenuProps<T>, 'overlay'>) {
  const [view, setView] = useState<{ title: ReactNode; children: ReactNode } | null>(null);
  return (
    <BottomSheet
      title={view ? view.title : (title ?? props['aria-label'])}
      onBack={view ? () => setView(null) : undefined}
    >
      <OnLeave run={() => setView(null)} />
      <MenuModeContext.Provider value={{ size: 'lg', push: (t, c) => setView({ title: t, children: c }) }}>
        {view ? (
          <AriaMenu key="sub" aria-label={typeof view.title === 'string' ? view.title : undefined} autoFocus="first" className={cx('medo-menu', 'medo-menu--lg', className)}>
            {view.children}
          </AriaMenu>
        ) : (
          <AriaMenu {...props} key="main" className={cx('medo-menu', 'medo-menu--lg', className)} />
        )}
      </MenuModeContext.Provider>
    </BottomSheet>
  );
}

export interface MenuItemProps extends Omit<AriaMenuItemProps, 'children' | 'className' | 'style'>, RefProp<HTMLDivElement> {
  /** Label, starting with a verb (“Duplicate”). “…” only when a dialog or second step follows. */
  children: string;
  /** Required: shows the action. Decorative for screen readers, the label carries the meaning. */
  icon: ReactNode;
  /** Keyboard shortcut in aria-keyshortcuts syntax; “Mod” = ⌘ on Apple, Ctrl elsewhere. Desktop only. It must also work without the menu. */
  shortcut?: string;
  /** Destructive action: red, last in its own group. Irreversible actions open a confirmation dialog. */
  variant?: 'default' | 'danger';
}

/** One action in a Menu. */
export function MenuItem({ children, icon, shortcut, variant = 'default', textValue, ...props }: MenuItemProps) {
  const m = useMessages();
  const { size } = useContext(MenuModeContext);
  return (
    <AriaMenuItem
      {...props}
      textValue={textValue ?? children}
      className={cx('medo-menu-item', variant === 'danger' && 'medo-menu-item--danger')}
    >
      {({ hasSubmenu, isSelected, selectionMode }) => (
        <>
          <span className="medo-menu-item__icon" aria-hidden="true">
            {icon}
          </span>
          <Text slot="label" className="medo-menu-item__label">
            {children}
          </Text>
          {/* A menu to choose from: the chosen item has a check. Every item keeps the room, so the labels line up. */}
          {selectionMode !== 'none' && (
            <span className="medo-menu-item__check" aria-hidden="true">
              {isSelected && <Check />}
            </span>
          )}
          {/* Keyboard is linked to the item (aria-describedby), so screen readers hear the shortcut. */}
          {shortcut && size === 'md' && <Keyboard className="medo-menu-item__shortcut">{formatShortcut(shortcut, m.keys)}</Keyboard>}
          {hasSubmenu && (
            <span className="medo-menu-item__chevron" aria-hidden="true">
              <ChevronRight />
            </span>
          )}
        </>
      )}
    </AriaMenuItem>
  );
}

export interface SubmenuProps extends RefProp<HTMLDivElement> {
  /** Label of the parent item. */
  label: string;
  /** Icon before the label, as in MenuItem. */
  icon: ReactNode;
  /** The submenu's items (one level only). */
  children: ReactNode;
  isDisabled?: boolean;
}

/** Submenu (one level). Desktop: opens to the side. Mobile: second view in the sheet with a back button. */
export function Submenu({ label, icon, children, isDisabled, ...props }: SubmenuProps) {
  const { size, push } = useContext(MenuModeContext);
  if (push) {
    return (
      <AriaMenuItem
        {...props}
        textValue={label}
        isDisabled={isDisabled}
        shouldCloseOnSelect={false}
        onAction={() => push(label, children)}
        className="medo-menu-item"
      >
        <span className="medo-menu-item__icon" aria-hidden="true">
          {icon}
        </span>
        <Text slot="label" className="medo-menu-item__label">
          {label}
        </Text>
        <span className="medo-menu-item__chevron" aria-hidden="true">
          <ChevronRight />
        </span>
      </AriaMenuItem>
    );
  }
  return (
    <SubmenuTrigger>
      <MenuItem {...props} icon={icon} isDisabled={isDisabled}>
        {label}
      </MenuItem>
      {/* Side placement, first item level with the parent item (popover padding + border). */}
      <Popover placement="end top" offset={4} crossOffset={-5} className="medo-menu-popover">
        <AriaMenu aria-label={label} className={cx('medo-menu', `medo-menu--${size}`)}>
          {children}
        </AriaMenu>
      </Popover>
    </SubmenuTrigger>
  );
}

export interface MenuSectionProps extends RefProp<HTMLElement> {
  /** Optional overline heading. Without a title the group is only divided by a line; then set aria-label if it helps. */
  title?: ReactNode;
  'aria-label'?: string;
  /** The MenuItems of the group. */
  children: ReactNode;
}

/** A group of related actions. Groups are divided by a line; the danger group comes last. */
export function MenuSection({ title, children, ...props }: MenuSectionProps) {
  return (
    <AriaMenuSection {...props} className="medo-menu__section">
      {title && <Header className="medo-listbox__header">{title}</Header>}
      {children}
    </AriaMenuSection>
  );
}
