import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { duration } from '../ds';

/** Where the user last put their chats. New chats open there too. */
export type ChatPosition = 'docked' | 'side';
const KEY = 'praxi.chatPosition';

export function useChatPosition() {
  const [position, setPosition] = useState<ChatPosition>(() => {
    try {
      return localStorage.getItem(KEY) === 'side' ? 'side' : 'docked';
    } catch {
      return 'docked';
    }
  });
  const choose = (next: ChatPosition) => {
    setPosition(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage is blocked: the choice lasts until reload.
    }
  };
  return [position, choose] as const;
}

/**
 * Keeps the docked window above its tab, right edges aligned, inside the page.
 * The window can't be dragged; it follows its tab when the tab is.
 */
export function useAboveTab(chatId: string | null, area: RefObject<HTMLElement>, bar: RefObject<HTMLElement>) {
  const windowRef = useRef<HTMLDivElement>(null);

  const place = () => {
    const el = windowRef.current;
    // In a collapsed ProjectTab the chat's own tab isn't drawn, so the window stays where it was.
    const tab = chatId && bar.current?.querySelector(`[data-chat-id="${CSS.escape(chatId)}"]`);
    if (!el || !area.current || !tab) return;
    const page = area.current.getBoundingClientRect();
    const right = page.right - tab.getBoundingClientRect().right;
    el.style.right = `${Math.max(0, Math.min(right, page.width - el.offsetWidth))}px`;
  };
  const latest = useRef(place);
  latest.current = place;
  const frame = useRef(0);
  const until = useRef(0);

  // Tabs slide into place (duration.move), so keep up for a little longer than that.
  const track = useRef(() => {
    until.current = performance.now() + duration.move + 70;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(function follow() {
      latest.current();
      if (performance.now() < until.current) frame.current = requestAnimationFrame(follow);
    });
  }).current;

  useLayoutEffect(() => {
    place();
    if (chatId) track();
  });

  useLayoutEffect(() => {
    if (!chatId) return;
    const drag = (e: PointerEvent) => e.buttons && track();
    const observer = new ResizeObserver(track);
    if (area.current) observer.observe(area.current);
    window.addEventListener('pointermove', drag);
    window.addEventListener('pointerup', track);
    return () => {
      cancelAnimationFrame(frame.current);
      observer.disconnect();
      window.removeEventListener('pointermove', drag);
      window.removeEventListener('pointerup', track);
    };
  }, [chatId]);

  return windowRef;
}

/** Export as PDF: opens the browser's print dialog, where "Save as PDF" is a choice, with only this chat. */
export function printChat(title: string, messages: { role: 'user' | 'advisor'; text: string }[]) {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0';
  document.body.append(frame);
  const doc = frame.contentDocument!;
  doc.title = title;
  doc.body.style.cssText = 'font:14px/1.5 Inter,sans-serif;margin:40px';
  const add = (tag: string, text: string, style = '') => {
    const el = doc.createElement(tag);
    el.textContent = text;
    el.style.cssText = `white-space:pre-wrap;${style}`;
    doc.body.append(el);
  };
  add('h1', title, 'font-size:20px');
  for (const m of messages) {
    add('h2', m.role === 'user' ? 'You' : 'Advisor', 'font-size:12px;margin:20px 0 4px');
    add('p', m.text, 'margin:0');
  }
  frame.contentWindow!.addEventListener('afterprint', () => frame.remove());
  frame.contentWindow!.print();
}
