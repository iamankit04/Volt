import { useState, useEffect, useRef, useCallback } from 'react';
import { useReveal } from '../../hooks/useIntersectionObserver';
import './ChargingComparison.css';

const HOME_TOTAL_MINUTES = 420; // 7 hours (10% → 80%)
const FAST_TOTAL_MINUTES = 28;  // 28 minutes (10% → 80%)
const DEMO_SPEED = 120;         // 1 real second = 120 simulated minutes (accelerated demo)

const MOCK_STATIONS = [
  {
    id: 1,
    name: 'VOLT Hub — Connaught Place',
    distance: '1.2 km',
    price: '₹16/kWh',
    type: 'DC Fast',
    available: 3,
    total: 4,
    lat: 52, lng: 38,
    address: 'Block A, CP Inner Circle, New Delhi',
    power: '150 kW',
  },
  {
    id: 2,
    name: 'GreenCharge — Cyber Hub',
    distance: '3.8 km',
    price: '₹14/kWh',
    type: 'DC Fast',
    available: 2,
    total: 6,
    lat: 68, lng: 55,
    address: 'DLF Cyber Hub, Gurugram',
    power: '100 kW',
  },
  {
    id: 3,
    name: 'EcoPoint — Lajpat Nagar',
    distance: '5.1 km',
    price: '₹9/kWh',
    type: 'Home AC',
    available: 1,
    total: 2,
    lat: 35, lng: 70,
    address: 'Amar Colony Market, Lajpat Nagar',
    power: '7.4 kW',
  },
  {
    id: 4,
    name: 'BOLT Station — Aerocity',
    distance: '8.4 km',
    price: '₹18/kWh',
    type: 'DC Fast',
    available: 5,
    total: 8,
    lat: 78, lng: 22,
    address: 'IGI Airport Area, New Delhi',
    power: '250 kW',
  },
];

const FILTERS = ['All', 'DC Fast', 'Home AC', 'Available Now'];

