'use client';

import { useEffect, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'failed';

/**
 * Copies a text and remembers for two seconds how that went. Code Block, Color Swatch, Copy Button and Copy Value
 * share it, so a copy behaves the same everywhere.
 *
 * @param texts What a polite live region says after a copy that worked, and after one that did not.
 * @param onCopied Called with the copied text after a copy that worked.
 * @returns `state` for the picture, `announcement` for the live region and `copy(text)` to start a copy.
 */
export function useCopy(texts: { copied: string; failed: string }, onCopied?: (value: string) => void) {
  const [state, setState] = useState<CopyState>('idle');
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (state === 'idle') return;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setState('copied');
      // The same text again must be announced again: alternate a trailing space.
      setAnnouncement((before) => texts.copied + (before.endsWith(' ') ? '' : ' '));
      onCopied?.(value);
    } catch {
      setState('failed');
      setAnnouncement(texts.failed);
    }
  };

  return { state, announcement, copy };
}
