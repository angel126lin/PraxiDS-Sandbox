import { useState, type ReactNode } from 'react';
import { Button, ChatBar, ChatBarProjectTab, ChatHistory, ChatTab, barChatIds, c, emptyChatBar, hideChat, minimizeChat, openChat, r, reorderItems, reorderProjectChats, t, toggleProject, type ChatBarState, type ChatSummary } from '../ds';

const MIN = 60_000;
const DAY = 86_400_000;
const projects = [
  { id: 'lease', name: 'Lease review 2026' },
  { id: 'revenue', name: 'Revenue contracts' },
];
type Chat = ChatSummary & { projectId?: string };
const now = Date.now();
const sample: Chat[] = [
  { id: 's1', title: 'Purchase option classification', updatedAt: now - 35 * MIN, projectId: 'lease' },
  { id: 's2', title: 'Discount rate support', updatedAt: now - 36 * MIN, projectId: 'lease' },
  { id: 's3', title: 'Principal or agent', updatedAt: now - 50 * MIN, projectId: 'revenue', unread: true },
  { id: 's4', title: 'Materiality for the quarter', updatedAt: now - 3 * 60 * MIN },
  { id: 's5', title: 'Capitalised software costs', updatedAt: now - 15 * DAY, unread: true },
  { id: 's6', title: 'Segment reporting changes', updatedAt: now - 25 * DAY },
  { id: 's7', title: 'Year-end checklist', updatedAt: now - 130 * DAY },
];
const initial = { ...['s4', 's3', 's2', 's1'].reduce<ChatBarState>((bar, id) => openChat(bar, sample.find((x) => x.id === id)!), emptyChatBar), currentId: 's1', openProjectId: 'lease' };

const Labelled = ({ label, children }: { label: string; children: ReactNode }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, minWidth: 0 }}>
    <span style={{ ...t('Small/Label'), color: c('text/tertiary') }}>{label}</span>
    <div style={{ display: 'flex', alignItems: 'center', height: 34 }}>{children}</div>
  </div>
);

export function ChatTabStates() {
  return (
    <>
      <Labelled label="Default"><ChatTab title="Year-end checklist" /></Labelled>
      <Labelled label="Active"><ChatTab title="Year-end checklist" active /></Labelled>
      <Labelled label="Truncated at 150px"><ChatTab title="Let’s chat about something new" /></Labelled>
      <Labelled label="Show Indicator"><ChatTab title="Let’s chat about something new" unread /></Labelled>
    </>
  );
}

export function ProjectTabStates() {
  return (
    <>
      <Labelled label="Default (collapsed)"><ChatBarProjectTab name="Project Name" count={2} /></Labelled>
      <Labelled label="Collapsed, new reply inside"><ChatBarProjectTab name="Project Name" count={2} unread /></Labelled>
      <Labelled label="Active (expanded)">
        <ChatBarProjectTab name="Project Name" count={2} expanded>
          <ChatTab title="Let’s chat about something new" active />
          <ChatTab title="Chat that is open in project" />
        </ChatBarProjectTab>
      </Labelled>
    </>
  );
}

export const ChatHistorySample = () => (
  <div style={{ width: 384, backgroundColor: c('bg/raised'), borderRadius: r('lg'), boxShadow: `0 0 0 1px ${c('line/default')}` }}>
    <ChatHistory chats={sample} currentId="s1" barIds={['s1', 's2', 's3', 's4']} />
  </div>
);

/** Live bar with sample projects. The home screen has no projects, so this is where ProjectTab can be tried. */
export function ChatBarDemo() {
  const [chats, setChats] = useState(sample);
  const [bar, setBar] = useState<ChatBarState>(initial);
  const [composing, setComposing] = useState(false);
  const open = (chat: Chat) => {
    setComposing(false);
    setBar((b) => openChat(b, chat));
    setChats((all) => all.map((x) => (x.id === chat.id ? { ...x, unread: false } : x)));
  };
  const create = (projectId?: string) => {
    const chat: Chat = { id: Math.random().toString(36).slice(2), title: `Question ${chats.length - sample.length + 1}`, updatedAt: Date.now(), projectId };
    setChats((all) => [chat, ...all]);
    setBar((b) => openChat(b, chat));
    setComposing(false);
  };
  const finishTurn = () => {
    const id = barChatIds(bar.items).find((x) => x !== bar.currentId && !chats.find((y) => y.id === x)?.unread);
    setChats((all) => all.map((x) => (x.id === id ? { ...x, unread: true, updatedAt: Date.now() } : x)));
  };
  const show = (id: string) => (id === bar.currentId ? setBar(minimizeChat) : open(chats.find((x) => x.id === id)!));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="secondary" size="small" onClick={() => create('lease')}>Send a new chat in Lease review 2026</Button>
        <Button variant="secondary" size="small" onClick={() => create('revenue')}>Send a new chat in Revenue contracts</Button>
        <Button variant="secondary" size="small" disabled={!composing} onClick={() => create()}>Send the open New Chat</Button>
        <Button variant="secondary" size="small" onClick={finishTurn}>Finish a turn in a background chat</Button>
      </div>
      <ChatBar
        items={bar.items}
        chats={chats}
        projects={projects}
        currentId={bar.currentId}
        openProjectId={bar.openProjectId}
        onSelect={show}
        onDismiss={(id) => setBar((b) => hideChat(b, id))}
        onNewChat={() => {
          setComposing((x) => !x);
          setBar(minimizeChat);
        }}
        newChatOpen={composing}
        onHistorySelect={(id) => open(chats.find((x) => x.id === id)!)}
        onToggleProject={(id) => setBar((b) => toggleProject(b, id))}
        onReorder={(keys) => setBar((b) => reorderItems(b, keys))}
        onReorderProject={(id, ids) => setBar((b) => reorderProjectChats(b, id, ids))}
      />
    </div>
  );
}
