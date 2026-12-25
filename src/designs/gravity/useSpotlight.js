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
// letters inside it turn the accent color. It works by laying an accent-colored copy
// of the hovered text exactly over it, masked to a soft circle at the pointer, so the
// real text, its colors and its bold words stay untouched underneath.
const useBeam = rootRef => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }
    const main = root.querySelector('main') || root;
    let litEl = null;
    let copy = null;
    let px = -999;
    let py = -999;
    // While the visitor selects text (dragging, double or triple click, Select all),
    // the beam steps aside: its orange letters would vanish into the selection.
    let held = false;
    const selecting = () => {
      const sel = window.getSelection && window.getSelection();
      return held || (sel && !sel.isCollapsed);
    };

    const clear = () => {
      if (copy) {
        copy.remove();
      }
      copy = null;
      litEl = null;
    };
    const aim = () => {
      if (copy) {
        const r = copy.getBoundingClientRect();
        copy.style.setProperty('--mx', `${px - r.left}px`);
        copy.style.setProperty('--my', `${py - r.top}px`);
      }
    };
    const light = el => {
      if (el === litEl) {
        return;
      }
      clear();
      if (!el || !el.parentNode) {
        return;
      }
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.classList.add('gw-beam');
      [c, ...c.querySelectorAll('[id]')].forEach(n => n.removeAttribute('id'));
      c.querySelectorAll('a, button, [tabindex]').forEach(n => n.setAttribute('tabindex', '-1'));
      const box = el.getBoundingClientRect();
      c.style.width = `${box.width}px`;
      el.parentNode.appendChild(c);
      // Line the copy up with the real text, whatever box it is placed in.
      const at = c.getBoundingClientRect();
      c.style.transform = `translate(${box.left - at.left}px, ${box.top - at.top}px)`;
      copy = c;
      litEl = el;
      aim();
      requestAnimationFrame(() => c.classList.add('is-on'));
    };

    const onMove = e => {
      px = e.clientX;
      py = e.clientY;
      if (selecting()) {
        clear();
        return;
      }
      light(findText(e.target, main));
      aim();
    };
    const onLeave = () => clear();
    const onDown = e => {
      if (e.button === 0) {
        held = true;
        if (e.detail >= 2) {
          clear();
        }
      }
    };
    const onSelect = () => {
      if (selecting()) {
        clear();
      } else if (px > -999 && !litEl) {
        light(findText(document.elementFromPoint(px, py), main));
        aim();
      }
    };
    const onUp = () => {
      held = false;
      onSelect();
    };
    // While scrolling, keep the beam's copy if the pointer is still over the same
    // text and only move the light, so the beam never blinks off and on.
    const onScroll = () => {
      if (px > -999 && !selecting()) {
        light(findText(document.elementFromPoint(px, py), main));
        aim();
      }
    };
    const onResize = () => clear();

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('selectionchange', onSelect);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('selectionchange', onSelect);
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      clear();
    };
  }, [rootRef]);
};

export default useBeam;
