'use client';

import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False on the server and while React takes over its HTML; true after that, and right away for what appears later.
 * The change to true is drawn together with the hydration, so nothing in between is seen.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
