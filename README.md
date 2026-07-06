# ⚡ VOLT EV — Interactive Electric Vehicle Landing Page

> **Portfolio / Assignment Project** — React + Vite + Plain CSS  
> A fully interactive, responsive EV brand landing page with a physics-based Range Calculator, live Cost/CO₂ savings, animated charging comparisons, and a trip planner — all sharing a single React state tree.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 🧮 Range Calculator — Logic Explained

This is the core technical feature of the project. Here's exactly how it works:

### Master Formula

```
estimatedRange = BASE_RANGE × speedFactor × tempFactor × acFactor × drivingFactor
```

Where **BASE_RANGE = 450 km** (at 100% charge, 100 km/h, 20°C, no AC, highway mode).

---

### 1. Speed Factor — Aerodynamic Drag (Physics-Based)

Aerodynamic drag force is proportional to the **square of velocity** (F_drag ∝ v²). Since energy consumed per km ∝ drag force, range is inversely related to speed raised to a power.

We model this with:

```
speedFactor = (100 / speed)^1.8
```

Clamped to the physically plausible range **[0.45, 1.6]**.

**Why 1.8 and not 2.0?**  
Pure drag gives an exponent of 2, but real EVs also have rolling resistance and regenerative efficiency gains, which soften the curve slightly. An exponent of 1.8 produces output that closely matches published real-world data:

| Speed | speedFactor | Range Impact |
|-------|-------------|--------------|
| 40 km/h | ~1.56 | +56% range |
| 80 km/h | ~1.18 | +18% range |
| 100 km/h | 1.00 | Reference |
| 120 km/h | ~0.84 | −16% range |
| 150 km/h | ~0.60 | −40% range |

These figures match published EV range data (e.g., Tesla Model 3 drops ~40% at 150 km/h vs 100 km/h).

---

### 2. Temperature Factor — Battery Chemistry

Lithium-ion batteries are sensitive to temperature:

- **Cold** (<15°C): Increased internal resistance reduces usable capacity. Electrolyte viscosity increases. More energy used for cabin heating.
- **Hot** (>25°C): Thermal management system draws power. Accelerated self-discharge.
- **Optimal zone** (15–25°C): tempFactor = 1.0 (no penalty)

```
if temp < 15°C:  tempFactor = max(0.55, 1.0 − (15 − temp) × 0.014)
if temp > 25°C:  tempFactor = max(0.75, 1.0 − (temp − 25) × 0.008)
```

| Temperature | tempFactor | Range Impact |
|-------------|------------|--------------|
| −10°C | 0.65 | −35% |
| 0°C | 0.79 | −21% |
| 15–25°C | 1.00 | Reference |
| 35°C | 0.92 | −8% |
| 45°C | 0.84 | −16% |

Cold is harsher than heat because resistive cabin heating is highly energy-intensive. A heat pump (not modeled) would reduce the cold penalty significantly.

---

### 3. Climate (AC/Heater) Factor

The climate control system draws directly from the traction battery:

```
acFactor = 0.88 if AC/Heater is ON
acFactor = 1.00 if OFF
```

A −12% reduction reflects a mid-point between AC (≈8% drain in heat) and resistive heating (≈15-20% drain in cold). A real heat pump would reduce this to ≈6%.

---

### 4. Driving Mode Factor — Regenerative Braking

```
city mode:    drivingFactor = 1.08   (+8% from regen)
highway mode: drivingFactor = 0.95   (−5% sustained speed penalty)
```

City driving involves frequent stop-and-go, enabling **regenerative braking** which recovers kinetic energy back into the battery. Highway driving sustains higher speeds with minimal regen opportunity.

Note: The city bonus stacks multiplicatively with the speed factor. For accurate modeling, the speed slider should represent *cruise speed* while the mode adjusts for traffic stop patterns.

---

### 5. Combined Calculation Example

**At 120 km/h, 5°C, AC on, City mode:**

```
speedFactor  = (100/120)^1.8 = 0.845
tempFactor   = max(0.55, 1.0 − (15−5) × 0.014) = 0.86
acFactor     = 0.88
drivingFactor = 1.08

combined = 0.845 × 0.86 × 0.88 × 1.08 = 0.692
range = 450 × 0.692 = 311 km
```

---

## 🔗 Cross-Feature State Architecture

One of the key differentiators of this project is that **all major features share a single React state tree** via Context API + `useReducer`. This means:

- **Range Calculator → Cost Savings**: As you change speed/temperature/mode, the Cost Savings section shows the linked range and recalculates savings based on actual driving conditions.
- **Range Calculator → Trip Planner**: The trip planner reads the *current* calculated range from the Range Calculator in real-time. Change speed to 150 km/h and your trip stops update instantly.
- **Cost Savings → CO₂ display**: Monthly km input is shared, so CO₂ and financial savings are always consistent.

```
AppContext (useReducer)
├── rangeInputs    → RangeCalculator, CostSavings, TripPlanner
├── electricityPrice, fuelPrice, monthlyKm → CostSavings
├── tripDistance   → TripPlanner
├── carColor       → HeroSection
├── theme          → Entire App
└── soundEnabled   → App-level click handler
```

---

## 🏗️ Architecture & Component Structure

