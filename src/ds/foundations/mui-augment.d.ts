import type { CSSProperties } from 'react';
import type { TextStyleName } from './tokens';

type FigmaVariants = { [K in TextStyleName]: CSSProperties };
type FigmaVariantOptions = { [K in TextStyleName]?: CSSProperties };
type FigmaVariantOverrides = { [K in TextStyleName]: true };

declare module '@mui/material/styles' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariants extends FigmaVariants {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyVariantsOptions extends FigmaVariantOptions {}
}

declare module '@mui/material/Typography' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface TypographyPropsVariantOverrides extends FigmaVariantOverrides {}
}
