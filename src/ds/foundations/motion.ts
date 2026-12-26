import type { TransitionProps } from '@mui/material/transitions';
import { cloneElement, forwardRef, useLayoutEffect, useRef, type ReactElement, type Ref } from 'react';
import useForkRef from '@mui/material/utils/useForkRef';

/**
 * Motion tokens. Durations in ms, matching Figma's Motion variables.
 * fast: hover, small controls, anything closing. move: tabs changing place or size. base: menus opening, press. panel: a chat taking over. pulse: one soft pulse, in and out, of a tab with a new reply.
 */
export const duration = { fast: 120, move: 150, base: 160, panel: 420, pulse: 1200 } as const;
export const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)';
/** For motion that repeats: slows down at both ends, so it has no hard turn. */
export const easeInOut = 'cubic-bezier(0.37, 0, 0.63, 1)';

/** Shrinks a button slightly while it's pressed. Add 'transform' to its transition with pressTransition. */
export const press = {
  '&:active': { transform: 'scale(0.97)' },
  '@media (prefers-reduced-motion: reduce)': { '&:active': { transform: 'none' } },
} as const;
export const pressTransition = `transform ${duration.base}ms ${easeOut}`;

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const current = new WeakMap<Element, Animation>();

/**
 * Animates opacity and transform. If the element is already being animated by this, it carries on
 * from what's on screen instead of from the first keyframe, so it can be interrupted without a jump.
 */
export function animate(el: Element, from: Keyframe, to: Keyframe, options: KeyframeAnimationOptions) {
  const previous = current.get(el);
  let start = from;
  if (previous && ((previous.playState !== 'finished' && previous.playState !== 'idle') || previous.effect?.getTiming().fill === 'forwards')) {
    const { opacity, transform } = getComputedStyle(el);
    start = { opacity, transform };
  }
  previous?.cancel();
  current.set(el, el.animate([start, to], options));
}

/** Menus and popovers: fade and grow slightly from the trigger. Replaces MUI's Grow. Reduced motion only fades. */
export const PopTransition = forwardRef<unknown, TransitionProps & { children: ReactElement<unknown, any> }>(function PopTransition({ in: open = false, children, onEnter, onEntering, onExited, onEntered, onExit, onExiting, addEndListener, appear, timeout, easing, style, ...rest }, ref) {
  const node = useRef<HTMLElement>(null);
  const childRef = useForkRef(node, (children as unknown as { ref?: Ref<HTMLElement> }).ref, ref);
  const opened = useRef(false);
  const handlers = useRef({ onEnter, onEntering, onExited });
  handlers.current = { onEnter, onEntering, onExited };

  useLayoutEffect(() => {
    const el = node.current;
    if (!el || (!open && !opened.current)) return;
    const away: Keyframe = { opacity: 0, transform: reducedMotion() ? 'none' : 'scale(0.97)' };
    const root = el.closest<HTMLElement>('.MuiModal-root');
    if (open) {
      opened.current = true;
      if (root) root.style.pointerEvents = '';
      handlers.current.onEnter?.(el, true);
      // MUI places the popover here, and points transform-origin at the trigger.
      handlers.current.onEntering?.(el, true);
      animate(el, away, { opacity: 1, transform: 'none' }, { duration: duration.base, easing: easeOut });
      return;
    }
    // It's closed as far as the user is concerned, so the next click belongs to the page.
    if (root) root.style.pointerEvents = 'none';
    animate(el, { opacity: 1, transform: 'none' }, away, { duration: duration.fast, easing: easeOut, fill: 'forwards' });
    const timer = window.setTimeout(() => {
      opened.current = false;
      handlers.current.onExited?.(el);
    }, duration.fast);
    return () => window.clearTimeout(timer);
  }, [open]);

  // The rest is what the focus trap needs (onFocus, tabIndex): without it, closing doesn't return focus to the trigger.
  return cloneElement(children as ReactElement, { ...rest, ref: childRef });
});
