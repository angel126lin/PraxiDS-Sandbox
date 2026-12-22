import ButtonBase from '@mui/material/ButtonBase';
import type { ReactNode } from 'react';
import { c, focusRing, r, t } from '../foundations/css';
import type { ColorToken } from '../foundations/tokens';
import { Icon, type IconName } from '../icons/Icon';
import { Button, IconButton } from './Button';
import { Chip } from './Inputs';

/* ───────────────────────── Library/Source card ───────────────────────── */

export type LibrarySource = 'authoritative' | 'interpretive' | 'sec';
const sourceSpec: Record<LibrarySource, { icon: IconName; color: ColorToken; title: string; description: string }> = {
  authoritative: { icon: 'balance', color: 'source/auth', title: 'Authoritative literature', description: 'GAAP codification, ASUs, and EITF issues' },
  interpretive: { icon: 'menu_book', color: 'source/interp', title: 'Interpretive literature', description: 'Big 4 accounting guides and firm publications' },
  sec: { icon: 'account_balance', color: 'source/sec', title: 'SEC filings', description: '10-Ks, 10-Qs, comment letters, and S-1s' },
};

/** Library/Source card — the glyph takes the source's own colour; the card stays neutral. */
export function SourceCard({ source, title, description, onClick }: { source: LibrarySource; title?: string; description?: string; onClick?: () => void }) {
  const s = sourceSpec[source];
  return (
    <ButtonBase
      onClick={onClick}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: '12px',
        p: '20px',
        borderRadius: r('md'),
        backgroundColor: c('bg/surface'),
        boxShadow: `inset 0 0 0 1px ${c('line/input')}`,
        textAlign: 'left',
        width: '100%',
        '&:hover': { boxShadow: `inset 0 0 0 1px ${c('line/strong')}` },
        '&.Mui-focusVisible': focusRing,
      }}
    >
      <Icon name={s.icon} size={26} color={s.color} />
      <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ ...t('Title/Source card'), color: c('text/default') }}>{title ?? s.title}</span>
        <span style={{ ...t('Small/Label'), color: c('text/tertiary') }}>{description ?? s.description}</span>
      </span>
    </ButtonBase>
  );
}

/* ───────────────────────── Triage/Inbox card ───────────────────────── */

export interface InboxCardProps {
  name: string;
  initials: string;
  /** Identity colour from the ref/* palette. */
  identity?: ColorToken;
  kind?: string;
  stages: { label: string; count: number }[];
  onOpen?: () => void;
  onMore?: (anchor: HTMLElement) => void;
}

/** Triage/Inbox card — identity tile, name, and a chip per pipeline stage with its count. */
export function InboxCard({ name, initials, identity = 'ref/1', kind = 'Triage inbox', stages, onOpen, onMore }: InboxCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 8, backgroundColor: c('bg/surface'), boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 40, height: 40, borderRadius: 6, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: `color-mix(in srgb, ${c(identity)} 14%, transparent)`, color: c(identity), ...t('Title/Card') }}>
          {initials}
        </span>
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
          <span style={{ ...t('Title/Subtitle'), color: c('text/default') }}>{name}</span>
          <span style={{ ...t('Body/Default'), color: c('text/secondary') }}>{kind}</span>
        </span>
        <IconButton icon="more_vert" label={`More actions for ${name}`} onClick={(e) => onMore?.(e.currentTarget)} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {stages.map((s) => (
          <Chip key={s.label} label={`${s.label} · ${s.count}`} />
        ))}
      </div>
      <ButtonBase onClick={onOpen} sx={{ alignSelf: 'flex-start', pt: '4px', ...t('Title/Card'), color: c('text/default'), '&:hover': { textDecoration: 'underline' }, '&.Mui-focusVisible': focusRing }}>
        Open triage →
      </ButtonBase>
    </div>
  );
}

/* ───────────────────────── Repository/Location card ───────────────────────── */

export interface LocationCardProps {
  title: string;
  meta: string;
  recent: { name: string; date: string }[];
  views: string[];
  onOpen?: () => void;
  onView?: (view: string) => void;
}

/** Repository/Location card — count, recently updated documents, and saved views. Sits on white, so the card is bg-sunken. */
export function LocationCard({ title, meta, recent, views, onOpen, onView }: LocationCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 8, backgroundColor: c('bg/sunken'), boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ ...t('Title/Card'), color: c('text/default'), flex: 1 }}>{title}</span>
          <Button variant="quiet" size="small" onClick={onOpen}>
            Open
          </Button>
        </div>
        <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>{meta}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>Recently updated</span>
        {recent.map((d) => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ ...t('Body/Strong'), color: c('text/default'), flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</span>
            <span style={{ ...t('Small/Caption'), color: c('text/secondary'), whiteSpace: 'nowrap' }}>{d.date}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>Views</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {views.map((v) => (
            <Chip key={v} label={v} onClick={() => onView?.(v)} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Overview/Entry card ───────────────────────── */

/** Overview/Entry card — one page on a workspace Overview: name and Open, then saved views as chips. */
export function OverviewEntryCard({ name, views, onOpen, onView, children }: { name: string; views: string[]; onOpen?: () => void; onView?: (v: string) => void; children?: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${c('line/soft')}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ ...t('Title/Card'), color: c('text/default'), flex: 1 }}>{name}</span>
        <Button variant="text" size="small" onClick={onOpen}>
          Open
        </Button>
      </div>
      {children}
      <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>Views</span>
      {views.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {views.map((v) => (
            <Chip key={v} label={v} onClick={() => onView?.(v)} />
          ))}
        </div>
      ) : (
        <span style={{ ...t('Body/Default'), color: c('text/tertiary') }}>No views on this page</span>
      )}
    </div>
  );
}
