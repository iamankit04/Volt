import { useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar/Navbar';
import HeroSection from './components/HeroSection/HeroSection';
import RangeCalculator from './components/RangeCalculator/RangeCalculator';
import ChargingComparison from './components/ChargingComparison/ChargingComparison';
import CostSavings from './components/CostSavings/CostSavings';
import TripPlanner from './components/TripPlanner/TripPlanner';
import BatteryDegradation from './components/BatteryDegradation/BatteryDegradation';
import Footer from './components/Footer/Footer';
import './styles/global.css';

// Sound utility (off by default, tasteful)
let audioCtx = null;
function playClick() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.setValueAtTime(880, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (_) { /* silently fail */ }
}

/**
 * Global scroll-reveal manager.
 * Observes ALL .reveal elements on the page and adds .is-visible
 * when they enter the viewport. Re-scans after a short delay to
 * catch elements mounted after initial render.
 */
function useGlobalReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    const scan = () => {
      const els = document.querySelectorAll('.reveal:not(.is-visible)');
      els.forEach((el) => observer.observe(el));
    };

    // Initial scan
    scan();

    // Re-scan after React finishes painting (catches dynamically rendered elements)
    const t1 = setTimeout(scan, 100);
    const t2 = setTimeout(scan, 500);

    return () => {
      observer.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);
}

function AppInner() {
  const { state, dispatch } = useApp();

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  // Sound hook — click sound on interactive elements when enabled
  useEffect(() => {
    if (!state.soundEnabled) return;
    const handler = (e) => {
      const el = e.target.closest('button, [role="button"], input[type="range"]');
      if (el) playClick();
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [state.soundEnabled]);

  // Global reveal system — handles all .reveal elements
  useGlobalReveal();

  return (
    <>
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <div className="glow-divider" />
        <RangeCalculator />
        <div className="glow-divider" />
        <ChargingComparison />
        <div className="glow-divider" />
        <CostSavings />
        <div className="glow-divider" />
        <TripPlanner />
        <div className="glow-divider" />
        <BatteryDegradation />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
