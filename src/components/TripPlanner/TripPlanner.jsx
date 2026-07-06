import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useReveal } from '../../hooks/useIntersectionObserver';
import { calculateRange, planTrip } from '../../utils/rangeFormula';
import './TripPlanner.css';

const FAST_CHARGE_KM_PER_MIN = 10; // 150 kW charger adds ~10 km range/min

export default function TripPlanner() {
  const { state, dispatch } = useApp();
  const { rangeInputs, tripDistance } = state;
  const sectionRef = useReveal();

  // Reads directly from shared range calculator state
  const { range: currentRange } = useMemo(
    () => calculateRange(rangeInputs),
    [rangeInputs]
  );

  const tripResult = useMemo(
    () => planTrip(tripDistance, currentRange, FAST_CHARGE_KM_PER_MIN),
    [tripDistance, currentRange]
  );

  const isDoable = tripDistance > 0 && tripDistance <= 2000;

  return (
    <section id="trip" className="section" aria-label="Trip Planner">
      <div className="container">
        <div className="section__header reveal" ref={sectionRef}>
          <span className="section__label">Trip Intelligence</span>
          <h2 className="section__title">Plan Your <span className="gradient-text">Journey</span></h2>
          <p className="section__subtitle">
            Enter a destination distance. The planner reads your Range Calculator
            settings in real-time to tell you whether you need a charging stop.
          </p>
        </div>

        <div className="tp__layout">
          {/* ─── Trip Input ─── */}
          <div className="tp__input-panel card reveal reveal--left">
            <div className="tp__context-info">
              <div className="tp__context-row">
                <span className="tp__context-label">🔋 Current estimated range</span>
                <span className="tp__context-val">{currentRange} km</span>
              </div>
              <div className="tp__context-row">
                <span className="tp__context-label">⚡ Speed setting</span>
                <span className="tp__context-val">{rangeInputs.speed} km/h</span>
              </div>
              <div className="tp__context-row">
                <span className="tp__context-label">🌡️ Temperature</span>
                <span className="tp__context-val">{rangeInputs.temperature}°C</span>
              </div>
              <div className="tp__context-row">
                <span className="tp__context-label">🗺️ Mode</span>
                <span className="tp__context-val" style={{ textTransform: 'capitalize' }}>{rangeInputs.drivingMode}</span>
              </div>
            </div>

            <div className="tp__trip-input-group">
              <label htmlFor="trip-distance" className="tp__trip-label">
                Trip Distance
              </label>
              <div className="tp__trip-input-wrap">
                <input
                  id="trip-distance"
                  type="number"
                  className="input-field tp__trip-input"
                  value={tripDistance}
                  min={10}
                  max={2000}
                  step={10}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val) && val >= 10 && val <= 2000) {
                      dispatch({ type: 'SET_TRIP_DISTANCE', payload: val });
                    }
                  }}
                  aria-label="Trip distance in kilometres"
                />
                <span className="tp__trip-unit">km</span>
              </div>
            </div>

            <input
              type="range"
              className="range-slider"
              min={10}
              max={1200}
              step={10}
              value={tripDistance}
              onChange={(e) => dispatch({ type: 'SET_TRIP_DISTANCE', payload: Number(e.target.value) })}
              aria-label="Trip distance slider"
              style={{
                background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${((tripDistance - 10) / (1200 - 10)) * 100}%, var(--bg-secondary) ${((tripDistance - 10) / (1200 - 10)) * 100}%)`
              }}
            />
            <div className="rc__slider-range" style={{ marginTop: 4 }}>
              <span>10 km</span>
              <span>1,200 km</span>
            </div>

            <div className="tp__hint">
              ℹ️ Range based on live Range Calculator. Adjust speed, temperature, and mode above to see how conditions affect your trip.
            </div>
          </div>

          {/* ─── Trip Result ─── */}
          <div className="tp__result-panel reveal reveal--right">
            {!isDoable ? (
              <div className="tp__result-card tp__result-card--error card">
                <div className="tp__result-icon">⚠️</div>
                <div className="tp__result-title">Invalid distance</div>
                <div className="tp__result-desc">Please enter a distance between 1 and 2,000 km.</div>
              </div>
            ) : !tripResult.needsStop ? (
              <div className="tp__result-card tp__result-card--success card">
                <div className="tp__result-icon">✅</div>
                <div className="tp__result-title">No Charging Stop Needed!</div>
                <div className="tp__result-desc">
                  Your {tripDistance} km trip is within your current range of {currentRange} km.
                </div>

                <div className="tp__route">
                  <div className="tp__route-node tp__route-node--start">
                    <div className="tp__route-dot" />
                    <div>
                      <div className="tp__route-label">Departure</div>
                      <div className="tp__route-val">100% charge — {currentRange} km range</div>
                    </div>
                  </div>
                  <div className="tp__route-line" />
                  <div className="tp__route-node tp__route-node--end">
                    <div className="tp__route-dot tp__route-dot--end" />
                    <div>
                      <div className="tp__route-label">Arrival</div>
                      <div className="tp__route-val">{tripResult.remainingRangeAfterTrip} km remaining battery</div>
                    </div>
                  </div>
                </div>

                <div className="tp__estimate-bar">
                  <div className="tp__estimate-label">Battery at destination</div>
                  <div className="tp__gauge-track cc__bar-track">
                    <div
                      className="tp__gauge-fill cc__bar-fill cc__bar-fill--fast"
                      style={{ width: `${Math.round((tripResult.remainingRangeAfterTrip / currentRange) * 100)}%` }}
                    />
                    <div className="cc__bar-pct">
                      {Math.round((tripResult.remainingRangeAfterTrip / currentRange) * 100)}%
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="tp__result-card tp__result-card--warning card">
                <div className="tp__result-icon">⚡</div>
                <div className="tp__result-title">Charging Stop Required</div>
                <div className="tp__result-desc">
                  Your {tripDistance} km trip exceeds your current range of {currentRange} km.
                </div>

                <div className="tp__route">
                  <div className="tp__route-node tp__route-node--start">
                    <div className="tp__route-dot" />
                    <div>
                      <div className="tp__route-label">Departure</div>
                      <div className="tp__route-val">100% charge — {currentRange} km range</div>
                    </div>
                  </div>
                  <div className="tp__route-line" />
                  {Array.from({ length: Math.min(tripResult.chargingStops, 3) }).map((_, i) => (
                    <div key={i} className="tp__route-node tp__route-node--charge">
                      <div className="tp__route-dot tp__route-dot--charge">⚡</div>
                      <div>
                        <div className="tp__route-label">Fast Charge Stop {i + 1}</div>
                        <div className="tp__route-val">≈ {Math.round(tripResult.chargeTimeMinutes / Math.min(tripResult.chargingStops, 3))} min at 150 kW DC</div>
                      </div>
                    </div>
                  ))}
                  <div className="tp__route-line" />
                  <div className="tp__route-node tp__route-node--end">
                    <div className="tp__route-dot tp__route-dot--end" />
                    <div>
                      <div className="tp__route-label">Arrival</div>
                      <div className="tp__route-val">~20% remaining charge</div>
                    </div>
                  </div>
                </div>

                <div className="tp__stats-row">
                  <div className="tp__mini-stat">
                    <div className="tp__mini-stat-val">{tripResult.chargingStops}</div>
                    <div className="tp__mini-stat-label">Charging Stop{tripResult.chargingStops > 1 ? 's' : ''}</div>
                  </div>
                  <div className="tp__mini-stat">
                    <div className="tp__mini-stat-val">{tripResult.chargeTimeMinutes}</div>
                    <div className="tp__mini-stat-label">Min Charging</div>
                  </div>
                  <div className="tp__mini-stat">
                    <div className="tp__mini-stat-val">{Math.round(tripDistance / rangeInputs.speed * 60) + tripResult.chargeTimeMinutes}</div>
                    <div className="tp__mini-stat-label">Total Travel Min</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
