import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CosmicCursor } from './components/cursor/CosmicCursor';
import { HUDRoot } from './components/hud/HUDRoot';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import LandingPage from './pages/LandingPage';
import { useAppStore } from './store/useAppStore';

const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const NakshatraPage = lazy(() => import('./pages/NakshatraPage'));
const FestivalsPage = lazy(() => import('./pages/FestivalsPage'));
const SkyTonightPage = lazy(() => import('./pages/SkyTonightPage'));
const PanchangPage = lazy(() => import('./pages/PanchangPage'));
const VisualizerPage = lazy(() => import('./pages/VisualizerPage'));

function App() {
  const isTransitioning = useAppStore(state => state.isTransitioning);

  return (
    <BrowserRouter>
      <div
        className="relative w-screen h-[100dvh] overflow-hidden text-primary font-data"
        style={{
          backgroundImage: 'url(/textures/stars-milky-way.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      >
        <LoadingScreen />
        <CosmicCursor />
        {!isTransitioning && <HUDRoot />}
        
        <ErrorBoundary>
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/nakshatra" element={<NakshatraPage />} />
              <Route path="/festivals" element={<FestivalsPage />} />
              <Route path="/sky-tonight" element={<SkyTonightPage />} />
              <Route path="/panchang" element={<PanchangPage />} />
              <Route path="/visualizer" element={<VisualizerPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </div>
    </BrowserRouter>
  );
}

export default App;
