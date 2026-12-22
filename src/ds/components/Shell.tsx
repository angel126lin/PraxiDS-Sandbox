import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import { useState, type ReactNode } from 'react';
import { c, focusRing, fx, r, t } from '../foundations/css';
import { AdvisorIcon, BrandLockup, Icon, type IconName } from '../icons/Icon';
import { AdvisorButton, Button, IconButton } from './Button';
import { Switch } from './Inputs';
import { Avatar, SidebarAccount, SidebarItem, SidebarSubItem } from './Navigation';
import { Menu, MenuItem } from './Overlays';

/* ───────────────────────── App bar ───────────────────────── */

export interface AppBarProps {
  title: ReactNode;
  /** Page: 19.6px title. Session: 16px title followed by actions. */
  type?: 'page' | 'session';
  /** Buttons after the title (Session type). */
  actions?: ReactNode;
  /** Right side; defaults to the Advisor button. */
  end?: ReactNode;
}

/** App bar — the bar across the top of a full-height tool (Library, Triage). Raised, 44px. */
export function AppBar({ title, type = 'page', actions, end = <AdvisorButton /> }: AppBarProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: type === 'page' ? 12 : 8,
        height: 44,
        padding: type === 'page' ? '0 20px 0 28px' : '0 20px',
        backgroundColor: c('bg/surface'),
        boxShadow: fx('Elevation/1 Raised'),
        position: 'relative',
        zIndex: 1,
      }}
    >
      <span style={{ ...t(type === 'page' ? 'Title/App bar' : 'Title/Session'), color: c('text/default') }}>{title}</span>
      {actions}
      <span style={{ flex: 1 }} />
      {end}
    </div>
  );
}

/* ───────────────────────── Sidebar ───────────────────────── */

export interface SidebarDestination {
  id: string;
  label: string;
  icon: IconName | 'advisor';
  /** Sub-list (Repository locations). */
  children?: { id: string; label: string }[];
}

export const defaultDestinations: SidebarDestination[] = [
  { id: 'advisor', label: 'Advisor', icon: 'advisor' },
  { id: 'library', label: 'Library', icon: 'menu_book' },
  { id: 'triage', label: 'Triage', icon: 'move_to_inbox' },
  { id: 'workspaces', label: 'Workspaces', icon: 'folder' },
  {
    id: 'repository',
    label: 'Repository',
    icon: 'gpp_good',
    children: [
      { id: 'repository/overview', label: 'Overview' },
      { id: 'repository/legal', label: 'Legal' },
      { id: 'repository/finance', label: 'Finance' },
    ],
  },
  { id: 'reporting', label: 'Reporting', icon: 'bar_chart' },
];

export interface SidebarProps {
  current: string;
  onNavigate?: (id: string) => void;
  destinations?: SidebarDestination[];
  account: { name: string; organization: string };
  /** Show the Advisor button in the footer (off on the Advisor pages). */
  showAdvisorButton?: boolean;
  onAdvisorClick?: () => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  onNotifications?: () => void;
  onHelp?: () => void;
}

