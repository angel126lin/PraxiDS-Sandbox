import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AdvisorIcon,
  AdvisorMessage,
  Button,
  ChatBar,
  Composer,
  ConversationItem,
  Dialog,
  EmptyState,
  IconButton,
  Input,
  Menu,
  MenuItem,
  Sidebar,
  Tabs,
  UserMessage,
  WorkingMessage,
  c,
  fx,
  hideChat,
  minimizeChat,
  newChatProject,
  barChatIds,
  openChat,
  showChatTab,
  r,
  reorderItems,
  reorderProjectChats,
  t,
  toggleProject,
  type ChatBarState,
  type Effort,
  type SidebarDestination,
} from '../ds';
import { ChatPanel, TAKEOVER_MS, emptyDraft, type ChatDraft, type ChatPanelMotion } from './ChatPanel';
import { printChat, useAboveTab, useChatPosition } from './chatWindow';

/**
 * Home (Figma: Sandbox → Build Pages → Index, 2071:30248), built from Praxi DS components.
 * The inset panel and the chat panel are this screen's own: they aren't on Figma's Components page yet.
 * One sample project shows how project chats sit on the chat bar. A new chat only exists once its first message is sent.
 * Behaviour is local sandbox state: no Advisor backend is connected.
 */

interface Message {
  id: string;
  role: 'user' | 'advisor';
  text: string;
}
interface Conversation {
  id: string;
  title: string;
  group: 'Today' | 'Yesterday' | 'Earlier';
  messages: Message[];
}
/** A chat in the chat panel, reached from the chat bar and Chat history. */
interface Chat {
  id: string;
  title: string;
  updatedAt: number;
  unread?: boolean;
  /** Set when the chat is owned by a project; without it, it's a general chat. */
  projectId?: string;
  messages: Message[];
}

const LIST_WIDTH = 264;
const PANEL_GAP = 12;
const SIDEBAR_WIDTH = 420;
const WINDOW_WIDTH = 400;
/** Narrowest the page may get before the chat panel floats over it instead. */
const MAIN_MIN = 340;
/** Below this, Convert to project shows as an icon. */
const MAIN_COMPACT = 440;

const REPLY_MS = 1200;
const uid = () => Math.random().toString(36).slice(2, 9);
/** Labels follow the Home design; ids are the app's existing destinations. "Sandbox" is sample workspace data. */
const destinations: SidebarDestination[] = [
  { id: 'advisor', label: 'Home', icon: 'lucide/house' },
  { id: 'library', label: 'Library', icon: 'lucide/book-open' },
  { id: 'triage', label: 'Inbox', icon: 'lucide/inbox' },
  {
    id: 'repository',
    label: 'Repository',
    icon: 'lucide/shield-check',
    children: [
      { id: 'repository/overview', label: 'Overview' },
      { id: 'repository/legal', label: 'Legal' },
      { id: 'repository/finance', label: 'Finance' },
    ],
  },
  { id: 'reporting', label: 'Reporting', icon: 'lucide/chart-no-axes-column' },
  { id: 'workspaces/sandbox', label: 'Sandbox', icon: 'lucide/folder', group: 'Your Work' },
];
const SANDBOX_REPLY = 'This is the DS sandbox, so no Advisor is connected. Your message and the composer state (Auto, effort, attachments) are kept locally to test the components.';

const sampleProjects = [
  { id: 'lease', name: 'Lease review 2026' },
  { id: 'revenue', name: 'Revenue contracts' },
];

