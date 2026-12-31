'use client';

import type { ReactNode } from 'react';
import type { Key, Selection } from 'react-aria-components';
import { Monitor, Moon, Sun } from 'lucide-react';
import { IconButton } from '../icon-button/IconButton';
import { Option } from '../listbox/ListBox';
import { Menu, MenuItem, MenuTrigger } from '../menu/Menu';
import { Select } from '../select/Select';
import { ToggleButton, ToggleButtonGroup } from '../toggle-button/ToggleButton';
import { cx } from '../utils/cx';
import { useMessages } from '../i18n/I18n';
import { THEME_STORAGE_KEY } from './ThemeScript';
import { setTheme, useTheme, type Theme } from './theme';

/** The choices in their order: the device first, because it is the choice of a new visitor. */
const THEMES: Theme[] = ['system', 'light', 'dark'];

const ICONS: Record<Theme, ReactNode> = { system: <Monitor />, light: <Sun />, dark: <Moon /> };

const isTheme = (key: unknown): key is Theme => THEMES.includes(key as Theme);

export interface ThemeSwitchProps {
  /**
   * `segmented`: a group of three, for places with room. `menu`: a button that opens a menu, for a full header.
   * `select`: a select, for a form of settings.
   */
  variant?: 'segmented' | 'menu' | 'select';
  /** `md`: 40 px. `lg`: 48 px. On a phone always 48 px. */
  size?: 'md' | 'lg';
  /** The group of three only. `icons`: icons with a tooltip. `both`: icons and words, on a phone the words alone. `words`: words alone. */
  content?: 'icons' | 'both' | 'words';
  /** The select only: a visible label, such as “Appearance”. */
  label?: ReactNode;
  /**
   * The choice, when the app keeps it itself, in an account for example. The switch then stores nothing and leaves
   * the page alone: the app sets `data-theme`.
   */
  value?: Theme;
  /** Called with the choice. */
  onChange?: (theme: Theme) => void;
  /** The key under which the choice is kept in the browser. Give the Theme Script the same one. */
  storageKey?: string;
  /** Name for screen readers. Default: the built-in text “Appearance”. */
  'aria-label'?: string;
  className?: string;
}

/**
 * Theme Switch – the choice between the theme of the device, Light and Dark. It sets `data-theme` on the page, keeps
 * the choice in the browser and shows it again on the next visit. Put a `ThemeScript` into the head of the page, so
 * the page never shows in the wrong theme first.
 */
export function ThemeSwitch({ variant = 'segmented', size = 'md', content = 'icons', label, value, onChange, storageKey = THEME_STORAGE_KEY, 'aria-label': ariaLabel, className }: ThemeSwitchProps) {
  const m = useMessages();
  const kept = useTheme(storageKey);
  const theme = value ?? kept;
  const name = ariaLabel ?? m.themeSwitch.label;
  const classes = cx('medo-theme-switch', `medo-theme-switch--${variant}`, variant === 'segmented' && content === 'both' && 'medo-theme-switch--both', className);

  const choose = (next: Key | null) => {
    if (!isTheme(next)) return;
    if (value === undefined) setTheme(next, storageKey);
    onChange?.(next);
  };
  const chooseFirst = (keys: Selection) => choose(keys === 'all' ? null : ([...keys][0] ?? null));

  if (variant === 'menu') {
    return (
      <MenuTrigger>
        {/* The icon shows the choice; the name of the button says it in words. */}
        <IconButton variant="ghost" size={size} icon={ICONS[theme]} aria-label={`${name}: ${m.themeSwitch[theme]}`} tooltip={name} className={classes} />
        <Menu title={name} selectionMode="single" disallowEmptySelection selectedKeys={[theme]} onSelectionChange={chooseFirst}>
          {THEMES.map((id) => (
            <MenuItem key={id} id={id} icon={ICONS[id]}>
              {m.themeSwitch[id]}
            </MenuItem>
          ))}
        </Menu>
      </MenuTrigger>
    );
  }

  if (variant === 'select') {
    return (
      <Select label={label} aria-label={label ? undefined : name} size={size} leadingIcon={ICONS[theme]} value={theme} onChange={choose} className={classes}>
        {THEMES.map((id) => (
          <Option key={id} id={id} icon={ICONS[id]}>
            {m.themeSwitch[id]}
          </Option>
        ))}
      </Select>
    );
  }

  return (
    <ToggleButtonGroup variant="segmented" size={size} aria-label={name} selectionMode="single" disallowEmptySelection selectedKeys={[theme]} onSelectionChange={chooseFirst} className={classes}>
      {THEMES.map((id) => (
        <ToggleButton key={id} id={id} icon={content === 'words' ? undefined : ICONS[id]} aria-label={content === 'icons' ? m.themeSwitch[id] : undefined}>
          {content === 'icons' ? undefined : m.themeSwitch[id]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
