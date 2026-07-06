import { createContext, useContext, useReducer } from 'react';

/* =========================================================
   Initial State
   ========================================================= */
const initialState = {
  // Theme
  theme: 'dark',

  // Car configurator
  carColor: 'blue',

  // Range Calculator inputs (shared with Trip Planner + Cost/CO2)
  rangeInputs: {
    speed: 100,
    temperature: 20,
    acOn: false,
    drivingMode: 'highway',
  },

  // Cost Savings inputs
  electricityPrice: 8,    // ₹/kWh (India average)
  fuelPrice: 103,         // ₹/litre (India petrol)
  monthlyKm: 1500,

  // Trip Planner
  tripDistance: 300,

  // Sound
  soundEnabled: false,
};

/* =========================================================
   Reducer
   ========================================================= */
function appReducer(state, action) {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.payload };

    case 'SET_CAR_COLOR':
      return { ...state, carColor: action.payload };

    case 'SET_RANGE_INPUT':
      return {
        ...state,
        rangeInputs: { ...state.rangeInputs, ...action.payload },
      };

    case 'SET_ELECTRICITY_PRICE':
      return { ...state, electricityPrice: action.payload };

    case 'SET_FUEL_PRICE':
      return { ...state, fuelPrice: action.payload };

    case 'SET_MONTHLY_KM':
      return { ...state, monthlyKm: action.payload };

    case 'SET_TRIP_DISTANCE':
      return { ...state, tripDistance: action.payload };

    case 'SET_SOUND_ENABLED':
      return { ...state, soundEnabled: action.payload };

    default:
      return state;
  }
}

/* =========================================================
   Context & Provider
   ========================================================= */
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

/* =========================================================
   Custom Hook
   ========================================================= */
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
