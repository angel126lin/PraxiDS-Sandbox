// Project workspace — the Figma "Project workspace" section (151:381) on the Components page.
import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import MuiTooltip, { type TooltipProps } from '@mui/material/Tooltip';
import { useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import type { ColorToken } from '../foundations/tokens';
import { c, focusRing, r, t } from '../foundations/css';
import { BrandMark, Icon, type IconName } from '../icons/Icon';
import { AdvisorPanelHeader, type AdvisorPanelHeaderProps } from './Advisor';
import { Button, IconButton } from './Button';
import { LabelChip, Status, type LabelTone, type StatusTone } from './DataDisplay';
import { Radio } from './Inputs';
import { Menu, MenuItem } from './Overlays';

const border = (token: ColorToken, w = 1) => `inset 0 0 0 ${w}px ${c(token)}`;
const ellipsis: CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 };

/* ───────────────────────── Workpaper graphic ───────────────────────── */

export type WorkpaperKind = 'document' | 'spreadsheet' | 'pdf' | 'datasheet' | 'benchmark';

type Rect = [x: number, y: number, w: number, h: number, fill: ColorToken];

const graphic: Record<WorkpaperKind, { page: [x: number, y: number, w: number, h: number]; radius: number; corner: [x: number, y: number]; cornerFill: ColorToken; cornerRadius: string; rects: Rect[] }> = {
  document: {
    page: [7, 0, 30, 38], radius: 2, corner: [16, 26], cornerFill: 'workpaper/doc-corner', cornerRadius: '3px 0 2px 0',
    rects: [[5, 7, 16, 3, 'workpaper/doc-band'], [5, 18, 20, 1, 'workpaper/paper-rule'], [5, 23, 20, 1, 'workpaper/paper-rule'], [5, 28, 20, 1, 'workpaper/paper-rule'], [5, 33, 20, 1, 'workpaper/paper-rule']],
  },
  pdf: {
    page: [7, 0, 30, 38], radius: 2, corner: [16, 26], cornerFill: 'workpaper/pdf-corner', cornerRadius: '3px 0 2px 0',
    rects: [[5, 7, 16, 3, 'workpaper/pdf-band'], [5, 13, 8, 1, 'workpaper/paper-rule'], [5, 15, 20, 4, 'workpaper/paper-rule'], [5, 22, 8, 1, 'workpaper/paper-rule'], [5, 24, 20, 4, 'workpaper/paper-rule']],
  },
  spreadsheet: {
    page: [0, 2, 44, 34], radius: 3, corner: [30, 22], cornerFill: 'workpaper/sheet-corner', cornerRadius: '3px 0 3px 0',
    rects: [[1, 7, 42, 1, 'workpaper/paper-rule'], [1, 14, 42, 1, 'workpaper/paper-rule'], [1, 21, 42, 1, 'workpaper/paper-rule'], [1, 28, 42, 1, 'workpaper/paper-rule'], [14, 1, 1, 32, 'workpaper/paper-rule'], [28, 1, 1, 32, 'workpaper/paper-rule'], [42, 1, 1, 32, 'workpaper/paper-rule'], [1, 1, 42, 7, 'workpaper/sheet-band']],
  },
  datasheet: {
    page: [0, 2, 44, 34], radius: 3, corner: [30, 22], cornerFill: 'workpaper/data-corner', cornerRadius: '3px 0 3px 0',
    rects: [[1, 1, 42, 7, 'workpaper/data-band'], [14, 1, 1, 32, 'workpaper/paper-rule'], [1, 7, 42, 1, 'workpaper/paper-rule'], [1, 14, 42, 1, 'workpaper/paper-rule'], [1, 21, 42, 1, 'workpaper/paper-rule'], [1, 28, 42, 1, 'workpaper/paper-rule']],
  },
  benchmark: {
    page: [0, 2, 44, 34], radius: 3, corner: [30, 22], cornerFill: 'workpaper/bench-corner', cornerRadius: '3px 0 3px 0',
    rects: [[1, 1, 13, 32, 'workpaper/bench-band'], [1, 1, 42, 7, 'workpaper/bench-band'], [1, 1, 13, 7, 'workpaper/bench-bar'], [1, 7, 42, 1, 'workpaper/paper-rule'], [1, 14, 42, 1, 'workpaper/paper-rule'], [1, 21, 42, 1, 'workpaper/paper-rule'], [1, 28, 42, 1, 'workpaper/paper-rule'], [14, 1, 1, 32, 'workpaper/paper-rule'], [24, 1, 1, 32, 'workpaper/paper-rule'], [34, 1, 1, 32, 'workpaper/paper-rule']],
  },
};

export const workpaperKinds: { kind: WorkpaperKind; label: string; hint: string }[] = [
  { kind: 'document', label: 'Document', hint: 'Memos and white papers' },
  { kind: 'spreadsheet', label: 'Spreadsheet', hint: 'Schedules and calculations' },
  { kind: 'pdf', label: 'PDF form', hint: 'Fillable forms and checklists' },
  { kind: 'datasheet', label: 'Reporting Data', hint: 'Tables for reporting' },
  { kind: 'benchmark', label: 'Benchmark Report', hint: 'Peer comparisons' },
];

/** Workpaper graphic — 44×38 page illustration for each workpaper kind, with the Praxi mark in its corner. */
export function WorkpaperGraphic({ kind = 'document' }: { kind?: WorkpaperKind }) {
  const g = graphic[kind];
  const [px, py, pw, ph] = g.page;
  return (
    <span aria-hidden style={{ position: 'relative', display: 'inline-block', width: 44, height: 38, flexShrink: 0 }}>
      <span style={{ position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: g.radius, backgroundColor: c('workpaper/paper'), boxShadow: border('workpaper/paper-border'), overflow: 'hidden' }}>
        {g.rects.map(([x, y, w, h, fill], i) => (
          <span key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, backgroundColor: c(fill) }} />
        ))}
        <span style={{ position: 'absolute', left: g.corner[0], top: g.corner[1], width: 14, height: 12, borderRadius: g.cornerRadius, backgroundColor: c(g.cornerFill), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BrandMark height={8} color="workpaper/paper-mark" aria-hidden role={undefined} aria-label={undefined} />
        </span>
      </span>
    </span>
  );
}

/* ───────────────────────── Project/Tab & Tab strip ───────────────────────── */

export interface ProjectTabProps {
  icon: IconName;
  label: string;
  selected?: boolean;
  /** Unsaved: italic label in text/muted. */
  draft?: boolean;
  /** The Advisor is editing this tab: sparkle and ai/text label. */
  working?: boolean;
  /** Overview has no Close. */
  closable?: boolean;
  /** Fill of the selected tab — it joins the surface below it. */
  selectedFill?: ColorToken;
  onClick?: () => void;
  onClose?: () => void;
}

