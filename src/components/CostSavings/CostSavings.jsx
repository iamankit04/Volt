import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useReveal } from '../../hooks/useIntersectionObserver';
import { calcMonthlyCostSavings, calcCO2SavedKg, calculateRange } from '../../utils/rangeFormula';
import './CostSavings.css';

export default function CostSavings() {
  const { state, dispatch } = useApp();
  const {
    electricityPrice, fuelPrice, monthlyKm, rangeInputs,
  } = state;

  const sectionRef = useReveal();

  // Live cost calculations
  const { petrolCost, evCost, savings } = useMemo(
    () => calcMonthlyCostSavings(monthlyKm, electricityPrice, fuelPrice),
    [monthlyKm, electricityPrice, fuelPrice]
  );

  const co2Saved = useMemo(() => calcCO2SavedKg(monthlyKm), [monthlyKm]);

  // Yearly projections
  const yearlySavings = savings * 12;
  const co2YearlySaved = co2Saved * 12;

  // Cost per 100km
  // EV: 16 kWh/100km × electricity price/kWh
  const evPer100 = (16 * electricityPrice).toFixed(0);
  // Petrol: (100km / 12km per litre) × fuel price per litre
  const petrolPer100 = ((100 / 12) * fuelPrice).toFixed(0);

  // Derived from Range Calculator (linked state!)
  const { range: currentRange } = useMemo(
    () => calculateRange(rangeInputs),
    [rangeInputs]
  );

  const setField = (type, val) => dispatch({ type, payload: val });

  return (
    <section id="savings" className="section" aria-label="Cost and CO2 Savings">
      <div className="container">
        <div className="section__header reveal" ref={sectionRef}>
          <span className="section__label">Smart Economics</span>
          <h2 className="section__title">Real Savings, <span className="gradient-text">Real Impact</span></h2>
          <p className="section__subtitle">
            Adjust electricity and fuel prices to match your local rates.
            Numbers update live — linked to your Range Calculator settings.
          </p>
        </div>

        {/* ─── Linked context banner ─── */}
        <div className="cs__context-banner reveal">
          <span className="cs__context-icon" aria-hidden="true">🔗</span>
          <span>
            Based on your current Range Calculator settings:&nbsp;
            <strong>{currentRange} km estimated range</strong> at {rangeInputs.speed} km/h,
            {rangeInputs.temperature}°C, {rangeInputs.drivingMode} mode
            {rangeInputs.acOn ? ', climate on' : ''}
          </span>
        </div>

        <div className="cs__layout">
          {/* ─── Input Controls ─── */}
          <div className="cs__inputs card reveal reveal--left">
            <h3 className="cs__panel-title">Your Local Rates</h3>

            <div className="cs__input-group">
              <label htmlFor="elec-price" className="cs__input-label">
                ⚡ Electricity Price
              </label>
              <div className="cs__input-wrap">
                <span className="cs__input-prefix">₹</span>
                <input
                  id="elec-price"
                  type="number"
                  className="input-field cs__number-input"
                  value={electricityPrice}
                  min={2}
                  max={25}
                  step={0.5}
                  onChange={(e) => setField('SET_ELECTRICITY_PRICE', Number(e.target.value))}
                  aria-label="Electricity price in rupees per kilowatt hour"
                />
                <span className="cs__input-suffix">/kWh</span>
              </div>
            </div>

            <div className="cs__input-group">
              <label htmlFor="fuel-price" className="cs__input-label">
                ⛽ Petrol Price
              </label>
              <div className="cs__input-wrap">
                <span className="cs__input-prefix">₹</span>
                <input
                  id="fuel-price"
                  type="number"
                  className="input-field cs__number-input"
                  value={fuelPrice}
                  min={50}
                  max={200}
                  step={1}
                  onChange={(e) => setField('SET_FUEL_PRICE', Number(e.target.value))}
                  aria-label="Petrol price in rupees per litre"
                />
                <span className="cs__input-suffix">/litre</span>
              </div>
            </div>

            <div className="cs__input-group">
              <label htmlFor="monthly-km" className="cs__input-label">
                📍 Monthly Distance
              </label>
              <div className="cs__input-wrap">
                <input
                  id="monthly-km"
                  type="number"
                  className="input-field cs__number-input"
                  value={monthlyKm}
                  min={100}
                  max={10000}
                  step={100}
                  onChange={(e) => setField('SET_MONTHLY_KM', Number(e.target.value))}
                  aria-label="Monthly driving distance in kilometres"
                />
                <span className="cs__input-suffix">km/mo</span>
              </div>
            </div>

            {/* Cost per 100km comparison */}
            <div className="cs__per100">
              <div className="cs__per100-item cs__per100-item--ev">
                <span className="cs__per100-icon">⚡</span>
                <span className="cs__per100-label">EV cost/100km</span>
                <span className="cs__per100-val">₹{evPer100}</span>
              </div>
              <div className="cs__per100-vs">vs</div>
              <div className="cs__per100-item cs__per100-item--petrol">
                <span className="cs__per100-icon">⛽</span>
                <span className="cs__per100-label">Petrol/100km</span>
                <span className="cs__per100-val">₹{petrolPer100}</span>
              </div>
            </div>
          </div>

          {/* ─── Savings Results ─── */}
          <div className="cs__results reveal reveal--right">
            {/* Monthly Savings */}
            <div className="cs__stat-card">
              <div className="cs__stat-icon">💰</div>
              <div className="cs__stat-info">
                <div className="cs__stat-label">Monthly Savings</div>
                <div className="cs__stat-value" aria-live="polite">
                  ₹{savings.toLocaleString('en-IN')}
                </div>
                <div className="cs__stat-breakdown">
                  EV: ₹{evCost.toLocaleString('en-IN')} vs Petrol: ₹{petrolCost.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Annual Savings */}
            <div className="cs__stat-card cs__stat-card--highlight">
              <div className="cs__stat-icon">📅</div>
              <div className="cs__stat-info">
                <div className="cs__stat-label">Annual Savings</div>
                <div className="cs__stat-value cs__stat-value--big" aria-live="polite">
                  ₹{yearlySavings.toLocaleString('en-IN')}
                </div>
                <div className="cs__stat-sub">Enough for {Math.round(yearlySavings / 60000)} weekend getaways</div>
              </div>
            </div>

            {/* CO2 Monthly */}
            <div className="cs__stat-card cs__stat-card--green">
              <div className="cs__stat-icon">🌿</div>
              <div className="cs__stat-info">
                <div className="cs__stat-label">CO₂ Saved Monthly</div>
                <div className="cs__stat-value cs__stat-value--green" aria-live="polite">
                  {co2Saved} kg
                </div>
                <div className="cs__stat-breakdown">
                  Equivalent to planting {Math.round(co2Saved / 22)} trees
                </div>
              </div>
            </div>

            {/* CO2 Yearly */}
            <div className="cs__stat-card">
              <div className="cs__stat-icon">🌍</div>
              <div className="cs__stat-info">
                <div className="cs__stat-label">CO₂ Saved Yearly</div>
                <div className="cs__stat-value" aria-live="polite">
                  {co2YearlySaved} kg
                </div>
                <div className="cs__stat-breakdown">
                  {(co2YearlySaved / 1000).toFixed(1)} tonnes — that's significant!
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
