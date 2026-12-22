import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { forwardRef, type ReactNode } from 'react';
import { c, focusRing, r, t } from '../foundations/css';
import { Icon, type IconName } from '../icons/Icon';
import { IconButton } from './Button';

const rowBase = {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  borderRadius: r('md'),
  textAlign: 'left' as const,
  justifyContent: 'flex-start',
  transition: 'background-color 120ms',
  '&.Mui-focusVisible': focusRing,
};

/* ───────────────────────── Sidebar/Item ───────────────────────── */

const SidebarItemRoot = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  ...rowBase,
  position: 'relative',
  height: 32,
  gap: 20,
  padding: '0 22px 0 9px',
  color: c('text/default'),
  backgroundColor: selected ? c('accent/subtle') : 'transparent',
  '&:hover': { backgroundColor: selected ? c('accent/subtle') : c('bg/hover') },
  '& .label': { ...t(selected ? 'Body/Strong' : 'Body/Default'), flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
}));

export interface SidebarItemProps extends Omit<ButtonBaseProps, 'children'> {
  /** 20px glyph. Pass an IconName or a node (e.g. <AdvisorIcon size={20} />). */
  icon: IconName | ReactNode;
  label: string;
  /** Selected = accent tint + 500. */
  selected?: boolean;
  /** Shows the chevron that opens a destination's sub-list (Repository locations). */
  expandable?: boolean;
  expanded?: boolean;
  onExpandClick?: () => void;
}

