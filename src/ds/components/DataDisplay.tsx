import ButtonBase from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { Fragment, useRef, useState, type ReactNode } from 'react';
import { c, focusRing, r, state, stateLayer, t } from '../foundations/css';
import type { ColorToken } from '../foundations/tokens';
import { Icon, type IconName } from '../icons/Icon';
import { Button, IconButton, type ButtonProps } from './Button';

/* ───────────────────────── Divider/Text ───────────────────────── */

/** Divider/Text — a rule with a word in the middle ("or"). */
export function TextDivider({ children = 'or' }: { children?: ReactNode }) {
  const line = <span style={{ flex: 1, height: 1, backgroundColor: c('line/default') }} />;
  return (
    <div role="separator" style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
      {line}
      <span style={{ ...t('Small/Caption'), color: c('text/secondary') }}>{children}</span>
      {line}
    </div>
  );
}

/* ───────────────────────── Breadcrumb ───────────────────────── */

export interface BreadcrumbProps {
  items: { label: string; onClick?: () => void }[];
}

/** Breadcrumb — parents in text-secondary, "/" in text-faint, current in text-default. */
export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: 6, ...t('Body/Default') }}>
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${item.label}-${i}`}>
            {last ? (
              <span aria-current="page" style={{ color: c('text/default') }}>
                {item.label}
              </span>
            ) : (
              <ButtonBase onClick={item.onClick} sx={{ ...t('Body/Default'), color: c('text/secondary'), '&:hover': { color: c('text/default'), textDecoration: 'underline' }, '&.Mui-focusVisible': focusRing }}>
                {item.label}
              </ButtonBase>
            )}
            {!last ? <span style={{ color: c('text/faint') }}>/</span> : null}
          </Fragment>
        );
      })}
    </nav>
  );
}

/* ───────────────────────── Page header ───────────────────────── */

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** The page's primary action, on the right. */
  action?: ReactNode;
}

/** Page header — h1 (Title/Page) + one line of description in text-secondary, primary action on the right. */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <h1 style={{ ...t('Title/Page'), color: c('text/default'), margin: 0 }}>{title}</h1>
        {description ? <p style={{ ...t('Body/Default'), color: c('text/secondary'), margin: 0 }}>{description}</p> : null}
      </div>
      {action}
    </header>
  );
}

/* ───────────────────────── Table ───────────────────────── */

export type SortState = 'none' | 'inactive' | 'asc' | 'desc';

const HeaderCellRoot = styled('th', { shouldForwardProp: (p) => p !== 'align' })<{ align: 'left' | 'right' }>(({ align }) => ({
  height: 38,
  padding: '0 16px',
  backgroundColor: c('bg/sunken'),
  borderBottom: `1px solid ${c('line/default')}`,
  textAlign: align,
  fontWeight: 'inherit',
  whiteSpace: 'nowrap',
  '& .inner': { display: 'inline-flex', alignItems: 'center', gap: 4, flexDirection: align === 'right' ? 'row-reverse' : 'row' },
}));

export interface TableHeaderCellProps {
  children: ReactNode;
  align?: 'left' | 'right';
  /** None = not sortable; inactive = sortable, faint arrow; asc/desc = active sort. */
  sort?: SortState;
  onSort?: () => void;
  width?: number | string;
}

/** Table/Header cell — 12.5/500 on bg-sunken. Active sort is text + arrow; inactive sortable shows a faint arrow. */
export function TableHeaderCell({ children, align = 'left', sort = 'none', onSort, width }: TableHeaderCellProps) {
  const active = sort === 'asc' || sort === 'desc';
  const label = <span style={{ ...t('Small/Label strong'), color: active ? c('text/default') : c('text/tertiary') }}>{children}</span>;
  const arrow =
    sort === 'none' ? null : <Icon name={sort === 'desc' || sort === 'inactive' ? 'arrow_downward' : 'arrow_upward'} size={15} color={active ? 'text/default' : 'text/tertiary'} />;
  return (
    <HeaderCellRoot align={align} style={{ width }} aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : undefined} scope="col">
      {sort === 'none' ? (
        <span className="inner">{label}</span>
      ) : (
        <ButtonBase className="inner" onClick={onSort} sx={{ '&.Mui-focusVisible': focusRing }}>
          {label}
          {arrow}
        </ButtonBase>
      )}
    </HeaderCellRoot>
  );
}

export type TableCellType = 'text' | 'secondary' | 'muted' | 'title' | 'numeric';

export interface TableCellProps {
  type?: TableCellType;
  children: ReactNode;
  /** For type="title": the second line. */
  description?: ReactNode;
}

const cellColor: Record<Exclude<TableCellType, 'title'>, ColorToken> = { text: 'text/default', secondary: 'text/secondary', muted: 'text/tertiary', numeric: 'text/default' };

/** Table/Cell — rows are 1px line-row apart. Title = name + description; Numeric is right-aligned. */
export function TableCell({ type = 'text', children, description }: TableCellProps) {
  return (
    <td
      style={{
        height: 58,
        padding: '0 16px',
        borderBottom: `1px solid ${c('line/row')}`,
        textAlign: type === 'numeric' ? 'right' : 'left',
        fontVariantNumeric: type === 'numeric' ? 'tabular-nums' : undefined,
        ...t('Body/Default'),
        color: type === 'title' ? undefined : c(cellColor[type]),
      }}
    >
      {type === 'title' ? (
        <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ ...t('Body/Strong'), color: c('text/default') }}>{children}</span>
          {description ? <span style={{ ...t('Small/Label'), color: c('text/tertiary') }}>{description}</span> : null}
        </span>
      ) : (
        children
      )}
    </td>
  );
}

/** Table — wraps header and body rows on bg-surface. */
export function Table({ head, children }: { head: ReactNode; children: ReactNode }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: c('bg/surface') }}>
      <thead>
        <tr>{head}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

export const TableRow = styled('tr')({ '&:hover td': { backgroundColor: state.hover } });

/* ───────────────────────── Count badge ───────────────────────── */

export type CountTone = 'neutral' | 'accent' | 'auth' | 'orange' | 'teal' | 'ai' | 'danger';
const countTone: Record<CountTone, [ColorToken, ColorToken]> = {
  neutral: ['bg/sunken', 'text/secondary'],
  accent: ['accent/default', 'accent/on-accent'],
  auth: ['source/auth', 'media/on-media'],
  orange: ['ref/5', 'media/on-media'],
  teal: ['ref/6', 'media/on-media'],
  ai: ['ai/default', 'media/on-media'],
  danger: ['status/danger', 'media/on-media'],
};

/** Count badge — a count next to a label. */
export function CountBadge({ count, tone = 'neutral' }: { count: ReactNode; tone?: CountTone }) {
  const [bg, fg] = countTone[tone];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 18, minWidth: 18, padding: '0 6px', borderRadius: 3, backgroundColor: c(bg), color: c(fg), ...t('Small/Group label') }}>
      {count}
    </span>
  );
}

/* ───────────────────────── Status ───────────────────────── */

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral' | 'info' | 'ai';
const statusDot: Record<StatusTone, ColorToken> = { success: 'status/ok', warning: 'status/warn', danger: 'status/danger', neutral: 'text/faint', info: 'control/default', ai: 'ai/default' };

/** Status — a dot and a word. The dot carries the meaning. */
export function Status({ tone = 'neutral', children }: { tone?: StatusTone; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, ...t('Body/Default'), color: c('text/default') }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: c(statusDot[tone]), flexShrink: 0 }} />
      {children}
    </span>
  );
}

/* ───────────────────────── Label chip ───────────────────────── */

export type LabelTone = 'purple' | 'green' | 'orange' | 'teal' | 'red' | 'neutral' | 'blue' | 'pink' | 'brown';
const labelTone: Record<LabelTone, ColorToken> = { purple: 'ref/4', green: 'ref/2', orange: 'ref/5', teal: 'ref/6', red: 'ref/3', neutral: 'text/secondary', blue: 'ref/1', pink: 'ref/7', brown: 'ref/8' };

/** Label chip — a user-defined label from the ref/* identity ramp. Tint 8%, border 30%. */
export function LabelChip({ tone = 'neutral', children }: { tone?: LabelTone; children: ReactNode }) {
  const col = c(labelTone[tone]);
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 20,
        padding: '0 6px',
        borderRadius: 3,
        color: col,
        backgroundColor: `color-mix(in srgb, ${col} 8%, transparent)`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${col} 30%, transparent)`,
        ...t('Small/Chip'),
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

