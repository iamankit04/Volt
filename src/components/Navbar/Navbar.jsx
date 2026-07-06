import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Showcase', href: '#hero' },
  { label: 'Range', href: '#range' },
  { label: 'Charging', href: '#charging' },
  { label: 'Savings', href: '#savings' },
  { label: 'Trip Planner', href: '#trip' },
];

export default function Navbar() {
  const { state, dispatch } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = useCallback(() => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    dispatch({ type: 'SET_THEME', payload: newTheme });
    document.documentElement.setAttribute('data-theme', newTheme);
  }, [state.theme, dispatch]);

  const toggleSound = useCallback(() => {
    dispatch({ type: 'SET_SOUND_ENABLED', payload: !state.soundEnabled });
  }, [state.soundEnabled, dispatch]);

  return (
    <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`} role="banner">
      <div className="container navbar__inner">
        {/* Logo */}
        <a href="#hero" className="navbar__logo" aria-label="VOLT — Home">
          <span className="navbar__logo-icon" aria-hidden="true">⚡</span>
          <span className="navbar__logo-text">VOLT</span>
        </a>

        {/* Desktop Nav */}
        <nav className="navbar__links" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="navbar__link">
              {link.label}
            </a>
          ))}
        </nav>

        {/* Controls */}
        <div className="navbar__controls">
          {/* Sound Toggle */}
          <button
            className="navbar__icon-btn"
            onClick={toggleSound}
            aria-label={state.soundEnabled ? 'Mute sounds' : 'Enable sounds'}
            title={state.soundEnabled ? 'Sounds: On' : 'Sounds: Off'}
          >
            {state.soundEnabled ? '🔊' : '🔇'}
          </button>

          {/* Theme Toggle */}
          <button
            className="navbar__icon-btn navbar__theme-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${state.theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {state.theme === 'dark' ? '☀️' : '🌙'}
          </button>

          <a href="#range" className="btn btn-primary navbar__cta" aria-label="Configure your VOLT">
            Configure Yours
          </a>

          {/* Mobile Hamburger */}
          <button
            className={`navbar__hamburger${menuOpen ? ' is-open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <nav className="navbar__mobile-menu" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar__mobile-link"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
