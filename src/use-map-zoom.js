import { useCallback, useLayoutEffect, useRef, useState } from 'react';

const maximumZoom = 2;
const zoomStep = 1.25;
const wheelSensitivity = 0.0018;
const epsilon = 0.000001;
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

function fitZoom(viewport, width, height) {
  if (viewport.clientWidth <= 2 || viewport.clientHeight <= 2 || width <= 0 || height <= 0) return null;
  return Math.min(maximumZoom, (viewport.clientWidth - 2) / width, (viewport.clientHeight - 2) / height);
}

function viewportCenter(viewport) {
  const bounds = viewport.getBoundingClientRect();
  return {
    x: bounds.left + viewport.clientLeft + viewport.clientWidth / 2,
    y: bounds.top + viewport.clientTop + viewport.clientHeight / 2
  };
}

function wheelPixels(event, viewport) {
  if (event.deltaMode === 1) return event.deltaY * 16;
  if (event.deltaMode === 2) return event.deltaY * viewport.clientHeight;
  return event.deltaY;
}

export function useMapZoom({ viewportRef, contentRef, width, height, initialZoom = 1 }) {
  const [zoom, setZoom] = useState(() =>
    Number.isFinite(initialZoom) && initialZoom > 0 ? Math.min(maximumZoom, initialZoom) : 1
  );
  const [minimumZoom, setMinimumZoom] = useState(0);
  const currentZoom = useRef(zoom);
  const currentMinimum = useRef(0);

  const applyZoom = useCallback((requestedZoom, fixedPoint) => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    const nextZoom = clamp(requestedZoom, currentMinimum.current, maximumZoom);
    if (!viewport || !content || nextZoom <= 0 || Math.abs(nextZoom - currentZoom.current) < epsilon) return;

    const anchor = fixedPoint || viewportCenter(viewport);
    const before = content.getBoundingClientRect();
    const localX = before.width ? clamp((anchor.x - before.left) / before.width, 0, 1) : 0.5;
    const localY = before.height ? clamp((anchor.y - before.top) / before.height, 0, 1) : 0.5;

    // Measure the centered stage after this scale change, including any scroll clamping.
    content.style.zoom = String(nextZoom);
    const after = content.getBoundingClientRect();
    viewport.scrollLeft += after.left + localX * after.width - anchor.x;
    viewport.scrollTop += after.top + localY * after.height - anchor.y;

    currentZoom.current = nextZoom;
    viewport.dataset.zoom = String(nextZoom);
    setZoom(nextZoom);
  }, [viewportRef, contentRef]);

  const updateMinimum = useCallback(() => {
    const viewport = viewportRef.current;
    const minimum = viewport && fitZoom(viewport, width, height);
    if (!minimum) return null;
    if (Math.abs(minimum - currentMinimum.current) >= epsilon) {
      currentMinimum.current = minimum;
      setMinimumZoom(minimum);
    }
    return minimum;
  }, [viewportRef, width, height]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const browser = viewport.ownerDocument.defaultView;

    function resize() {
      const atMinimum = currentMinimum.current > 0 && Math.abs(currentZoom.current - currentMinimum.current) < epsilon;
      const minimum = updateMinimum();
      if (minimum && (atMinimum || currentZoom.current < minimum)) applyZoom(minimum);
    }

    function zoomWithWheel(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
          Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      const pixels = clamp(wheelPixels(event, viewport), -1100, 1100);
      applyZoom(currentZoom.current * Math.exp(-pixels * wheelSensitivity), { x: event.clientX, y: event.clientY });
    }

    resize();
    const observer = browser?.ResizeObserver ? new browser.ResizeObserver(resize) : null;
    if (observer) observer.observe(viewport);
    else browser?.addEventListener('resize', resize);
    viewport.addEventListener('wheel', zoomWithWheel, { passive: false });
    return () => {
      observer?.disconnect();
      if (!observer) browser?.removeEventListener('resize', resize);
      viewport.removeEventListener('wheel', zoomWithWheel);
    };
  }, [viewportRef, updateMinimum, applyZoom]);

  function zoomIn() {
    applyZoom(currentZoom.current * zoomStep);
  }

  function zoomOut() {
    applyZoom(currentZoom.current / zoomStep);
  }

  function fitToView() {
    const minimum = updateMinimum();
    if (minimum) applyZoom(minimum);
  }

  return { zoom, minimumZoom, maximumZoom, zoomIn, zoomOut, fitToView };
}
