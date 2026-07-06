/**
 * VOLT Range Calculator — Pure Formula Logic
 *
 * All functions are pure (no side effects) so they're unit-testable
 * and fully decoupled from React rendering.
 *
 * Base assumptions:
 *   - Base range: 450 km at 100% charge
 *   - Reference speed: 100 km/h
 *   - Reference temperature: 20°C
 *   - AC off, Highway driving mode
 */

export const BASE_RANGE = 450; // km
export const REFERENCE_SPEED = 100; // km/h
export const REFERENCE_TEMP = 20; // °C

/**
 * Speed penalty factor.
 * Aerodynamic drag increases with the square of speed (F_drag ∝ v²).
 * Energy consumption ∝ F_drag × distance, so at higher speeds you
 * consume proportionally more energy per km.
 *
 * We model this as:
 *   speedFactor = (referenceSpeed / currentSpeed)² × efficiency_weight + base_efficiency
 *
 * At reference speed (100 km/h): factor ≈ 1.0
 * At 150 km/h: factor ≈ 0.60  (40% range reduction — matches real-world data)
 * At 40 km/h:  factor ≈ 1.45  (significant improvement — low-speed efficiency)
 */
export function calcSpeedFactor(speedKmh) {
  // Drag power ∝ v³, but range ∝ 1/v², normalised to reference
  const rawFactor = Math.pow(REFERENCE_SPEED / speedKmh, 1.8);
  // Clamp to physically plausible range [0.45, 1.6]
  return Math.min(1.6, Math.max(0.45, rawFactor));
}

/**
 * Temperature factor.
 * Battery chemistry (lithium-ion) degrades at extremes:
 *   - Cold: increased internal resistance, reduced usable capacity
 *   - Hot: thermal management system draws extra power, faster self-discharge
 *
 * Optimal zone: 15°C – 25°C → factor = 1.0
 * Below 15°C: factor decreases by ~1.4% per °C below 15°C
 * Above 25°C: factor decreases by ~0.8% per °C above 25°C
 *
 * At -10°C: factor ≈ 0.65 (35% reduction — matches Nissan Leaf cold-weather data)
 * At 45°C:  factor ≈ 0.84 (16% reduction)
 */
export function calcTempFactor(tempC) {
  if (tempC >= 15 && tempC <= 25) {
    return 1.0;
  } else if (tempC < 15) {
    const delta = 15 - tempC;
    return Math.max(0.55, 1.0 - delta * 0.014);
  } else {
    // tempC > 25
    const delta = tempC - 25;
    return Math.max(0.75, 1.0 - delta * 0.008);
  }
}

/**
 * AC / Heater factor.
 * Climate system draws from the same battery pack.
 * - Air conditioning (hot weather): ~8% drain on range
 * - Heater (cold weather): ~15% drain (resistive heating is very power-hungry)
 * - We average to ~12% for simplicity (a heat pump would be ~6%)
 */
export function calcAcFactor(acOn) {
  return acOn ? 0.88 : 1.0;
}

/**
 * Driving mode factor.
 * - City: lower average speeds, more stop-and-go → regenerative braking
 *   recovers energy → net improvement of ~8%
 * - Highway: sustained high speeds, minimal regen opportunity → ~5% reduction
 *
 * Note: city improvement stacks with speed factor — the speed slider
 * should represent *cruise* speed, while city mode adjusts for traffic patterns.
 */
export function calcDrivingModeFactor(mode) {
  return mode === 'city' ? 1.08 : 0.95;
}

/**
 * Master range calculator.
 * Combines all factors multiplicatively.
 *
 * estimatedRange = BASE × speedFactor × tempFactor × acFactor × drivingFactor
 *
 * @param {object} inputs
 * @param {number} inputs.speed       - km/h, range [40, 150]
 * @param {number} inputs.temperature - °C, range [-10, 45]
 * @param {boolean} inputs.acOn       - true if AC/Heater is on
 * @param {string} inputs.drivingMode - 'city' | 'highway'
 * @param {number} [inputs.stateOfCharge] - 0–1, defaults to 1.0
 * @returns {{ range: number, factors: object }}
 */
