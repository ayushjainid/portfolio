import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tracks which section the visitor is in, as an index into `ids`.
 *
 * - While scrolling, it's the last section whose heading passed the upper third of the
 *   screen, and the last section at the very bottom of the page.
 * - After a jump, `hold(id)` keeps the chosen section current until the visitor scrolls
 *   on their own, because a short section may never reach the upper third.
 */
const useActiveSection = ids => {
  const [active, setActive] = useState(0);
  const held = useRef(null);
  const timer = useRef(0);

  // A jump has settled once the page stops moving. Scrolling after that is the visitor's.
  const settleIn = useCallback(ms => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (held.current) {
        held.current = { settled: true, y: window.scrollY };
      }
    }, ms);
  }, []);

  const hold = useCallback(id => {
    const i = ids.indexOf(id);
    if (i < 0) {
      return;
    }
    held.current = { settled: false, y: 0 };
    setActive(i);
    settleIn(500);
  }, []);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (held.current) {
        return;
      }
      const { scrollHeight } = document.documentElement;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2) {
        setActive(ids.length - 1);
        return;
      }
      let current = 0;
      ids.forEach((id, i) => {
        const section = document.getElementById(id);
        const heading = section && (section.querySelector('h1, h2') || section);
        if (heading && heading.getBoundingClientRect().top <= window.innerHeight / 3) {
          current = i;
        }
      });
      setActive(current);
    };
    const onScroll = () => {
      const h = held.current;
      if (h && !h.settled) {
        settleIn(160);
        return;
      }
      if (h && Math.abs(window.scrollY - h.y) > 4) {
        held.current = null;
      }
      if (!held.current && window.location.hash) {
        // The visitor has moved on, so the address shouldn't still name that section.
        // Otherwise Back would return to it instead of to where they were.
        const { pathname, search } = window.location;
        window.history.replaceState(window.history.state, '', pathname + search);
      }
      if (!raf) {
        raf = requestAnimationFrame(measure);
      }
    };
    const release = () => {
      held.current = null;
    };
    // Links such as /#resume, or the old /#jobs inside Work, count as a jump too.
    const onHash = () => {
      const target = document.getElementById(window.location.hash.slice(1));
      const section = target && target.closest('section');
      if (section) {
        hold(section.id);
      }
    };

    onHash();
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchmove', release, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchmove', release);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  return [active, hold];
};

export default useActiveSection;
