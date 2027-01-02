import { useCallback, useEffect, useRef, useState } from "react";

const readStoredWidth = (storageKey, defaultWidth, minWidth, maxWidth) => {
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw === null ? NaN : Number(raw);
    if (!Number.isFinite(parsed)) return defaultWidth;
    return Math.min(maxWidth, Math.max(minWidth, parsed));
  } catch {
    return defaultWidth;
  }
};

/**
 * Makes a sidebar resizable by dragging its edge.
 *
 * Returns the current pixel width plus the event handlers that a
 * SidebarResizeHandle consumes. The width is clamped between
 * `minWidth` and `maxWidth`, remembered in localStorage, and can be
 * reset with a double-click or the arrow keys while the handle is focused.
 */
export function useSidebarResize({
  storageKey,
  defaultWidth = 288,
  minWidth = 208,
  maxWidth = 448,
}) {
  const [width, setWidth] = useState(() =>
    readStoredWidth(storageKey, defaultWidth, minWidth, maxWidth),
  );
  const [isResizing, setIsResizing] = useState(false);
  const dragRef = useRef(null);
  const widthRef = useRef(width);

  useEffect(() => {
    widthRef.current = width;
  }, [width]);

  useEffect(() => {
    if (!isResizing) return undefined;

    const clamp = (value) =>
      Math.min(maxWidth, Math.max(minWidth, Math.round(value)));

    const handleMove = (event) => {
      const drag = dragRef.current;
      if (!drag) return;
      setWidth(clamp(drag.startWidth + event.clientX - drag.startX));
    };

    const handleUp = () => {
      dragRef.current = null;
      setIsResizing(false);
      try {
        window.localStorage.setItem(storageKey, String(widthRef.current));
      } catch {
        /* localStorage unavailable; width stays for this session only */
      }
    };

    const previousCursor = document.body.style.cursor;
    const previousUserSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    return () => {
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousUserSelect;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [isResizing, minWidth, maxWidth, storageKey]);

  const startResize = useCallback(
    (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      dragRef.current = {
        startX: event.clientX,
        startWidth: widthRef.current,
      };
      setIsResizing(true);
    },
    [],
  );

  const persist = useCallback(
    (nextWidth) => {
      try {
        window.localStorage.setItem(storageKey, String(nextWidth));
      } catch {
        /* ignore storage failures */
      }
    },
    [storageKey],
  );

  const resetWidth = useCallback(() => {
    setWidth(defaultWidth);
    persist(defaultWidth);
  }, [defaultWidth, persist]);

  const adjustWidth = useCallback(
    (delta) => {
      setWidth((current) => {
        const next = Math.min(
          maxWidth,
          Math.max(minWidth, Math.round(current + delta)),
        );
        persist(next);
        return next;
      });
    },
    [minWidth, maxWidth, persist],
  );

  return { width, isResizing, startResize, resetWidth, adjustWidth };
}