/* ───────────────────────── Empty state ───────────────────────── */

export interface EmptyStateProps {
  icon?: IconName;
  title: ReactNode;
  description?: ReactNode;
  action?: ButtonProps & { label: ReactNode };
}

/** Empty state — location icon in text/faint, a title, one sentence, and the action that fills it. */
export function EmptyState({ icon = 'description', title, description, action }: EmptyStateProps) {
  const { label, ...buttonProps } = action ?? { label: null };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '48px 24px', textAlign: 'center' }}>
      <Icon name={icon} size={40} color="text/faint" />
      <span style={{ ...t('Title/Card'), color: c('text/default') }}>{title}</span>
      {description ? <span style={{ ...t('Body/Default'), color: c('text/secondary'), maxWidth: 360 }}>{description}</span> : null}
      {action ? (
        <>
          <span style={{ height: 4 }} />
          <Button {...buttonProps}>{label}</Button>
        </>
      ) : null}
    </div>
  );
}

/* ───────────────────────── Dropzone ───────────────────────── */

export interface DropzoneProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
}

/** Dropzone — the file picker in upload dialogs: dashed line/strong box on bg/sunken, radius/lg. */
export function Dropzone({ onFiles, accept, multiple = true }: DropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles(Array.from(e.dataTransfer.files));
      }}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
        padding: '20px 16px',
        borderRadius: r('lg'),
        border: `1px dashed ${c('line/strong')}`,
        backgroundColor: c('bg/sunken'),
        backgroundImage: over ? stateLayer('active') : undefined,
      }}
    >
      <Icon name="upload_file" size={24} color="text/tertiary" />
      <span style={{ ...t('Body/Default'), color: c('text/secondary') }}>
        Drop files here, or{' '}
        <ButtonBase onClick={() => input.current?.click()} sx={{ ...t('Body/Strong'), color: c('text/default'), textDecoration: 'underline', verticalAlign: 'baseline', '&.Mui-focusVisible': focusRing }}>
          choose files
        </ButtonBase>
      </span>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => onFiles(Array.from(e.target.files ?? []))} />
    </div>
  );
}

