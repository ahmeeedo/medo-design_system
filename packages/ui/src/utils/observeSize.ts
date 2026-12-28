/**
 * Runs `onChange` when the element changes its size; returns the cleanup. Without ResizeObserver (tests in jsdom)
 * nothing is watched, and what was measured first stays.
 */
export function observeSize(el: Element, onChange: () => void) {
  if (typeof ResizeObserver === 'undefined') return () => {};
  const observer = new ResizeObserver(onChange);
  observer.observe(el);
  return () => observer.disconnect();
}
