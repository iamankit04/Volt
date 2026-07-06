import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useReveal } from '../../hooks/useIntersectionObserver';
import {
  calculateRange,
  BASE_RANGE,
  calcSpeedFactor,
  calcTempFactor,
  calcAcFactor,
  calcDrivingModeFactor,
} from '../../utils/rangeFormula';
import './RangeCalculator.css';

function SliderInput({ id, label, value, min, max, step = 1, unit, onChange, ariaLabel }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="rc__slider-group">
      <div className="rc__slider-header">
        <label htmlFor={id} className="rc__slider-label">{label}</label>
        <span className="rc__slider-value" aria-live="polite">
          {value}<span className="rc__slider-unit">{unit}</span>
        </span>
      </div>
      <div className="rc__slider-track-wrap">
        <input
          id={id}
          type="range"
          className="range-slider"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={ariaLabel || label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${value}${unit}`}
          style={{
            background: `linear-gradient(to right, var(--color-accent) 0%, var(--color-accent) ${pct}%, var(--bg-secondary) ${pct}%)`
          }}
        />
      </div>
      <div className="rc__slider-range">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function ToggleGroup({ id, label, value, options, onChange }) {
  return (
    <div className="rc__toggle-group" role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="rc__toggle-label">{label}</span>
      <div className="rc__toggle-opts">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`rc__toggle-opt${value === opt.value ? ' is-active' : ''}`}
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
          >
            {opt.icon && <span className="rc__toggle-icon" aria-hidden="true">{opt.icon}</span>}
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function FactorBar({ label, factor, tooltip }) {
  const pct = Math.round((factor - 0) / (1.6 - 0) * 100);
  const color = factor >= 1 ? '#10b981' : factor >= 0.85 ? '#f59e0b' : '#ef4444';
  return (
    <div className="rc__factor" title={tooltip}>
      <span className="rc__factor-label">{label}</span>
      <div className="rc__factor-bar-track">
        <div
          className="rc__factor-bar-fill"
          style={{ width: `${Math.min(100, Math.max(5, pct))}%`, background: color }}
        />
        <div className="rc__factor-midline" />
      </div>
      <span className="rc__factor-val" style={{ color }}>{(factor * 100).toFixed(0)}%</span>
    </div>
  );
}

export default function RangeCalculator() {
  const { state, dispatch } = useApp();
  const { speed, temperature, acOn, drivingMode } = state.rangeInputs;
  const [showFormula, setShowFormula] = useState(false);
  const sectionRef = useReveal();

  // All calculation derived from shared state — useMemo ensures zero lag
  const { range, factors } = useMemo(
    () => calculateRange({ speed, temperature, acOn, drivingMode }),
    [speed, temperature, acOn, drivingMode]
  );

  const rangePct = Math.round((range / BASE_RANGE) * 100);

  const setInput = (field, value) =>
    dispatch({ type: 'SET_RANGE_INPUT', payload: { [field]: value } });

  return (
    <section id="range" className="section" aria-label="EV Range Calculator">
      <div className="container">
        <div className="section__header reveal" ref={sectionRef}>
          <span className="section__label">Range Intelligence</span>
          <h2 className="section__title">Real-Time Range <span className="gradient-text">Calculator</span></h2>
          <p className="section__subtitle">
            Adjust the inputs and watch the estimated range update instantly —
            powered by physics-based aerodynamic and thermal models.
          </p>
        </div>

        <div className="rc__layout">
          {/* ─── Inputs Panel ─── */}
          <div className="rc__inputs card reveal reveal--left">
            <SliderInput
              id="speed-slider"
              label="Cruising Speed"
              value={speed}
              min={40}
              max={150}
              unit=" km/h"
              onChange={(v) => setInput('speed', v)}
              ariaLabel="Cruising speed in kilometres per hour"
            />
            <SliderInput
              id="temp-slider"
              label="Outside Temperature"
              value={temperature}
              min={-10}
              max={45}
              unit="°C"
              onChange={(v) => setInput('temperature', v)}
              ariaLabel="Outside temperature in celsius"
            />

            <ToggleGroup
              id="ac-toggle"
              label="Climate Control"
              value={acOn ? 'on' : 'off'}
              options={[
                { value: 'off', label: 'Off', icon: '❄️' },
                { value: 'on', label: 'On', icon: '🌡️' },
              ]}
              onChange={(v) => setInput('acOn', v === 'on')}
            />

            <ToggleGroup
              id="drive-mode"
              label="Driving Mode"
              value={drivingMode}
              options={[
                { value: 'city', label: 'City', icon: '🏙️' },
                { value: 'highway', label: 'Highway', icon: '🛣️' },
              ]}
              onChange={(v) => setInput('drivingMode', v)}
            />
          </div>

          {/* ─── Result Panel ─── */}
          <div className="rc__result card reveal reveal--right">
            <div className="rc__result-label">Estimated Range</div>
            <div className="rc__result-number" aria-live="polite" aria-atomic="true">
              <span className="rc__result-km">{range}</span>
              <span className="rc__result-unit">km</span>
            </div>

            {/* Gauge Bar */}
            <div className="rc__gauge" role="meter" aria-valuenow={range} aria-valuemin={0} aria-valuemax={BASE_RANGE} aria-label={`Range gauge: ${range} km`}>
              <div className="rc__gauge-track">
                <div
                  className="rc__gauge-fill"
                  style={{ width: `${rangePct}%` }}
                />
                <div className="rc__gauge-label-inside">
                  {rangePct}% of base
                </div>
              </div>
              <div className="rc__gauge-markers">
                <span>0</span>
                <span>150</span>
                <span>300</span>
                <span>450 km</span>
              </div>
            </div>

            {/* Factor Breakdown */}
            <div className="rc__factors">
              <h3 className="rc__factors-title">Factor Breakdown</h3>
              <FactorBar
                label="Speed"
                factor={factors.speedFactor}
                tooltip="Aerodynamic drag penalty — higher speed = more drag"
              />
              <FactorBar
                label="Temperature"
                factor={factors.tempFactor}
                tooltip="Battery chemistry & cabin heating/cooling penalty"
              />
              <FactorBar
                label="Climate"
                factor={factors.acFactor}
                tooltip="AC/heater draw on battery pack"
              />
              <FactorBar
                label="Drive Mode"
                factor={factors.drivingFactor}
                tooltip="City regen bonus vs highway sustained-speed penalty"
              />
            </div>

            {/* Status Chip */}
            <div className="rc__status-chips">
              <span className={`badge ${range >= 350 ? 'badge--success' : range >= 200 ? 'badge--warning' : 'badge--danger'}`}>
                {range >= 350 ? '✓ Great range' : range >= 200 ? '⚠ Moderate range' : '⚡ Limited range'}
              </span>
              {acOn && <span className="badge badge--warning">🌡️ Climate active</span>}
              {drivingMode === 'city' && <span className="badge badge--success">🔄 Regen active</span>}
            </div>
          </div>
        </div>

        {/* ─── Formula Explainer ─── */}
        <div className="rc__formula reveal">
          <button
            className="rc__formula-toggle"
            onClick={() => setShowFormula(!showFormula)}
            aria-expanded={showFormula}
            aria-controls="formula-panel"
          >
            <span>🔬</span>
            How this is calculated
            <span className="rc__formula-chevron" aria-hidden="true">{showFormula ? '▲' : '▼'}</span>
          </button>

          {showFormula && (
            <div id="formula-panel" className="rc__formula-panel" role="region" aria-label="Formula explanation">
              <div className="rc__formula-grid">
                <div className="rc__formula-block">
                  <h4>Master Formula</h4>
                  <code className="rc__code">
                    Range = 450 × speedFactor × tempFactor × acFactor × drivingFactor
                  </code>
                </div>
                <div className="rc__formula-block">
                  <h4>Speed Factor</h4>
                  <p>Aerodynamic drag force ∝ v². Energy per km ∝ v<sup>1.8</sup>, normalised to 100 km/h reference.</p>
                  <code className="rc__code">speedFactor = (100 / speed)^1.8  → clamp [0.45, 1.6]</code>
                  <p className="rc__formula-note">At 150 km/h: ~0.60 (40% reduction). At 60 km/h: ~1.38 (+38%).</p>
                </div>
                <div className="rc__formula-block">
                  <h4>Temperature Factor</h4>
                  <p>Optimal zone 15–25°C. Cold increases internal resistance; heat stresses thermal management.</p>
                  <code className="rc__code">
                    &lt;15°C: 1.0 − (15−T) × 0.014  (min 0.55){'\n'}
                    &gt;25°C: 1.0 − (T−25) × 0.008  (min 0.75)
                  </code>
                </div>
                <div className="rc__formula-block">
                  <h4>Climate Factor</h4>
                  <p>AC/heater draws from the same battery pack. Resistive heating is energy-intensive.</p>
                  <code className="rc__code">acOn: 0.88 (−12%)  |  acOff: 1.0</code>
                </div>
                <div className="rc__formula-block">
                  <h4>Driving Mode Factor</h4>
                  <p>City stop-and-go enables regenerative braking (+8%). Highway sustains high speed (−5%).</p>
                  <code className="rc__code">city: 1.08  |  highway: 0.95</code>
                </div>
                <div className="rc__formula-block">
                  <h4>Current Values</h4>
                  <code className="rc__code">
                    {`Speed:   ×${factors.speedFactor} (${speed} km/h)\nTemp:    ×${factors.tempFactor} (${temperature}°C)\nClimate: ×${factors.acFactor}\nMode:    ×${factors.drivingFactor}\n─────────────────\nTotal:   ×${factors.combined} → ${range} km`}
                  </code>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
