import MuiDialog from '@mui/material/Dialog';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MenuList from '@mui/material/MenuList';
import { Icon, MenuItem, c, colorModes, fx, r, t, useThemeMode } from './ds';

const pages = [
  { to: '/', label: 'Home' },
  { to: '/foundations', label: 'Foundations' },
  { to: '/components', label: 'Components' },
];

const heading = { ...t('Small/Label strong'), color: c('text/secondary'), padding: '8px 12px 4px' };

/** Sandbox-only page and theme switcher (not part of the DS). Hidden until ⌘K, or Ctrl K. */
export function SandboxNav() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { mode, setMode } = useThemeMode();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'k' || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <MuiDialog
      open={open}
      onClose={() => setOpen(false)}
      // Opened from the keyboard, so no animation.
      transitionDuration={0}
      aria-label="Sandbox navigation"
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start', paddingTop: '18vh' } }}
      PaperProps={{ sx: { width: 320, m: 2, backgroundColor: c('bg/raised'), borderRadius: r('lg'), boxShadow: `${fx('Elevation/3 Dialog')}, 0 0 0 1px ${c('line/default')}` } }}
    >
      <MenuList variant="menu" aria-label="Sandbox navigation" sx={{ py: '4px' }}>
        <li role="presentation" style={heading}>Go to</li>
        {pages.map((p) => (
          <MenuItem key={p.to} autoFocus={p.to === pathname} selected={p.to === pathname} aria-current={p.to === pathname ? 'page' : undefined} onClick={() => (navigate(p.to), setOpen(false))}>
            {p.label}
          </MenuItem>
        ))}
        <li role="presentation" style={{ ...heading, marginTop: 4, borderTop: `1px solid ${c('line/default')}` }}>Theme</li>
        {/* Stays open, so themes can be compared. */}
        {colorModes.map((m) => (
          <MenuItem key={m} role="menuitemradio" aria-checked={m === mode} onClick={() => setMode(m)}>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {m[0].toUpperCase() + m.slice(1)}
              {m === mode ? <Icon name="check" size={16} color="text/secondary" /> : null}
            </span>
          </MenuItem>
        ))}
      </MenuList>
    </MuiDialog>
  );
}
