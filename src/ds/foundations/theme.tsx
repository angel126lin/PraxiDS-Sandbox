import '@fontsource-variable/roboto/wght.css';
import '@fontsource-variable/roboto/wght-italic.css';
import '@fontsource/ibm-plex-mono/400.css';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider, createTheme, type Theme } from '@mui/material/styles';
import { color, elevation, fontFamily, radius, textStyles, type TextStyleName } from './tokens';
import { buildCssVariables, c, t } from './css';

export type ThemeMode = 'light' | 'dark';

/** MUI theme for one Color mode. Components read CSS vars, so this mainly feeds MUI internals. */
export function createPraxiTheme(mode: ThemeMode): Theme {
  const k = color[mode];
  const typographyVariants = Object.fromEntries(
    (Object.keys(textStyles) as TextStyleName[]).map((name) => [name, t(name)]),
  );
  const variantMapping = Object.fromEntries(
    (Object.keys(textStyles) as TextStyleName[]).map((name) => [
      name,
      name === 'Title/Page' ? 'h1' : name.startsWith('Title/') ? 'h2' : name.startsWith('Mono/') ? 'code' : 'p',
    ]),
  );

  return createTheme({
    palette: {
      mode,
      primary: { main: k['accent/default'], dark: k['accent/hover'], contrastText: k['accent/on-accent'] },
      secondary: { main: k['control/default'] },
      error: { main: k['status/danger'] },
      warning: { main: k['status/warn'] },
      success: { main: k['status/ok'] },
      info: { main: k['ai/default'] },
      background: { default: k['bg/app'], paper: k['bg/surface'] },
      text: { primary: k['text/default'], secondary: k['text/secondary'], disabled: k['disabled/text'] },
      divider: k['line/default'],
    },
    shape: { borderRadius: radius['radius/sm'] },
    spacing: 4,
    typography: {
      fontFamily: fontFamily.sans,
      fontSize: 13,
      body1: t('Body/Default'),
      body2: t('Small/Label'),
      button: { ...t('Body/Strong'), textTransform: 'none' },
      caption: t('Small/Caption'),
      overline: t('Small/Overline'),
      h1: t('Title/Page'),
      h2: t('Title/Section'),
      h3: t('Title/Panel'),
      h4: t('Title/Dialog'),
      h5: t('Title/Subtitle'),
      h6: t('Title/Card'),
      ...typographyVariants,
    },
    shadows: [
      'none',
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/1 Raised'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/2 Menu'],
      elevation['Elevation/3 Dialog'],
    ],
    components: {
      MuiTypography: { defaultProps: { variantMapping } },
      MuiButtonBase: { defaultProps: { disableRipple: true } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { ...t('Small/Tooltip'), backgroundColor: c('overlay/tooltip'), color: c('overlay/on-tooltip'), borderRadius: radius['radius/sm'], padding: '4px 8px' },
        },
      },
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: c('bg/scrim') } } },
    },
  });
}

/* ───────────────────────── Provider ───────────────────────── */

interface ModeContextValue {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggleMode: () => void;
}
const ModeContext = createContext<ModeContextValue | null>(null);

export function useThemeMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useThemeMode must be used inside <PraxiThemeProvider>');
  return ctx;
}

const STORAGE_KEY = 'praxi-ds-mode';

export function PraxiThemeProvider({ children, defaultMode = 'light' }: { children: ReactNode; defaultMode?: ThemeMode }) {
  const [mode, setMode] = useState<ThemeMode>(() => (localStorage.getItem(STORAGE_KEY) as ThemeMode) || defaultMode);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  const theme = useMemo(() => createPraxiTheme(mode), [mode]);
  const value = useMemo(() => ({ mode, setMode, toggleMode: () => setMode((m) => (m === 'light' ? 'dark' : 'light')) }), [mode]);

  return (
    <ModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles
          styles={{
            ':root': buildCssVariables('light'),
            '[data-theme="dark"]': { ...buildCssVariables('dark'), colorScheme: 'dark' },
            body: { ...t('Body/Default'), color: c('text/default'), backgroundColor: c('bg/app'), WebkitFontSmoothing: 'antialiased' },
          }}
        />
        {children}
      </ThemeProvider>
    </ModeContext.Provider>
  );
}