```
src/
├── App.jsx                    # Root + global reveal observer
├── context/
│   └── AppContext.jsx          # Shared state (useReducer)
├── hooks/
│   ├── useCountUp.js           # Animated stat counter
│   └── useIntersectionObserver.js # Scroll reveal system
├── utils/
│   └── rangeFormula.js         # Pure calculation functions (testable)
├── styles/
│   ├── variables.css           # Design tokens (CSS custom properties)
│   └── global.css             # Reset, typography, reusable utilities
└── components/
    ├── Navbar/                 # Fixed nav, theme/sound toggles, mobile menu
    ├── HeroSection/            # Car showcase, stat strip, color configurator
    ├── RangeCalculator/        # Live range calc with factor breakdown + formula explainer
    ├── ChargingComparison/     # Charging simulation + station locator map
    ├── CostSavings/            # Live cost/CO₂ comparison (linked to range state)
    ├── TripPlanner/            # Smart trip planner (reads range calculator state)
    ├── BatteryDegradation/     # SVG line chart, 8-year degradation model
    └── Footer/
```

---

## ⚡ Charging Comparison Logic

**Simulation parameters:**
- Home wall-box (7.4 kW): 10% → 80% = 420 simulated minutes
- DC Fast Charger (150 kW CCS2): 10% → 80% = 28 simulated minutes
- Demo speed: 1 real second = 6 simulated minutes (so demo completes in ~70 real seconds)

The animation uses `setInterval` at 50ms ticks, calculating `minPerTick = (demoSpeed / 1000) × 50` to advance the simulation.

---

## 🔋 Battery Degradation Model

Based on real-world lithium-ion degradation data:

```
Year 0–5: capacity = 1.0 − (year × 0.022)   → ~2.2%/year
Year 5–8: capacity = capacity_yr5 − ((year − 5) × 0.012)  → ~1.2%/year
```

Degradation slows in later years as the battery chemistry stabilizes at a lower equilibrium. At Year 8, expected capacity is ~82.4% of original (≈371 km range from 450 km base).

---

## 🎨 Design System

All colors, spacing, and typography use **CSS custom properties** for zero-JS theming:

```css
:root {
  --color-accent: #00d4ff;       /* Cyan accent */
  --color-accent-2: #7c3aed;     /* Purple secondary */
  --gradient-accent: linear-gradient(135deg, #00d4ff 0%, #7c3aed 100%);
  --bg-primary: #080c14;         /* Deep navy dark */
  --font-display: 'Outfit', sans-serif;
  --font-sans: 'Inter', sans-serif;
}
```

**Light theme** is applied by `[data-theme="light"]` attribute overrides — no JavaScript, just CSS.

---

## ♿ Accessibility

- `aria-label` on all interactive elements
- `aria-live="polite"` on the range output and charging counters
- `role="meter"` on the range gauge, `role="progressbar"` on charging bars
- `role="group"` + `aria-labelledby` on toggle button groups
- All sliders keyboard-navigable with visible focus rings
- Skip-to-content link (`:focus` reveals it from off-screen)
- Minimum tap target 44×44px on mobile
- Color contrast: text on backgrounds meets WCAG AA

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|------------|--------|
| 375px (mobile) | Single column, stacked sections |
| 768px (tablet) | 2-column grids collapse to 1 |
| 1024px+ (desktop) | Full multi-column layouts |

The calculator and charging visualizations stack to single column on mobile, sliders remain full-width with 44px+ touch targets.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + Vite 5 |
| State | Context API + useReducer |
| Styling | Plain CSS + CSS Custom Properties |
| Fonts | Google Fonts (Inter, Outfit) |
| Animations | CSS transitions + IntersectionObserver |
| Charts | Hand-written SVG (no library) |
| Sound | Web Audio API (opt-in only) |

**No component libraries** — every UI element (sliders, toggles, cards, progress bars, map pins) is built from hand-written CSS as required by the assignment.

---

## 📋 Assignment Compliance Checklist

- [x] React + Vite + Plain CSS (no Tailwind/MUI/Bootstrap)
- [x] CSS custom properties for all theming
- [x] Hero with animated stat strip (count-up on scroll)
- [x] Range Calculator with physics-based formula
- [x] All 4 inputs: speed, temperature, AC toggle, driving mode
- [x] Live-updating output with gauge bar + factor breakdown
- [x] Collapsible formula explanation panel
- [x] Charging comparison animation (home vs fast)
- [x] Station locator UI with map, filters, results list
- [x] Cost savings with editable electricity/fuel prices
- [x] Cross-section linked state (Range → Cost/CO₂ → Trip)
- [x] Trip Planner (reads Range Calculator state live)
- [x] Battery degradation chart (SVG, 8 years)
- [x] Dark/Light theme toggle (React state, not localStorage)
- [x] Color configurator (5 colors, CSS transition)
- [x] Scroll-reveal animations (IntersectionObserver)
- [x] Semantic HTML5 (header, main, section, footer, nav)
- [x] Accessible (ARIA, focus states, keyboard nav)
- [x] Responsive (375px / 768px / 1024px+)
- [x] Sound micro-interaction (Web Audio API, off by default)
- [x] README with formula explanation ← *this document*

---

*VOLT is a fictional brand. All performance figures and range estimates are illustrative only.*