/** Sample chats, so the bar and Chat history have something to show. */
function sampleChats(): Chat[] {
  const day = 86_400_000;
  const chat = (id: string, title: string, age: number, unread?: boolean, projectId?: string): Chat => ({
    id,
    title,
    updatedAt: Date.now() - age,
    unread,
    projectId,
    messages: [
      { id: `${id}-1`, role: 'user', text: title },
      { id: `${id}-2`, role: 'advisor', text: SANDBOX_REPLY },
    ],
  });
  return [
    chat('p1', 'Purchase option classification', 20 * 60_000, false, 'lease'),
    chat('p2', 'Discount rate for the Austin lease', 2 * 3_600_000, true, 'lease'),
    chat('p3', 'Short-term lease exemption', 16 * day, false, 'lease'),
    chat('s1', 'Let’s chat about something new', 35 * 60_000),
    chat('s2', 'Revenue timing for annual plans', 36 * 60_000, true),
    chat('s3', 'Principal or agent in a resale contract', 3 * 3_600_000),
    chat('s4', 'Capitalised software costs', 15 * day, true),
    chat('s5', 'Segment reporting changes', 15 * day),
    chat('s6', 'Discount rate support', 25 * day),
    chat('s7', 'Year-end checklist', 30 * day),
    chat('s8', 'Materiality for the quarter', 130 * day),
  ];
}
const initialBar: ChatBarState = {
  items: [{ type: 'project', id: 'lease', chatIds: ['p2', 'p1'] }, ...['s3', 's2', 's1'].map((id) => ({ type: 'chat' as const, id }))],
  currentId: null,
  openProjectId: 'lease',
};

const GROUPS: Conversation['group'][] = ['Today', 'Yesterday', 'Earlier'];

