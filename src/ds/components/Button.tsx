import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { forwardRef, type ReactNode } from 'react';
import { c, focusRing, r, t } from '../foundations/css';
import { AdvisorIcon, Icon, type IconName } from '../icons/Icon';

/* ───────────────────────── Button ───────────────────────── */

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'quiet' | 'danger' | 'success';
export type ButtonSize = 'small' | 'medium' | 'large';

const sizeSpec = {
  small: { height: 28, px: 10, gap: 6 },
  medium: { height: 32, px: 12, gap: 6 },
  large: { height: 38, px: 18, gap: 8 },
} as const;

const variantSpec = {
  primary: { bg: c('accent/default'), fg: c('accent/on-accent'), border: undefined, hover: c('accent/hover') },
  secondary: { bg: c('bg/surface'), fg: c('text/label'), border: c('line/input'), hover: c('bg/hover') },
  text: { bg: 'transparent', fg: c('text/label'), border: undefined, hover: c('bg/hover') },
  quiet: { bg: 'transparent', fg: c('text/secondary'), border: undefined, hover: c('bg/hover') },
  danger: { bg: c('status/danger-btn'), fg: c('media/on-media'), border: undefined, hover: undefined },
  success: { bg: c('status/ok-btn'), fg: c('media/on-media'), border: undefined, hover: undefined },
} as const;

const StyledButton = styled(ButtonBase, {
  shouldForwardProp: (p) => p !== 'dsVariant' && p !== 'dsSize' && p !== 'fullWidth',
})<{ dsVariant: ButtonVariant; dsSize: ButtonSize; fullWidth?: boolean }>(({ dsVariant, dsSize, fullWidth }) => {
  const s = sizeSpec[dsSize];
  const v = variantSpec[dsVariant];
  const filled = dsVariant === 'primary' || dsVariant === 'danger' || dsVariant === 'success';
  return {
    ...t('Body/Strong'),
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s.gap,
    height: s.height,
    padding: `0 ${s.px}px`,
    borderRadius: r('sm'),
    backgroundColor: v.bg,
    color: v.fg,
    boxShadow: v.border ? `inset 0 0 0 1px ${v.border}` : undefined,
    whiteSpace: 'nowrap',
    width: fullWidth ? '100%' : undefined,
    transition: 'background-color 120ms, filter 120ms',
    '&:hover': v.hover ? { backgroundColor: v.hover } : { filter: 'brightness(0.92)' },
    '&.Mui-focusVisible': focusRing,
    '&.Mui-disabled': {
      color: c('disabled/text'),
      backgroundColor: filled ? c('disabled/bg') : v.bg,
      boxShadow: dsVariant === 'secondary' ? `inset 0 0 0 1px ${c('line/default')}` : undefined,
      filter: 'none',
    },
  };
});

export interface ButtonProps extends Omit<ButtonBaseProps, 'children'> {
  /** Primary = contained (accent), Secondary = outlined, Text, Quiet = text in text-2, Danger, Success. */
  variant?: ButtonVariant;
  /** Small 28 / Medium 32 / Large 38. */
  size?: ButtonSize;
  startIcon?: IconName | ReactNode;
  endIcon?: IconName | ReactNode;
  fullWidth?: boolean;
  children?: ReactNode;
}

const renderIcon = (icon: IconName | ReactNode) => (typeof icon === 'string' ? <Icon name={icon as IconName} size={18} /> : icon);

/** Button — MUI ButtonBase themed to the Figma "Button" component set. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'medium', startIcon, endIcon, children, ...rest },
  ref,
) {
  return (
    <StyledButton ref={ref} dsVariant={variant} dsSize={size} {...rest}>
      {startIcon ? renderIcon(startIcon) : null}
      {children}
      {endIcon ? renderIcon(endIcon) : null}
    </StyledButton>
  );
});

/* ───────────────────────── Advisor button ───────────────────────── */

const StyledAdvisorButton = styled(ButtonBase)({
  ...t('Body/Strong'),
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  height: 28,
  padding: '0 10px',
  borderRadius: r('sm'),
  color: c('ai/text'),
  boxShadow: `inset 0 0 0 1px ${c('ai/default')}`,
  '&:hover': { backgroundColor: c('ai/subtle') },
  '&.Mui-focusVisible': focusRing,
  '&.Mui-disabled': { color: c('disabled/text'), boxShadow: `inset 0 0 0 1px ${c('line/default')}` },
});

/** Advisor button — opens the Advisor beside the page. The only button that wears --ai. */
export const AdvisorButton = forwardRef<HTMLButtonElement, Omit<ButtonBaseProps, 'children'> & { label?: string }>(function AdvisorButton(
  { label = 'Advisor', disabled, ...rest },
  ref,
) {
  return (
    <StyledAdvisorButton ref={ref} disabled={disabled} {...rest}>
      <AdvisorIcon size={18} color={disabled ? 'disabled/text' : 'ai/default'} />
      {label}
    </StyledAdvisorButton>
  );
});

/* ───────────────────────── Icon button ───────────────────────── */

export type IconButtonStyle = 'ghost' | 'outlined';

const StyledIconButton = styled(ButtonBase, {
  shouldForwardProp: (p) => p !== 'dsStyle' && p !== 'dsSize' && p !== 'active',
})<{ dsStyle: IconButtonStyle; dsSize: 'small' | 'medium'; active?: boolean }>(({ dsStyle, dsSize, active }) => ({
  width: dsSize === 'small' ? 28 : 32,
  height: dsSize === 'small' ? 28 : 32,
  flexShrink: 0,
  borderRadius: r('md'),
  color: c('text/label'),
  backgroundColor: active ? c('bg/active') : dsStyle === 'outlined' ? c('bg/surface') : 'transparent',
  boxShadow: dsStyle === 'outlined' ? `inset 0 0 0 1px ${c('line/input')}` : undefined,
  transition: 'background-color 120ms',
  '&:hover': { backgroundColor: c('bg/hover') },
  '&.Mui-focusVisible': focusRing,
  '&.Mui-disabled': {
    color: c('disabled/text'),
    boxShadow: dsStyle === 'outlined' ? `inset 0 0 0 1px ${c('line/default')}` : undefined,
  },
}));

export interface IconButtonProps extends Omit<ButtonBaseProps, 'children'> {
  icon: IconName;
  /** Accessible name — required, there is no visible label. */
  label: string;
  /** Small 28 / Medium 32. */
  size?: 'small' | 'medium';
  /** Ghost for toolbars and rows; Outlined beside a field (New conversation, Send). */
  variant?: IconButtonStyle;
  /** Pressed / toggled-on look. */
  active?: boolean;
  iconSize?: number;
}

/** Icon button — square, icon-only. 18px glyph in text-label. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, size = 'small', variant = 'ghost', active, iconSize = 18, ...rest },
  ref,
) {
  return (
    <StyledIconButton ref={ref} aria-label={label} title={label} dsStyle={variant} dsSize={size} active={active} aria-pressed={active} {...rest}>
      <Icon name={icon} size={iconSize} />
    </StyledIconButton>
  );
});