/* ───────────────────────── File row ───────────────────────── */

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** File row — a chosen file in an upload dialog: type icon, name, size, remove. */
export function FileRow({ name, size, icon = 'description', onRemove }: { name: string; size?: string; icon?: IconName; onRemove?: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 40, padding: '0 4px 0 12px', borderRadius: 4, backgroundColor: c('bg/surface'), boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
      <Icon name={icon} size={18} color="text/secondary" />
      <span style={{ ...t('Body/Default'), color: c('text/default'), flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
      {size ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>{size}</span> : null}
      {onRemove ? <IconButton icon="close" label={`Remove ${name}`} onClick={onRemove} /> : null}
    </div>
  );
}

/* ───────────────────────── Pager ───────────────────────── */

export interface PagerProps {
  page: number;
  pageSize?: number;
  total: number;
  onPageChange: (page: number) => void;
}

/** Pager — the table footer pager: 25 rows a page. */
export function Pager({ page, pageSize = 25, total, onPageChange }: PagerProps) {
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <span style={{ ...t('Small/Caption'), color: c('text/secondary'), marginRight: 4 }}>
        {from}–{to} of {total}
      </span>
      <IconButton icon="chevron_left" label="Previous page" disabled={page === 0} onClick={() => onPageChange(page - 1)} />
      <IconButton icon="chevron_right" label="Next page" disabled={to >= total} onClick={() => onPageChange(page + 1)} />
    </div>
  );
}
