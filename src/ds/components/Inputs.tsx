import ButtonBase, { type ButtonBaseProps } from '@mui/material/ButtonBase';
import InputBase, { type InputBaseProps } from '@mui/material/InputBase';
import MenuItemBase from '@mui/material/MenuItem';
import SelectBase, { type SelectProps as MuiSelectProps } from '@mui/material/Select';
import { styled } from '@mui/material/styles';
import { forwardRef, useId, type ReactNode } from 'react';
import { c, focusRing, fx, r, state, stateLayer, t } from '../foundations/css';
import { duration, easeOut } from '../foundations/motion';
import { Icon, type IconName } from '../icons/Icon';

/* ───────────────────────── Input ───────────────────────── */

const fieldBox = {
  backgroundColor: c('bg/surface'),
  borderRadius: r('sm'),
  boxShadow: `inset 0 0 0 1px ${c('line/input')}`,
  color: c('text/default'),
  transition: `box-shadow ${duration.fast}ms`,
  '&:hover': { boxShadow: `inset 0 0 0 1px ${c('line/strong')}` },
  '&.Mui-focused': { boxShadow: `inset 0 0 0 1px ${c('focus/ring')}, 0 0 0 2px color-mix(in srgb, ${c('focus/ring')} 25%, transparent)` },
  '&.Mui-disabled': { backgroundColor: c('bg/sunken'), color: c('disabled/text') },
  '&.Mui-error': { boxShadow: `inset 0 0 0 1px ${c('status/danger')}` },
  '& input::placeholder, & textarea::placeholder': { color: c('text/muted'), opacity: 1 },
};

const StyledInput = styled(InputBase, { shouldForwardProp: (p) => p !== 'dsSize' })<{ dsSize: 'medium' | 'large' }>(({ dsSize }) => ({
  ...t('Body/Default'),
  ...fieldBox,
  height: dsSize === 'large' ? 40 : 32,
  padding: '0 10px',
  gap: 8,
  '& .MuiInputBase-input': { padding: 0, height: 18 },
}));

export interface InputProps extends Omit<InputBaseProps, 'size' | 'startAdornment'> {
  /** Medium 32 / Large 40. */
  size?: 'medium' | 'large';
  /** Leading glyph in text-muted. Defaults to "search"; pass null for a plain field. */
  icon?: IconName | null;
}

/** Input — text and search field. 1px line-input border, r-sm, placeholder in text-muted. */
export const Input = forwardRef<HTMLDivElement, InputProps>(function Input({ size = 'medium', icon = 'search', ...rest }, ref) {
  return <StyledInput ref={ref} dsSize={size} startAdornment={icon ? <Icon name={icon} size={18} color="text/muted" /> : undefined} {...rest} />;
});

/* ───────────────────────── Select (compact toolbar filter) ───────────────────────── */

const menuPaper = {
  backgroundColor: c('bg/raised'),
  borderRadius: r('md'),
  boxShadow: `${fx('Elevation/2 Menu')}, inset 0 0 0 1px ${c('line/default')}`,
  marginTop: 4,
  '& .MuiList-root': { padding: '4px 0' },
};

const StyledSelect = styled(SelectBase)({
  ...t('Small/Label'),
  ...fieldBox,
  height: 32,
  '& .MuiSelect-select': { padding: '0 28px 0 12px !important', display: 'flex', alignItems: 'center', height: '32px !important', minHeight: 0 },
  '& fieldset': { display: 'none' },
  '& .chevron': { position: 'absolute', right: 8, pointerEvents: 'none' },
}) as unknown as typeof SelectBase;

export interface SelectOption<V extends string = string> {
  value: V;
  label: ReactNode;
}

export interface SelectProps<V extends string = string> extends Omit<MuiSelectProps<V>, 'children' | 'onChange' | 'variant'> {
  options: SelectOption<V>[];
  onChange?: (value: V) => void;
}

