import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import { styled } from '@mui/material/styles';
import { forwardRef, type ReactElement, type ReactNode } from 'react';
import { c, fadingLayer, focusRing, r, state, t } from '../foundations/css';
import { duration, press, pressTransition } from '../foundations/motion';
import { AdvisorIcon, Icon, type IconName } from '../icons/Icon';

/* ───────────────────────── Button ───────────────────────── */

export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'quiet' | 'danger' | 'success';
export type ButtonSize = 'small' | 'medium' | 'large';

const sizeSpec = {
  small: { height: 28, px: 10, iconPx: 6, text: 'Small/Label strong' },
  medium: { height: 32, px: 12, iconPx: 8, text: 'Body/Strong' },
  large: { height: 38, px: 16, iconPx: 10, text: 'Body/Strong' },
} as const;

const variantSpec = {
  primary: { bg: c('accent/default'), fg: c('accent/on-accent'), border: undefined, hover: c('accent/hover') },
  secondary: { bg: c('bg/surface'), fg: c('text/label'), border: c('line/input'), hover: undefined },
  text: { bg: 'transparent', fg: c('text/label'), border: undefined, hover: undefined },
  quiet: { bg: 'transparent', fg: c('text/secondary'), border: undefined, hover: undefined },
  danger: { bg: c('status/danger-btn'), fg: c('media/on-media'), border: undefined, hover: undefined },
  success: { bg: c('status/ok-btn'), fg: c('media/on-media'), border: undefined, hover: undefined },
} as const;

const StyledButton = styled(ButtonBase, {
  shouldForwardProp: (p) => p !== 'dsVariant' && p !== 'dsSize' && p !== 'fullWidth' && p !== 'hasStartIcon' && p !== 'active',
})<{ dsVariant: ButtonVariant; dsSize: ButtonSize; fullWidth?: boolean; hasStartIcon: boolean; active?: boolean }>(({ dsVariant, dsSize, fullWidth, hasStartIcon, active }) => {
  const s = sizeSpec[dsSize];
  const v = variantSpec[dsVariant];
  const filled = dsVariant === 'primary' || dsVariant === 'danger' || dsVariant === 'success';
  return {
    ...t(s.text),
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: s.height,
    // The start side is tighter when it holds an icon, to balance the glyph's own margin.
    padding: `0 ${s.px}px 0 ${hasStartIcon ? s.iconPx : s.px}px`,
    borderRadius: r('sm'),
    backgroundColor: v.bg,
    color: v.fg,
    boxShadow: v.border ? `inset 0 0 0 1px ${v.border}` : undefined,
    whiteSpace: 'nowrap',
    width: fullWidth ? '100%' : undefined,
    ...(filled ? {} : { backgroundImage: fadingLayer, '--layer': active ? state.active : undefined }),
    ...press,
    transition: `background-color ${duration.fast}ms, filter ${duration.fast}ms, --layer ${duration.fast}ms, ${pressTransition}`,
    '&:hover': v.hover ? { backgroundColor: v.hover } : filled ? { filter: 'brightness(0.92)' } : { '--layer': active ? state.active : state.hover },
    '&:active': { ...press['&:active'], ...(filled ? {} : { '--layer': state.active }) },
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
  /** What it opens is open. Shows on Secondary, Text and Quiet. */
  active?: boolean;
  children?: ReactNode;
}

const renderIcon = (icon: IconName | ReactNode, size: number) => (typeof icon === 'string' ? <Icon name={icon as IconName} size={size} /> : icon);

/** Button — MUI ButtonBase themed to the Figma "Button" component set. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'medium', startIcon, endIcon, active, children, ...rest },
  ref,
) {
  return (
    <StyledButton ref={ref} active={active} aria-pressed={active} dsVariant={variant} dsSize={size} hasStartIcon={!!startIcon} {...rest}>
      {startIcon ? renderIcon(startIcon, 16) : null}
      {children}
      {endIcon ? renderIcon(endIcon, 18) : null}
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
  backgroundColor: dsStyle === 'outlined' ? c('bg/surface') : 'transparent',
  backgroundImage: fadingLayer,
  '--layer': active ? state.active : undefined,
  boxShadow: dsStyle === 'outlined' ? `inset 0 0 0 1px ${c('line/input')}` : undefined,
  ...press,
  transition: `--layer ${duration.fast}ms, ${pressTransition}`,
  '&:hover': { '--layer': active ? state.active : state.hover },
  '&:active': { ...press['&:active'], '--layer': state.active },
  '&.Mui-focusVisible': focusRing,
  '&.Mui-disabled': {
    color: c('disabled/text'),
    boxShadow: dsStyle === 'outlined' ? `inset 0 0 0 1px ${c('line/default')}` : undefined,
  },
}));

export interface IconButtonProps extends Omit<ButtonBaseProps, 'children'> {
  /** A Material Symbols name, or an element such as <LucideIcon name="bell" />. */
  icon: IconName | ReactElement;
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

/** Icon button — square, icon-only. 16px glyph in text-label. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, size = 'small', variant = 'ghost', active, iconSize = 16, ...rest },
  ref,
) {
  return (
    <StyledIconButton ref={ref} aria-label={label} title={label} dsStyle={variant} dsSize={size} active={active} aria-pressed={active} {...rest}>
      {typeof icon === 'string' ? <Icon name={icon} size={iconSize} /> : icon}
    </StyledIconButton>
  );
});