/** Sidebar — the app's only navigation. 184px, white, one line-soft border on the right. */
export function Sidebar({
  current,
  onNavigate,
  destinations = defaultDestinations,
  account,
  showAdvisorButton = false,
  onAdvisorClick,
  collapsed,
  onToggleCollapsed,
  onNotifications,
  onHelp,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);

  if (collapsed) {
    return (
      <nav aria-label="Main" style={{ width: 52, flexShrink: 0, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, padding: '8px 0', backgroundColor: c('bg/surface'), borderRight: `1px solid ${c('line/soft')}` }}>
        <IconButton icon="menu" label="Expand navigation" onClick={onToggleCollapsed} />
        <span style={{ height: 8 }} />
        {destinations.map((d) => (
          <IconButton
            key={d.id}
            icon={d.icon === 'advisor' ? 'advisor' : d.icon}
            label={d.label}
            size="medium"
            iconSize={20}
            active={current === d.id || current.startsWith(`${d.id}/`)}
            onClick={() => onNavigate?.(d.id)}
            sx={d.icon === 'advisor' ? { color: c('ai/default') } : undefined}
          />
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Main" style={{ width: 184, flexShrink: 0, height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: c('bg/surface'), borderRight: `1px solid ${c('line/soft')}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 8px 8px 13px' }}>
        <IconButton icon="menu" label="Collapse navigation" onClick={onToggleCollapsed} />
        <BrandLockup height={20} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '0 10px 0 7px' }}>
        {destinations.map((d) => {
          const isOpen = expanded[d.id] ?? current.startsWith(`${d.id}/`);
          return (
            <div key={d.id} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <SidebarItem
                icon={d.icon === 'advisor' ? <AdvisorIcon size={20} /> : d.icon}
                label={d.label}
                selected={current === d.id}
                expandable={!!d.children}
                expanded={isOpen}
                onExpandClick={() => setExpanded((s) => ({ ...s, [d.id]: !isOpen }))}
                onClick={() => onNavigate?.(d.id)}
              />
              {d.children && isOpen ? (
                <div style={{ display: 'flex', flexDirection: 'column', paddingLeft: 25 }}>
                  {d.children.map((s) => (
                    <SidebarSubItem key={s.id} label={s.label} selected={current === s.id} onClick={() => onNavigate?.(s.id)} />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1 }} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '9px 10px 8px 7px', borderTop: `1px solid ${c('line/soft')}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {showAdvisorButton ? <AdvisorButton onClick={onAdvisorClick} /> : null}
          <span style={{ flex: 1 }} />
          <IconButton icon="notifications" label="Notifications" onClick={onNotifications} />
          <IconButton icon="help" label="Help" onClick={onHelp} />
        </div>
        <SidebarAccount name={account.name} organization={account.organization} onClick={(e) => setAccountAnchor(e.currentTarget)} />
        <Menu anchorEl={accountAnchor} open={!!accountAnchor} onClose={() => setAccountAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
          <li style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px' }}>
            <Avatar initials={account.name.slice(0, 1)} size={32} />
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ ...t('Body/Strong'), color: c('text/default') }}>{account.name}</span>
              <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>{account.organization}</span>
            </span>
          </li>
          <MenuItem icon="settings" onClick={() => setAccountAnchor(null)}>
            Settings
          </MenuItem>
          <MenuItem icon="domain" onClick={() => setAccountAnchor(null)}>
            Switch organization
          </MenuItem>
          <MenuItem icon="arrow_back" onClick={() => setAccountAnchor(null)}>
            Sign out
          </MenuItem>
        </Menu>
      </div>
    </nav>
  );
}

/* ───────────────────────── Composer ───────────────────────── */

export type Effort = 'quick' | 'standard' | 'deep';
const effortLabel: Record<Effort, string> = { quick: 'Quick', standard: 'Standard', deep: 'Deep' };

export interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: (value: string) => void;
  placeholder?: string;
  auto: boolean;
  onAutoChange: (auto: boolean) => void;
  effort: Effort;
  onEffortChange: (e: Effort) => void;
  attachments?: File[];
  onAttach?: (files: File[]) => void;
  onRemoveAttachment?: (index: number) => void;
  /** Disables Send while the Advisor is working. */
  busy?: boolean;
  width?: number | string;
}

/** Composer — the Advisor's input: request text, Attach file, the Auto switch, the effort menu and Send (disabled until there is text). */
export function Composer({
  value,
  onChange,
  onSend,
  placeholder = 'Type request here...',
  auto,
  onAutoChange,
  effort,
  onEffortChange,
  attachments = [],
  onAttach,
  onRemoveAttachment,
  busy,
  width = 712,
}: ComposerProps) {
  const [effortAnchor, setEffortAnchor] = useState<HTMLElement | null>(null);
  const canSend = value.trim().length > 0 && !busy;
  const send = () => canSend && onSend(value.trim());

  return (
    <div
      style={{
        width,
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: '11px 9px 9px',
        borderRadius: r('lg'),
        backgroundColor: c('bg/surface'),
        boxShadow: `inset 0 0 0 1px ${c('line/input')}, ${fx('Elevation/Composer')}`,
      }}
    >
      <InputBase
        multiline
        maxRows={10}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        placeholder={placeholder}
        inputProps={{ 'aria-label': 'Request' }}
        sx={{ ...t('Body/Reading'), color: c('text/default'), px: '4px', py: 0, '& textarea': { p: 0 }, '& textarea::placeholder': { color: c('text/muted'), opacity: 1 } }}
      />

      {attachments.length ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '0 4px' }}>
          {attachments.map((f, i) => (
            <span key={`${f.name}-${i}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 24, padding: '0 2px 0 8px', borderRadius: 4, boxShadow: `inset 0 0 0 1px ${c('line/default')}`, ...t('Small/Label'), color: c('text/secondary') }}>
              <Icon name="description" size={14} />
              {f.name}
              <IconButton icon="close" label={`Remove ${f.name}`} iconSize={14} sx={{ width: 20, height: 20 }} onClick={() => onRemoveAttachment?.(i)} />
            </span>
          ))}
        </div>
      ) : null}

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <ButtonBase
          component="label"
          sx={{
            display: 'inline-flex',
            gap: '6px',
            height: 28,
            px: '10px',
            borderRadius: r('sm'),
            backgroundColor: c('bg/surface'),
            boxShadow: `inset 0 0 0 1px ${c('line/default')}`,
            ...t('Small/Label strong'),
            color: c('text/secondary'),
            cursor: 'pointer',
            '&:hover': { backgroundColor: c('bg/hover') },
            '&:focus-within': focusRing,
          }}
        >
          <Icon name="attach_file" size={18} />
          Attach file
          <input type="file" multiple hidden onChange={(e) => onAttach?.(Array.from(e.target.files ?? []))} />
        </ButtonBase>
        <span style={{ width: 2 }} />
        <Switch checked={auto} onChange={onAutoChange} label="Auto" />
        <span style={{ flex: 1 }} />
        <Button variant="text" size="small" endIcon="arrow_drop_down" aria-haspopup="menu" onClick={(e) => setEffortAnchor(e.currentTarget)}>
          {effortLabel[effort]}
        </Button>
        <Menu anchorEl={effortAnchor} open={!!effortAnchor} onClose={() => setEffortAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
          {(Object.keys(effortLabel) as Effort[]).map((e) => (
            <MenuItem
              key={e}
              selected={e === effort}
              onClick={() => {
                onEffortChange(e);
                setEffortAnchor(null);
              }}
            >
              {effortLabel[e]}
            </MenuItem>
          ))}
        </Menu>
        <IconButton icon="arrow_upward" label="Send" size="medium" disabled={!canSend} onClick={send} />
      </div>
    </div>
  );
}
