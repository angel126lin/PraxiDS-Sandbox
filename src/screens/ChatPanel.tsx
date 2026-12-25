import { keyframes, styled } from '@mui/material/styles';
import { useLayoutEffect, useRef } from 'react';
import { animate, duration, easeOut, reducedMotion, AdvisorMessage, AdvisorPanelHeader, Composer, ComposerGroup, UserMessage, WorkflowsCard, WorkingMessage, c, r, type Effort } from '../ds';

/** Chat window (Figma: Project/Advisor panel, 158:688). The screen places it; this is what's inside. */

/** docked = window over the page, above its tab; side = pinned beside the page; full = in place of the page. */
export type ChatPanelView = 'docked' | 'side' | 'full';

/**
 * How a chat arrives.
 * rise: a window opening above its tab. fade: another chat in the same place.
 * takeover: a new chat sliding up over the one that was there, which recedes (leave).
 */
export type ChatPanelMotion = 'rise' | 'fade' | 'takeover' | 'leave';
export const TAKEOVER_MS = duration.panel;

export interface ChatDraft {
  text: string;
  auto: boolean;
  effort: Effort;
  attachments: File[];
  /** Picked for a new chat. Only takes effect when the first message is sent. */
  projectId?: string;
}
export const emptyDraft: ChatDraft = { text: '', auto: false, effort: 'standard', attachments: [] };

const glow = keyframes`0%, 40% { box-shadow: 0 0 0 2px ${c('ai/default')}; } 100% { box-shadow: 0 0 0 2px transparent; }`;

const rest: Keyframe = { opacity: 1, transform: 'none' };
const arrivals: Record<Exclude<ChatPanelMotion, 'leave'>, { from: Keyframe; duration: number; easing: string }> = {
  rise: { from: { opacity: 0, transform: 'translateY(12px)' }, duration: duration.base, easing: easeOut },
  fade: { from: { opacity: 0, transform: 'none' }, duration: duration.fast, easing: easeOut },
  takeover: { from: { opacity: 1, transform: 'translateY(100%)' }, duration: TAKEOVER_MS, easing: easeOut },
};

/** Not CSS keyframes: those restart when a chat is replaced while it's still sliding in. */
function play(el: HTMLElement, motion: ChatPanelMotion) {
  if (motion === 'leave') {
    if (!reducedMotion()) animate(el, rest, { opacity: 0.35, transform: 'scale(0.95)' }, { duration: TAKEOVER_MS, easing: easeOut, fill: 'forwards' });
  } else if (reducedMotion()) {
    animate(el, { opacity: 0, transform: 'none' }, rest, { duration: duration.base, easing: easeOut });
  } else {
    const { from, ...timing } = arrivals[motion];
    animate(el, from, rest, timing);
  }
}

const Root = styled('section', { shouldForwardProp: (p) => p !== 'motion' })<{ motion?: ChatPanelMotion }>(({ motion }) => ({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  backgroundColor: c('bg/surface'),
  borderRadius: r('lg'),
  overflow: 'hidden',
  '& .composer': { borderRadius: r('lg') },
  ...(motion === 'takeover' && {
    // Once it lands, the ring shows where to type.
    '& .composer': { borderRadius: r('lg'), animation: `${glow} 1100ms ease-out ${TAKEOVER_MS - 120}ms backwards` },
  }),
}));

export interface ChatPanelProps {
  title: string;
  messages: { id: string; role: 'user' | 'advisor'; text: string }[];
  busy: boolean;
  draft: ChatDraft;
  onDraftChange: (draft: ChatDraft) => void;
  onSend: (text: string) => void;
  projects: { id: string; name: string }[];
  /** The project the chat belongs to, once it has started. */
  projectId?: string;
  view: ChatPanelView;
  motion?: ChatPanelMotion;
  /** False when the page is too narrow to hold the chat beside it. */
  canPin: boolean;
  onSwitchView: () => void;
  onMore: (anchor: HTMLElement) => void;
  moreOpen: boolean;
  /** Hides the chat from the bar. */
  onClose: () => void;
}

export function ChatPanel({ title, messages, busy, draft, onDraftChange, onSend, projects, projectId, view, motion, canPin, onSwitchView, onMore, moreOpen, onClose }: ChatPanelProps) {
  const thread = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (root.current && motion) play(root.current, motion);
  }, [motion]);
  const set = (patch: Partial<ChatDraft>) => onDraftChange({ ...draft, ...patch });
  const column = { width: '100%', maxWidth: view === 'full' ? 744 : undefined, margin: '0 auto' };
  const leaving = motion === 'leave';

  // Not scrollIntoView: that would also scroll the frame this slides in.
  useLayoutEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [messages.length, busy]);

  return (
    // The leaving copy is only there to be seen.
    <Root ref={root} motion={motion} aria-label={`Chat: ${title}`} aria-hidden={leaving || undefined} {...(leaving ? ({ inert: '' } as object) : {})}>
      <AdvisorPanelHeader title={title} project={projects.find((x) => x.id === projectId)?.name} view={view} onMore={onMore} moreOpen={moreOpen} onSwitchView={onSwitchView} switchDisabled={view === 'docked' && !canPin} onClose={onClose} />

      <div ref={thread} style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', padding: '12px 16px' }}>
        <div style={{ ...column, marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {messages.length ? null : <WorkflowsCard onRun={() => onSend('Run workflow')} />}
          {messages.map((m) => (m.role === 'user' ? <UserMessage key={m.id}>{m.text}</UserMessage> : <AdvisorMessage key={m.id} onCopy={() => navigator.clipboard?.writeText(m.text)}>{m.text}</AdvisorMessage>))}
          {busy ? <WorkingMessage /> : null}
        </div>
      </div>

      <div style={column}>
        {/* A project can only be picked before the first message. After that it's permanent, and in the header. */}
        <ComposerGroup projects={projects} projectId={draft.projectId} onProjectChange={projectId || messages.length ? undefined : (id) => set({ projectId: id })}>
          <div className="composer">
            <Composer
              width="100%"
              value={draft.text}
              onChange={(text) => set({ text })}
              onSend={onSend}
              auto={draft.auto}
              onAutoChange={(auto) => set({ auto })}
              effort={draft.effort}
              onEffortChange={(effort) => set({ effort })}
              attachments={draft.attachments}
              onAttach={(files) => set({ attachments: [...draft.attachments, ...files] })}
              onRemoveAttachment={(i) => set({ attachments: draft.attachments.filter((_, j) => j !== i) })}
              busy={busy}
            />
          </div>
        </ComposerGroup>
      </div>
    </Root>
  );
}
