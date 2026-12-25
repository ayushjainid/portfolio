import { useEffect } from 'react';

// Finds the block of text under the pointer: a heading, paragraph, bullet and the
// like, never a box that holds other blocks. Buttons and the page chrome have hover
// states of their own, so they are left out.
const TEXT = 'h1, h2, h3, h4, h5, p, li, dt, dd, blockquote, figcaption, time';
const BLOCKS = 'ul, ol, div, p, h1, h2, h3, h4, section, article, dl, figure, table';

export const findText = (node, root) => {
  if (!node || !node.closest || !root || !root.contains(node)) {
    return null;
  }
  if (node.closest('button, .gw-btn, .gw-tools, .gw-rail, .gw-top, [data-no-spot]')) {
    return null;
  }
  const el = node.closest(TEXT);
  if (!el || !root.contains(el) || el.querySelector(BLOCKS)) {
    return null;
  }
  return el.textContent.trim() ? el : null;
};

// A small, soft flashlight beam follows the pointer over a block of text, and the
// letters inside it turn the accent color. Each lit element keeps its own color
// outside the beam (saved in --c), so bold words stay as bright as before.
const useBeam = rootRef => {
  useEffect(() => {
    const root = rootRef.current;
    const clip =
      typeof CSS !== 'undefined' &&
      (CSS.supports('background-clip', 'text') || CSS.supports('-webkit-background-clip', 'text'));
    if (!root || !clip || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }
    const html = document.documentElement;
    const main = root.querySelector('main') || root;
    let lit = [];
    let litEl = null;
    let px = -999;
    let py = -999;

    const clear = () => {
      lit.forEach(n => {
        n.classList.remove('gw-beam');
        n.style.removeProperty('--c');
      });
      lit = [];
      litEl = null;
    };
    const light = el => {
      if (el === litEl) {
        return;
      }
      clear();
      if (!el) {
        return;
      }
      const nodes = [el, ...el.querySelectorAll('*')].filter(n => !n.closest('svg'));
      // Read every color first, then switch them all, so one change can't skew the next.
      const colors = nodes.map(n => window.getComputedStyle(n).color);
      nodes.forEach((n, i) => {
        n.style.setProperty('--c', colors[i]);
        n.classList.add('gw-beam');
      });
      lit = nodes;
      litEl = el;
    };
    const aim = (x, y) => {
      html.style.setProperty('--bx', `${x}px`);
      html.style.setProperty('--by', `${y}px`);
    };

    const onMove = e => {
      px = e.clientX;
      py = e.clientY;
      aim(px, py);
      light(findText(e.target, main));
    };
    const onLeave = () => clear();
    const onScroll = () => {
      if (px > -999) {
        light(findText(document.elementFromPoint(px, py), main));
      }
    };
    // Day and night mode change the saved colors, so light the text again.
    const watch = new MutationObserver(() => {
      const el = litEl;
      clear();
      light(el);
    });
    watch.observe(html, { attributes: true, attributeFilter: ['data-theme'] });

    document.addEventListener('pointermove', onMove, { passive: true });
    html.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      watch.disconnect();
      document.removeEventListener('pointermove', onMove);
      html.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      clear();
    };
  }, [rootRef]);
};

export default useBeam;
