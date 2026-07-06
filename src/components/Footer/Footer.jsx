import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container footer__inner">
        <div className="footer__brand">
          <a href="#hero" className="footer__logo" aria-label="VOLT — Back to top">
            <span aria-hidden="true">⚡</span>
            <span>VOLT</span>
          </a>
          <p className="footer__tagline">The Future of Mobility, Today.</p>
          <p className="footer__disclaimer">
            VOLT is a fictional brand created for portfolio purposes.
            All range figures are illustrative and based on open industry data.
          </p>
        </div>

        <div className="footer__links">
          <div className="footer__links-col">
            <span className="footer__links-title">Product</span>
            <a href="#hero">Showcase</a>
            <a href="#range">Range Calculator</a>
            <a href="#charging">Charging</a>
            <a href="#savings">Savings</a>
            <a href="#trip">Trip Planner</a>
          </div>
          <div className="footer__links-col">
            <span className="footer__links-title">Technology</span>
            <a href="#battery">Battery Health</a>
            <a href="#range">Drive Modes</a>
            <a href="#charging">Charging Network</a>
          </div>
        </div>

        <div className="footer__tech">
          <span className="footer__tech-label">Built With</span>
          <div className="footer__tech-chips">
            <span className="footer__chip">React 18</span>
            <span className="footer__chip">Vite</span>
            <span className="footer__chip">Plain CSS</span>
            <span className="footer__chip">CSS Custom Props</span>
            <span className="footer__chip">IntersectionObserver</span>
          </div>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© 2025 VOLT Motors. Portfolio project — all rights fictional.</span>
        <span>Zero emissions. Zero compromise.</span>
      </div>
    </footer>
  );
}
