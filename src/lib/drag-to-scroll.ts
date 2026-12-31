/** How far the mouse moves before a press counts as a drag. */
const DRAG_THRESHOLD_PX = 4;

/**
 * Lets a mouse drag a horizontal strip sideways, the way a finger swipes it. Touch and pens keep their
 * native scrolling. Snapping is paused mid-drag so it doesn't fight the pointer, and letting go doesn't click
 * what is under the mouse. Keep the result in state, so a render mid-drag doesn't start over.
 */
export function dragToScroll(): React.HTMLAttributes<HTMLElement> {
  let start: { x: number; scrollLeft: number; id: number } | null = null;
  let dragging = false;
  let dragged = false;
  const end = (strip: HTMLElement) => {
    if (start && strip.hasPointerCapture(start.id)) strip.releasePointerCapture(start.id);
    start = null;
    if (!dragging) return;
    dragging = false;
    strip.removeAttribute("data-dragging");
    // Settle on the nearest item once let go.
    const left = strip.scrollLeft;
    strip.style.scrollSnapType = "";
    strip.scrollLeft = left;
  };
  return {
    onPointerDown: (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragged = false;
      start = { x: event.clientX, scrollLeft: event.currentTarget.scrollLeft, id: event.pointerId };
    },
    onPointerMove: (event) => {
      if (!start) return;
      const strip = event.currentTarget;
      const moved = event.clientX - start.x;
      if (!dragging) {
        if (Math.abs(moved) < DRAG_THRESHOLD_PX) return;
        dragging = dragged = true;
        strip.setPointerCapture(start.id);
        strip.setAttribute("data-dragging", "");
        strip.style.scrollSnapType = "none";
      }
      // The same subtraction works right to left, where scrollLeft runs negative.
      strip.scrollLeft = start.scrollLeft - moved;
    },
    onPointerUp: (event) => end(event.currentTarget),
    onPointerCancel: (event) => end(event.currentTarget),
    onLostPointerCapture: (event) => end(event.currentTarget),
    onClickCapture: (event) => {
      if (!dragged) return;
      dragged = false;
      event.preventDefault();
      event.stopPropagation();
    },
    // Stop the browser dragging the icons as images.
    onDragStart: (event) => event.preventDefault(),
  };
}
