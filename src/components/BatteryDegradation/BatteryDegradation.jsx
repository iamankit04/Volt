import { useRef, useState, useEffect } from 'react';
import { useReveal } from '../../hooks/useIntersectionObserver';
import { batteryCapacityAtYear, BASE_RANGE } from '../../utils/rangeFormula';
import './BatteryDegradation.css';

const YEARS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

const CHART_W = 500;
const CHART_H = 220;
const PADDING = { top: 20, right: 20, bottom: 40, left: 50 };

export default function BatteryDegradation() {
  const sectionRef = useReveal();
  const [hovered, setHovered] = useState(null);
  const [animated, setAnimated] = useState(false);
  const svgRef = useRef(null);

  // Trigger animation on scroll into view
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setAnimated(true); },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const data = YEARS.map((y) => ({
    year: y,
    capacity: batteryCapacityAtYear(y),
    range: Math.round(batteryCapacityAtYear(y) * BASE_RANGE),
  }));

  // SVG coordinate helpers
  const innerW = CHART_W - PADDING.left - PADDING.right;
  const innerH = CHART_H - PADDING.top - PADDING.bottom;
  const xPos = (year) => (year / 8) * innerW;
  const yPos = (cap) => innerH - (cap - 0.8) / (1.0 - 0.8) * innerH;

  // Build path
  const points = data.map((d) => `${xPos(d.year)},${yPos(d.capacity)}`).join(' L ');
  const pathD = `M ${points}`;

  // Fill area
  const areaD = `M ${xPos(0)},${innerH} L ${points} L ${xPos(8)},${innerH} Z`;

  return (
    <section id="battery" className="section" aria-label="Battery Health Degradation">
      <div className="container">
        <div className="section__header reveal" ref={sectionRef}>
          <span className="section__label">Long-Term Ownership</span>
          <h2 className="section__title">Battery Health <span className="gradient-text">Over 8 Years</span></h2>
          <p className="section__subtitle">
            Honest data matters. See how VOLT's lithium battery degrades over time
            and what range to expect throughout your ownership journey.
          </p>
        </div>

        <div className="bd__layout reveal">
          {/* Chart */}
          <div className="bd__chart-wrap card">
            <div className="bd__chart-header">
              <span className="bd__chart-title">Estimated Range (km) vs Years of Ownership</span>
              <span className="bd__chart-note">Based on typical ~2.2%/yr degradation (first 5 yrs)</span>
            </div>

            <div className="bd__svg-wrap" ref={svgRef} aria-label="Battery degradation chart">
              <svg
                viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                className="bd__svg"
                role="img"
                aria-label="Line chart showing battery range degradation from 450km at year 0 to approximately 360km at year 8"
              >
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#00d4ff" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#00d4ff" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                  <clipPath id="chartClip">
                    <rect x="0" y="0" width={animated ? innerW : 0} height={innerH} style={{ transition: 'width 2s cubic-bezier(0.4,0,0.2,1)' }} />
                  </clipPath>
                </defs>

                <g transform={`translate(${PADDING.left}, ${PADDING.top})`}>
                  {/* Grid */}
                  {[0.85, 0.9, 0.95, 1.0].map((cap) => (
                    <g key={cap}>
                      <line
                        x1={0} y1={yPos(cap)}
                        x2={innerW} y2={yPos(cap)}
                        stroke="rgba(255,255,255,0.05)"
                        strokeWidth={1}
                      />
                      <text x={-6} y={yPos(cap) + 4} textAnchor="end" fontSize={10} fill="rgba(148,163,184,0.8)">
                        {Math.round(cap * BASE_RANGE)}
                      </text>
                    </g>
                  ))}

                  {/* X axis labels */}
                  {YEARS.map((y) => (
                    <text
                      key={y}
                      x={xPos(y)}
                      y={innerH + 20}
                      textAnchor="middle"
                      fontSize={10}
                      fill="rgba(148,163,184,0.8)"
                    >
                      Yr {y}
                    </text>
                  ))}

                  {/* Y axis label */}
                  <text
                    transform={`rotate(-90) translate(${-innerH / 2}, ${-38})`}
                    textAnchor="middle"
                    fontSize={10}
                    fill="rgba(148,163,184,0.6)"
                  >
                    Range (km)
                  </text>

                  {/* Area fill */}
                  <path d={areaD} fill="url(#areaGrad)" clipPath="url(#chartClip)" />

                  {/* Line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#lineGrad)"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    clipPath="url(#chartClip)"
                  />

                  {/* Data points */}
                  {data.map((d) => (
                    <g key={d.year}
                      onMouseEnter={() => setHovered(d)}
                      onMouseLeave={() => setHovered(null)}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle
                        cx={xPos(d.year)}
                        cy={yPos(d.capacity)}
                        r={hovered?.year === d.year ? 8 : 5}
                        fill={hovered?.year === d.year ? '#00d4ff' : '#0d1526'}
                        stroke="#00d4ff"
                        strokeWidth={2}
                        style={{ transition: 'r 0.15s ease' }}
                        clipPath="url(#chartClip)"
                      />
                    </g>
                  ))}

                  {/* Hover tooltip */}
                  {hovered && (
                    <g transform={`translate(${xPos(hovered.year)}, ${yPos(hovered.capacity) - 12})`}>
                      <rect
                        x={hovered.year > 5 ? -120 : 10}
                        y={-36}
                        width={110}
                        height={34}
                        rx={6}
                        fill="rgba(13, 21, 38, 0.95)"
                        stroke="rgba(0,212,255,0.4)"
                        strokeWidth={1}
                      />
                      <text
                        x={hovered.year > 5 ? -65 : 65}
                        y={-20}
                        textAnchor="middle"
                        fontSize={11}
                        fontWeight="700"
                        fill="#00d4ff"
                      >
                        Year {hovered.year}: {hovered.range} km
                      </text>
                      <text
                        x={hovered.year > 5 ? -65 : 65}
                        y={-7}
                        textAnchor="middle"
                        fontSize={10}
                        fill="rgba(148,163,184,0.9)"
                      >
                        {(hovered.capacity * 100).toFixed(1)}% capacity
                      </text>
                    </g>
                  )}
                </g>
              </svg>
            </div>
          </div>

          {/* Yearly data table */}
          <div className="bd__table-wrap card reveal reveal--right">
            <h3 className="bd__table-title">Year-by-Year Breakdown</h3>
            <div className="bd__table">
              <div className="bd__table-header">
                <span>Year</span>
                <span>Capacity</span>
                <span>Est. Range</span>
                <span>Loss</span>
              </div>
              {data.map((d) => (
                <div
                  key={d.year}
                  className={`bd__table-row${hovered?.year === d.year ? ' is-highlighted' : ''}`}
                  onMouseEnter={() => setHovered(d)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className="bd__table-year">Year {d.year}</span>
                  <span className="bd__table-cap">{(d.capacity * 100).toFixed(1)}%</span>
                  <span className="bd__table-range">{d.range} km</span>
                  <span className={`bd__table-loss ${d.year === 0 ? 'bd__table-loss--zero' : ''}`}>
                    {d.year === 0 ? '—' : `−${BASE_RANGE - d.range} km`}
                  </span>
                </div>
              ))}
            </div>
            <div className="bd__footnote">
              * Real-world degradation varies by charging habits, climate, and software updates.
              VOLT's thermal management system is designed to slow degradation.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
