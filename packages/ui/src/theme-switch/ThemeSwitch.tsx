'use client';

import { lazy, Suspense, useState, type ReactNode, type Ref } from 'react';
import { Button as AriaButton, type Key } from 'react-aria-components';
import { ChevronDown } from 'lucide-react';
import { IconButton } from '../icon-button/IconButton';
import { ToggleButton, ToggleButtonGroup } from '../toggle-button/ToggleButton';
import { cx } from '../utils/cx';
import type { RootProps } from '../utils/rootProps';
import { useMessages } from '../i18n/I18n';
import { THEME_STORAGE_KEY } from './ThemeScript';
import { setTheme, useTheme, type Theme } from './theme';
import { firstOf, ICONS, THEMES, type LookProps } from './themes';

const isTheme = (key: unknown): key is Theme => THEMES.includes(key as Theme);

export interface ThemeSwitchProps extends RootProps<HTMLElement> {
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

/** The group of three. */
function ThemeGroup({ theme, choose, name, words, size, label: _label, early, content = 'icons', ...props }: LookProps & Pick<ThemeSwitchProps, 'content'>) {
  return (
    <ToggleButtonGroup
      {...props}
      ref={props.ref as Ref<HTMLDivElement>}
      variant="segmented"
      size={size}
      aria-label={name}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
      onSelectionChange={(keys) => choose(firstOf(keys))}
    >
      {THEMES.map((id) => (
        <ToggleButton
          key={id}
          id={id}
          icon={content === 'words' ? undefined : ICONS[id]}
          aria-label={content === 'icons' ? words[id] : undefined}
          autoFocus={early?.isFocused && id === theme}
        >
          {content === 'icons' ? undefined : words[id]}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/*
 * The Menu and the Select weigh far more than the group of three, so each is loaded when a switch asks for it. Without
 * a connection, or after a release that removed the old files, the group of three stands in: it is here already.
 */
const ThemeMenu = lazy(() => import('./ThemeMenu').catch(() => ({ default: ThemeGroup })));
const ThemeSelect = lazy(() => import('./ThemeSelect').catch(() => ({ default: ThemeGroup })));

/** Shows the button of the menu or the select until it is loaded, in the same size. What people do with it is not lost. */
function LateLook({ variant, ...look }: LookProps & { variant: 'menu' | 'select' }) {
  // Written by the still button and read once by the real one, so it needs no render of its own.
  const [early] = useState({ isFocused: false, isPressed: false });
  const { theme, choose: _choose, name, words, size, label, ...props } = look;
  const button = {
    'aria-haspopup': variant === 'menu' ? ('menu' as const) : ('listbox' as const),
    onFocusChange: (isFocused: boolean) => void (early.isFocused = isFocused),
    onPress: () => void (early.isPressed = true),
  };
  const Look = variant === 'menu' ? ThemeMenu : ThemeSelect;
  const still =
    variant === 'menu' ? (
      <IconButton {...props} {...button} ref={props.ref as Ref<HTMLButtonElement>} variant="ghost" size={size} icon={ICONS[theme]} aria-label={`${name}: ${words[theme]}`} tooltip={name} />
    ) : (
      <div {...props} ref={props.ref as Ref<HTMLDivElement>} className={cx('medo-field', 'medo-select', props.className)}>
        {label && <span className="medo-field__label">{label}</span>}
        <div className={cx('medo-input', `medo-input--${size}`, 'medo-select__field')}>
          <AriaButton {...button} className="medo-select__trigger" aria-label={`${name}: ${words[theme]}`}>
            <span className="medo-input__icon" aria-hidden="true">
              {ICONS[theme]}
            </span>
            <span className="medo-select__value">{words[theme]}</span>
            <span className="medo-select__chevron" aria-hidden="true">
              <ChevronDown />
            </span>
          </AriaButton>
        </div>
        <div className="medo-field__footer" />
      </div>
    );
  return (
    <Suspense fallback={still}>
      <Look {...look} early={early} />
    </Suspense>
  );
}

/**
 * Theme Switch – the choice between the theme of the device, Light and Dark. It sets `data-theme` on the page, keeps
 * the choice in the browser and shows it again on the next visit. Put a `ThemeScript` into the head of the page, so
 * the page never shows in the wrong theme first.
 */
export function ThemeSwitch({
  variant = 'segmented',
  size = 'md',
  content = 'icons',
  label,
  value,
  onChange,
  storageKey = THEME_STORAGE_KEY,
  'aria-label': ariaLabel,
  className,
  ...props
}: ThemeSwitchProps) {
  const m = useMessages();
  const kept = useTheme(storageKey);
  const look: LookProps = {
    ...props,
    theme: value ?? kept,
    choose: (next: Key | null) => {
      if (!isTheme(next)) return;
      if (value === undefined) setTheme(next, storageKey);
      onChange?.(next);
    },
    name: ariaLabel ?? m.themeSwitch.label,
    words: m.themeSwitch,
    size,
    label,
    className: cx('medo-theme-switch', `medo-theme-switch--${variant}`, variant === 'segmented' && content === 'both' && 'medo-theme-switch--both', className),
  };
  return variant === 'segmented' ? <ThemeGroup {...look} content={content} /> : <LateLook {...look} variant={variant} />;
}
