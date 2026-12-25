import MuiDialog, { type DialogProps as MuiDialogProps } from '@mui/material/Dialog';
import MuiMenu, { type MenuProps as MuiMenuProps } from '@mui/material/Menu';
import MuiMenuItem, { type MenuItemProps as MuiMenuItemProps } from '@mui/material/MenuItem';
import MuiTooltip, { type TooltipProps } from '@mui/material/Tooltip';
import { useId, type ReactNode } from 'react';
import { c, fx, r, state, t } from '../foundations/css';
import { Icon, type IconName } from '../icons/Icon';
import { Button, IconButton, type ButtonProps } from './Button';

/* ───────────────────────── Dialog ───────────────────────── */

export interface DialogHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  onClose?: () => void;
  titleId?: string;
}

/** Dialog/Header — title (Title/Dialog), optional subtitle, close. */
export function DialogHeader({ title, subtitle, onClose, titleId }: DialogHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '20px 16px 12px 24px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <h2 id={titleId} style={{ ...t('Title/Dialog'), color: c('text/default'), margin: 0 }}>
          {title}
        </h2>
        {subtitle ? <p style={{ ...t('Body/Default'), color: c('text/secondary'), margin: 0 }}>{subtitle}</p> : null}
      </div>
      {onClose ? <IconButton icon="close" label="Close" onClick={onClose} /> : null}
    </div>
  );
}

export interface DialogFooterProps {
  /** Helper or missing-item text on the left. */
  helper?: ReactNode;
  cancelLabel?: string;
  onCancel?: () => void;
  primary?: ButtonProps & { label: ReactNode };
}

/** Dialog/Footer — helper text left; Cancel and the primary action right. Use variant "danger" for destructive. */
export function DialogFooter({ helper, cancelLabel = 'Cancel', onCancel, primary }: DialogFooterProps) {
  const { label, ...primaryProps } = primary ?? { label: null };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px 20px' }}>
      <span style={{ flex: 1, ...t('Small/Caption'), color: c('text/tertiary') }}>{helper}</span>
      {onCancel ? (
        <Button variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
      ) : null}
      {primary ? <Button {...primaryProps}>{label}</Button> : null}
    </div>
  );
}

export interface DialogProps extends Omit<MuiDialogProps, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: DialogFooterProps;
  width?: number;
}

/** Dialog — bg/raised, radius/lg, Elevation/3, Dialog/Header + body + Dialog/Footer. Default width 440 (Size/dialog). */
export function Dialog({ title, subtitle, footer, width = 440, children, onClose, ...rest }: DialogProps) {
  const titleId = useId();
  return (
    <MuiDialog
      aria-labelledby={titleId}
      onClose={onClose}
      PaperProps={{ sx: { width, maxWidth: 'calc(100vw - 32px)', m: 2, backgroundColor: c('bg/raised'), borderRadius: r('lg'), boxShadow: fx('Elevation/3 Dialog') } }}
      {...rest}
    >
      <DialogHeader title={title} subtitle={subtitle} titleId={titleId} onClose={onClose ? () => onClose({}, 'backdropClick') : undefined} />
      <div style={{ padding: '4px 24px 8px', ...t('Body/Default'), color: c('text/default') }}>{children}</div>
      {footer ? <DialogFooter {...footer} /> : null}
    </MuiDialog>
  );
}

/* ───────────────────────── Menu ───────────────────────── */

/** Menu — bg/raised, radius/md, 1px line/default, Elevation/2, 4px vertical padding. */
export function Menu({ PaperProps, ...rest }: MuiMenuProps) {
  return (
    <MuiMenu
      PaperProps={{
        ...PaperProps,
        sx: { backgroundColor: c('bg/raised'), borderRadius: r('md'), boxShadow: `${fx('Elevation/2 Menu')}, inset 0 0 0 1px ${c('line/default')}`, minWidth: 200, mt: 0.5, ...PaperProps?.sx },
      }}
      MenuListProps={{ sx: { py: '4px' } }}
      {...rest}
    />
  );
}

export interface MenuItemProps extends MuiMenuItemProps {
  icon?: IconName;
  /** Danger = status/danger glyph and label. */
  danger?: boolean;
  /** Second line in text-tertiary. */
  description?: ReactNode;
  endIcon?: IconName;
}

/** Menu/Item — one row (MUI MenuItem): 32px, 18px glyph in text-secondary, Body/Default. Hover = state/hover, selected and focused = state/active. */
export function MenuItem({ icon, danger, description, endIcon, children, sx, ...rest }: MenuItemProps) {
  return (
    <MuiMenuItem
      sx={[
        {
          ...t('Body/Default'),
          minHeight: 32,
          gap: '10px',
          padding: '6px 12px',
          color: danger ? c('status/danger') : c('text/default'),
          '&:hover': { backgroundColor: state.hover },
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: state.active },
          '&.Mui-focusVisible': { backgroundColor: state.active },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    >
      {icon ? <Icon name={icon} size={18} color={danger ? 'status/danger' : 'text/secondary'} /> : null}
      <span style={{ display: 'flex', flexDirection: 'column', gap: 1, flex: 1, minWidth: 0 }}>
        <span>{children}</span>
        {description ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>{description}</span> : null}
      </span>
      {endIcon ? <Icon name={endIcon} size={18} color="text/secondary" /> : null}
    </MuiMenuItem>
  );
}

/** Menu/Group label — a caption above a group of menu items. */
export function MenuGroupLabel({ children }: { children: ReactNode }) {
  return <li style={{ listStyle: 'none', padding: '8px 12px 4px', ...t('Small/Group label'), color: c('text/tertiary') }}>{children}</li>;
}

/* ───────────────────────── Tooltip ───────────────────────── */

/** Tooltip — Small/Tooltip on overlay/tooltip. */
export function Tooltip(props: TooltipProps) {
  return <MuiTooltip enterDelay={400} {...props} />;
}
