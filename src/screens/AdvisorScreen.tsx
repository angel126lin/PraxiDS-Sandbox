import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvisorIcon,
  AdvisorMessage,
  Button,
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
  t,
  type Effort,
} from '../ds';

/**
 * Screens → Advisor (Figma node 15:61), built only from Praxi DS components.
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

const uid = () => Math.random().toString(36).slice(2, 9);
const GROUPS: Conversation['group'][] = ['Today', 'Yesterday', 'Earlier'];

export function AdvisorScreen({ onNavigate }: { onNavigate?: (id: string) => void }) {
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [listHidden, setListHidden] = useState(false);
  const [tab, setTab] = useState<'conversations' | 'agents'>('conversations');
  const [query, setQuery] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([{ id: 'c1', title: 'New conversation', group: 'Yesterday', messages: [] }]);
  const [currentId, setCurrentId] = useState('c1');
  const [draft, setDraft] = useState('');
  const [auto, setAuto] = useState(false);
  const [effort, setEffort] = useState<Effort>('standard');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [rowMenu, setRowMenu] = useState<{ anchor: HTMLElement; id: string } | null>(null);
  const [moreMenu, setMoreMenu] = useState<HTMLElement | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const threadEnd = useRef<HTMLDivElement>(null);

  const current = conversations.find((x) => x.id === currentId) ?? conversations[0];
  const hasMessages = !!current && current.messages.length > 0;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations.filter((x) => !q || x.title.toLowerCase().includes(q));
  }, [conversations, query]);

  useEffect(() => { threadEnd.current?.scrollIntoView({ block: 'end' }); }, [current?.messages.length, busy]);

  const newConversation = () => {
    const id = uid();
    setConversations((list) => [{ id, title: 'New conversation', group: 'Today', messages: [] }, ...list]);
    setCurrentId(id);
    setDraft('');
    setAttachments([]);
  };

  const send = (text: string) => {
    if (!current) return;
    const id = current.id;
    setConversations((list) =>
      list.map((x) =>
        x.id === id
          ? { ...x, title: x.messages.length ? x.title : text.slice(0, 48), messages: [...x.messages, { id: uid(), role: 'user', text }] }
          : x,
      ),
    );
    setDraft('');
    setAttachments([]);
    setBusy(true);
    window.setTimeout(() => {
      setConversations((list) =>
        list.map((x) =>
          x.id === id
            ? { ...x, messages: [...x.messages, { id: uid(), role: 'advisor', text: 'This is the DS sandbox, so no Advisor is connected. Your message and the composer state (Auto, effort, attachments) are kept locally to test the components.' }] }
            : x,
        ),
      );
      setBusy(false);
    }, 1200);
  };

  const composer = (
    <Composer
      value={draft}
      onChange={setDraft}
      onSend={send}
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
        onNavigate={onNavigate}
        account={{ name: 'Karl', organization: 'smoke-tests' }}
        collapsed={navCollapsed}
        onToggleCollapsed={() => setNavCollapsed((v) => !v)}
      />

      <div style={{ display: 'flex', flex: 1, minWidth: 0, height: '100%', backgroundColor: c('bg/surface') }}>
        {/* Conversations */}
        {!listHidden ? (
          <section aria-label="Conversations" style={{ width: 264, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', borderRight: `1px solid ${c('line/default')}` }}>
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
                  <Input placeholder="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} inputProps={{ 'aria-label': 'Search conversations' }} sx={{ flex: 1, minWidth: 0 }} />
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
              <Button size="small" startIcon="drive_file_move" disabled={!hasMessages} onClick={() => setConvertOpen(true)}>
                Convert to project
              </Button>
              <span style={{ width: 4 }} />
              <IconButton icon="picture_as_pdf" label="Export PDF" onClick={() => window.print()} />
              <IconButton icon="fact_check" label="Review" disabled={!hasMessages} />
              <IconButton icon="more_vert" label="More" onClick={(e) => setMoreMenu(e.currentTarget)} />
            </div>
          </header>

          {hasMessages ? (
            <>
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
                <div style={{ maxWidth: 712, margin: '0 auto', padding: '16px 0 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {current.messages.map((m) => (m.role === 'user' ? <UserMessage key={m.id}>{m.text}</UserMessage> : <AdvisorMessage key={m.id} onCopy={() => navigator.clipboard?.writeText(m.text)}>{m.text}</AdvisorMessage>))}
                  {busy ? <WorkingMessage /> : null}
                  <div ref={threadEnd} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', padding: '0 24px 24px' }}>{composer}</div>
            </>
          ) : (
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40, padding: '0 24px 32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AdvisorIcon size={30} />
                <span style={{ ...t('Title/Greeting'), color: c('ai/text') }}>What can I help you with today?</span>
              </div>
              {composer}
            </div>
          )}
        </main>
      </div>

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
        <Input icon={null} autoFocus fullWidth value={renaming?.title ?? ''} onChange={(e) => setRenaming((r) => (r ? { ...r, title: e.target.value } : r))} inputProps={{ 'aria-label': 'Conversation name' }} />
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
