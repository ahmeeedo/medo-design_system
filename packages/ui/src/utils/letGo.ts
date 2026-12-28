/** Longer than the overlay needs to start its exit. */
const SETTLE = 120;

/**
 * The end of a swipe on a sheet or drawer. Too short: it springs back. Far or fast enough: it closes from where the
 * finger let go, without a stop on the way – the layer keeps its place until its exit starts. If the owner keeps it
 * open, it springs back too.
 */
export function letGo(layer: HTMLElement, onClose?: () => void) {
  const back = () => {
    layer.removeAttribute('data-dragging');
    layer.removeAttribute('data-swiped');
    layer.style.removeProperty('--_drag');
  };
  if (!onClose) return back();
  layer.setAttribute('data-swiped', '');
  onClose();
  window.setTimeout(() => {
    if (!layer.closest('[data-exiting]')) back();
  }, SETTLE);
}
