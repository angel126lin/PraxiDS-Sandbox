import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { duration, easeOut, reducedMotion } from '../foundations/motion';

/** Movement before a press counts as a drag, so a click with a shaky hand still clicks. */
const DRAG_START = 4;

/** How far an element is drawn from its place in the row, mid-slide or mid-drag. */
const shift = (el: HTMLElement) => new DOMMatrix(getComputedStyle(el).transform).e;

/**
 * Drag to reorder a horizontal row. The dragged item follows the pointer but can't leave the row's items.
 * Put `rowRef` on the row and `itemProps(key)` on each direct child.
 */
export function useReorder(keys: string[], onReorder?: (keys: string[]) => void) {
  const rowRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ key: string; x: number; startX: number; grab: number; active: boolean } | null>(null);
  const latest = useRef({ keys, onReorder });
  latest.current = { keys, onReorder };
  const stop = useRef<() => void>();
  /** Where each item was drawn just before a reorder, so it can slide from there. */
  const drawnAt = useRef<Map<string, number> | null>(null);
  const slides = useRef(new Map<string, Animation>());
  const [draggingKey, setDraggingKey] = useState<string | null>(null);

  const rowItems = () => [...(rowRef.current?.children ?? [])].filter((el): el is HTMLElement => el instanceof HTMLElement && !!el.dataset.reorderKey);

  /** Slides an item to its place from `offset` px away. */
  const slide = (el: HTMLElement, offset: number) => {
    const key = el.dataset.reorderKey!;
    slides.current.get(key)?.cancel();
    if (Math.abs(offset) < 1 || reducedMotion()) return;
    slides.current.set(key, el.animate([{ transform: `translateX(${offset}px)` }, { transform: 'none' }], { duration: duration.move, easing: easeOut }));
  };

  const place = () => {
    const d = drag.current;
    if (!d?.active || !rowRef.current) return;
    const items = rowItems();
    const el = items.find((x) => x.dataset.reorderKey === d.key);
    if (!el) return;
    // Places in the row, not where things are drawn: neighbours may still be sliding.
    const origin = el.getBoundingClientRect().left - shift(el) - el.offsetLeft;
    const boxes = items.map((x) => ({ key: x.dataset.reorderKey!, left: origin + x.offsetLeft, width: x.offsetWidth }));
    const own = boxes.find((b) => b.key === d.key)!;
    const min = Math.min(...boxes.map((b) => b.left));
    const max = Math.max(...boxes.map((b) => b.left + b.width)) - own.width;
    const left = Math.max(min, Math.min(max, d.x - d.grab));
    el.style.transform = `translateX(${left - own.left}px)`;

    // Swap once the leading edge passes a neighbour's middle. Comparing centres would never reach the ends of the row.
    const others = boxes.filter((b) => b.key !== d.key);
    const from = boxes.findIndex((b) => b.key === d.key);
    const index = others.filter((b, i) => (i < from ? left : left + own.width) > b.left + b.width / 2).length;
    const next = others.map((b) => b.key);
    next.splice(index, 0, d.key);
    if (next.join('\n') !== latest.current.keys.join('\n')) {
      drawnAt.current = new Map(items.map((x) => [x.dataset.reorderKey!, x.offsetLeft + shift(x)]));
      latest.current.onReorder?.(next);
    }
  };

  // Only drags slide the neighbours. Moves from the keyboard are instant.
  useLayoutEffect(() => {
    const before = drawnAt.current;
    drawnAt.current = null;
    if (!before) return;
    for (const el of rowItems()) {
      const from = before.get(el.dataset.reorderKey!);
      if (from !== undefined && el.dataset.reorderKey !== drag.current?.key) slide(el, from - el.offsetLeft);
    }
  }, [keys.join('\n')]);

  // A reorder moves the item's resting place, so line it up with the pointer again.
  useLayoutEffect(place);
  useLayoutEffect(() => () => stop.current?.(), []);

  const start = (e: ReactPointerEvent<HTMLElement>, key: string) => {
    // A chat inside a ProjectTab must not drag the ProjectTab.
    e.stopPropagation();
    if (e.button !== 0 || !onReorder) return;
    const el = e.currentTarget;
    drag.current = { key, x: e.clientX, startX: e.clientX, grab: e.clientX - el.getBoundingClientRect().left, active: false };
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      d.x = ev.clientX;
      if (!d.active && Math.abs(d.x - d.startX) > DRAG_START) {
        d.active = true;
        slides.current.get(key)?.cancel();
        setDraggingKey(key);
      }
      place();
    };
    const end = () => {
      stop.current?.();
      if (!drag.current?.active) return void (drag.current = null);
      drag.current = null;
      const offset = shift(el);
      el.style.transform = '';
      slide(el, offset);
      setDraggingKey(null);
      // The release also fires a click; it ended a drag, so don't open anything.
      const swallow = (ev: MouseEvent) => (ev.stopPropagation(), ev.preventDefault());
      window.addEventListener('click', swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener('click', swallow, true));
    };
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  /** Keyboard move: -1 left, 1 right. Returns the new 1-based position, or null at the end of the row. */
  const moveBy = (key: string, step: -1 | 1) => {
    const from = keys.indexOf(key);
    const to = from + step;
    if (from < 0 || to < 0 || to >= keys.length || !onReorder) return null;
    const next = [...keys];
    next.splice(to, 0, ...next.splice(from, 1));
    onReorder(next);
    return to + 1;
  };

  const itemProps = (key: string) => ({
    'data-reorder-key': key,
    'data-dragging': draggingKey === key || undefined,
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => start(e, key),
    onDragStart: (e: ReactMouseEvent) => e.preventDefault(),
  });

  return { rowRef, itemProps, moveBy };
}