export function AdvisorScreen({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [listHidden, setListHidden] = useState(false);
  const [tab, setTab] = useState<'conversations' | 'agents'>('conversations');
  const [query, setQuery] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([
    { id: 'c1', title: 'New conversation', group: 'Yesterday', messages: [] },
  ]);
  const [currentId, setCurrentId] = useState('c1');
  const [draft, setDraft] = useState('');
  const [auto, setAuto] = useState(false);
  const [effort, setEffort] = useState<Effort>('standard');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  // The chat bar decides what is visible; hiding a chat leaves it in `chats`. bar.currentId is the chat in the panel.
  const [chats, setChats] = useState(sampleChats);
  const [bar, setBar] = useState(initialBar);
  const barState = useRef(bar);
  const chatsState = useRef(chats);
  chatsState.current = chats;
  barState.current = bar;
  const [position, setPosition] = useChatPosition();
  const [fullScreen, setFullScreen] = useState(false);
  /** How the chat that is showing arrived, and those it slid over. More than one when New Chat is pressed again mid-slide. */
  const [arrival, setArrival] = useState<{ id: string; motion: ChatPanelMotion } | null>(null);
  const [leavingIds, setLeavingIds] = useState<string[]>([]);
  const [chatMenu, setChatMenu] = useState<HTMLElement | null>(null);
  const [chatDialog, setChatDialog] = useState<{ kind: 'rename' | 'delete' | 'questions' | 'knowledge'; id: string } | null>(null);
  const [chatName, setChatName] = useState('');
  const [drafts, setDrafts] = useState<Record<string, ChatDraft>>({});
  /** The chat New Chat is preparing. It isn't in `chats` or on the bar until it's sent; closed, it keeps what was typed. */
  const [unsent, setUnsent] = useState<{ id: string; open: boolean } | null>(null);
  const [rowWidth, setRowWidth] = useState(0);
  const [rowMenu, setRowMenu] = useState<{ anchor: HTMLElement; id: string } | null>(null);
  const [moreMenu, setMoreMenu] = useState<HTMLElement | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const threadEnd = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);

  const current = conversations.find((x) => x.id === currentId) ?? conversations[0];
  const busy = !!current && busyIds.includes(current.id);
  const hasMessages = !!current && current.messages.length > 0;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations.filter((x) => !q || x.title.toLowerCase().includes(q));
  }, [conversations, query]);

  useEffect(() => { threadEnd.current?.scrollIntoView({ block: 'end' }); }, [current?.messages.length, busy]);

  const composing = !!unsent?.open;
  const shownChat: Chat | undefined = unsent?.open ? { id: unsent.id, title: 'New Chat', updatedAt: 0, messages: [] } : chats.find((x) => x.id === bar.currentId);
  const pageWidth = rowWidth - (listHidden ? 0 : LIST_WIDTH);
  const canPin = pageWidth - PANEL_GAP - SIDEBAR_WIDTH >= MAIN_MIN;
  const panelView = fullScreen ? 'full' : position === 'side' && canPin ? 'side' : 'docked';
  const mainWidth = shownChat && panelView === 'side' ? pageWidth - PANEL_GAP - SIDEBAR_WIDTH : pageWidth;

  useLayoutEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const measure = () => setRowWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { windowRef, hold: holdWindow } = useAboveTab(shownChat && panelView === 'docked' ? shownChat.id : null, composing, rowRef, barRef);
  const leavingChats = leavingIds.flatMap((id) => chats.find((x) => x.id === id && id !== shownChat?.id) ?? []);
  const dialogChat = chats.find((x) => x.id === chatDialog?.id);

  // preventScroll: the chat may still be sliding in from below.
  const focusChat = () => window.setTimeout(() => rowRef.current?.querySelector<HTMLElement>('section[aria-label^="Chat:"]:not([inert]) textarea[aria-label="Request"]')?.focus({ preventScroll: true }));
  const focusTab = (id: string) => window.setTimeout(() => barRef.current?.querySelector<HTMLElement>(`[data-chat-id="${id}"] [data-chat-bar-stop], [data-new-chat]`)?.focus());

  const showChat = (id: string, motion: ChatPanelMotion = panelView === 'docked' ? 'rise' : 'fade') => {
    if (id !== bar.currentId) setArrival({ id, motion });
    setUnsent((x) => x && { ...x, open: false });
    setBar((b) => openChat(b, { id, projectId: chats.find((x) => x.id === id)?.projectId }));
    setChats((all) => all.map((x) => (x.id === id && x.unread ? { ...x, unread: false } : x)));
    focusChat();
  };
  /**
   * Opens an unsent chat where the user keeps their chats; in the sidebar it visibly slides over the chat that was there. Pressed again, it closes.
   * Started inside a project, it has that project picked. If there's one with something in it already, that one comes back.
   */
  const newChat = () => {
    if (composing) return minimize();
    const kept = unsent && drafts[unsent.id];
    const id = kept && (kept.text.trim() || kept.attachments.length) ? unsent.id : uid();
    if (id !== unsent?.id) {
      const projectId = newChatProject(bar, (x) => chats.find((y) => y.id === x)?.projectId);
      setDrafts((all) => ({ ...all, [id]: { ...emptyDraft, projectId } }));
    }
    const slides = !!shownChat && panelView !== 'docked';
    if (slides) {
      setLeavingIds((ids) => [...ids.filter((x) => x !== shownChat.id), shownChat.id]);
      window.setTimeout(() => setLeavingIds((ids) => ids.filter((x) => x !== shownChat.id)), TAKEOVER_MS);
    }
    setArrival({ id, motion: slides ? 'takeover' : panelView === 'docked' ? 'rise' : 'fade' });
    setUnsent({ id, open: true });
    setBar(minimizeChat);
    focusChat();
  };
  /** Puts the open chat away. Focus goes to its tab, or to New Chat for one that hasn't been sent. */
  const minimize = () => {
    if (shownChat) focusTab(shownChat.id);
    setUnsent((x) => x && { ...x, open: false });
    setBar(minimizeChat);
    setFullScreen(false);
  };
  const deleteChat = (id: string) => {
    dismissChat(id);
    setChats((all) => all.filter((x) => x.id !== id));
    setDrafts(({ [id]: _gone, ...rest }) => rest);
    focusTab(id);
  };
  const renameChat = () => {
    setChats((all) => all.map((x) => (x.id === chatDialog?.id ? { ...x, title: chatName.trim() } : x)));
    setChatDialog(null);
  };
  const openChatDialog = (kind: NonNullable<typeof chatDialog>['kind']) => {
    setChatMenu(null);
    if (!shownChat) return;
    setChatName(shownChat.title);
    setChatDialog({ kind, id: shownChat.id });
  };

  // Esc puts the chat away but keeps its tab; it never hides the chat. In full screen it only leaves full screen.
  const onEscape = useRef<(e: KeyboardEvent) => void>(() => {});
  onEscape.current = (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || !shownChat) return;
    // An open menu or dialog takes Esc first, and so does a field elsewhere on the page.
    if (document.querySelector('.MuiModal-root:not(.MuiModal-hidden)')) return;
    const el = document.activeElement;
    if (el?.matches('input, textarea') && !el.closest('section[aria-label^="Chat:"]')) return;
    if (fullScreen) setFullScreen(false);
    else minimize();
  };
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onEscape.current(e);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  /** Hides the chat from the bar and closes its panel. It stays in Chat history, draft included. */
  const dismissChat = (id: string) => {
    if (id === bar.currentId) setFullScreen(false);
    setBar((b) => hideChat(b, id));
  };
  const sendChat = (id: string, text: string) => {
    const add = (message: Message, change?: Partial<Chat>) =>
      setChats((all) => all.map((x) => (x.id === id ? { ...x, ...change, updatedAt: Date.now(), messages: [...x.messages, message] } : x)));
    const message: Message = { id: uid(), role: 'user', text };
    if (unsent?.id === id) {
      // The first message creates the chat: only now does it get a name, a tab, a place in Chat history and, for good, its project.
      const projectId = drafts[id]?.projectId;
      setChats((all) => [{ id, title: text.slice(0, 80), updatedAt: Date.now(), projectId, messages: [message] }, ...all]);
      setBar((b) => openChat(b, { id, projectId }));
      setUnsent(null);
    } else {
      add(message);
    }
    setBusyIds((ids) => [...ids, id]);
    window.setTimeout(() => {
      // The turn is done. If the user has gone elsewhere, flag it, and bring its tab back if it was hidden.
      const away = barState.current.currentId !== id;
      add({ id: uid(), role: 'advisor', text: SANDBOX_REPLY }, { unread: away });
      const chat = chatsState.current.find((x) => x.id === id);
      if (chat && !barChatIds(barState.current.items).includes(id)) {
        holdWindow();
        setBar((b) => showChatTab(b, chat));
      }
      setBusyIds((ids) => ids.filter((x) => x !== id));
    }, REPLY_MS);
  };

  const newConversation = () => {
    const id = uid();
    setConversations((list) => [{ id, title: 'New conversation', group: 'Today', messages: [] }, ...list]);
    setCurrentId(id);
    setDraft('');
    setAttachments([]);
  };

  const send = (id: string, text: string) => {
    setConversations((list) =>
      list.map((x) =>
        x.id === id
          ? { ...x, title: x.messages.length ? x.title : text.slice(0, 48), messages: [...x.messages, { id: uid(), role: 'user', text }] }
          : x,
      ),
    );
    setBusyIds((ids) => [...ids, id]);
    window.setTimeout(() => {
      setConversations((list) =>
        list.map((x) =>
          x.id === id
            ? { ...x, messages: [...x.messages, { id: uid(), role: 'advisor', text: SANDBOX_REPLY }] }
            : x,
        ),
      );
      setBusyIds((ids) => ids.filter((x) => x !== id));
    }, REPLY_MS);
  };

  const composer = (
    <Composer
      value={draft}
      onChange={setDraft}
      onSend={(text) => {
        if (!current) return;
        send(current.id, text);
        setDraft('');
        setAttachments([]);
      }}
      auto={auto}
      onAutoChange={setAuto}
      effort={effort}
      onEffortChange={setEffort}
      attachments={attachments}
      onAttach={(files) => setAttachments((a) => [...a, ...files])}
      onRemoveAttachment={(i) => setAttachments((a) => a.filter((_, j) => j !== i))}
      busy={busy}
    />
  );

  return (
    <div style={{ display: 'flex', height: '100vh', minHeight: 600, backgroundColor: c('bg/app') }}>
      <Sidebar
        current="advisor"
        destinations={destinations}
        onNavigate={onNavigate}
        account={{ name: 'Karl', organization: 'smoke-tests' }}
        collapsed={navCollapsed}
        onToggleCollapsed={() => setNavCollapsed((v) => !v)}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0, height: '100%', padding: '8px 6px 2px 0' }}>
        <div ref={rowRef} style={{ position: 'relative', display: 'flex', gap: PANEL_GAP, flex: 1, minHeight: 0 }}>
          <div style={{ display: shownChat && panelView === 'full' ? 'none' : 'flex', flex: 1, minWidth: 0, backgroundColor: c('bg/surface'), borderRadius: r('lg'), overflow: 'hidden' }}>
            {/* Conversations */}
            {!listHidden ? (
              <section aria-label="Conversations" style={{ width: LIST_WIDTH, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', borderRight: `1px solid ${c('line/default')}` }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', height: 45, padding: '0 6px 0 8px', borderBottom: `1px solid ${c('line/default')}`, flexShrink: 0 }}>
                  <Tabs
                    aria-label="Advisor lists"
                    value={tab}
                    onChange={setTab}
                    tabs={[
                      { value: 'conversations', label: 'Conversations' },
                      { value: 'agents', label: 'Agents' },
                    ]}
                  />
                  <span style={{ flex: 1 }} />
                  <div style={{ paddingBottom: 8 }}>
                    <IconButton icon="keyboard_double_arrow_left" label="Hide conversations" onClick={() => setListHidden(true)} />
                  </div>
                </div>

                {tab === 'conversations' ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 13px 0 12px' }}>
                      <Input inputRef={searchRef} placeholder="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} inputProps={{ 'aria-label': 'Search conversations' }} sx={{ flex: 1, minWidth: 0 }} />
                      <IconButton icon="add" label="New conversation" variant="outlined" size="medium" onClick={newConversation} />
                    </div>
                    <div role="listbox" aria-label="Conversations" style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 7px 8px 6px', overflowY: 'auto' }}>
                      {GROUPS.map((group) => {
                        const items = visible.filter((x) => x.group === group);
                        if (!items.length) return null;
                        return (
                          <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span style={{ ...t('Small/Group label'), color: c('text/secondary'), paddingLeft: 6, marginBottom: 14 }}>{group}</span>
                            {items.map((x) => (
                              <ConversationItem key={x.id} title={x.title} selected={x.id === current?.id} onSelect={() => setCurrentId(x.id)} onMore={(anchor) => setRowMenu({ anchor, id: x.id })} />
                            ))}
                          </div>
                        );
                      })}
                      {!visible.length ? <span style={{ ...t('Body/Default'), color: c('text/tertiary'), padding: '8px 6px' }}>No conversations match “{query}”.</span> : null}
                    </div>
                  </>
                ) : (
                  <EmptyState icon="smart_toy" title="No agents yet" description="Agents run a request on a schedule and report back here." />
                )}
              </section>
            ) : null}

            {/* Main */}
            <main style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0, height: '100%' }}>
              <header style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 24px 16px 26px', flexShrink: 0 }}>
                {listHidden ? <IconButton icon="keyboard_double_arrow_right" label="Show conversations" onClick={() => setListHidden(false)} /> : null}
                <AdvisorIcon size={28} />
                <h1 style={{ ...t('Title/Page'), color: c('ai/default'), margin: 0 }}>Advisor</h1>
                <span style={{ flex: 1 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  {mainWidth < MAIN_COMPACT ? (
                    <IconButton icon="drive_file_move" label="Convert to project" disabled={!hasMessages} onClick={() => setConvertOpen(true)} />
                  ) : (
                    <Button size="small" startIcon="drive_file_move" disabled={!hasMessages} onClick={() => setConvertOpen(true)}>
                      Convert to project
                    </Button>
                  )}
                  <span style={{ width: 4 }} />
                  <IconButton icon="picture_as_pdf" label="Export PDF" onClick={() => window.print()} />
                  <IconButton icon="fact_check" label="Review" disabled={!hasMessages} />
                  <IconButton icon="more_vert" label="More" onClick={(e) => setMoreMenu(e.currentTarget)} />
                </div>
              </header>

              {current && hasMessages ? (
                <>
                  <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '0 16px' }}>
                    <div style={{ maxWidth: 712, margin: '0 auto', padding: '16px 0 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                      {current.messages.map((m) => (m.role === 'user' ? <UserMessage key={m.id}>{m.text}</UserMessage> : <AdvisorMessage key={m.id} onCopy={() => navigator.clipboard?.writeText(m.text)}>{m.text}</AdvisorMessage>))}
                      {busy ? <WorkingMessage /> : null}
                      <div ref={threadEnd} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '0 clamp(16px, 100% - 538px, 50px) 24px' }}>{composer}</div>
                </>
              ) : (
                <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, padding: '0 clamp(16px, 100% - 538px, 50px) 32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AdvisorIcon size={30} />
                    <span style={{ ...t('Title/Greeting'), color: c('ai/text') }}>What can I help you with today?</span>
                  </div>
                  {composer}
                </div>
              )}
            </main>
          </div>

          {shownChat ? (
            <div
              ref={windowRef}
              style={{
                overflow: 'clip',
                borderRadius: r('lg'),
                ...(panelView === 'docked'
                  ? { position: 'absolute', right: 0, bottom: 6, zIndex: 2, width: WINDOW_WIDTH, maxWidth: '100%', height: 'min(640px, 100% - 14px)', boxShadow: `${fx('Elevation/2 Menu')}, 0 0 0 1px ${c('line/default')}` }
                  : { position: 'relative', right: undefined, flexShrink: 0, ...(panelView === 'side' ? { width: SIDEBAR_WIDTH } : { flex: 1, minWidth: 0 }) }),
              }}
            >
              {[...leavingChats, shownChat].map((chat) => (
                <ChatPanel
                  key={chat.id}
                  title={chat.title}
                  messages={chat.messages}
                  busy={busyIds.includes(chat.id)}
                  draft={drafts[chat.id] ?? emptyDraft}
                  onDraftChange={(d) => setDrafts((all) => ({ ...all, [chat.id]: d }))}
                  onSend={(text) => {
                    sendChat(chat.id, text);
                    setDrafts((all) => ({ ...all, [chat.id]: { ...(all[chat.id] ?? emptyDraft), text: '', attachments: [], projectId: undefined } }));
                  }}
                  projects={sampleProjects}
                  projectId={chat.projectId}
                  view={panelView}
                  motion={chat.id !== shownChat.id ? 'leave' : arrival?.id === chat.id ? arrival.motion : undefined}
                  canPin={canPin}
                  onSwitchView={() => {
                    if (fullScreen) setFullScreen(false);
                    else setPosition(panelView === 'docked' ? 'side' : 'docked');
                    focusChat();
                  }}
                  onMore={setChatMenu}
                  moreOpen={!!chatMenu}
                  onClose={minimize}
                />
              ))}
            </div>
          ) : null}
        </div>

        <footer ref={barRef}>
          <ChatBar
            items={bar.items}
            chats={chats}
            projects={sampleProjects}
            openProjectId={bar.openProjectId}
            currentId={bar.currentId}
            onSelect={(id) => (id === bar.currentId ? minimize() : showChat(id))}
            onDismiss={dismissChat}
            onNewChat={newChat}
            newChatOpen={composing}
            onHistorySelect={(id) => showChat(id)}
            onToggleProject={(id) => setBar((b) => toggleProject(b, id))}
            onReorder={(keys) => setBar((b) => reorderItems(b, keys))}
            onReorderProject={(id, ids) => setBar((b) => reorderProjectChats(b, id, ids))}
          />
        </footer>
      </div>

      {/* Chat menu & dialogs */}
      <Menu anchorEl={chatMenu} open={!!chatMenu && !!shownChat} onClose={() => setChatMenu(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {/* An unsent chat has nothing to rename, log, export or delete yet. */}
        <MenuItem icon="edit" disabled={composing} onClick={() => openChatDialog('rename')}>Rename Chat</MenuItem>
        <MenuItem
          icon={fullScreen ? 'close_fullscreen' : 'open_in_full'}
          onClick={() => {
            setChatMenu(null);
            setFullScreen((v) => !v);
          }}
        >
          {fullScreen ? 'Exit Fullscreen' : 'Fullscreen View'}
        </MenuItem>
        <MenuItem icon="fact_check" disabled={composing} onClick={() => openChatDialog('questions')}>Question Log</MenuItem>
        <MenuItem
          icon="picture_as_pdf"
          disabled={!shownChat?.messages.length}
          onClick={() => {
            setChatMenu(null);
            if (shownChat) printChat(shownChat.title, shownChat.messages);
          }}
        >
          Export as PDF
        </MenuItem>
        <MenuItem icon="menu_book" disabled={composing} onClick={() => openChatDialog('knowledge')}>Conversation Knowledge</MenuItem>
        <MenuItem icon="delete" danger disabled={composing} onClick={() => openChatDialog('delete')}>Delete Chat</MenuItem>
      </Menu>

      <Dialog
        open={chatDialog?.kind === 'rename'}
        onClose={() => setChatDialog(null)}
        title="Rename chat"
        footer={{ onCancel: () => setChatDialog(null), primary: { label: 'Save', disabled: !chatName.trim(), onClick: () => renameChat() } }}
      >
        <Input icon={null} autoFocus fullWidth value={chatName} onChange={(e) => setChatName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && chatName.trim() && renameChat()} inputProps={{ 'aria-label': 'Chat name' }} />
      </Dialog>

      <Dialog
        open={chatDialog?.kind === 'delete'}
        onClose={() => setChatDialog(null)}
        title="Delete this chat?"
        footer={{
          onCancel: () => setChatDialog(null),
          primary: {
            label: 'Delete chat',
            variant: 'danger',
            onClick: () => {
              if (chatDialog) deleteChat(chatDialog.id);
              setChatDialog(null);
            },
          },
        }}
      >
        “{dialogChat?.title}” will be removed from the chat bar and Chat history. You can’t undo this.
      </Dialog>

      {/* Question Log and Conversation Knowledge aren't designed yet: these show what the sandbox has. */}
      <Dialog open={chatDialog?.kind === 'questions'} onClose={() => setChatDialog(null)} title="Question log" subtitle="What you asked in this chat.">
        <ol style={{ margin: '0 0 12px', paddingLeft: 20 }}>
          {dialogChat?.messages.filter((m) => m.role === 'user').map((m) => <li key={m.id} style={{ marginBottom: 6 }}>{m.text}</li>)}
        </ol>
        {dialogChat?.messages.length ? null : <p style={{ margin: '0 0 12px', color: c('text/tertiary') }}>No questions yet.</p>}
      </Dialog>
      <Dialog open={chatDialog?.kind === 'knowledge'} onClose={() => setChatDialog(null)} title="Conversation knowledge" subtitle="What the Advisor can use in this chat.">
        <p style={{ margin: '0 0 12px' }}>Project: {sampleProjects.find((x) => x.id === dialogChat?.projectId)?.name ?? 'None'}</p>
        <p style={{ margin: '0 0 12px' }}>Attached files: {drafts[chatDialog?.id ?? '']?.attachments.map((x) => x.name).join(', ') || 'None'}</p>
      </Dialog>

      {/* Menus & dialogs */}
      <Menu anchorEl={rowMenu?.anchor} open={!!rowMenu} onClose={() => setRowMenu(null)}>
        <MenuItem
          icon="edit"
          onClick={() => {
            const x = conversations.find((y) => y.id === rowMenu?.id);
            if (x) setRenaming({ id: x.id, title: x.title });
            setRowMenu(null);
          }}
        >
          Rename
        </MenuItem>
        <MenuItem
          icon="delete"
          danger
          onClick={() => {
            const id = rowMenu?.id;
            setRowMenu(null);
            setConversations((list) => {
              const next = list.filter((x) => x.id !== id);
              if (!next.length) next.push({ id: uid(), title: 'New conversation', group: 'Today', messages: [] });
              if (id === currentId) setCurrentId(next[0].id);
              return next;
            });
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Menu anchorEl={moreMenu} open={!!moreMenu} onClose={() => setMoreMenu(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <MenuItem icon="add" onClick={() => (newConversation(), setMoreMenu(null))}>
          New conversation
        </MenuItem>
        <MenuItem icon="content_copy" disabled={!hasMessages} onClick={() => setMoreMenu(null)}>
          Copy conversation
        </MenuItem>
      </Menu>

      <Dialog
        open={!!renaming}
        onClose={() => setRenaming(null)}
        title="Rename conversation"
        footer={{
          onCancel: () => setRenaming(null),
          primary: {
            label: 'Save',
            disabled: !renaming?.title.trim(),
            onClick: () => {
              setConversations((list) => list.map((x) => (x.id === renaming?.id ? { ...x, title: renaming.title.trim() } : x)));
              setRenaming(null);
            },
          },
        }}
      >
        <Input icon={null} autoFocus fullWidth value={renaming?.title ?? ''} onChange={(e) => setRenaming((x) => (x ? { ...x, title: e.target.value } : x))} inputProps={{ 'aria-label': 'Conversation name' }} />
      </Dialog>

      <Dialog
        open={convertOpen}
        onClose={() => setConvertOpen(false)}
        title="Convert to project"
        subtitle="Start a project from this conversation."
        footer={{ onCancel: () => setConvertOpen(false), primary: { label: 'Convert', onClick: () => setConvertOpen(false) } }}
      >
        <span style={{ ...t('Body/Default'), color: c('text/secondary') }}>The conversation and its sources become the project’s first workpaper. (Sandbox: nothing is created.)</span>
      </Dialog>
    </div>
  );
}
