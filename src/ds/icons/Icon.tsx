import { forwardRef, type SVGProps } from 'react';
import { brandLockup, brandMark, iconPaths, type IconName } from './paths';
import { c } from '../foundations/css';
import { iconStroke, type ColorToken } from '../foundations/tokens';
import { lucidePaths, type LucideIconName } from './lucide';

export type { IconName, LucideIconName };
export const lucideIconNames = Object.keys(lucidePaths) as LucideIconName[];
export const iconNames = Object.keys(iconPaths) as IconName[];

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'color' | 'name' | 'ref'> {
  /** Material Symbols Outlined name, weight 300 — exactly the Figma "Icon/<name>" components. */
  name: IconName;
  /** Glyph box in px. Figma uses 18 (md), 20 (row), 15/16 (sm), 14 and 12. */
  size?: number;
  /** A color variable. Defaults to currentColor. */
  color?: ColorToken;
  title?: string;
}

/** Icon/<name> — recolor by passing a color variable, as in Figma. */
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ name, size = 18, color, title, style, ...rest }, ref) {
  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      style={{ flexShrink: 0, display: 'block', color: color ? c(color) : undefined, ...style }}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      <g dangerouslySetInnerHTML={{ __html: iconPaths[name] }} />
    </svg>
  );
});

export interface LucideIconProps extends Omit<IconProps, 'name'> {
  name: LucideIconName;
  /** icon-stroke token: S 1, M 1.25, L 1.5. In px on screen, whatever the glyph size. */
  stroke?: 'S' | 'M' | 'L';
}

/** lucide{icon=<name>} — the stroked icon set. Figma draws it at 16px, or 14px in SidebarCollapse. */
export const LucideIcon = forwardRef<SVGSVGElement, LucideIconProps>(function LucideIcon({ name, size = 16, stroke = 'M', color, title, style, ...rest }, ref) {
  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={(iconStroke[`icon-stroke/${stroke}`] * 16) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      style={{ flexShrink: 0, display: 'block', color: color ? c(color) : undefined, ...style }}
      {...rest}
    >
      {title ? <title>{title}</title> : null}
      <path d={lucidePaths[name]} />
    </svg>
  );
});

/** Icon/advisor — the Praxi mark in ai blue. Use wherever the Advisor itself is opened. */
export function AdvisorIcon({ size = 24, color = 'ai/default', ...rest }: Omit<IconProps, 'name'>) {
  return <Icon name="advisor" size={size} color={color} {...rest} />;
}

interface BrandProps extends Omit<SVGProps<SVGSVGElement>, 'color'> {
  color?: ColorToken;
  height?: number;
}

/** Brand/Praxi mark (47×36). */
export function BrandMark({ color = 'text/default', height = 36, style, ...rest }: BrandProps) {
  return (
    <svg viewBox={brandMark.viewBox} height={height} width={(height * 47) / 36} fill="none" aria-label="Praxi" role="img" style={{ display: 'block', color: c(color), ...style }} {...rest}>
      <g dangerouslySetInnerHTML={{ __html: brandMark.body }} />
    </svg>
  );
}

/** Brand/Praxi lockup (167×36) — one colour, text/default. */
export function BrandLockup({ color = 'text/default', height = 36, style, ...rest }: BrandProps) {
  return (
    <svg viewBox={brandLockup.viewBox} height={height} width={(height * 167) / 36} fill="none" aria-label="Praxi" role="img" style={{ display: 'block', color: c(color), ...style }} {...rest}>
      <g dangerouslySetInnerHTML={{ __html: brandLockup.body }} />
    </svg>
  );
}
