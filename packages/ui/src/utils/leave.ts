/**
 * Lets an element leave with motion before the app removes it: a tag that is removed, an alert that is dismissed, a
 * file taken out of a list. The element fades and gives up its space, so its neighbors move up instead of jumping,
 * and only then `done` runs (the handler that removes it). With reduced motion, and outside a browser, `done` runs
 * at once.
 *
 *   block   the element gives up its height (rows, alerts)
 *   inline  the element gives up its width (tags in a row)
 *   fade    the element only fades (tiles in a grid, where a cell cannot shrink)
 *
 * The styles belong to the component: `[data-leaving]` with a transition on the size (see utilities.css). The size
 * and the gap to the next element are measured here and set as --_leave-gap and an inline size.
 * An element that is still there afterwards (the app kept it) returns to its normal state.
 */
export function leave(el: Element | null | undefined, axis: 'block' | 'inline' | 'fade', done: () => void) {
  if (!(el instanceof HTMLElement) || typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
  // A second press while it leaves does nothing.
  if (el.hasAttribute('data-leaving')) return;

  const box = el.getBoundingClientRect();
  const next = el.nextElementSibling?.getBoundingClientRect();
  const previous = el.previousElementSibling?.getBoundingClientRect();
  let gap = 0;
  if (axis === 'block') gap = next ? next.top - box.bottom : previous ? box.top - previous.bottom : 0;
  // Inline: only a neighbor on the same line closes up; in either writing direction.
  if (axis === 'inline' && next && next.top < box.bottom && next.bottom > box.top) gap = Math.max(next.left - box.right, box.left - next.right);
  const size = axis === 'block' ? 'blockSize' : 'inlineSize';
  if (axis !== 'fade') {
    // The measured size is the border box, whatever the element's own box sizing.
    el.style.boxSizing = 'border-box';
    el.style[size] = `${axis === 'block' ? box.height : box.width}px`;
    el.style.setProperty('--_leave-gap', `${Math.max(0, gap)}px`);
    // The start size has to be painted once, or there is nothing to move from.
    void el.offsetHeight;
  }
  el.setAttribute('data-leaving', axis);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    done();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!el.isConnected) return;
        el.removeAttribute('data-leaving');
        el.style.removeProperty('--_leave-gap');
        if (axis !== 'fade') el.style[size] = el.style.boxSizing = '';
      }),
    );
  };
  el.addEventListener('transitionend', (event) => {
    if (event.target === el && (axis === 'fade' ? event.propertyName === 'opacity' : /size|width|height/.test(event.propertyName))) finish();
  });
  // A transition that never ends (the element is hidden, the tab in the background) must not block the removal.
  setTimeout(finish, 400);
}
