/**
 * Lets a press count although the button moves away under the pointer. Pressing a button takes the focus from the field
 * before it; the field checks its value, its error appears, and everything below moves down. The pointer is then
 * released beside the button, and the browser reports no click.
 *
 * Call it when the press starts. When the pointer is released where the button stood at that moment, and the button has
 * moved without getting the click, the button is pressed. Dragging off the button still cancels.
 */
export function keepPress(button: Element) {
  const before = button.getBoundingClientRect();
  const controller = new AbortController();
  const { signal } = controller;
  const stop = () => controller.abort();
  // The browser's own click: nothing to do.
  button.addEventListener('click', stop, { signal });
  // A touch that turns into scrolling is no press.
  document.addEventListener('pointercancel', stop, { signal });
  // mouseup and not pointerup: after a touch the focus moves between the two. A click follows mouseup at once.
  document.addEventListener(
    'mouseup',
    ({ clientX: x, clientY: y }) =>
      setTimeout(() => {
        const { top, left } = button.getBoundingClientRect();
        const inside = x >= before.left && x <= before.right && y >= before.top && y <= before.bottom;
        if (!signal.aborted && inside && (top !== before.top || left !== before.left)) (button as HTMLElement).click();
        stop();
      }),
    { signal, capture: true },
  );
}