/** Select — compact select for a toolbar filter (12.5px value, 16px chevron). */
export function Select<V extends string = string>({ options, onChange, ...rest }: SelectProps<V>) {
  return (
    <StyledSelect
      variant="standard"
      input={<InputBase />}
      IconComponent={() => <Icon className="chevron" name="expand_more" size={16} color="text/tertiary" />}
      MenuProps={{ PaperProps: { sx: menuPaper } }}
      onChange={(e) => onChange?.(e.target.value as V)}
      {...(rest as MuiSelectProps<V>)}
    >
      {options.map((o) => (
        <MenuItemBase key={o.value} value={o.value} sx={{ ...t('Body/Default'), minHeight: 32, '&:hover': { backgroundColor: state.hover }, '&.Mui-focusVisible, &.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible': { backgroundColor: state.active } }}>
          {o.label}
        </MenuItemBase>
      ))}
    </StyledSelect>
  );
}

/* ───────────────────────── Switch ───────────────────────── */

const SwitchRoot = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'on' })<{ on: boolean }>(({ on }) => ({
  width: 32,
  height: 18,
  padding: 2,
  borderRadius: r('sm'),
  justifyContent: 'flex-start',
  backgroundColor: on ? c('control/default') : c('line/input'),
  flexShrink: 0,
  transition: `background-color ${duration.fast}ms`,
  '& .thumb': { width: 14, height: 14, borderRadius: r('xs'), backgroundColor: c('bg/surface'), boxShadow: '0 1px 1px rgba(16,24,40,0.12)', transform: on ? 'translateX(14px)' : 'none', transition: `transform ${duration.fast}ms ${easeOut}`, '@media (prefers-reduced-motion: reduce)': { transition: 'none' } },
  '&.Mui-focusVisible': focusRing,
  '&.Mui-disabled': { opacity: 0.5 },
}));

export interface SwitchProps extends Omit<ButtonBaseProps, 'onChange' | 'children'> {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
}

/** Switch — a setting a person turns on. On = --control (deep blue), never --ai or --accent. */
export function Switch({ checked, onChange, label, disabled, ...rest }: SwitchProps) {
  const id = useId();
  const control = (
    <SwitchRoot role="switch" aria-checked={checked} aria-labelledby={label ? id : undefined} on={checked} disabled={disabled} onClick={() => onChange?.(!checked)} {...rest}>
      <span className="thumb" />
    </SwitchRoot>
  );
  if (!label) return control;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {control}
      <span id={id} style={{ ...t('Small/Caption'), color: c('text/secondary'), cursor: 'default' }} onClick={() => !disabled && onChange?.(!checked)}>
        {label}
      </span>
    </span>
  );
}

/* ───────────────────────── Checkbox ───────────────────────── */

const ControlLabel = styled('label', { shouldForwardProp: (p) => p !== 'disabled' })<{ disabled?: boolean }>(({ disabled }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  ...t('Body/Default'),
  color: disabled ? c('disabled/text') : c('text/default'),
  cursor: disabled ? 'default' : 'pointer',
  position: 'relative',
  '& input': { position: 'absolute', opacity: 0, width: 16, height: 16, margin: 0, cursor: 'inherit' },
  '& input:focus-visible + .box': focusRing,
}));

export interface CheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
}

/** Checkbox — control/default when checked, line/strong when not. */
export function Checkbox({ checked, indeterminate, onChange, label, disabled }: CheckboxProps) {
  const on = checked || indeterminate;
  return (
    <ControlLabel disabled={disabled}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        ref={(el) => {
          if (el) el.indeterminate = !!indeterminate;
        }}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <span
        className="box"
        style={{
          width: 16,
          height: 16,
          borderRadius: 3,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? c('control/default') : c('bg/surface'),
          boxShadow: on ? undefined : `inset 0 0 0 1.5px ${c('line/strong')}`,
          opacity: disabled ? 0.5 : 1,
          flexShrink: 0,
        }}
      >
        {on ? <Icon name={indeterminate ? 'remove' : 'check'} size={14} color="media/on-media" /> : null}
      </span>
      {label}
    </ControlLabel>
  );
}

