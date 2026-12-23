'use client';

import { useSyncExternalStore } from 'react';

/**
 * Below breakpoint/sm (640 px): mobile behavior for Select, Combobox and Bottom Sheet. In em, as every media query of
 * the library: with a larger font in the browser settings the texts and controls grow, and the layout for small screens
 * starts earlier, before they run out of room.
 */
export const MOBILE_QUERY = '(max-width: 39.99875em)';

/** True while the media query matches. SSR-safe (false on the server). */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
