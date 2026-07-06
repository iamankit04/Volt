import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useCountUp } from '../../hooks/useCountUp';
import './HeroSection.css';

const STATS = [
  { label: '0–100 km/h', value: 3.2, suffix: 's', decimals: 1, description: 'Lightning acceleration' },
  { label: 'Top Speed', value: 250, suffix: ' km/h', decimals: 0, description: 'Electronically governed' },
  { label: 'Battery', value: 82, suffix: ' kWh', decimals: 0, description: 'Long-range pack' },
  { label: 'WLTP Range', value: 620, suffix: ' km', decimals: 0, description: 'On a single charge' },
];

const CAR_COLORS = [
  { id: 'blue', label: 'Midnight Blue', hex: '#0e4d8f', img: '/car-blue.png' },
  { id: 'red', label: 'Crimson Red', hex: '#8b1a1a', img: '/car-red.png' },
  { id: 'white', label: 'Pearl White', hex: '#e8e8e8', img: '/car-white.png' },
  { id: 'silver', label: 'Silver Storm', hex: '#7a8fa6', img: '/car-silver.png' },
  { id: 'green', label: 'Emerald Night', hex: '#1a4a2e', img: '/car-green.png' },
];

function StatCard({ stat, active }) {
  const intValue = Math.floor(stat.value);
  const count = useCountUp(intValue, 2000, active);
  const displayValue = stat.decimals > 0
    ? (count === intValue ? stat.value.toFixed(stat.decimals) : count.toFixed(0))
    : count;

  return (
    <div className="hero__stat-card">
      <div className="hero__stat-number">
        <span className="hero__stat-value">{displayValue}</span>
        <span className="hero__stat-suffix">{stat.suffix}</span>
      </div>
      <div className="hero__stat-label">{stat.label}</div>
      <div className="hero__stat-desc">{stat.description}</div>
    </div>
  );
}

export default function HeroSection() {
  const { state, dispatch } = useApp();
  const [statsActive, setStatsActive] = useState(false);
  const statsRef = useRef(null);
  const heroRef = useRef(null);

  const currentColor = CAR_COLORS.find(c => c.id === state.carColor) || CAR_COLORS[0];

  // Parallax on scroll
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      if (heroRef.current) {
        const carEl = heroRef.current.querySelector('.hero__car-wrap');
        if (carEl) {
          carEl.style.transform = `translateY(${y * 0.12}px)`;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Stat count-up trigger
  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStatsActive(true); },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleColorSelect = (colorId) => {
    dispatch({ type: 'SET_CAR_COLOR', payload: colorId });
  };

  return (
    <section id="hero" className="hero" ref={heroRef} aria-label="VOLT Hero Showcase">
      {/* Background particles / glow */}
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__glow hero__glow--1" />
        <div className="hero__glow hero__glow--2" />
        <div className="hero__grid" />
      </div>

      <div className="container hero__content">
        {/* Left: Text — no reveal classes needed, hero is always visible on load */}
        <div className="hero__text hero__text--animate">
          <span className="section__label">The Future of Mobility</span>
          <h1 className="hero__headline">
            Drive the <span className="gradient-text">Future.</span>
            <br />
            Zero Compromise.
          </h1>
          <p className="hero__subheadline">
            VOLT redefines what an electric vehicle can be — breathtaking performance,
            effortless range, and intelligence that anticipates your every move.
          </p>
          <div className="hero__actions">
            <a href="#range" className="btn btn-primary hero__cta">
              <span>⚡</span> Configure Yours
            </a>
            <a href="#charging" className="btn btn-secondary">
              Book a Test Drive
            </a>
          </div>
        </div>

        {/* Right: Car Image */}
        <div className="hero__car-wrap">
          {CAR_COLORS.map((color) => (
            <img
              key={color.id}
              src={color.img}
              alt={`VOLT in ${color.label}`}
              className={`hero__car-img${state.carColor === color.id ? ' is-active' : ''}`}
              draggable={false}
            />
          ))}
          <div className="hero__car-glow" aria-hidden="true" />
          <div className="hero__car-reflection" aria-hidden="true" />
        </div>
      </div>

      {/* Color Configurator */}
      <div className="container">
        <div className="hero__color-picker" role="group" aria-label="Select car color">
          <span className="hero__color-picker-label">Color: {currentColor.label}</span>
          <div className="hero__swatches">
            {CAR_COLORS.map((color) => (
              <button
                key={color.id}
                className={`hero__swatch${state.carColor === color.id ? ' is-active' : ''}`}
                style={{ '--swatch-color': color.hex }}
                onClick={() => handleColorSelect(color.id)}
                aria-label={`Select ${color.label}`}
                aria-pressed={state.carColor === color.id}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="container">
        <div className="hero__stats" ref={statsRef} aria-label="Vehicle specifications">
          {STATS.map((stat) => (
            <StatCard key={stat.label} stat={stat} active={statsActive} />
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero__scroll-hint" aria-hidden="true">
        <div className="hero__scroll-dot" />
        <span>Scroll to explore</span>
      </div>
    </section>
  );
}
