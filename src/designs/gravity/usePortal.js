import { useEffect } from 'react';
import { findText } from './useSpotlight';

// A hidden easter egg, as AJ described it. Three quick clicks (or taps) on an empty
// patch of the space-time grid send an orange wave out in every direction and tear a
// portal open there. A second ship comes out with its light shining down, flies
// beside the visitor's cursor for a moment, then leaves through a portal of its own.
// The grid heals behind it, and it can happen again.
//
// Only empty grid counts: links, buttons, fields, pictures, cards, the side tab and
// any text are left alone, and a click that selects text cancels it, so normal use
// and triple-click selection never open it. The visitor's own cursor is untouched.
const QUICK = 450; // ms allowed between clicks
const NEAR = 48; // px the clicks may wander

const usePortal = ({ rootRef, pulseRef, riftRef }) => {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return undefined;
    }
    const main = root.querySelector('main') || root;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let hits = [];
    let open = false;
    let timers = [];

    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const emptyGrid = e => {
      const el = e.target;
      if (!el || !el.closest || !root.contains(el)) {
        return false;
      }
      if (el.closest('a, button, input, textarea, select, label, summary, img, picture, svg')) {
        return false;
      }
      if (el.closest('.gw-rail, .gw-tools, .gw-card, .gw-photo, .gw-row, .gw-logo, dialog')) {
        return false;
      }
      return !findText(el, main);
    };

    const SHIP =
      '<svg width="24" height="14" viewBox="0 0 24 14" fill="none">' +
      '<path d="M7.4 6.2C7.6 3.4 9.6 1.4 12 1.4s4.4 2 4.6 4.8z" fill="currentColor" opacity="0.55"/>' +
      '<ellipse cx="12" cy="8" rx="11" ry="3.6" fill="currentColor"/>' +
      '<g class="gw-disc-lights"><circle cx="6.6" cy="8.1" r="0.9"/><circle cx="12" cy="8.6" r="0.9"/><circle cx="17.4" cy="8.1" r="0.9"/></g></svg>';
    const made = [];
    const add = (cls, html, x, y) => {
      const n = document.createElement('div');
      n.className = cls;
      n.setAttribute('aria-hidden', 'true');
      if (html) {
        n.innerHTML = html;
      }
      n.style.left = `${x}px`;
      n.style.top = `${y}px`;
      document.body.appendChild(n);
      made.push(n);
      return n;
    };
    const portalAt = (x, y, calm) => {
      const n = add(
        `gw-portal${calm ? ' is-calm' : ''}`,
        '<span class="gw-portal-rim"></span><span class="gw-portal-core"></span>',
        x,
        y,
      );
      requestAnimationFrame(() => n.classList.add('is-open'));
      return n;
    };
    const shut = n => {
      n.classList.remove('is-open');
      n.classList.add('is-closing');
    };
    let pointer = { x: 0, y: 0, seen: false };
    const onMove = e => {
      pointer = { x: e.clientX, y: e.clientY, seen: e.pointerType === 'mouse' };
    };
    let raf = 0;

    const openPortal = (x, y) => {
      open = true;
      const calm = reduce.matches;
      const W = window.innerWidth;
      const H = window.innerHeight;

      // 1. The orange wave, and the grid rippling with it.
      if (!calm) {
        add('gw-wave', '', x, y);
        if (pulseRef.current) {
          pulseRef.current(x, y, { v: 520, amp: 12, life: 1.8 });
        }
        if (riftRef.current) {
          riftRef.current(x, y, true);
        }
      }
      // 2. The portal opens where the visitor clicked.
      const a = portalAt(x, y, calm);

      // 3. A second ship comes out, light on, and flies beside the cursor.
      const ship = add(
        `gw-twin${calm ? ' is-calm' : ''}`,
        `<span class="gw-twin-light"></span>${SHIP}`,
        x,
        y,
      );
      const pos = { x, y };
      const side = () => {
        // Beside the cursor, up and to the left, kept on screen; without a mouse,
        // beside the spot that was tapped.
        const bx = pointer.seen ? pointer.x : x;
        const by = pointer.seen ? pointer.y : y;
        return {
          x: Math.max(30, Math.min(W - 30, bx - 46)),
          y: Math.max(30, Math.min(H - 60, by - 34)),
        };
      };
      let phase = 'out';
      let t0 = performance.now();
      let exit = null;
      const fly = now => {
        raf = 0;
        const t = now - t0;
        let goal = side();
        let k = 0.07;
        if (phase === 'leave' && exit) {
          goal = exit;
          k = 0.12;
        }
        if (calm) {
          Object.assign(pos, goal);
        } else {
          pos.x += (goal.x - pos.x) * k;
          pos.y += (goal.y - pos.y) * k;
        }
        const bob = calm ? 0 : Math.sin(t / 260) * 2;
        ship.style.transform = `translate3d(${pos.x - x}px, ${pos.y - y + bob}px, 0)`;
        if (phase !== 'gone') {
          raf = requestAnimationFrame(fly);
        }
      };

      later(
        () => {
          ship.classList.add('is-out');
          t0 = performance.now();
          raf = requestAnimationFrame(fly);
        },
        calm ? 150 : 420,
      );
      later(() => {
        shut(a);
        if (riftRef.current) {
          riftRef.current(x, y, false);
        }
      }, 1100);
      // 4. A portal of its own opens a little ahead of it, and it flies in.
      later(() => {
        const ex = Math.max(60, Math.min(W - 60, pos.x + (pos.x > W - 220 ? -150 : 150)));
        const ey = Math.max(60, Math.min(H - 80, pos.y - 50));
        exit = { x: ex, y: ey };
        portalAt(ex, ey, calm);
      }, 3200);
      later(() => {
        phase = 'leave';
      }, 3450);
      later(
        () => {
          ship.classList.add('is-in');
        },
        calm ? 3600 : 3850,
      );
      later(() => {
        made.filter(n => n.classList.contains('gw-portal') && n !== a).forEach(shut);
        if (!calm && pulseRef.current && exit) {
          pulseRef.current(exit.x, exit.y, { v: 260, amp: 5, life: 1.6 });
        }
      }, 4200);
      later(() => {
        phase = 'gone';
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        made.splice(0).forEach(n => n.remove());
        open = false;
      }, 4700);
    };

    const onClick = e => {
      if (open || e.button !== 0 || !emptyGrid(e)) {
        hits = [];
        return;
      }
      const sel = window.getSelection && window.getSelection();
      if (sel && !sel.isCollapsed) {
        hits = [];
        return;
      }
      const now = performance.now();
      const last = hits[hits.length - 1];
      if (
        last &&
        (now - last.t > QUICK || Math.hypot(e.clientX - last.x, e.clientY - last.y) > NEAR)
      ) {
        hits = [];
      }
      hits.push({ t: now, x: e.clientX, y: e.clientY });
      if (hits.length >= 3) {
        hits = [];
        openPortal(e.clientX, e.clientY);
      }
    };
    // Three quick clicks on empty grid would otherwise select nearby text.
    const onDown = e => {
      if (e.detail >= 2 && emptyGrid(e)) {
        e.preventDefault();
      }
    };
    const onKey = e => {
      if (e.key === 'Escape' && open) {
        timers.forEach(clearTimeout);
        timers = [];
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        made.splice(0).forEach(n => n.remove());
        if (riftRef.current) {
          riftRef.current(0, 0, false);
        }
        open = false;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('click', onClick);
    root.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      root.removeEventListener('click', onClick);
      root.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
      timers.forEach(clearTimeout);
      if (raf) {
        cancelAnimationFrame(raf);
      }
      made.splice(0).forEach(n => n.remove());
    };
  }, [rootRef, pulseRef, riftRef]);
};

export default usePortal;
