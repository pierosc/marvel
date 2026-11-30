import { useEffect, useRef } from 'react';

const dragThreshold = 5;

export function useMapDrag() {
  const gesture = useRef(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    function finishDrag() {
      const current = gesture.current;
      gesture.current = null;
      if (!current?.dragging) return;

      const { viewport, pointerId } = current;
      delete viewport.dataset.dragging;
      suppressClick.current = true;
      if (viewport.hasPointerCapture?.(pointerId)) viewport.releasePointerCapture(pointerId);
    }

    function movePointer(event) {
      const current = gesture.current;
      if (!current || current.pointerId !== event.pointerId) return;
      if (!(event.buttons & 1)) {
        finishDrag();
        return;
      }

      const dx = event.clientX - current.x;
      const dy = event.clientY - current.y;
      if (!current.dragging) {
        // Capture only after motion so a regular press keeps its original click target.
        if (Math.hypot(dx, dy) < dragThreshold) return;
        current.dragging = true;
        current.viewport.dataset.dragging = '';
        current.viewport.setPointerCapture?.(event.pointerId);
      }
      // New scroll offsets can come from zooming while the pointer is held.
      current.viewport.scrollLeft -= dx;
      current.viewport.scrollTop -= dy;
      current.x = event.clientX;
      current.y = event.clientY;
      event.preventDefault();
    }

    function finishPointer(event) {
      if (event.pointerId === gesture.current?.pointerId) finishDrag();
    }

    window.addEventListener('pointermove', movePointer, { passive: false });
    window.addEventListener('pointerup', finishPointer);
    window.addEventListener('pointercancel', finishPointer);
    window.addEventListener('lostpointercapture', finishPointer);
    window.addEventListener('blur', finishDrag);
    return () => {
      finishDrag();
      window.removeEventListener('pointermove', movePointer);
      window.removeEventListener('pointerup', finishPointer);
      window.removeEventListener('pointercancel', finishPointer);
      window.removeEventListener('lostpointercapture', finishPointer);
      window.removeEventListener('blur', finishDrag);
    };
  }, []);

  function onPointerDown(event) {
    if (event.button !== 0) return;
    suppressClick.current = false;
    if (event.pointerType !== 'mouse') return;
    const viewport = event.currentTarget;
    const { left, top } = viewport.getBoundingClientRect();
    if (event.clientX >= left + viewport.clientWidth || event.clientY >= top + viewport.clientHeight) return;

    gesture.current = {
      viewport,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false
    };
  }

  function onClickCapture(event) {
    // Keyboard activation has no click count.
    const pointerType = event.nativeEvent.pointerType;
    if (!suppressClick.current || event.detail === 0 || (pointerType && pointerType !== 'mouse')) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return { onPointerDown, onClickCapture, onDragStart: event => event.preventDefault() };
}