/** Project/Tab — Rest, Hover (bg/hover), Selected (raised, line/input on three sides), Draft, Advisor working. */
export function ProjectTab({ icon, label, selected, draft, working, closable = true, selectedFill = 'bg/surface', onClick, onClose }: ProjectTabProps) {
  const labelColor: ColorToken = working ? 'ai/text' : draft ? 'text/muted' : selected ? 'text/default' : 'text/secondary';
  return (
    <div role="presentation" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: 40, padding: selected ? '4px 0 0' : '4px 0', flexShrink: 0, position: 'relative', zIndex: selected ? 1 : 0 }}>
      <ButtonBase
        component="div"
        role="tab"
        aria-selected={!!selected}
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e: KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick?.())}
        sx={{
          height: selected ? 36 : 32,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          px: '10px',
          borderRadius: selected ? `${r('md')} ${r('md')} 0 0` : r('md'),
          backgroundColor: selected ? c(selectedFill) : 'transparent',
          boxShadow: selected ? `inset 1px 0 0 ${c('line/input')}, inset -1px 0 0 ${c('line/input')}, inset 0 1px 0 ${c('line/input')}` : undefined,
          cursor: 'pointer',
          '& .close': { display: selected || working || draft ? 'inline-flex' : 'none' },
          '&:hover': selected ? {} : { backgroundColor: c('bg/hover'), '& .label': { color: working ? c('ai/text') : c('text/default') } },
          '&:hover .close': { display: closable ? 'inline-flex' : 'none' },
          '&.Mui-focusVisible': focusRing,
        }}
      >
        <Icon name={working ? 'auto_awesome' : icon} size={16} color={working ? 'ai/default' : selected ? 'text/default' : 'text/secondary'} />
        <span className="label" style={{ ...t(draft ? 'Body/Tab label draft' : 'Body/Tab label'), color: c(labelColor), whiteSpace: 'nowrap' }}>
          {label}
        </span>
        {closable ? (
          <ButtonBase
            className="close"
            aria-label={`Close ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
            sx={{ width: 18, height: 18, borderRadius: r('xs'), color: c('text/secondary'), '&:hover': { backgroundColor: c('bg/active'), color: c('text/default') }, '&.Mui-focusVisible': focusRing }}
          >
            <Icon name="close" size={14} />
          </ButtonBase>
        ) : null}
      </ButtonBase>
    </div>
  );
}

export interface ProjectTabItem {
  id: string;
  icon: IconName;
  label: string;
  draft?: boolean;
  working?: boolean;
  closable?: boolean;
}

/** Project/Tab strip — bg/app, 40px, Overview first, a 1px line/default baseline the selected tab covers. */
export function ProjectTabStrip({ tabs, selectedId, onSelect, onClose }: { tabs: ProjectTabItem[]; selectedId: string; onSelect?: (id: string) => void; onClose?: (id: string) => void }) {
  return (
    <div role="tablist" style={{ display: 'flex', gap: 2, height: 40, paddingLeft: 12, backgroundColor: c('bg/app'), boxShadow: `inset 0 -1px 0 ${c('line/default')}`, overflowX: 'auto', overflowY: 'hidden' }}>
      {tabs.map((tab) => (
        <ProjectTab key={tab.id} {...tab} selected={tab.id === selectedId} selectedFill="bg/panel" onClick={() => onSelect?.(tab.id)} onClose={() => onClose?.(tab.id)} />
      ))}
    </div>
  );
}

/* ───────────────────────── Project/Activity chip ───────────────────────── */

/** Project/Activity chip — "Advisor working" on ai/subtle. Default 20px, Small 19px. */
export function ActivityChip({ label = 'Advisor working', size = 'default' }: { label?: ReactNode; size?: 'default' | 'small' }) {
  const small = size === 'small';
  return (
    <span role="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, height: small ? 19 : 20, padding: small ? '0 7px' : '0 8px', borderRadius: r('sm'), backgroundColor: c('ai/subtle'), ...t('Small/Chip strong'), color: c('ai/text'), whiteSpace: 'nowrap' }}>
      <Icon name="auto_awesome" size={small ? 13 : 14} color="ai/default" />
      {label}
    </span>
  );
}

/* ───────────────────────── Overview rows ───────────────────────── */

export interface TreeRowProps {
  icon: IconName;
  name: string;
  /** Last child: the stem stops at the elbow. */
  last?: boolean;
  onClick?: () => void;
  onSettings?: () => void;
}

/** Overview/Tree row — an item linked under a workpaper: line/strong stem and elbow, Settings on hover. */
export function TreeRow({ icon, name, last, onClick, onSettings }: TreeRowProps) {
  return (
    <div style={{ display: 'flex', height: 32 }}>
      <span aria-hidden style={{ position: 'relative', width: 22, flexShrink: 0 }}>
        <span style={{ position: 'absolute', left: 0, top: 0, width: 1, height: last ? 16 : 32, backgroundColor: c('line/strong') }} />
        <span style={{ position: 'absolute', left: 0, top: 16, width: 14, height: 1, backgroundColor: c('line/strong') }} />
      </span>
      <ButtonBase
        component="div"
        role="button"
        tabIndex={0}
        onClick={onClick}
        sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '9px', px: '8px', borderRadius: r('sm'), '& .settings': { display: 'none' }, '&:hover, &.Mui-focusVisible': { backgroundColor: c('bg/hover') }, '&:hover .settings, &.Mui-focusVisible .settings': { display: 'inline-flex' }, '&.Mui-focusVisible': focusRing }}
      >
        <span style={{ width: 19, display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name={icon} size={17} color="text/secondary" />
        </span>
        <span style={{ flex: 1, ...t('Small/Label'), color: c('text/default'), ...ellipsis }}>{name}</span>
        <ButtonBase
          className="settings"
          aria-label={`${name} settings`}
          onClick={(e) => {
            e.stopPropagation();
            onSettings?.();
          }}
          sx={{ width: 20, height: 20, borderRadius: r('xs'), color: c('text/secondary'), '&:hover': { color: c('text/default') } }}
        >
          <Icon name="settings" size={16} />
        </ButtonBase>
      </ButtonBase>
    </div>
  );
}

/** Overview/Item row — a top-level item in Overview: 32px, 17px glyph, Small/Label. */
export function OverviewItemRow({ icon, name, onClick }: { icon: IconName; name: string; onClick?: () => void }) {
  return (
    <ButtonBase onClick={onClick} sx={{ width: '100%', height: 32, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '9px', px: '10px', borderRadius: r('sm'), textAlign: 'left', '&:hover': { backgroundColor: c('bg/hover') }, '&.Mui-focusVisible': focusRing }}>
      <span style={{ width: 19, display: 'inline-flex', justifyContent: 'center', flexShrink: 0 }}>
        <Icon name={icon} size={17} color="text/secondary" />
      </span>
      <span style={{ flex: 1, ...t('Small/Label'), color: c('text/default'), ...ellipsis }}>{name}</span>
    </ButtonBase>
  );
}

export interface WorkpaperCardProps {
  kind: WorkpaperKind;
  title: string;
  items?: { icon: IconName; name: string }[];
  onOpen?: () => void;
  onItemClick?: (index: number) => void;
}

/** Overview/Workpaper card — the workpaper with its graphic and title, and the items linked under it. */
export function WorkpaperCard({ kind, title, items = [], onOpen, onItemClick }: WorkpaperCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', padding: 1, borderRadius: r('md'), backgroundColor: c('bg/surface'), boxShadow: border('line/default'), overflow: 'hidden' }}>
      <div style={{ padding: 6 }}>
        <ButtonBase onClick={onOpen} sx={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '12px', p: '8px', borderRadius: r('sm'), textAlign: 'left', '&:hover': { backgroundColor: c('bg/hover') }, '&.Mui-focusVisible': focusRing }}>
          <span style={{ width: 44, height: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <WorkpaperGraphic kind={kind} />
          </span>
          <span style={{ flex: 1, ...t('Title/Workpaper card'), color: c('text/default'), ...ellipsis }}>{title}</span>
        </ButtonBase>
      </div>
      {items.length ? (
        <div style={{ padding: '0 14px 10px 36px' }}>
          {items.map((it, i) => (
            <TreeRow key={i} icon={it.icon} name={it.name} last={i === items.length - 1} onClick={() => onItemClick?.(i)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Entry dropdown & menu rows ───────────────────────── */

export interface EntryDropdownProps extends Omit<ButtonBaseProps, 'children' | 'title'> {
  icon?: IconName;
  title: ReactNode;
  helper?: ReactNode;
  open?: boolean;
}

/** Overview/Entry dropdown — 56px entry point (Create workpaper). Hover and Open: bg/hover with line/strong. */
export function EntryDropdown({ icon = 'note_add', title, helper, open, sx, ...rest }: EntryDropdownProps) {
  return (
    <ButtonBase
      aria-expanded={!!open}
      sx={[
        {
          width: '100%',
          minHeight: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '9px',
          p: '10px 16px',
          textAlign: 'left',
          borderRadius: r('sm'),
          backgroundColor: open ? c('bg/hover') : c('bg/surface'),
          boxShadow: border(open ? 'line/strong' : 'line/input'),
          '&:hover': { backgroundColor: c('bg/hover'), boxShadow: border('line/strong') },
          '&.Mui-focusVisible': focusRing,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      <Icon name={icon} size={22} color="text/secondary" />
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ ...t('Body/Bold'), color: c('text/default') }}>{title}</span>
        {helper ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>{helper}</span> : null}
      </span>
      <Icon name={open ? 'expand_less' : 'expand_more'} size={20} color="text/secondary" />
    </ButtonBase>
  );
}

export interface EntryMenuRowProps extends Omit<ButtonBaseProps, 'children'> {
  kind?: WorkpaperKind;
  label: ReactNode;
  hint?: ReactNode;
  /** Footer: bg/sunken row with a 20px glyph instead of the graphic. */
  footer?: boolean;
  icon?: IconName;
}

/** Overview/Menu row — a workpaper kind in the entry menu (graphic, label, hint), or the Footer row. */
export function EntryMenuRow({ kind = 'document', label, hint, footer, icon = 'widgets', disabled, sx, ...rest }: EntryMenuRowProps) {
  return (
    <ButtonBase
      disabled={disabled}
      sx={[
        {
          width: '100%',
          minHeight: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: footer ? '10px' : '11px',
          p: '11px 14px',
          textAlign: 'left',
          backgroundColor: footer ? c('bg/sunken') : 'transparent',
          boxShadow: `inset 0 1px 0 ${c('line/default')}`,
          '&:hover': { backgroundColor: footer ? c('bg/active') : c('bg/hover') },
          '&.Mui-focusVisible': { backgroundColor: c('bg/hover') },
          '&.Mui-disabled': { opacity: 0.5 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {footer ? <Icon name={icon} size={20} color="text/secondary" /> : <WorkpaperGraphic kind={kind} />}
      <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <span style={{ ...t('Small/Label bold'), color: c('text/default') }}>{label}</span>
        {hint && !footer ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>{hint}</span> : null}
      </span>
    </ButtonBase>
  );
}

/** Create workpaper — the Entry dropdown with its menu of workpaper kinds, opening in place. */
export function CreateWorkpaperMenu({ onCreate, disabledKinds = [], footerLabel = 'Browse templates', onFooter }: { onCreate?: (kind: WorkpaperKind) => void; disabledKinds?: WorkpaperKind[]; footerLabel?: string; onFooter?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', borderRadius: r('sm'), overflow: 'hidden', boxShadow: open ? border('line/strong') : undefined }}>
      <EntryDropdown open={open} onClick={() => setOpen((o) => !o)} title="Create workpaper" helper="Documents, Spreadsheets, PDF forms, Reporting Data, and Benchmark Reports" sx={open ? { borderRadius: 0, boxShadow: 'none' } : undefined} />
      {open ? (
        <div role="menu" style={{ display: 'flex', flexDirection: 'column', backgroundColor: c('bg/surface') }}>
          {workpaperKinds.map((k) => (
            <EntryMenuRow
              key={k.kind}
              role="menuitem"
              kind={k.kind}
              label={k.label}
              hint={k.hint}
              disabled={disabledKinds.includes(k.kind)}
              onClick={() => {
                setOpen(false);
                onCreate?.(k.kind);
              }}
            />
          ))}
          <EntryMenuRow role="menuitem" footer label={footerLabel} onClick={() => (setOpen(false), onFooter?.())} />
        </div>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Toolbar button ───────────────────────── */

/** Overview/Toolbar button — 30px outlined: bg/surface + line/input; Hover bg/hover + accent/border. */
export function ToolbarButton({ icon, label, ...rest }: Omit<ButtonBaseProps, 'children'> & { icon: IconName; label: ReactNode }) {
  return (
    <ButtonBase
      sx={{
        height: 30,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        px: '10px',
        borderRadius: r('sm'),
        backgroundColor: c('bg/surface'),
        boxShadow: border('line/input'),
        ...t('Small/Label strong'),
        color: c('text/default'),
        whiteSpace: 'nowrap',
        '&:hover': { backgroundColor: c('bg/hover'), boxShadow: border('accent/border') },
        '&.Mui-focusVisible': focusRing,
        '&.Mui-disabled': { opacity: 0.5 },
      }}
      {...rest}
    >
      <Icon name={icon} size={18} color="text/secondary" />
      {label}
    </ButtonBase>
  );
}

/* ───────────────────────── File row ───────────────────────── */

export interface FileTreeRowProps {
  type: 'folder' | 'file';
  name: string;
  /** Folder: expanded. */
  open?: boolean;
  status?: 'processing' | 'failed';
  /** Nesting level; each level indents 21px (disclosure + gap). */
  depth?: number;
  onClick?: () => void;
  onMore?: (anchor: HTMLElement) => void;
}

/** Overview/File row — folder (closed/open) or file (Default, Hover with More, Processing…, Upload failed). */
export function FileTreeRow({ type, name, open, status, depth = 0, onClick, onMore }: FileTreeRowProps) {
  const folder = type === 'folder';
  const icon: IconName = folder ? (open ? 'folder_open' : 'folder') : 'draft';
  const iconColor: ColorToken = folder ? 'source/project' : status === 'failed' ? 'status/danger' : 'text/tertiary';
  return (
    <ButtonBase
      component="div"
      role="treeitem"
      aria-expanded={folder ? !!open : undefined}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e: KeyboardEvent) => e.key === 'Enter' && onClick?.()}
      sx={{ width: '100%', minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '10px', p: '8px 14px', textAlign: 'left', cursor: 'pointer', '& .more': { display: 'none' }, '&:hover': { backgroundColor: c('bg/hover') }, '&:hover .more, & .more[aria-expanded="true"]': { display: 'inline-flex' }, '&.Mui-focusVisible': { backgroundColor: c('bg/hover') } }}
    >
      <span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 9, paddingLeft: depth * 21 }}>
        <span style={{ width: 12, display: 'inline-flex', justifyContent: 'center', flexShrink: 0, opacity: folder ? 1 : 0 }}>
          <Icon name={open ? 'expand_more' : 'chevron_right'} size={13} color="text/tertiary" />
        </span>
        <Icon name={icon} size={19} color={iconColor} />
        <span style={{ ...t('Small/Label'), color: c(status === 'processing' ? 'text/tertiary' : 'text/default'), ...ellipsis }}>{name}</span>
        {status ? <span style={{ ...t('Small/Caption'), color: c(status === 'failed' ? 'status/danger' : 'text/tertiary'), whiteSpace: 'nowrap' }}>{status === 'failed' ? 'Upload failed' : 'Processing…'}</span> : null}
      </span>
      {!folder && onMore ? (
        <ButtonBase
          className="more"
          aria-label={`More actions for ${name}`}
          onClick={(e) => {
            e.stopPropagation();
            onMore(e.currentTarget);
          }}
          sx={{ width: 24, height: 24, borderRadius: r('xs'), color: c('text/secondary'), '&:hover': { backgroundColor: c('bg/active') }, '&.Mui-focusVisible': focusRing }}
        >
          <Icon name="more_horiz" size={18} />
        </ButtonBase>
      ) : null}
    </ButtonBase>
  );
}

/* ───────────────────────── Project header ───────────────────────── */

export interface AdvisorControlProps {
  open?: boolean;
  /** Unread count badge (status/danger). */
  count?: number;
  onClick?: () => void;
  onMenu?: (anchor: HTMLElement) => void;
}

/** Project/Advisor control — split control: Advisor (opens the panel) | menu chevron, with an unread badge. Open = ai/subtle. */
export function AdvisorControl({ open, count, onClick, onMenu }: AdvisorControlProps) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', height: 28, paddingRight: count ? 5 : 0, flexShrink: 0 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', height: 28, borderRadius: r('sm'), backgroundColor: c(open ? 'ai/subtle' : 'bg/surface'), boxShadow: border('ai/default') }}>
        <ButtonBase aria-pressed={!!open} onClick={onClick} sx={{ height: 26, display: 'inline-flex', gap: '6px', pl: '8px', pr: '10px', borderRadius: `${r('sm')} 0 0 ${r('sm')}`, ...t('Body/Tab label'), color: c('ai/text'), '&:hover': { backgroundColor: c('ai/subtle') }, '&.Mui-focusVisible': focusRing }}>
          <Icon name="advisor" size={18} color="ai/default" />
          Advisor
        </ButtonBase>
        <ButtonBase aria-label="Advisor menu" aria-haspopup="menu" onClick={(e) => onMenu?.(e.currentTarget)} sx={{ position: 'relative', width: 26, height: 26, borderRadius: `0 ${r('sm')} ${r('sm')} 0`, '&:hover': { backgroundColor: c('ai/subtle') }, '&.Mui-focusVisible': focusRing }}>
          <span style={{ position: 'absolute', left: 0, top: 6, width: 1, height: 14, backgroundColor: c('ai/border') }} />
          <Icon name="expand_more" size={16} color="ai/text" />
        </ButtonBase>
      </span>
      {count ? (
        <span aria-label={`${count} unread`} style={{ position: 'absolute', right: 0, top: -3, minWidth: 15, height: 15, padding: '0 3px', boxSizing: 'border-box', borderRadius: 8, backgroundColor: c('status/danger'), ...t('Small/Chip strong'), lineHeight: '15px', color: c('media/on-media'), textAlign: 'center', pointerEvents: 'none' }}>
          {count}
        </span>
      ) : null}
    </span>
  );
}

/** Project/Signed off badge — lock and "Signed off" on bg/hover, pill. */
export function SignedOffBadge({ label = 'Signed off' }: { label?: ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 24, padding: '0 8px 0 6px', borderRadius: 12, backgroundColor: c('bg/hover'), ...t('Small/Label'), color: c('text/secondary'), whiteSpace: 'nowrap' }}>
      <Icon name="lock" size={16} />
      {label}
    </span>
  );
}

export interface ProjectToolbarProps {
  workspace: string;
  project: string;
  advisorOpen?: boolean;
  advisorCount?: number;
  signedOff?: boolean;
  onWorkspace?: () => void;
  onAdvisor?: () => void;
  onAdvisorMenu?: (anchor: HTMLElement) => void;
  onComments?: () => void;
  onShare?: () => void;
  onReview?: () => void;
  onSettings?: () => void;
}

/** Project/Toolbar — 44px on bg/app: Workspace / Project name, then Advisor control, Comments, Share, Review | Project settings. */
export function ProjectToolbar({ workspace, project, advisorOpen, advisorCount, signedOff, onWorkspace, onAdvisor, onAdvisorMenu, onComments, onShare, onReview, onSettings }: ProjectToolbarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 12px 0 16px', backgroundColor: c('bg/app') }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 0 }}>
        <ButtonBase onClick={onWorkspace} sx={{ ...t('Title/Crumb'), color: c('text/secondary'), borderRadius: r('xs'), whiteSpace: 'nowrap', '&:hover': { color: c('text/default'), textDecoration: 'underline' }, '&.Mui-focusVisible': focusRing }}>
          {workspace}
        </ButtonBase>
        <span aria-hidden style={{ ...t('Title/Crumb'), color: c('text/faint'), padding: '0 6px' }}>
          /
        </span>
        <h1 style={{ margin: 0, ...t('Title/Project'), color: c('text/default'), ...ellipsis }}>{project}</h1>
        {signedOff ? (
          <span style={{ marginLeft: 10 }}>
            <SignedOffBadge />
          </span>
        ) : null}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <AdvisorControl open={advisorOpen} count={advisorCount} onClick={onAdvisor} onMenu={onAdvisorMenu} />
        <span style={{ width: 4 }} />
        <Button variant="text" size="small" startIcon="chat_bubble" onClick={onComments}>
          Comments
        </Button>
        <Button variant="text" size="small" startIcon="group" onClick={onShare}>
          Share
        </Button>
        <Button variant="text" size="small" startIcon="rate_review" onClick={onReview}>
          Review
        </Button>
        <span style={{ width: 1, height: 24, backgroundColor: c('line/default') }} />
        <IconButton icon="settings" label="Project settings" onClick={onSettings} />
      </div>
    </div>
  );
}

/** Project/Signed off notice — bg/sunken banner above a signed-off workpaper, with Open review. */
export function SignedOffNotice({ message = 'This project is signed off. To make changes, send it back in review.', action = 'Open review', onAction }: { message?: ReactNode; action?: ReactNode; onAction?: () => void }) {
  return (
    <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: r('md'), backgroundColor: c('bg/sunken'), boxShadow: border('line/default') }}>
      <Icon name="lock" size={18} color="text/secondary" />
      <span style={{ flex: 1, minWidth: 0, ...t('Small/Label'), color: c('text/default') }}>{message}</span>
      <Button variant="secondary" size="small" onClick={onAction}>
        {action}
      </Button>
    </div>
  );
}

/** Project/Tooltip — overlay/tooltip, radius 3, 5×8 padding, Small/Tooltip. */
export function ProjectTooltip(props: TooltipProps) {
  return (
    <MuiTooltip
      enterDelay={300}
      {...props}
      slotProps={{ tooltip: { sx: { ...t('Small/Tooltip'), backgroundColor: c('overlay/tooltip'), color: c('overlay/on-tooltip'), borderRadius: r('xs'), padding: '5px 8px', margin: '4px !important' } }, ...props.slotProps }}
    />
  );
}

/* ───────────────────────── Advisor in a project ───────────────────────── */

/** Advisor/Workflows card — ai/subtle with a 3px ai/border left edge; Run workflow in ai/default. */
export function WorkflowsCard({
  title = 'Workflows',
  description = 'The Advisor will take your documents and build out your workpapers, guided analyses, and contract reviews. It does the work and you review.',
  action = 'Run workflow',
  onRun,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  onRun?: () => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderRadius: r('lg'), backgroundColor: c('ai/subtle'), boxShadow: `inset 3px 0 0 ${c('ai/border')}, inset 0 0 0 1px ${c('ai/border')}`, flexWrap: 'wrap' }}>
      <span style={{ width: 36, height: 36, borderRadius: r('md'), backgroundColor: c('ai/default'), display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, alignSelf: 'flex-start' }}>
        <Icon name="advisor" size={20} color="media/on-media" />
      </span>
      <span style={{ flex: '1 1 200px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ ...t('Body/Strong'), color: c('text/default') }}>{title}</span>
        <span style={{ ...t('Body/Default'), color: c('text/secondary') }}>{description}</span>
      </span>
      <ButtonBase onClick={onRun} sx={{ height: 28, display: 'inline-flex', gap: '6px', pl: '12px', pr: '10px', borderRadius: r('sm'), backgroundColor: c('ai/default'), ...t('Body/Tab label'), color: c('media/on-media'), whiteSpace: 'nowrap', '&:hover': { filter: 'brightness(1.08)' }, '&.Mui-focusVisible': focusRing, marginLeft: 48 }}>
        {action}
        <Icon name="arrow_forward" size={18} />
      </ButtonBase>
    </div>
  );
}

export interface AdvisorPanelProps extends Omit<AdvisorPanelHeaderProps, 'scope'> {
  scope?: AdvisorPanelHeaderProps['scope'];
  /** Thread, or a Workflows card for a new conversation. */
  children: ReactNode;
  /** The Composer, at the panel's width. */
  composer: ReactNode;
  /** Scope button under the composer (General, Project…). */
  advisorScope?: string;
  /** Mode button under the composer. */
  mode?: string;
  onAdvisorScope?: (anchor: HTMLElement) => void;
  onMode?: (anchor: HTMLElement) => void;
  width?: number | string;
}

/** Project/Advisor panel — 420px side panel: header, thread (or new conversation), composer, then scope and mode. */
export function AdvisorPanel({ children, composer, advisorScope = 'General', mode = 'Standard', onAdvisorScope, onMode, width = 420, scope = 'project', ...header }: AdvisorPanelProps) {
  return (
    <aside aria-label="Advisor" style={{ width, flexShrink: 0, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, backgroundColor: c('bg/surface'), boxShadow: `inset 1px 0 0 ${c('line/default')}` }}>
      <div style={{ paddingLeft: 1 }}>
        <AdvisorPanelHeader scope={scope} {...header} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, padding: '12px 16px 12px 17px' }}>{children}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '0 12px 10px 13px' }}>
        {composer}
        <div style={{ display: 'flex', alignItems: 'center', padding: '2px 4px 0' }}>
          <Button variant="text" size="small" startIcon="public" endIcon="expand_more" onClick={(e) => onAdvisorScope?.(e.currentTarget)}>
            {advisorScope}
          </Button>
          <span style={{ flex: 1 }} />
          <Button variant="text" size="small" startIcon="sms" endIcon="expand_more" onClick={(e) => onMode?.(e.currentTarget)}>
            {mode}
          </Button>
        </div>
      </div>
    </aside>
  );
}

/* ───────────────────────── Workpaper editor ───────────────────────── */

function ToolbarSelect({ value, options, onChange, label }: { value: string; options: string[]; onChange: (v: string) => void; label: string }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <ButtonBase
        aria-label={label}
        aria-haspopup="listbox"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{ height: 32, display: 'inline-flex', gap: '4px', pl: '12px', pr: '8px', borderRadius: r('sm'), backgroundColor: c('bg/surface'), boxShadow: border('line/input'), ...t('Small/Label'), color: c('text/default'), '&:hover': { boxShadow: border('line/strong') }, '&.Mui-focusVisible': focusRing }}
      >
        {value}
        <Icon name="expand_more" size={16} color="text/tertiary" />
      </ButtonBase>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} PaperProps={{ sx: { minWidth: 120 } }}>
        {options.map((o) => (
          <MenuItem key={o} selected={o === value} onClick={() => (onChange(o), setAnchor(null))}>
            {o}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

const ToolbarDivider = () => <span aria-hidden style={{ width: 1, height: 20, margin: '0 6px', backgroundColor: c('line/default'), flexShrink: 0 }} />;

export type EditorFormat = 'bold' | 'italic' | 'underline';
export type EditorMode = 'Editing' | 'Suggesting' | 'Viewing';

export interface EditorToolbarProps {
  font?: string;
  fontSize?: string;
  formats?: EditorFormat[];
  mode?: EditorMode;
  onFontChange?: (font: string) => void;
  onFontSizeChange?: (size: string) => void;
  onToggleFormat?: (format: EditorFormat) => void;
  onModeChange?: (mode: EditorMode) => void;
  /** Any other button, by its label: Modules, Align, Bulleted list, Undo, Publish… */
  onAction?: (action: string) => void;
}

/** Workpaper/Editor toolbar — Modules | font, size | B I U | align, lists | undo, redo, comment … Publish, Editing mode. */
export function EditorToolbar({ font = 'Roboto', fontSize = '11', formats = [], mode = 'Editing', onFontChange, onFontSizeChange, onToggleFormat, onModeChange, onAction }: EditorToolbarProps) {
  const [modeAnchor, setModeAnchor] = useState<HTMLElement | null>(null);
  const act = (a: string) => () => onAction?.(a);
  const fmt = (f: EditorFormat, icon: IconName, label: string) => <IconButton icon={icon} label={label} active={formats.includes(f)} aria-pressed={formats.includes(f)} onClick={() => onToggleFormat?.(f)} />;
  return (
    <div role="toolbar" aria-label="Editor" style={{ display: 'flex', alignItems: 'center', gap: 2, height: 40, padding: '0 12px', backgroundColor: c('bg/surface'), boxShadow: `inset 0 -1px 0 ${c('line/default')}`, overflowX: 'auto' }}>
      <Button variant="secondary" size="small" startIcon="widgets" onClick={act('Modules')}>
        Modules
      </Button>
      <ToolbarDivider />
      <ToolbarSelect label="Font" value={font} options={['Roboto', 'Georgia', 'Times New Roman', 'Arial']} onChange={(v) => onFontChange?.(v)} />
      <ToolbarSelect label="Font size" value={fontSize} options={['9', '10', '11', '12', '14', '18', '24']} onChange={(v) => onFontSizeChange?.(v)} />
      <ToolbarDivider />
      {fmt('bold', 'format_bold', 'Bold')}
      {fmt('italic', 'format_italic', 'Italic')}
      {fmt('underline', 'format_underlined', 'Underline')}
      <ToolbarDivider />
      <IconButton icon="format_align_left" label="Align" onClick={act('Align')} />
      <IconButton icon="format_list_bulleted" label="Bulleted list" onClick={act('Bulleted list')} />
      <IconButton icon="format_list_numbered" label="Numbered list" onClick={act('Numbered list')} />
      <ToolbarDivider />
      <IconButton icon="undo" label="Undo" onClick={act('Undo')} />
      <IconButton icon="redo" label="Redo" onClick={act('Redo')} />
      <IconButton icon="add_comment" label="Comment" onClick={act('Comment')} />
      <span style={{ flex: 1, minWidth: 12 }} />
      <IconButton icon="find_replace" label="Find & Replace" onClick={act('Find & Replace')} />
      <IconButton icon="book_2" label="Guidance" onClick={act('Guidance')} />
      <IconButton icon="history" label="Version history" onClick={act('Version history')} />
      <IconButton icon="settings" label="Document settings" onClick={act('Document settings')} />
      <IconButton icon="ios_share" label="Export Docx" onClick={act('Export Docx')} />
      <IconButton icon="more_vert" label="More options" onClick={act('More options')} />
      <span style={{ width: 6, flexShrink: 0 }} />
      <Button variant="secondary" size="small" startIcon="post_add" onClick={act('Publish')}>
        Publish
      </Button>
      <span style={{ width: 4, flexShrink: 0 }} />
      <Button variant="text" size="small" startIcon={mode === 'Viewing' ? 'visibility' : mode === 'Suggesting' ? 'rate_review' : 'edit'} endIcon="expand_more" onClick={(e) => setModeAnchor(e.currentTarget)}>
        {mode}
      </Button>
      <Menu anchorEl={modeAnchor} open={!!modeAnchor} onClose={() => setModeAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
        {(['Editing', 'Suggesting', 'Viewing'] as EditorMode[]).map((m) => (
          <MenuItem key={m} icon={m === 'Viewing' ? 'visibility' : m === 'Suggesting' ? 'rate_review' : 'edit'} selected={m === mode} onClick={() => (onModeChange?.(m), setModeAnchor(null))}>
            {m}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}

export interface PaperPageProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  /** Lets people type in the body. */
  editable?: boolean;
  bodyStyle?: CSSProperties;
  width?: number | string;
}

/** Project/Paper page — a 720px sheet of paper (paper/bg, paper/border, paper/ink) with 72/80 margins. */
export function PaperPage({ title, subtitle, children, editable, bodyStyle, width = 720 }: PaperPageProps) {
  return (
    <article style={{ width, maxWidth: '100%', boxSizing: 'border-box', minHeight: 932, display: 'flex', flexDirection: 'column', gap: 14, padding: '72px 80px', backgroundColor: c('paper/bg'), boxShadow: border('paper/border'), color: c('paper/ink') }}>
      <h2 style={{ margin: 0, ...t('Title/Section'), color: c('paper/ink') }}>{title}</h2>
      {subtitle ? <p style={{ margin: 0, ...t('Small/Caption'), color: c('paper/ink'), opacity: 0.7 }}>{subtitle}</p> : null}
      <div contentEditable={editable} suppressContentEditableWarning style={{ fontFamily: '"Roboto Variable", Roboto, sans-serif', fontSize: 14, lineHeight: '20px', fontWeight: 400, whiteSpace: 'pre-wrap', outline: 'none', ...bodyStyle }}>
        {children}
      </div>
    </article>
  );
}

/* ───────────────────────── Contract review & guided analysis ───────────────────────── */

/** Reference chip — a page or section the card cites (p. 2, Schedule B). */
export function ReferenceChip({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <ButtonBase onClick={onClick} sx={{ height: 22, display: 'inline-flex', gap: '4px', px: '8px', borderRadius: r('sm'), backgroundColor: c('bg/surface'), boxShadow: border('line/default'), ...t('Small/Chip'), color: c('text/secondary'), whiteSpace: 'nowrap', '&:hover': { backgroundColor: c('bg/hover'), color: c('text/default') }, '&.Mui-focusVisible': focusRing }}>
      {children}
    </ButtonBase>
  );
}

export interface KeyTermCardProps {
  name: string;
  categories?: { label: string; tone: LabelTone }[];
  summary: ReactNode;
  references?: string[];
  onReference?: (ref: string) => void;
  onMore?: (anchor: HTMLElement) => void;
}

/** Contract review/Key term card — term name, category label chips, summary in Body/Reading, page references. */
export function KeyTermCard({ name, categories = [], summary, references = [], onReference, onMore }: KeyTermCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, padding: '12px 14px', borderRadius: r('lg'), backgroundColor: c('bg/surface'), boxShadow: border('line/default') }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'stretch' }}>
        <h4 style={{ margin: 0, flex: 1, ...t('Title/Card'), color: c('text/default'), ...ellipsis }}>{name}</h4>
        <ButtonBase aria-label={`More for ${name}`} onClick={(e) => onMore?.(e.currentTarget)} sx={{ width: 20, height: 20, borderRadius: r('xs'), color: c('text/secondary'), '&:hover': { backgroundColor: c('bg/hover') }, '&.Mui-focusVisible': focusRing }}>
          <Icon name="more_vert" size={18} />
        </ButtonBase>
      </div>
      {categories.length ? (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <LabelChip key={cat.label} tone={cat.tone}>
              {cat.label}
            </LabelChip>
          ))}
        </div>
      ) : null}
      <p style={{ margin: 0, ...t('Body/Reading'), color: c('text/default') }}>{summary}</p>
      {references.length ? (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {references.map((ref) => (
            <ReferenceChip key={ref} onClick={() => onReference?.(ref)}>
              {ref}
            </ReferenceChip>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export interface QuestionCardProps {
  number: string;
  question: ReactNode;
  options?: string[];
  value?: string | null;
  onChange?: (value: string) => void;
  analysis?: ReactNode;
  onComment?: () => void;
}

/** Guided analysis/Question card — Q number, question, radio answers, and the Analysis on bg/sunken. */
export function QuestionCard({ number, question, options = ['Yes', 'No'], value, onChange, analysis, onComment }: QuestionCardProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '14px 16px', borderRadius: r('lg'), backgroundColor: c('bg/surface'), boxShadow: border('line/default') }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ ...t('Small/Overline'), color: c('text/tertiary'), paddingTop: 1 }}>{number}</span>
        <span style={{ flex: 1, ...t('Body/Strong'), color: c('text/default') }}>{question}</span>
        <ButtonBase aria-label="Comment" onClick={onComment} sx={{ width: 20, height: 20, borderRadius: r('xs'), color: c('text/tertiary'), '&:hover': { color: c('text/default') }, '&.Mui-focusVisible': focusRing }}>
          <Icon name="chat_bubble" size={18} />
        </ButtonBase>
      </div>
      <div role="radiogroup" aria-label={typeof question === 'string' ? question : number} style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 26 }}>
        {options.map((o) => (
          <Radio key={o} name={`q-${number}`} value={o} label={o} checked={value === o} onChange={() => onChange?.(o)} />
        ))}
      </div>
      {analysis ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '10px 12px', borderRadius: r('sm'), backgroundColor: c('bg/sunken') }}>
          <span style={{ ...t('Small/Overline'), color: c('text/tertiary') }}>Analysis</span>
          <span style={{ ...t('Body/Default'), color: c('text/default') }}>{analysis}</span>
        </div>
      ) : null}
    </div>
  );
}

export type GpsNodeState = 'default' | 'answered' | 'current';

/** Guided analysis/GPS node — a question on the analysis map. Answered: line/strong. Current: accent, 2px. Conclusion: status/ok. */
export function GpsNode({ label, text, kind = 'question', state = 'default', onClick }: { label: string; text: ReactNode; kind?: 'question' | 'conclusion'; state?: GpsNodeState; onClick?: () => void }) {
  const conclusion = kind === 'conclusion';
  const current = !conclusion && state === 'current';
  const line: ColorToken = conclusion ? 'status/ok-line' : current ? 'accent/default' : state === 'answered' ? 'line/strong' : 'line/default';
  return (
    <ButtonBase
      onClick={onClick}
      aria-current={current ? 'step' : undefined}
      sx={{
        width: 220,
        minHeight: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        justifyContent: 'flex-start',
        gap: '4px',
        p: '10px 12px',
        textAlign: 'left',
        borderRadius: r('md'),
        backgroundColor: c(conclusion ? 'status/ok-bg' : current ? 'accent/subtle' : 'bg/surface'),
        boxShadow: border(line, current ? 2 : 1),
        '&:hover': conclusion || current ? {} : { boxShadow: border('line/strong') },
        '&.Mui-focusVisible': focusRing,
      }}
    >
      <span style={{ ...t('Small/Overline'), color: c(conclusion ? 'status/ok' : 'text/tertiary') }}>{label}</span>
      <span style={{ ...t('Small/Label'), color: c('text/default') }}>{text}</span>
    </ButtonBase>
  );
}

/* ───────────────────────── Spreadsheet ───────────────────────── */

export type SheetCellKind = 'corner' | 'column-header' | 'row-header' | 'text' | 'number' | 'total';

/** Spreadsheet/Cell — 26px, line/row on the right and bottom. Headers on bg/sunken; Total on bg/subrow; Selected = 2px focus/ring. */
export function SheetCell({ kind = 'text', selected, width, numeric = true, children, onClick }: { kind?: SheetCellKind; selected?: boolean; width?: number; /** Total cells: right-align (numbers) or not (labels). */ numeric?: boolean; children?: ReactNode; onClick?: () => void }) {
  const header = kind === 'corner' || kind === 'column-header' || kind === 'row-header';
  const style: CSSProperties = {
    height: 26,
    width: width ?? (kind === 'corner' || kind === 'row-header' ? 40 : 120),
    boxSizing: 'border-box',
    padding: '0 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: header ? 'center' : kind === 'number' || (kind === 'total' && numeric) ? 'flex-end' : 'flex-start',
    backgroundColor: c(header ? 'bg/sunken' : kind === 'total' ? 'bg/subrow' : 'bg/surface'),
    boxShadow: selected ? border('focus/ring', 2) : `inset -1px -1px 0 ${c('line/row')}`,
    ...t(header ? 'Small/Caption' : kind === 'total' ? 'Small/Label strong' : 'Small/Label'),
    color: c(header ? 'text/tertiary' : 'text/default'),
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    cursor: header ? 'default' : 'cell',
    flexShrink: 0,
  };
  return (
    <div role={header ? (kind === 'row-header' ? 'rowheader' : 'columnheader') : 'gridcell'} aria-selected={header ? undefined : !!selected} style={style} onClick={onClick}>
      {children}
    </div>
  );
}

/** Spreadsheet/Sheet tab — 30px; Selected: bg/surface with a 2px accent underline. */
export function SheetTab({ selected, children, onClick }: { selected?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <ButtonBase
      role="tab"
      aria-selected={!!selected}
      onClick={onClick}
      sx={{ height: 30, px: '14px', ...t(selected ? 'Small/Label strong' : 'Small/Label'), color: c(selected ? 'text/default' : 'text/secondary'), backgroundColor: selected ? c('bg/surface') : 'transparent', boxShadow: selected ? `inset 0 -2px 0 ${c('accent/default')}` : undefined, whiteSpace: 'nowrap', '&:hover': { color: c('text/default') }, '&.Mui-focusVisible': focusRing }}
    >
      {children}
    </ButtonBase>
  );
}

const colName = (i: number) => String.fromCharCode(65 + i);

export interface SpreadsheetProps {
  /** Rows of values; numbers are right-aligned. */
  rows: (string | number)[][];
  /** Indexes of rows drawn as totals. */
  totalRows?: number[];
  columnWidths?: number[];
  sheets?: string[];
  format?: (v: number) => string;
}

/** Spreadsheet — a grid of Spreadsheet/Cells with A B C headers and sheet tabs. Click a cell or use the arrow keys to select. */
export function Spreadsheet({ rows, totalRows = [], columnWidths = [], sheets = ['Sheet 1'], format = (v) => v.toLocaleString('en-US') }: SpreadsheetProps) {
  const [sel, setSel] = useState<[number, number]>([0, 0]);
  const [sheet, setSheet] = useState(0);
  const cols = Math.max(...rows.map((r) => r.length));
  const move = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    setSel(([r0, c0]) => [Math.min(rows.length - 1, Math.max(0, r0 + m[0])), Math.min(cols - 1, Math.max(0, c0 + m[1]))]);
  };
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignSelf: 'flex-start', maxWidth: '100%', boxShadow: border('line/default'), borderRadius: r('sm'), overflow: 'hidden' }}>
      <div role="grid" tabIndex={0} onKeyDown={move} aria-label="Spreadsheet" style={{ overflow: 'auto', outline: 'none' }}>
        <div role="row" style={{ display: 'flex' }}>
          <SheetCell kind="corner" />
          {Array.from({ length: cols }, (_, i) => (
            <SheetCell key={i} kind="column-header" width={columnWidths[i]}>
              {colName(i)}
            </SheetCell>
          ))}
        </div>
        {rows.map((row, ri) => (
          <div role="row" key={ri} style={{ display: 'flex' }}>
            <SheetCell kind="row-header">{ri + 1}</SheetCell>
            {Array.from({ length: cols }, (_, ci) => {
              const v = row[ci];
              const total = totalRows.includes(ri);
              return (
                <SheetCell key={ci} kind={total ? 'total' : typeof v === 'number' ? 'number' : 'text'} numeric={typeof v === 'number'} width={columnWidths[ci]} selected={sel[0] === ri && sel[1] === ci} onClick={() => setSel([ri, ci])}>
                  {typeof v === 'number' ? format(v) : v}
                </SheetCell>
              );
            })}
          </div>
        ))}
      </div>
      <div role="tablist" style={{ display: 'flex', backgroundColor: c('bg/sunken'), boxShadow: `inset 0 1px 0 ${c('line/default')}` }}>
        {sheets.map((s, i) => (
          <SheetTab key={s} selected={i === sheet} onClick={() => setSheet(i)}>
            {s}
          </SheetTab>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── Research ───────────────────────── */

/** Research/Guide chip — a guidance source in the search scope (balance glyph in source/auth). Selected: bg/selected + line/strong. */
export function GuideChip({ label, icon = 'balance', iconColor = 'source/auth', selected, onClick, onRemove }: { label: string; icon?: IconName; iconColor?: ColorToken; selected?: boolean; onClick?: () => void; onRemove?: () => void }) {
  return (
    <ButtonBase
      component="div"
      role="button"
      tabIndex={0}
      aria-pressed={!!selected}
      onClick={onClick}
      sx={{ height: 28, display: 'inline-flex', gap: '6px', px: '8px', borderRadius: r('sm'), backgroundColor: c(selected ? 'bg/selected' : 'bg/surface'), boxShadow: border(selected ? 'line/strong' : 'line/default'), ...t(selected ? 'Small/Label strong' : 'Small/Label'), color: c('text/default'), whiteSpace: 'nowrap', cursor: 'pointer', '&:hover': { backgroundColor: c(selected ? 'bg/selected' : 'bg/hover') }, '&.Mui-focusVisible': focusRing }}
    >
      <Icon name={icon} size={16} color={iconColor} />
      {label}
      {onRemove ? (
        <ButtonBase
          aria-label={`Remove ${label}`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          sx={{ width: 16, height: 16, borderRadius: r('xs'), color: c('text/tertiary'), '&:hover': { color: c('text/default') } }}
        >
          <Icon name="close" size={14} />
        </ButtonBase>
      ) : null}
    </ButtonBase>
  );
}

/** Research/Outline item — a heading in the research outline. Level 2 indents to 26px. Selected: bg/selected, strong. */
export function OutlineItem({ level = 1, selected, children, onClick }: { level?: 1 | 2; selected?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <ButtonBase
      aria-current={selected ? 'location' : undefined}
      onClick={onClick}
      sx={{ width: '100%', minHeight: 28, display: 'flex', justifyContent: 'flex-start', p: `5px 10px 5px ${level === 2 ? 26 : 12}px`, textAlign: 'left', borderRadius: r('sm'), backgroundColor: selected ? c('bg/selected') : 'transparent', ...t(selected ? 'Small/Label strong' : 'Small/Label'), color: c(selected ? 'text/default' : 'text/secondary'), '&:hover': { backgroundColor: c(selected ? 'bg/selected' : 'bg/hover'), color: c('text/default') }, '&.Mui-focusVisible': focusRing }}
    >
      <span style={ellipsis}>{children}</span>
    </ButtonBase>
  );
}

export interface SecResultCardProps {
  company: string;
  form: string;
  date: string;
  snippet: ReactNode;
  metadata?: ReactNode;
  onClick?: () => void;
}

/** Research/SEC result card — company, form tag in source/sec, filing date, the matching snippet and filer metadata. */
export function SecResultCard({ company, form, date, snippet, metadata, onClick }: SecResultCardProps) {
  return (
    <ButtonBase
      onClick={onClick}
      sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '6px', p: '12px 14px', textAlign: 'left', borderRadius: r('lg'), backgroundColor: c('bg/surface'), boxShadow: border('line/default'), '&:hover': { boxShadow: border('line/strong') }, '&.Mui-focusVisible': focusRing }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, height: 20 }}>
        <Icon name="account_balance" size={16} color="source/sec" />
        <span style={{ ...t('Body/Strong'), color: c('text/default'), ...ellipsis }}>{company}</span>
        <span style={{ padding: '1px 6px', borderRadius: r('xs'), backgroundColor: c('source/sec-bg'), boxShadow: border('source/sec-line'), ...t('Small/Chip'), color: c('source/sec') }}>{form}</span>
        <span style={{ flex: 1 }} />
        <span style={{ ...t('Small/Caption'), color: c('text/tertiary'), whiteSpace: 'nowrap' }}>{date}</span>
      </span>
      <span style={{ ...t('Body/Default'), color: c('text/default') }}>{snippet}</span>
      {metadata ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>{metadata}</span> : null}
    </ButtonBase>
  );
}

/* ───────────────────────── Workflows/Run row ───────────────────────── */

export interface WorkflowRunRowProps {
  name: string;
  status: { tone: StatusTone; label: string };
  date: string;
  /** 0–100. */
  progress: number;
  steps: string;
  icon?: IconName;
  onClick?: () => void;
}

/** Workflows/Run row — workflow name, Status, date, and a 4px accent progress bar with the step count. */
export function WorkflowRunRow({ name, status, date, progress, steps, icon = 'account_tree', onClick }: WorkflowRunRowProps) {
  const pct = Math.max(0, Math.min(100, progress));
  return (
    <ButtonBase
      onClick={onClick}
      sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: '8px', p: '12px 16px', textAlign: 'left', borderRadius: r('md'), backgroundColor: c('bg/surface'), boxShadow: border('line/default'), '&:hover': { boxShadow: border('line/strong') }, '&.Mui-focusVisible': focusRing }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Icon name={icon} size={18} color="text/secondary" />
        <span style={{ ...t('Body/Strong'), color: c('text/default'), ...ellipsis }}>{name}</span>
        <Status tone={status.tone}>{status.label}</Status>
        <span style={{ flex: 1 }} />
        <span style={{ ...t('Small/Caption'), color: c('text/tertiary'), whiteSpace: 'nowrap' }}>{date}</span>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${name} progress`} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: c('bg/active'), overflow: 'hidden' }}>
          <span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 2, backgroundColor: c('accent/default'), transition: 'width 200ms' }} />
        </span>
        <span style={{ ...t('Small/Caption'), color: c('text/tertiary'), whiteSpace: 'nowrap' }}>{steps}</span>
      </span>
    </ButtonBase>
  );
}
