import Typography, { type TypographyProps } from '@mui/material/Typography';
import { forwardRef, type ElementType } from 'react';
import { c } from '../foundations/css';
import type { ColorToken, TextStyleName } from '../foundations/tokens';

export interface TextProps extends Omit<TypographyProps, 'variant' | 'color'> {
  /** A Figma text style, e.g. "Body/Default", "Title/Page". */
  variant?: TextStyleName;
  /** A color variable, e.g. "text/secondary". Defaults to text/default. */
  color?: ColorToken;
  /** Truncate to one line with an ellipsis. */
  truncate?: boolean;
  component?: ElementType;
}

/** Text in one of the DS text styles and a color variable. */
export const Text = forwardRef<HTMLElement, TextProps>(function Text({ variant = 'Body/Default', color = 'text/default', truncate, sx, ...rest }, ref) {
  return (
    <Typography
      ref={ref}
      variant={variant}
      sx={[{ color: c(color), m: 0 }, truncate ? { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 } : {}, ...(Array.isArray(sx) ? sx : [sx])]}
      {...rest}
    />
  );
});