/* ───────────────────────── Radio ───────────────────────── */

export interface RadioProps {
  checked: boolean;
  onChange?: () => void;
  label?: ReactNode;
  name?: string;
  value?: string;
  disabled?: boolean;
}

/** Radio — control/default ring and dot when selected. */
export function Radio({ checked, onChange, label, name, value, disabled }: RadioProps) {
  return (
    <ControlLabel disabled={disabled}>
      <input type="radio" checked={checked} name={name} value={value} disabled={disabled} onChange={() => onChange?.()} />
      <span
        className="box"
        style={{
          width: 16,
          height: 16,
          borderRadius: 999,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c('bg/surface'),
          boxShadow: `inset 0 0 0 1.5px ${checked ? c('control/default') : c('line/strong')}`,
          opacity: disabled ? 0.5 : 1,
          flexShrink: 0,
        }}
      >
        {checked ? <span style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: c('control/default') }} /> : null}
      </span>
      {label}
    </ControlLabel>
  );
}

/* ───────────────────────── Field (label above) ───────────────────────── */

export interface FieldProps extends Omit<InputBaseProps, 'size'> {
  label: string;
  helper?: ReactNode;
  /** Text (32px box), Textarea (80px box), Select (chevron). */
  kind?: 'text' | 'textarea' | 'select';
  /** For kind="select". */
  options?: SelectOption[];
}

const FieldBox = styled(InputBase)({
  ...t('Body/Default'),
  ...fieldBox,
  width: '100%',
  minHeight: 32,
  padding: '0 10px',
  '&.MuiInputBase-multiline': { padding: '8px 10px', minHeight: 80, alignItems: 'flex-start' },
  '& .MuiInputBase-input': { padding: 0 },
  '& .MuiInputBase-inputMultiline': { minHeight: 64 },
});

const NativeSelectBox = styled('div')({
  position: 'relative',
  width: '100%',
  '& select': {
    ...t('Body/Default'),
    appearance: 'none',
    width: '100%',
    height: 32,
    padding: '0 36px 0 10px',
    border: 0,
    borderRadius: r('sm'),
    backgroundColor: c('bg/surface'),
    boxShadow: `inset 0 0 0 1px ${c('line/input')}`,
    cursor: 'pointer',
    '&:hover': { boxShadow: `inset 0 0 0 1px ${c('line/strong')}` },
    '&:focus-visible': { outline: 'none', boxShadow: `inset 0 0 0 1px ${c('focus/ring')}` },
  },
  '& .chevron': { position: 'absolute', right: 10, top: 7, pointerEvents: 'none' },
});

/** Field — a labelled form control: label above (Small/Label strong), 32px box, optional helper. */
export function Field({ label, helper, kind = 'text', options = [], id, error, ...rest }: FieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      <label htmlFor={fieldId} style={{ ...t('Small/Label strong'), color: c('text/label') }}>
        {label}
      </label>
      {kind === 'select' ? (
        <NativeSelectBox>
          <select
            id={fieldId}
            value={(rest.value as string) ?? ''}
            disabled={rest.disabled}
            onChange={rest.onChange as unknown as React.ChangeEventHandler<HTMLSelectElement>}
            style={{ color: rest.value ? c('text/default') : c('text/muted') }}
          >
            {rest.placeholder ? (
              <option value="" disabled>
                {rest.placeholder}
              </option>
            ) : null}
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {typeof o.label === 'string' ? o.label : o.value}
              </option>
            ))}
          </select>
          <Icon name="expand_more" size={18} color="text/tertiary" className="chevron" />
        </NativeSelectBox>
      ) : (
        <FieldBox id={fieldId} multiline={kind === 'textarea'} error={error} {...rest} />
      )}
      {helper ? <span style={{ ...t('Small/Caption'), color: error ? c('status/danger') : c('text/tertiary') }}>{helper}</span> : null}
    </div>
  );
}

/* ───────────────────────── Field/Outlined (floating label) ───────────────────────── */

