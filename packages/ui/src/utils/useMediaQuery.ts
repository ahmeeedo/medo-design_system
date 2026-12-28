'use client';

import { useSyncExternalStore } from 'react';

/**
 * Below breakpoint/sm (640 px): mobile behavior for Select, Combobox and Bottom Sheet. In em, as every media query of
 * the library: with a larger font in the browser settings the texts and controls grow, and the layout for small screens
 * starts earlier, before they run out of room.
 */
export const MOBILE_QUERY = '(max-width: 39.99875em)';

/** True while the media query matches. False on the server and where nothing can be asked (tests in jsdom). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== 'function') return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  );
}
