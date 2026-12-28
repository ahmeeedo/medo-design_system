'use client';

import { useEffect, useRef } from 'react';

/**
 * False while a component renders for the first time, true from then on. What is there from the start (a page that
 * loads, a tab that opens) stands still; only what is added later comes in with motion (`data-appears`).
 */
export function useHasShown() {
  const shown = useRef(false);
  useEffect(() => {
    shown.current = true;
  }, []);
  return shown;
}
