'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { THEME_STORAGE_KEY } from './ThemeScript';

/** `system` follows the setting of the device. `light` and `dark` stay as chosen. */
export type Theme = 'system' | 'light' | 'dark';

const listeners = new Set<() => void>();

function read(storageKey: string): Theme {
  try {
    const value = localStorage.getItem(storageKey);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

function apply(theme: Theme) {
  if (theme === 'system') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', theme);
}

/**
 * Sets the theme of the page and keeps the choice in the browser. `system` removes both, so the page follows the
 * device again. Every Theme Switch on the page shows the new choice.
 *
 * @param theme The choice.
 * @param storageKey The key under which the choice is kept.
 */
export function setTheme(theme: Theme, storageKey: string = THEME_STORAGE_KEY) {
  try {
    if (theme === 'system') localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, theme);
  } catch {
    // The browser keeps nothing, in a private window for example: the choice still holds for this page.
  }
  apply(theme);
  listeners.forEach((listener) => listener());
}

/**
 * The theme people chose: `system` until they choose, and on the server. It follows a choice made in another part
 * of the page or in another tab.
 *
 * @param storageKey The key under which the choice is kept.
 */
export function useTheme(storageKey: string = THEME_STORAGE_KEY): Theme {
  const subscribe = useCallback(
    (onChange: () => void) => {
      listeners.add(onChange);
      // Another tab changed the choice: this page follows.
      const onStorage = (event: StorageEvent) => {
        if (event.key !== storageKey && event.key !== null) return;
        apply(read(storageKey));
        onChange();
      };
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(onChange);
        window.removeEventListener('storage', onStorage);
      };
    },
    [storageKey],
  );
  return useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => 'system',
  );
}