/** Sidebar/Item — a destination: 32px row, 20px glyph, 13px label, r-md. */
export const SidebarItem = forwardRef<HTMLButtonElement, SidebarItemProps>(function SidebarItem(
  { icon, label, selected, expandable, expanded, onExpandClick, ...rest },
  ref,
) {
  return (
    <SidebarItemRoot ref={ref} selected={selected} aria-current={selected ? 'page' : undefined} {...rest}>
      {typeof icon === 'string' ? <Icon name={icon as IconName} size={20} color="text/default" /> : icon}
      <span className="label">{label}</span>
      {expandable ? (
        <IconButton
          component="span"
          icon={expanded ? 'expand_more' : 'chevron_right'}
          label={expanded ? `Collapse ${label}` : `Expand ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onExpandClick?.();
          }}
          sx={{ position: 'absolute', right: 0, top: '50%', transform: 'translateY(-50%)' }}
        />
      ) : null}
    </SidebarItemRoot>
  );
});

/* ───────────────────────── Sidebar/Sub item ───────────────────────── */

const SubItemRoot = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  ...rowBase,
  height: 28,
  padding: '0 8px 0 24px',
  ...t(selected ? 'Body/Strong' : 'Body/Default'),
  color: selected ? c('text/default') : c('text/label'),
  backgroundColor: selected ? c('accent/subtle') : 'transparent',
  '&:hover': { backgroundColor: selected ? c('accent/subtle') : c('bg/hover') },
}));

/** Sidebar/Sub item — a child of an expanded destination. 28px row. */
export const SidebarSubItem = forwardRef<HTMLButtonElement, Omit<ButtonBaseProps, 'children'> & { label: string; selected?: boolean }>(function SidebarSubItem(
  { label, selected, ...rest },
  ref,
) {
  return (
    <SubItemRoot ref={ref} selected={selected} aria-current={selected ? 'page' : undefined} {...rest}>
      {label}
    </SubItemRoot>
  );
});

/* ───────────────────────── Avatar ───────────────────────── */

export interface AvatarProps {
  initials?: string;
  src?: string;
  /** 24 or 32 (Figma), any number works. */
  size?: number;
  alt?: string;
}

/** Avatar — round is reserved for avatars. Picture when there is one; initials on accent tint otherwise. */
export function Avatar({ initials = '', src, size = 24, alt }: AvatarProps) {
  return (
    <span
      role={src ? undefined : 'img'}
      aria-label={src ? undefined : alt ?? initials}
      style={{
        width: size,
        height: size,
        borderRadius: 999,
        backgroundColor: c('accent/subtle'),
        color: c('text/default'),
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        overflow: 'hidden',
        ...(size >= 32 ? t('Body/Strong') : t('Small/Caption')),
      }}
    >
      {src ? <img src={src} alt={alt ?? ''} width={size} height={size} style={{ objectFit: 'cover' }} /> : initials}
    </span>
  );
}

/* ───────────────────────── Sidebar/Account ───────────────────────── */

const AccountRoot = styled(ButtonBase)({
  ...rowBase,
  overflow: 'visible',
  height: 32,
  gap: 6,
  padding: '0 4px',
  '&:hover': { backgroundColor: c('bg/hover') },
});

/** Sidebar/Account — opens the account menu: who is signed in and which organization. */
export const SidebarAccount = forwardRef<HTMLButtonElement, Omit<ButtonBaseProps, 'children'> & { name: string; organization: string; initials?: string }>(
  function SidebarAccount({ name, organization, initials, ...rest }, ref) {
    return (
      <AccountRoot ref={ref} aria-haspopup="menu" {...rest}>
        <Avatar initials={initials ?? name.slice(0, 1).toUpperCase()} size={24} />
        <span style={{ ...t('Body/Strong'), color: c('text/default'), whiteSpace: 'nowrap' }}>{name}</span>
        <span style={{ ...t('Body/Default'), color: c('text/tertiary') }}>·</span>
        <span style={{ ...t('Body/Default'), color: c('text/label'), whiteSpace: 'nowrap', flexShrink: 0 }}>{organization}</span>
        <Icon name="unfold_more" size={20} color="text/tertiary" style={{ marginLeft: 'auto' }} />
      </AccountRoot>
    );
  },
);

/* ───────────────────────── Tab ───────────────────────── */

const TabRoot = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  display: 'inline-flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  flexShrink: 0,
  '& .content': {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 12px 6px',
    ...t(selected ? 'Body/Tab strong' : 'Body/Tab'),
    color: selected ? c('text/default') : c('text/secondary'),
    whiteSpace: 'nowrap',
  },
  '& .indicator': { height: 2, backgroundColor: selected ? c('accent/default') : 'transparent' },
  '&:hover .content': { color: c('text/default') },
  '&.Mui-focusVisible': focusRing,
}));

export interface TabProps extends Omit<ButtonBaseProps, 'children'> {
  label: ReactNode;
  selected?: boolean;
  icon?: IconName;
}

/** Tab — underline tab (13.5px). Selected = text + 2px accent underline. */
export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab({ label, selected, icon, ...rest }, ref) {
  return (
    <TabRoot ref={ref} role="tab" aria-selected={!!selected} selected={selected} {...rest}>
      <span className="content">
        {icon ? <Icon name={icon} size={18} /> : null}
        {label}
      </span>
      <span className="indicator" />
    </TabRoot>
  );
});

export interface TabsProps<V extends string> {
  value: V;
  onChange: (value: V) => void;
  tabs: { value: V; label: ReactNode; icon?: IconName }[];
  'aria-label'?: string;
}

/** A row of Tabs (role=tablist). Put it on a bar whose bottom border is line-input / line-default. */
export function Tabs<V extends string>({ value, onChange, tabs, ...aria }: TabsProps<V>) {
  return (
    <div role="tablist" aria-label={aria['aria-label']} style={{ display: 'flex', alignItems: 'flex-end' }}>
      {tabs.map((tab) => (
        <Tab key={tab.value} label={tab.label} icon={tab.icon} selected={tab.value === value} onClick={() => onChange(tab.value)} />
      ))}
    </div>
  );
}

/* ───────────────────────── Conversation item ───────────────────────── */

const ConversationRoot = styled('div', { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  height: 32,
  width: '100%',
  padding: '0 2px 0 10px',
  borderRadius: r('md'),
  cursor: 'pointer',
  backgroundColor: selected ? c('accent/subtle') : 'transparent',
  '&:hover': { backgroundColor: selected ? c('accent/subtle') : c('bg/hover') },
  '&:focus-visible': focusRing,
  '& .title': {
    ...t(selected ? 'Body/Strong' : 'Body/Default'),
    color: c('text/default'),
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    lineHeight: '28px',
  },
  '& .more': { visibility: selected ? 'visible' : 'hidden' },
  '&:hover .more, &:focus-within .more': { visibility: 'visible' },
}));

export interface ConversationItemProps {
  title: string;
  selected?: boolean;
  onSelect?: () => void;
  onMore?: (anchor: HTMLElement) => void;
}

/** Conversation item — the current one is tinted and shows its More menu. */
export function ConversationItem({ title, selected, onSelect, onMore }: ConversationItemProps) {
  return (
    <ConversationRoot
      selected={selected}
      role="option"
      aria-selected={!!selected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.();
        }
      }}
    >
      <span className="title">{title}</span>
      <IconButton
        className="more"
        icon="more_horiz"
        label={`More actions for ${title}`}
        onClick={(e) => {
          e.stopPropagation();
          onMore?.(e.currentTarget);
        }}
      />
    </ConversationRoot>
  );
}
