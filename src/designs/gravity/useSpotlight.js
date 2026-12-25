import { useEffect } from 'react';

// A soft pool of orange light that glides behind whatever text the pointer is on, and
// lights that text in the accent color. It moves between blocks rather than following
// the pointer, so reading stays calm. Mouse and trackpad only.
const TEXT = 'h1, h2, h3, h4, h5, p, li, dt, dd, blockquote, figcaption, time';
const BLOCKS = 'ul, ol, div, p, h1, h2, h3, h4, section, article, dl, figure, table';
const PAD_X = 14;
const PAD_Y = 8;

const findText = (node, root) => {
  if (!node || !node.closest || !root.contains(node)) {
    return null;
  }
  // Buttons and link cards have hover states of their own.
  if (node.closest('button, .gw-btn, .gw-tools, .gw-rail, .gw-top, [data-no-spot]')) {
    return null;
  }
  const el = node.closest(TEXT);
  if (!el || !root.contains(el) || el.querySelector(BLOCKS)) {
    return null;
  }
  return el.textContent.trim() ? el : null;
};

const useSpotlight = rootRef => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }
    const main = root.querySelector('main') || root;
    const pool = document.createElement('div');
    pool.className = 'gw-pool';
    pool.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pool);

    let lit = null;
    let frame = 0;
    let placed = false;

    const place = () => {
      frame = 0;
      if (!lit) {
        return;
      }
      const r = lit.getBoundingClientRect();
      const w = r.width + PAD_X * 2;
      const h = r.height + PAD_Y * 2;
      const x = r.left - PAD_X + window.scrollX;
      const y = r.top - PAD_Y + window.scrollY;
      if (!placed) {
        // The first time, appear in place instead of flying in from the corner.
        pool.classList.add('is-snap');
      }
      pool.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      pool.style.width = `${w}px`;
      pool.style.height = `${h}px`;
      if (!placed) {
        // eslint-disable-next-line no-unused-expressions
        pool.offsetWidth;
        pool.classList.remove('is-snap');
        placed = true;
      }
    };
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(place);
      }
    };

    const setLit = el => {
      if (el === lit) {
        return;
      }
      if (lit) {
        lit.classList.remove('gw-lit');
      }
      lit = el;
      if (el) {
        el.classList.add('gw-lit');
        pool.classList.add('is-on');
        schedule();
      } else {
        pool.classList.remove('is-on');
      }
    };

    const onMove = e => {
      setLit(findText(e.target, main));
      if (lit) {
        // Where the light is brightest inside the pool: under the pointer.
        const r = pool.getBoundingClientRect();
        pool.style.setProperty('--sx', `${e.clientX - r.left}px`);
        pool.style.setProperty('--sy', `${e.clientY - r.top}px`);
      }
    };
    const onLeave = () => setLit(null);

    document.addEventListener('pointerover', onMove, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      document.removeEventListener('pointerover', onMove);
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) {
        cancelAnimationFrame(frame);
      }
      if (lit) {
        lit.classList.remove('gw-lit');
      }
      pool.remove();
    };
  }, [rootRef]);
};

export default useSpotlight;