export interface OutlinedFieldProps extends Omit<InputBaseProps, 'size'> {
  label: string;
  kind?: 'text' | 'textarea' | 'select' | 'date';
  /** Fill behind the field, so the floating label sits on the same colour. */
  surface?: 'bg/surface' | 'bg/app' | 'bg/raised';
}

/** Field/Outlined — MUI TextField size small look, label in the top border. */
export function OutlinedField({ label, kind = 'text', surface = 'bg/surface', id, ...rest }: OutlinedFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const end = kind === 'select' ? 'arrow_drop_down' : kind === 'date' ? 'calendar_today' : null;
  return (
    <div style={{ position: 'relative', paddingTop: 6, width: '100%' }}>
      <FieldBox
        id={fieldId}
        multiline={kind === 'textarea'}
        type={kind === 'date' ? 'date' : undefined}
        sx={{ padding: kind === 'textarea' ? '10px 12px' : '0 8px 0 12px', minHeight: kind === 'textarea' ? 64 : 32, backgroundColor: c(surface) }}
        endAdornment={end ? <Icon name={end} size={kind === 'select' ? 20 : 18} color="text/secondary" /> : undefined}
        {...rest}
      />
      <label
        htmlFor={fieldId}
        style={{ position: 'absolute', top: 0, left: 9, padding: '0 3px', ...t('Small/Tooltip'), color: c('text/secondary'), backgroundColor: c(surface) }}
      >
        {label}
      </label>
    </div>
  );
}

/* ───────────────────────── Chip ───────────────────────── */

const ChipRoot = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 22,
  padding: '0 8px',
  borderRadius: r('sm'),
  ...t('Small/Chip'),
  color: selected ? c('text/default') : c('text/secondary'),
  backgroundColor: c('bg/surface'),
  backgroundImage: selected ? stateLayer('active') : undefined,
  boxShadow: `inset 0 0 0 1px ${selected ? c('line/strong') : c('line/default')}`,
  whiteSpace: 'nowrap',
  '&:hover': { backgroundImage: stateLayer(selected ? 'active' : 'hover') },
  '&.Mui-focusVisible': focusRing,
}));

/** Chip — stage and view chip (Inbox · 0). Neutral: no fill colour, 1px line. */
export const Chip = forwardRef<HTMLButtonElement, Omit<ButtonBaseProps, 'children'> & { label: ReactNode; selected?: boolean }>(function Chip(
  { label, selected, ...rest },
  ref,
) {
  return (
    <ChipRoot ref={ref} selected={selected} aria-pressed={selected} {...rest}>
      {label}
    </ChipRoot>
  );
});

/* ───────────────────────── Segmented ───────────────────────── */

export interface SegmentedProps<V extends string> {
  value: V;
  onChange: (value: V) => void;
  options: { value: V; label: ReactNode }[];
  'aria-label'?: string;
}

const SegOption = styled(ButtonBase, { shouldForwardProp: (p) => p !== 'selected' })<{ selected?: boolean }>(({ selected }) => ({
  height: 28,
  padding: '0 12px',
  borderRadius: r('xs'),
  gap: 6,
  ...t('Body/Strong'),
  color: selected ? c('text/default') : c('text/secondary'),
  backgroundColor: selected ? state.active : 'transparent',
  '&:hover': { color: c('text/default') },
  '&.Mui-focusVisible': focusRing,
}));

/** Segmented — options in a row with 2px padding, 1px line/input border, radius/sm. */
export function Segmented<V extends string>({ value, onChange, options, ...aria }: SegmentedProps<V>) {
  return (
    <div role="radiogroup" aria-label={aria['aria-label']} style={{ display: 'inline-flex', padding: 2, gap: 2, borderRadius: 4, boxShadow: `inset 0 0 0 1px ${c('line/input')}`, backgroundColor: c('bg/surface') }}>
      {options.map((o) => (
        <SegOption key={o.value} role="radio" aria-checked={o.value === value} selected={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </SegOption>
      ))}
    </div>
  );
}
