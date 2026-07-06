import { useEffect, useRef } from 'react';

/**
 * Triggers a callback when the element enters the viewport.
 * @param {Function} onEnter - Called when element becomes visible
 * @param {object} options   - IntersectionObserver options
 */
export function useIntersectionObserver(onEnter, options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onEnter(entry);
          // Unobserve after first trigger (animate-once behavior)
          if (options.once !== false) {
            observer.unobserve(el);
          }
        }
      },
      {
        threshold: options.threshold ?? 0.15,
        rootMargin: options.rootMargin ?? '0px 0px -60px 0px',
        ...options,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [onEnter, options.threshold, options.rootMargin]);

  return ref;
}

/**
 * Adds 'is-visible' class to the ref element when it enters viewport.
 * Works with .reveal CSS class system.
 *
 * ENHANCED: Also adds 'is-visible' to ALL child elements with .reveal class,
 * so a single ref on a container can trigger all children.
 */
export function useReveal(options = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Add is-visible to the element itself if it has reveal class
          el.classList.add('is-visible');
          // Also trigger all child .reveal elements
          const revealChildren = el.querySelectorAll('.reveal');
          revealChildren.forEach((child, i) => {
            // Stagger via a tiny delay multiplier (CSS delay still takes priority if set)
            setTimeout(() => child.classList.add('is-visible'), i * 40);
          });
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
        ...options,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/**
 * Observe multiple elements at once and add 'is-visible' when they enter.
 * Returns a ref-setter callback to be used on any element.
 */
export function useRevealAll() {
  useEffect(() => {
    const allReveal = document.querySelectorAll('.reveal:not(.is-visible)');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    allReveal.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}
