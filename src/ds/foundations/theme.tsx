import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/inter/wght-italic.css';
import '@fontsource/ibm-plex-mono/400.css';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider, createTheme, type Theme } from '@mui/material/styles';
import { color, colorModes, defaultColorMode, elevation, fontFamily, radius, textStyles, type ColorMode, type TextStyleName } from './tokens';
import { buildCssVariables, c, t } from './css';
import { PopTransition } from './motion';

export type ThemeMode = ColorMode;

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
      // MUI only knows light and dark; Stone is a light palette.
      mode: mode === 'dark' ? 'dark' : 'light',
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
      // Menu is a Popover too.
      MuiPopover: { defaultProps: { TransitionComponent: PopTransition } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { ...t('Small/Tooltip'), backgroundColor: c('overlay/tooltip'), color: c('overlay/on-tooltip'), borderRadius: radius['radius/sm'], padding: '4px 8px' },
        },
      },
      // Menus and popovers use an invisible backdrop; only dialogs dim the page.
      MuiBackdrop: { styleOverrides: { root: { backgroundColor: c('bg/scrim') }, invisible: { backgroundColor: 'transparent' } } },
    },
  });
}

/**
 * Interaction fills and lines: the theme's ink at low alpha. Hover 5%, active 10%.
 * Figma: state/hover, state/active and state/line in the Color collection.
 */
const stateInk: Record<ThemeMode, { ink: string; line: number }> = {
  stone: { ink: '28, 25, 23', line: 0.08 },
  light: { ink: '16, 24, 40', line: 0.08 },
  dark: { ink: '227, 229, 233', line: 0.12 },
};

function stateVariables(mode: ThemeMode) {
  const { ink, line } = stateInk[mode];
  return { '--state-hover': `rgba(${ink}, 0.05)`, '--state-active': `rgba(${ink}, 0.1)`, '--state-line': `rgba(${ink}, ${line})` };
}

/* ───────────────────────── Provider ───────────────────────── */

interface ModeContextValue {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  /** Dark ↔ Light. From Stone it goes to Dark; use setMode to return to Stone. */
  toggleMode: () => void;
}
const ModeContext = createContext<ModeContextValue | null>(null);

export function useThemeMode() {
  const ctx = useContext(ModeContext);
  if (!ctx) throw new Error('useThemeMode must be used inside <PraxiThemeProvider>');
  return ctx;
}

const STORAGE_KEY = 'praxi-ds-mode';
const STONE_MIGRATION_KEY = 'praxi-ds-mode-stone-migrated';

/**
 * Runs once per browser. Before Stone, the fallback (Light) was saved on every load, so a saved
 * "light" from then doesn't mean anyone chose it. Drop it; a Light picked from now on is kept.
 */
function migrateToStone() {
  if (localStorage.getItem(STONE_MIGRATION_KEY)) return;
  if (localStorage.getItem(STORAGE_KEY) === 'light') localStorage.removeItem(STORAGE_KEY);
  localStorage.setItem(STONE_MIGRATION_KEY, '1');
}

/** The saved theme, or null when there is none (or it isn't a mode we know). */
function savedMode(): ThemeMode | null {
  migrateToStone();
  const saved = localStorage.getItem(STORAGE_KEY);
  return colorModes.find((m) => m === saved) ?? null;
}

export function PraxiThemeProvider({ children, defaultMode = defaultColorMode }: { children: ReactNode; defaultMode?: ThemeMode }) {
  const [mode, setMode] = useState<ThemeMode>(() => savedMode() ?? defaultMode);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode);
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  const theme = useMemo(() => createPraxiTheme(mode), [mode]);
  const value = useMemo(() => ({ mode, setMode, toggleMode: () => setMode((m) => (m === 'dark' ? 'light' : 'dark')) }), [mode]);

  return (
    <ModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles
          styles={{
            // Registered, so it can be transitioned. A gradient can't.
            '@property --layer': { syntax: '"<color>"', inherits: 'false', initialValue: 'transparent' },
            ':root': { ...buildCssVariables('stone'), ...stateVariables('stone') },
            '[data-theme="light"]': { ...buildCssVariables('light'), ...stateVariables('light') },
            '[data-theme="dark"]': { ...buildCssVariables('dark'), ...stateVariables('dark'), colorScheme: 'dark' },
            body: { ...t('Body/Default'), color: c('text/default'), backgroundColor: c('bg/app'), WebkitFontSmoothing: 'antialiased' },
          }}
        />
        {children}
      </ThemeProvider>
    </ModeContext.Provider>
  );
}
