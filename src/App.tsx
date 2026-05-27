import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { CosmicCursor } from './components/cursor/CosmicCursor';
import { HUDRoot } from './components/hud/HUDRoot';
import { IntroOverlay } from './components/hud/IntroOverlay';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { PageLoader } from './components/ui/PageLoader';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import { useAppStore } from './store/useAppStore';
import { useGeolocationInit } from './hooks/useGeolocation';

const CalendarPage    = lazy(() => import('./pages/CalendarPage'));
const NakshatraPage   = lazy(() => import('./pages/NakshatraPage'));
const FestivalsPage   = lazy(() => import('./pages/FestivalsPage'));
const SkyTonightPage  = lazy(() => import('./pages/SkyTonightPage'));
const PanchangPage    = lazy(() => import('./pages/PanchangPage'));
const VisualizerPage  = lazy(() => import('./pages/VisualizerPage'));

function AppShell() {
  const isTransitioning = useAppStore(state => state.isTransitioning);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  useGeolocationInit();

  return (
    <div
      data-theme={isLanding ? 'cosmos' : 'paper'}
      data-cosmic-cursor={isLanding ? 'on' : 'off'}
      className="relative w-screen h-[100dvh] overflow-hidden"
      style={{
        backgroundColor: isLanding ? '#04030a' : 'var(--bg-body)',
      }}
    >
      {/* On the landing, the IntroOverlay doubles as the loader; elsewhere keep
          the spinner loader for lazy route + 3D asset loads. */}
      {!isLanding && <LoadingScreen />}
      {isLanding && <CosmicCursor />}
      {!isTransitioning && <HUDRoot />}

      <ErrorBoundary>
        <Suspense fallback={<PageLoader title="Loading…" fullscreen />}>
          <Routes>
            <Route path="/"            element={<LandingPage />} />
            <Route path="/calendar"    element={<CalendarPage />} />
            <Route path="/nakshatra"   element={<NakshatraPage />} />
            <Route path="/festivals"   element={<FestivalsPage />} />
            <Route path="/sky-today"   element={<SkyTonightPage />} />
            <Route path="/panchang"    element={<PanchangPage />} />
            <Route path="/visualizer"  element={<VisualizerPage />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>

      {/* Landing intro cover — sits above everything, including the nav. */}
      {isLanding && <IntroOverlay />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
