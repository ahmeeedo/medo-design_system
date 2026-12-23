'use client';

import { useEffect } from 'react';

/**
 * Inside an overlay that ends above the on-screen keyboard: when the keyboard opens, the overlay gets shorter, and the
 * field with the focus may end up below its edge. This scrolls the field back into view.
 */
export function KeepFocusVisible() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let frame = 0;
    const onResize = () => {
      if (viewport.scale > 1) return; // zoomed by hand, no keyboard
      cancelAnimationFrame(frame);
      // Two frames: the overlay has its new height then.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const field = document.activeElement;
          if (field instanceof HTMLElement && field.matches('input, textarea, [contenteditable]')) field.scrollIntoView({ block: 'nearest' });
        });
      });
    };
    viewport.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener('resize', onResize);
    };
  }, []);
  return null;
}