export default function ChargingComparison() {
  // ─── Charging simulation ───
  const [running, setRunning] = useState(false);
  const [homeMin, setHomeMin] = useState(0);
  const [fastMin, setFastMin] = useState(0);
  const intervalRef = useRef(null);

  const homeCharge = Math.min(80, 10 + (homeMin / HOME_TOTAL_MINUTES) * 70);
  const fastCharge = Math.min(80, 10 + (fastMin / FAST_TOTAL_MINUTES) * 70);
  const homeComplete = homeMin >= HOME_TOTAL_MINUTES;
  const fastComplete = fastMin >= FAST_TOTAL_MINUTES;

  const startSimulation = useCallback(() => {
    if (running) {
      clearInterval(intervalRef.current);
      setRunning(false);
      setHomeMin(0);
      setFastMin(0);
    } else {
      setHomeMin(0);
      setFastMin(0);
      setRunning(true);
    }
  }, [running]);

  useEffect(() => {
    if (!running) return;

    const TICK_MS = 50; // 50ms ticks
    const minPerTick = (DEMO_SPEED / 1000) * TICK_MS;

    intervalRef.current = setInterval(() => {
      setHomeMin((p) => {
        const next = p + minPerTick;
        return Math.min(next, HOME_TOTAL_MINUTES);
      });
      setFastMin((p) => {
        const next = p + minPerTick;
        return Math.min(next, FAST_TOTAL_MINUTES);
      });
    }, TICK_MS);

    return () => clearInterval(intervalRef.current);
  }, [running]);

  // Stop when both complete
  useEffect(() => {
    if (homeComplete && fastComplete && running) {
      clearInterval(intervalRef.current);
      setRunning(false);
    }
  }, [homeComplete, fastComplete, running]);

  const formatSimTime = (min) => {
    const h = Math.floor(min / 60);
    const m = Math.floor(min % 60);
    if (h === 0) return `${m}m`;
    return `${h}h ${m}m`;
  };

  // ─── Station Locator ───
  const [filter, setFilter] = useState('All');
  const [searchVal, setSearchVal] = useState('');
  const [selectedStation, setSelectedStation] = useState(null);
  const sectionRef = useReveal();

  const filteredStations = MOCK_STATIONS.filter((s) => {
    if (filter === 'DC Fast' && s.type !== 'DC Fast') return false;
    if (filter === 'Home AC' && s.type !== 'Home AC') return false;
    if (filter === 'Available Now' && s.available === 0) return false;
    if (searchVal && !s.name.toLowerCase().includes(searchVal.toLowerCase())) return false;
    return true;
  });

  return (
    <section id="charging" className="section" aria-label="EV Charging Ecosystem">
      <div className="container">
        <div className="section__header reveal" ref={sectionRef}>
          <span className="section__label">Charging Ecosystem</span>
          <h2 className="section__title">Charge Smart, <span className="gradient-text">Drive More</span></h2>
          <p className="section__subtitle">
            From home wall-boxes to ultra-fast DC chargers — VOLT's ecosystem
            keeps you moving wherever the road takes you.
          </p>
        </div>

        {/* ─── Charging Comparison ─── */}
        <div className="cc__compare reveal">
          <div className="cc__compare-header">
            <h3 className="cc__compare-title">Home vs Fast Charging (10% → 80%)</h3>
            <button
              className={`btn ${running ? 'btn-secondary' : 'btn-primary'}`}
              onClick={startSimulation}
              aria-label={running ? 'Reset simulation' : 'Start charging simulation'}
            >
              {running ? '↺ Reset' : '▶ Start Simulation'}
            </button>
          </div>

          <div className="cc__bars">
            {/* Home */}
            <div className="cc__bar-item">
              <div className="cc__bar-meta">
                <div className="cc__bar-icon">🏠</div>
                <div>
                  <div className="cc__bar-name">Home Wall-Box</div>
                  <div className="cc__bar-spec">7.4 kW AC Charger</div>
                </div>
                <div className="cc__bar-time" aria-live="polite">
                  <span className="cc__bar-time-label">Simulated time</span>
                  <span className="cc__bar-time-val">{formatSimTime(homeMin)}</span>
                  <span className="cc__bar-time-total">/ ~7 hrs</span>
                </div>
              </div>
              <div className="cc__bar-track" role="progressbar" aria-valuenow={Math.round(homeCharge)} aria-valuemin={0} aria-valuemax={100} aria-label="Home charger progress">
                <div
                  className="cc__bar-fill cc__bar-fill--home"
                  style={{ width: `${homeCharge}%` }}
                />
                <div className="cc__bar-pct">{Math.round(homeCharge)}%</div>
              </div>
              {homeComplete && <div className="cc__complete-badge">✓ Fully charged (overnight)</div>}
            </div>

            {/* Fast */}
            <div className="cc__bar-item">
              <div className="cc__bar-meta">
                <div className="cc__bar-icon">⚡</div>
                <div>
                  <div className="cc__bar-name">DC Fast Charger</div>
                  <div className="cc__bar-spec">150 kW CCS2 Charger</div>
                </div>
                <div className="cc__bar-time" aria-live="polite">
                  <span className="cc__bar-time-label">Simulated time</span>
                  <span className="cc__bar-time-val">{formatSimTime(fastMin)}</span>
                  <span className="cc__bar-time-total">/ ~28 min</span>
                </div>
              </div>
              <div className="cc__bar-track" role="progressbar" aria-valuenow={Math.round(fastCharge)} aria-valuemin={0} aria-valuemax={100} aria-label="Fast charger progress">
                <div
                  className="cc__bar-fill cc__bar-fill--fast"
                  style={{ width: `${fastCharge}%` }}
                />
                <div className="cc__bar-pct">{Math.round(fastCharge)}%</div>
              </div>
              {fastComplete && <div className="cc__complete-badge cc__complete-badge--fast">⚡ 80% in 28 min!</div>}
            </div>
          </div>
        </div>

        {/* ─── Station Locator ─── */}
        <div className="cc__locator reveal">
          <h3 className="cc__section-title">Charging Station Locator</h3>

          <div className="cc__locator-layout">
            {/* Map area */}
            <div className="cc__map" role="img" aria-label="Mock map showing charging station locations">
              <div className="cc__map-bg">
                {/* Grid lines */}
                <svg className="cc__map-grid" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {[10,20,30,40,50,60,70,80,90].map(v => (
                    <g key={v}>
                      <line x1={v} y1="0" x2={v} y2="100" stroke="rgba(0,212,255,0.08)" strokeWidth="0.3"/>
                      <line x1="0" y1={v} x2="100" y2={v} stroke="rgba(0,212,255,0.08)" strokeWidth="0.3"/>
                    </g>
                  ))}
                  {/* Roads */}
                  <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2"/>
                  <line x1="50" y1="0" x2="50" y2="100" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2"/>
                  <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
                  <line x1="25" y1="0" x2="25" y2="100" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
                  <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
                  <line x1="75" y1="0" x2="75" y2="100" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5"/>
                  <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.04)" strokeWidth="0.4"/>
                  <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.04)" strokeWidth="0.4"/>
                </svg>

                {/* Pins */}
                {MOCK_STATIONS.map((station) => (
                  <button
                    key={station.id}
                    className={`cc__map-pin${station.type === 'DC Fast' ? ' cc__map-pin--fast' : ' cc__map-pin--home'}${selectedStation?.id === station.id ? ' is-selected' : ''}`}
                    style={{ left: `${station.lng}%`, top: `${station.lat}%` }}
                    onClick={() => setSelectedStation(selectedStation?.id === station.id ? null : station)}
                    aria-label={`${station.name}, ${station.distance} away`}
                    aria-pressed={selectedStation?.id === station.id}
                  >
                    {station.type === 'DC Fast' ? '⚡' : '🏠'}
                    <span className="cc__map-pin-pulse" aria-hidden="true" />
                  </button>
                ))}

                {/* You are here */}
                <div className="cc__map-you" aria-label="Your location">
                  <div className="cc__map-you-dot" />
                  <div className="cc__map-you-ring" aria-hidden="true" />
                </div>

                {/* Selected popup */}
                {selectedStation && (
                  <div
                    className="cc__map-popup"
                    style={{
                      left: `${Math.min(selectedStation.lng + 5, 55)}%`,
                      top: `${Math.max(selectedStation.lat - 20, 2)}%`,
                    }}
                    role="tooltip"
                  >
                    <button className="cc__popup-close" onClick={() => setSelectedStation(null)} aria-label="Close popup">×</button>
                    <strong>{selectedStation.name}</strong>
                    <span>{selectedStation.power} · {selectedStation.price}</span>
                    <span className={`badge ${selectedStation.available > 0 ? 'badge--success' : 'badge--danger'}`}>
                      {selectedStation.available}/{selectedStation.total} free
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Results Panel */}
            <div className="cc__results-panel">
              <div className="cc__search-bar">
                <svg className="cc__search-icon" aria-hidden="true" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.8"/>
                  <path d="M13 13L17 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
                <input
                  type="search"
                  className="cc__search-input"
                  placeholder="Search stations..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  aria-label="Search charging stations"
                />
              </div>

              <div className="cc__filters" role="group" aria-label="Filter stations">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`cc__filter-btn${filter === f ? ' is-active' : ''}`}
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <div className="cc__results-list" aria-live="polite" aria-label="Station results">
                {filteredStations.length === 0 ? (
                  <div className="cc__no-results">No stations match your filters</div>
                ) : (
                  filteredStations.map((station) => (
                    <button
                      key={station.id}
                      className={`cc__result-item${selectedStation?.id === station.id ? ' is-selected' : ''}`}
                      onClick={() => setSelectedStation(selectedStation?.id === station.id ? null : station)}
                      aria-pressed={selectedStation?.id === station.id}
                    >
                      <div className="cc__result-icon" aria-hidden="true">
                        {station.type === 'DC Fast' ? '⚡' : '🏠'}
                      </div>
                      <div className="cc__result-info">
                        <div className="cc__result-name">{station.name}</div>
                        <div className="cc__result-addr">{station.address}</div>
                        <div className="cc__result-tags">
                          <span className="badge badge--success">{station.available} available</span>
                          <span className="cc__result-tag">{station.power}</span>
                        </div>
                      </div>
                      <div className="cc__result-right">
                        <div className="cc__result-dist">{station.distance}</div>
                        <div className="cc__result-price">{station.price}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
