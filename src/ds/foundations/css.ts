import {
  color,
  elevation,
  radius,
  size,
  spacing,
  textStyles,
  type ColorToken,
  type ElevationName,
  type TextStyleName,
} from './tokens';

/** Figma variable name → CSS custom property name. "bg/surface" → "--bg-surface". */
export const cssVarName = (token: string) => `--${token.replace(/\//g, '-').replace(/\s+/g, '-')}`;

/** Use a color variable: c('text/secondary') → "var(--text-secondary)". Follows Light/Dark. */
export const c = (token: ColorToken) => `var(${cssVarName(token)})`;

/** Spacing variable in px, as a CSS var: sp(8) → "var(--space-8)". */
export const sp = (n: 2 | 4 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 | 40 | 48) => `var(--space-${n})`;

/** Radius variable: r('sm') → "var(--radius-sm)". */
export const r = (name: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'round') => `var(--radius-${name})`;

/** Effect style: fx('Elevation/2 Menu'). */
export const fx = (name: ElevationName) => elevation[name];

/** Text style as a CSS object: ...t('Body/Default'). */
export type TextCss = {
  fontFamily: string;
  fontWeight: number;
  fontSize: string;
  lineHeight: string;
  letterSpacing: string | number;
  textTransform?: 'uppercase';
  fontStyle?: 'italic';
};

export const t = (name: TextStyleName): TextCss => {
  const s = textStyles[name] as (typeof textStyles)[TextStyleName] & {
    letterSpacing?: string;
    textTransform?: 'uppercase';
    fontStyle?: 'italic';
  };
  return {
    fontFamily: s.fontFamily,
    fontWeight: s.fontWeight,
    fontSize: `${s.fontSize}px`,
    lineHeight: `${s.lineHeight}px`,
    letterSpacing: s.letterSpacing ?? 0,
    ...(s.textTransform ? { textTransform: s.textTransform } : {}),
    ...(s.fontStyle ? { fontStyle: s.fontStyle } : {}),
  };
};

/** Focus ring shared by every interactive component. */
export const focusRing = {
  outline: `2px solid ${c('focus/ring')}`,
  outlineOffset: 1,
} as const;

/** All tokens as CSS custom properties, for :root (light) and [data-theme="dark"]. */
export function buildCssVariables(mode: 'light' | 'dark'): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(color[mode])) vars[cssVarName(k)] = v;
  if (mode === 'light') {
    for (const [k, v] of Object.entries(spacing)) vars[cssVarName(k)] = `${v}px`;
    for (const [k, v] of Object.entries(radius)) vars[cssVarName(k)] = `${v}px`;
    // Sizes get their own prefix: "control/default" is also a colour and must not overwrite it.
    for (const [k, v] of Object.entries(size)) vars[cssVarName(`size/${k}`)] = `${v}px`;
  }
  return vars;
}
