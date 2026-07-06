import { useState, useEffect, useRef } from 'react';

/**
 * Animates a number from 0 to `target` when `active` becomes true.
 * @param {number} target   - The final value to count up to
 * @param {number} duration - Animation duration in ms
 * @param {boolean} active  - Starts the animation when true
 * @returns {number} current animated value
 */
export function useCountUp(target, duration = 1800, active = false) {
  const [value, setValue] = useState(0);
  const startTime = useRef(null);
  const rafId = useRef(null);

  useEffect(() => {
    if (!active) return;

    startTime.current = null;

    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));

      if (progress < 1) {
        rafId.current = requestAnimationFrame(animate);
      }
    };

    rafId.current = requestAnimationFrame(animate);

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [active, target, duration]);

  return value;
}
