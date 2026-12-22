import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { IconButton, PraxiThemeProvider, c, fx, r, t, useThemeMode } from './ds';
import { AdvisorScreen } from './screens/AdvisorScreen';
import { ComponentsPage } from './pages/ComponentsPage';
import { FoundationsPage } from './pages/FoundationsPage';

/** Floating sandbox switcher (not part of the DS). Hide it with the × to compare screens against Figma. */
function SandboxBar() {
  const { mode, toggleMode } = useThemeMode();
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  const link = ({ isActive }: { isActive: boolean }) => ({
    ...t('Small/Label strong'),
    color: isActive ? c('text/default') : c('text/secondary'),
    backgroundColor: isActive ? c('bg/selected') : 'transparent',
    padding: '4px 8px',
    borderRadius: 4,
    textDecoration: 'none',
  });
  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: 4,
        borderRadius: r('md'),
        backgroundColor: c('bg/raised'),
        boxShadow: `${fx('Elevation/2 Menu')}, inset 0 0 0 1px ${c('line/default')}`,
      }}
    >
      <NavLink to="/" end style={link}>
        Advisor screen
      </NavLink>
      <NavLink to="/foundations" style={link}>
        Foundations
      </NavLink>
      <NavLink to="/components" style={link}>
        Components
      </NavLink>
      <IconButton icon={mode === 'light' ? 'visibility' : 'lightbulb'} label={mode === 'light' ? 'Switch to dark' : 'Switch to light'} onClick={toggleMode} />
      <IconButton icon="close" label="Hide sandbox bar" onClick={() => setHidden(true)} />
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  return (
    <>
      <Routes>
        <Route path="/" element={<AdvisorScreen onNavigate={(id) => id === 'advisor' && navigate('/')} />} />
        <Route path="/foundations" element={<FoundationsPage />} />
        <Route path="/components" element={<ComponentsPage />} />
      </Routes>
      <SandboxBar />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PraxiThemeProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </PraxiThemeProvider>
  </StrictMode>,
);
