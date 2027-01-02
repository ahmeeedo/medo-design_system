'use client';

import { useLayoutEffect, type RefObject } from 'react';
import { observeSize } from './observeSize';

/**
 * Makes a short text smaller until its longest word fits into its place, for a number that must never be broken in two.
 * It gets no smaller than the text around it; what still does not fit then breaks, so it never widens its place. The
 * server and a browser without JavaScript show the text in its full size.
 */
export function useFitText(ref: RefObject<HTMLElement | null>, text: unknown) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      // Measured in full size and without breaks inside a word.
      el.style.fontSize = '';
      el.style.overflowWrap = 'normal';
      const [room, needed] = [el.clientWidth, el.scrollWidth];
      if (needed > room) {
        const size = (of: Element) => parseFloat(getComputedStyle(of).fontSize);
        el.style.fontSize = `${Math.max(size(el.parentElement ?? el), Math.floor((size(el) * room) / needed))}px`;
      }
      el.style.overflowWrap = '';
    };
    fit();
    return observeSize(el, fit);
  }, [ref, text]);
}
