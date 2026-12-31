/** Names of keys in the language of the page (`useMessages().keys`): “Strg”, “Entf” and “Umschalt” in German. */
export interface KeyNames {
  control: string;
  delete?: string;
  shift?: string;
}

/** Keys that are a symbol on every keyboard. */
const SYMBOLS: Record<string, string> = {
  Meta: '⌘',
  Backspace: '⌫',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

/** Keys that are a symbol on an Apple keyboard and a word on every other one. */
const APPLE_SYMBOLS: Record<string, string> = { Shift: '⇧', Alt: '⌥' };

/** True on macOS and iOS: “Mod” means ⌘ there, Ctrl everywhere else. */
export const isApple = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/**
 * Turns “Mod” into the key of the device: “Mod+D” is “Meta+D” on Apple devices and “Control+D” elsewhere (aria-keyshortcuts syntax).
 *
 * @param keys The shortcut in aria-keyshortcuts syntax.
 * @param apple Whether the keys of an Apple device are meant. Default: the device the page runs on.
 */
export const resolveShortcut = (keys: string, apple = isApple()) => keys.replace(/\bMod\b/g, apple ? 'Meta' : 'Control');

/**
 * What is printed on one key: “Ctrl” for “Control”, “⌘” for “Meta”, “⇧” for “Shift” on an Apple keyboard.
 *
 * @param key One key in aria-keyshortcuts syntax (“Control”, “ArrowUp”, “K”).
 * @param names The key names of the current language.
 * @param apple Whether the keys of an Apple device are meant.
 */
export function keyLabel(key: string, names: KeyNames, apple: boolean) {
  if (key === 'Control') return names.control;
  if (key === 'Delete') return names.delete ?? 'Del';
  if (key === 'Escape') return 'Esc';
  if (key === 'Shift' && !apple) return names.shift ?? 'Shift';
  return (apple ? APPLE_SYMBOLS[key] : undefined) ?? SYMBOLS[key] ?? key;
}

/**
 * Visible form of an aria-keyshortcuts value: “Ctrl C” for “Control+C”, “⌘ C” for “Meta+C”, “Mod+C” by the platform.
 * Shift and Alt are symbols on Apple devices and words everywhere else.
 *
 * @param keys The shortcut in aria-keyshortcuts syntax (“Mod+C”).
 * @param names The key names of the current language (`useMessages().keys`): “Strg” and “Entf” in German. A text is the
 * name of the Control key only.
 */
export const formatShortcut = (keys: string, names: string | KeyNames = 'Ctrl') => {
  const all = typeof names === 'string' ? { control: names } : names;
  const apple = isApple();
  return resolveShortcut(keys, apple)
    .split('+')
    .map((key) => keyLabel(key, all, apple))
    .join(' ');
};
