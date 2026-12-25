import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { PraxiThemeProvider } from './ds';
import { SandboxNav } from './SandboxNav';
import { AdvisorScreen } from './screens/AdvisorScreen';
import { ComponentsPage } from './pages/ComponentsPage';
import { FoundationsPage } from './pages/FoundationsPage';

function App() {
  const navigate = useNavigate();
  return (
    <>
      <Routes>
        <Route path="/" element={<AdvisorScreen onNavigate={(id) => id === 'advisor' && navigate('/')} />} />
        <Route path="/foundations" element={<FoundationsPage />} />
        <Route path="/components" element={<ComponentsPage />} />
      </Routes>
      <SandboxNav />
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
