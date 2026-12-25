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

// Inner pages have no live grid, so there the hovered text only lights up in the
// accent color. The home page does this inside useGravityField, where the grid
// lights up around the text too.
const useTextLight = rootRef => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined;
    }
    const main = root.querySelector('main') || root;
    let lit = null;
    const onMove = e => {
      const el = findText(e.target, main);
      if (el === lit) {
        return;
      }
      if (lit) {
        lit.classList.remove('gw-lit');
      }
      lit = el;
      if (el) {
        el.classList.add('gw-lit');
      }
    };
    document.addEventListener('pointerover', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointerover', onMove);
      if (lit) {
        lit.classList.remove('gw-lit');
      }
    };
  }, [rootRef]);
};

export default useTextLight;
