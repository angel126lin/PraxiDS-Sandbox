import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import { styled } from '@mui/material/styles';
import { Fragment, useRef, useState, type ReactNode } from 'react';
import { c, focusRing, fx, r, state, t } from '../foundations/css';
import { AdvisorIcon, BrandLockup, Icon, LucideIcon, type IconName } from '../icons/Icon';
import { AdvisorButton, Button, IconButton } from './Button';
import { Switch } from './Inputs';
import { Avatar, SidebarAccount, SidebarCollapse, SidebarItem, SidebarSubItem, type SidebarIcon } from './Navigation';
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
  icon: SidebarIcon | 'advisor';
  /** Heading of the group this belongs to. Neighbours with the same group sit together; leave it out for no heading. */
  group?: string;
  /** Sub-list (Repository locations). */
  children?: { id: string; label: string }[];
}

export const defaultDestinations: SidebarDestination[] = [
  { id: 'advisor', label: 'Advisor', icon: 'advisor' },
  { id: 'library', label: 'Library', icon: 'lucide/book-open' },
  { id: 'triage', label: 'Triage', icon: 'lucide/inbox' },
  { id: 'workspaces', label: 'Workspaces', icon: 'lucide/folder' },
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

/** Runs of neighbouring destinations that share a group. */
function groupDestinations(destinations: SidebarDestination[]) {
  const groups: { label?: string; items: SidebarDestination[] }[] = [];
  for (const d of destinations) {
    const last = groups[groups.length - 1];
    if (last && last.label === d.group) last.items.push(d);
    else groups.push({ label: d.group, items: [d] });
  }
  return groups;
}

/** Sidebar — the app's only navigation. 210px, or 44px collapsed to icons. Fills its container's height and shows its background. */
export function Sidebar({
  current,
  onNavigate,
  destinations = defaultDestinations,
  account,
  showAdvisorButton = false,
  onAdvisorClick,
  collapsed = false,
  onToggleCollapsed,
  onNotifications,
  onHelp,
}: SidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const closeAccount = () => setAccountAnchor(null);

  return (
    <nav
      aria-label="Main"
      style={{ width: collapsed ? 44 : 210, flexShrink: 0, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxSizing: 'border-box', padding: collapsed ? '6px 0' : '6px 6px 0' }}
    >
      {/* Collapsed, the 6px side inset sits on each part instead, so the scroll area doesn't clip focus rings. */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', flexShrink: 0, height: 46, padding: collapsed ? '8px 6px' : '8px 8px 8px 14px' }}>
        {collapsed ? null : <BrandLockup height={14} />}
        <SidebarCollapse key="collapse" inHeader collapsed={collapsed} onClick={onToggleCollapsed} />
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden' }}>
        {groupDestinations(destinations).map((g, i) => (
          <div
            key={`${g.label ?? ''}-${i}`}
            role={g.label ? 'group' : undefined}
            aria-label={g.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              ...(collapsed ? { margin: '0 6px', padding: '8px 0 20px', borderTop: `1px solid ${state.line}` } : { padding: '2px 6px 20px' }),
            }}
          >
            {g.label && !collapsed ? (
              <span aria-hidden title={g.label} style={{ ...t('Small/Chip'), color: c('text/faint'), padding: '10px 8px 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {g.label}
              </span>
            ) : null}
            {g.items.map((d) => {
              const childIsCurrent = current.startsWith(`${d.id}/`);
              const isOpen = !collapsed && !!d.children && (expanded[d.id] ?? childIsCurrent);
              return (
                <Fragment key={d.id}>
                  <SidebarItem
                    icon={d.icon === 'advisor' ? <AdvisorIcon size={16} /> : d.icon}
                    label={d.label}
                    iconOnly={collapsed}
                    // With its sub-list out of sight, the parent marks where you are.
                    selected={current === d.id || (childIsCurrent && !isOpen)}
                    expandable={!!d.children}
                    expanded={isOpen}
                    onExpandClick={() => setExpanded((s) => ({ ...s, [d.id]: !isOpen }))}
                    onClick={() => onNavigate?.(d.id)}
                  />
                  {d.children && isOpen ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 0 2px 25px' }}>
                      {d.children.map((s) => (
                        <SidebarSubItem key={s.id} label={s.label} selected={current === s.id} onClick={() => onNavigate?.(s.id)} />
                      ))}
                    </div>
                  ) : null}
                </Fragment>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flexShrink: 0, padding: collapsed ? '9px 6px 8px' : '9px 10px 8px 7px' }}>
        {showAdvisorButton && !collapsed ? (
          <div style={{ display: 'flex' }}>
            <AdvisorButton onClick={onAdvisorClick} />
          </div>
        ) : null}
        <SidebarAccount
          compact={collapsed}
          name={account.name}
          organization={account.organization}
          onNotifications={onNotifications}
          aria-expanded={!!accountAnchor}
          onClick={(e) => setAccountAnchor(e.currentTarget)}
        />
        <Menu anchorEl={accountAnchor} open={!!accountAnchor} onClose={closeAccount} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
          <li style={{ listStyle: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px' }}>
            <Avatar initials={account.name.slice(0, 1)} size={32} />
            <span style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ ...t('Body/Strong'), color: c('text/default') }}>{account.name}</span>
              <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>{account.organization}</span>
            </span>
          </li>
          <MenuItem icon="settings" onClick={closeAccount}>
            Settings
          </MenuItem>
          <MenuItem icon="domain" onClick={closeAccount}>
            Switch organization
          </MenuItem>
          {/* The footer no longer has room for Help, so it lives here. */}
          <MenuItem
            icon="help"
            onClick={() => {
              closeAccount();
              onHelp?.();
            }}
          >
            Help
          </MenuItem>
          <MenuItem icon="arrow_back" onClick={closeAccount}>
            Sign out
          </MenuItem>
        </Menu>
      </div>
    </nav>
  );
}

/* ───────────────────────── Composer ───────────────────────── */

export type Effort = 'quick' | 'standard' | 'detailed';
const efforts: Record<Effort, { label: string; icon: IconName; description: string }> = {
  quick: { label: 'Quick', icon: 'rocket_launch', description: 'Fastest responses with lighter models.' },
  standard: { label: 'Standard', icon: 'sms', description: 'Balanced speed and depth. The most capable models handle drafting.' },
  detailed: { label: 'Detailed', icon: 'biotech', description: 'Deepest reasoning with the most capable models throughout.' },
};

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
  const fileInput = useRef<HTMLInputElement>(null);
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
        padding: '9px 7px 5px',
        borderRadius: r('lg'),
        backgroundColor: c('bg/surface'),
        boxShadow: `inset 0 0 0 1px ${c('line/soft')}, ${fx('Elevation/Composer')}`,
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
        sx={{ ...t('Body/Reading'), color: c('text/default'), px: '4px', py: 0, '& textarea': { p: 0 }, '& textarea::placeholder': { color: c('text/faint'), opacity: 1 } }}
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
        <IconButton icon={<LucideIcon name="paperclip" />} label="Attach file" size="medium" onClick={() => fileInput.current?.click()} />
        <input
          ref={fileInput}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            onAttach?.(Array.from(e.target.files ?? []));
            // Lets the same file be picked again after it was removed.
            e.target.value = '';
          }}
        />
        <Switch checked={auto} onChange={onAutoChange} label="Auto" />
        <span style={{ flex: 1 }} />
        <Button variant="text" size="small" endIcon="arrow_drop_down" aria-haspopup="menu" aria-expanded={!!effortAnchor} aria-label={`Effort: ${efforts[effort].label}`} onClick={(e) => setEffortAnchor(e.currentTarget)}>
          {efforts[effort].label}
        </Button>
        {/* Opens upward: the composer sits at the bottom of a chat. */}
        <Menu
          anchorEl={effortAnchor}
          open={!!effortAnchor}
          onClose={() => setEffortAnchor(null)}
          anchorOrigin={{ vertical: -4, horizontal: 'right' }}
          transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          PaperProps={{ sx: { width: 240, mt: 0 } }}
        >
          {(Object.keys(efforts) as Effort[]).map((e) => (
            <MenuItem
              key={e}
              icon={efforts[e].icon}
              selected={e === effort}
              description={efforts[e].description}
              sx={{ gap: '14px', padding: '8px 12px', whiteSpace: 'normal' }}
              onClick={() => {
                onEffortChange(e);
                setEffortAnchor(null);
              }}
            >
              {efforts[e].label}
            </MenuItem>
          ))}
        </Menu>
        <IconButton icon={<LucideIcon name="arrow-up" />} label="Send" size="medium" disabled={!canSend} onClick={send} />
      </div>
    </div>
  );
}

/* ───────────────────────── Composer group ───────────────────────── */

export interface ComposerGroupProps {
  /** The Composer, at width 100%. */
  children: ReactNode;
  projects?: { id: string; name: string }[];
  /** The project picked for a chat that hasn't started yet. */
  projectId?: string;
  /** Shows the project row, for a chat with no messages yet. Leave it out once the chat has started: its project is then permanent and shown in the header. */
  onProjectChange?: (id: string | undefined) => void;
}

/** ComposerCTA (Figma 2078:33289) — the 24px button under the composer. */
const ComposerCTA = styled(ButtonBase)({
  height: 24,
  minWidth: 0,
  gap: 6,
  padding: 4,
  borderRadius: r('sm'),
  ...t('Small/Chip'),
  color: c('text/muted'),
  '&:hover, &[aria-expanded=true]': { backgroundColor: state.hover },
  '&.Mui-focusVisible': focusRing,
});

/** Composer group (Figma 2078:32610) — the Composer, and until the first message, the project the chat will start in. */
export function ComposerGroup({ children, projects = [], projectId, onProjectChange }: ComposerGroupProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const project = onProjectChange && projects.find((x) => x.id === projectId);
  return (
    <div style={{ padding: '0 6px 6px', flexShrink: 0 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 4, borderRadius: 10, backgroundImage: project ? `linear-gradient(${c('bg/raised')}, ${c('bg/selected')})` : undefined }}>
        {children}
        {onProjectChange ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: project ? '2px 4px 0 6px' : '2px 4px 0' }}>
            <ComposerCTA aria-haspopup="menu" aria-expanded={!!anchor} aria-label={project ? `Project: ${project.name}. Change project` : undefined} onClick={(e) => setAnchor(e.currentTarget)}>
              <LucideIcon name={project ? 'folder-open' : 'plus'} size={14} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project?.name ?? 'Add to Project'}</span>
            </ComposerCTA>
            <span style={{ flex: 1 }} />
            {project ? <IconButton icon={<LucideIcon name="x" size={14} />} label={`Don't use ${project.name}`} sx={{ width: 24, height: 24, color: c('text/muted') }} onClick={() => onProjectChange(undefined)} /> : null}
          </div>
        ) : null}
      </div>
      {onProjectChange ? (
        <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: -4, horizontal: 'left' }} transformOrigin={{ vertical: 'bottom', horizontal: 'left' }} PaperProps={{ sx: { mt: 0, maxWidth: 320, maxHeight: 320 } }}>
          {projects.map((x) => (
            <MenuItem
              key={x.id}
              selected={x.id === projectId}
              onClick={() => {
                setAnchor(null);
                if (x.id !== projectId) onProjectChange(x.id);
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <LucideIcon name={x.id === projectId ? 'folder-open' : 'folder'} color="text/secondary" />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.name}</span>
              </span>
            </MenuItem>
          ))}
        </Menu>
      ) : null}
    </div>
  );
}