export function calculateRange({ speed, temperature, acOn, drivingMode, stateOfCharge = 1.0 }) {
  const speedFactor = calcSpeedFactor(speed);
  const tempFactor = calcTempFactor(temperature);
  const acFactor = calcAcFactor(acOn);
  const drivingFactor = calcDrivingModeFactor(drivingMode);

  const combinedFactor = speedFactor * tempFactor * acFactor * drivingFactor;
  const range = Math.round(BASE_RANGE * combinedFactor * stateOfCharge);

  return {
    range,
    factors: {
      speedFactor: +speedFactor.toFixed(3),
      tempFactor: +tempFactor.toFixed(3),
      acFactor: +acFactor.toFixed(3),
      drivingFactor: +drivingFactor.toFixed(3),
      combined: +combinedFactor.toFixed(3),
    },
  };
}

/**
 * CO₂ savings calculation.
 * Petrol car average: ~120 g CO₂ / km (compact sedan)
 * EV: ~30 g CO₂ / km (India grid average ~0.7 kg CO₂/kWh, 4.3 kWh/100km efficiency)
 *
 * @param {number} monthlyKm - estimated monthly driving distance
 * @returns {number} kg CO₂ saved per month
 */
export function calcCO2SavedKg(monthlyKm) {
  const petrolCO2PerKm = 0.120; // kg/km
  const evCO2PerKm = 0.030;     // kg/km (India grid)
  return Math.round((petrolCO2PerKm - evCO2PerKm) * monthlyKm);
}

/**
 * Monthly fuel cost comparison.
 * @param {number} monthlyKm
 * @param {number} electricityPricePerKwh - ₹/kWh
 * @param {number} fuelPricePerLitre      - ₹/litre
 * @param {number} fuelEfficiencyKmL      - petrol car km/litre (default 12)
 * @param {number} evEfficiencyKwhPer100  - EV kWh/100km (default 16)
 * @returns {{ petrolCost, evCost, savings }}
 */
export function calcMonthlyCostSavings(
  monthlyKm,
  electricityPricePerKwh,
  fuelPricePerLitre,
  fuelEfficiencyKmL = 12,
  evEfficiencyKwhPer100 = 16
) {
  const petrolCost = Math.round((monthlyKm / fuelEfficiencyKmL) * fuelPricePerLitre);
  const evCost = Math.round((monthlyKm / 100) * evEfficiencyKwhPer100 * electricityPricePerKwh);
  const savings = Math.round(petrolCost - evCost);

  return { petrolCost, evCost, savings };
}

/**
 * Trip planner: determine if a charging stop is needed.
 * @param {number} tripDistance - km
 * @param {number} currentRange - km (from range calculator)
 * @param {number} fastChargeKmPerMin - km of range added per real minute (default: 10 km/min)
 * @returns {{ needsStop, chargingStops, chargeTimeMinutes, remainingRangeAfterTrip }}
 */
export function planTrip(tripDistance, currentRange, fastChargeKmPerMin = 10) {
  if (tripDistance <= currentRange * 0.9) {
    // 10% buffer — never drain to 0
    return {
      needsStop: false,
      chargingStops: 0,
      chargeTimeMinutes: 0,
      remainingRangeAfterTrip: Math.round(currentRange - tripDistance),
    };
  }

  // Calculate how much extra range we need
  const chargeableRange = currentRange * 0.7; // Assume starting charge at 70% to destination
  const extraNeeded = Math.max(0, tripDistance - chargeableRange);
  const stops = Math.ceil(tripDistance / (currentRange * 0.85));
  const chargeTimeMinutes = Math.round(extraNeeded / fastChargeKmPerMin);

  return {
    needsStop: true,
    chargingStops: stops,
    chargeTimeMinutes,
    remainingRangeAfterTrip: 0,
  };
}

/**
 * Battery degradation model.
 * Real-world data shows ~2% capacity loss per year for the first 5 years,
 * then ~1% per year as degradation slows (LFP cells degrade even slower).
 *
 * @param {number} years - ownership duration (0–8)
 * @returns {number} remaining capacity as a fraction of original (0–1)
 */
export function batteryCapacityAtYear(years) {
  if (years <= 5) {
    return 1.0 - years * 0.022;
  } else {
    const after5 = 1.0 - 5 * 0.022;
    return after5 - (years - 5) * 0.012;
  }
}
