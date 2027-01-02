'use client';

import { Fragment, useSyncExternalStore, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';
import type { RefProp } from '../utils/rootProps';
import { isApple, keyLabel, resolveShortcut } from '../utils/shortcut';
import { useMessages } from '../i18n/I18n';
import type { Messages } from '../i18n/messages';

export type KeyVariant = 'boxed' | 'plain' | 'inverse';
export type KeySize = 'sm' | 'md';

/** Symbols that a screen reader skips or reads as a shape. Each gets the name of its key. */
const SYMBOL_NAMES: Record<string, keyof Messages['keys']['names']> = {
  '⌘': 'command',
  '⇧': 'shift',
  '⌥': 'option',
  '⌃': 'control',
  '↵': 'enter',
  '⌫': 'backspace',
  '↑': 'up',
  '↓': 'down',
  '←': 'left',
  '→': 'right',
};

export interface KeyProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, RefProp<HTMLElement> {
  /** What is printed on the key: its name (“Esc”, “K”) or its symbol (“⌘”, “↑”). A symbol gets the name of its key for screen readers. */
  children: string;
  /** `boxed`: a small box, the default. `plain`: the text alone, for a menu with a key in every row. `inverse`: for surfaces that are dark in both themes, such as a tooltip. */
  variant?: KeyVariant;
  /** `sm`: 20 px, for tight places. `md`: 24 px, for running text and lists. */
  size?: KeySize;
}

/** Key – one key of the keyboard as text. Several keys are a `Shortcut`. */
export function Key({ children, variant = 'boxed', size = 'md', className, ...props }: KeyProps) {
  const m = useMessages();
  const name = SYMBOL_NAMES[children] && m.keys.names[SYMBOL_NAMES[children]];
  return (
    <kbd {...props} className={cx('medo-key', `medo-key--${variant}`, `medo-key--${size}`, className)}>
      {name ? (
        <>
          <span aria-hidden="true">{children}</span>
          <span className="medo-visually-hidden">{name}</span>
        </>
      ) : (
        <span className="medo-key__name">{children}</span>
      )}
    </kbd>
  );
}

export interface ShortcutProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, RefProp<HTMLElement> {
  /**
   * The keys in the syntax of `aria-keyshortcuts`: “Mod+K”, “Control+Shift+P”. “Mod” is the Command key on Apple
   * devices and Ctrl everywhere else. A list is a sequence, pressed one after the other: `['G', 'D']`.
   */
  keys: string | string[];
  /** The look of every key. */
  variant?: KeyVariant;
  /** The size of every key. */
  size?: KeySize;
}

const never = () => () => {};

/**
 * Shortcut – several keys in a row. Keys that are held together stand side by side; keys that are pressed one after
 * the other have the word “then” between them. The server renders the keys of Windows, an Apple device swaps them
 * after the page has started.
 */
export function Shortcut({ keys, variant = 'boxed', size = 'md', className, ...props }: ShortcutProps) {
  const m = useMessages();
  const apple = useSyncExternalStore(never, isApple, () => false);
  const steps = (Array.isArray(keys) ? keys : [keys]).map((step) =>
    resolveShortcut(step, apple)
      .split('+')
      .map((key) => keyLabel(key, m.keys, apple)),
  );
  return (
    <kbd {...props} className={cx('medo-shortcut', `medo-shortcut--${variant}`, className)}>
      {steps.map((step, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="medo-shortcut__then">{m.keys.then}</span>}
          {step.map((label, at) => (
            <Key key={at} variant={variant} size={size}>
              {label}
            </Key>
          ))}
        </Fragment>
      ))}
    </kbd>
  );
}
