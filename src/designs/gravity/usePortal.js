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

    const made = [];
    const add = (cls, html, x, y) => {
      const n = document.createElement('div');
      n.className = cls;
      n.setAttribute('aria-hidden', 'true');
      n.innerHTML = html;
      n.style.left = `${x}px`;
      n.style.top = `${y}px`;
      document.body.appendChild(n);
      made.push(n);
      return n;
    };
    // The second ship is the visitor's own ship from another universe: the same
    // drawing, with its light on.
    const shipHtml = () => {
      const own = root.querySelector('.gw-astro svg');
      const svg = own ? own.outerHTML : '';
      return `<span class="gw-twin-light"><i></i></span><span class="gw-twin-body">${svg}</span>`;
    };
    let pointer = { x: 0, y: 0, seen: false };
    const onMove = e => {
      if (e.pointerType === 'mouse') {
        pointer = { x: e.clientX, y: e.clientY, seen: true };
      }
    };
    let raf = 0;
    const ease = k => 1 - (1 - k) ** 3;

    // Reduce Motion: no wave, tear or flight. A quiet portal and the second ship
    // fade in beside the spot, and fade out.
    const calmPortal = (x, y) => {
      const pt = add('gw-portal is-calm', '<span class="gw-portal-core"></span>', x, y);
      const ship = add('gw-twin is-calm', shipHtml(), x + 40, y - 30);
      requestAnimationFrame(() => {
        pt.classList.add('is-open');
        ship.classList.add('is-out', 'is-lit');
      });
      later(() => {
        pt.classList.remove('is-open');
        ship.classList.remove('is-out', 'is-lit');
      }, 2600);
      later(() => {
        made.splice(0).forEach(n => n.remove());
        open = false;
      }, 3000);
    };

    const openPortal = (x, y) => {
      open = true;
      if (reduce.matches || !riftRef.current) {
        calmPortal(x, y);
        return;
      }
      const W = window.innerWidth;
      const H = window.innerHeight;
      // 1. One wave front ripples through the grid and lights it as it passes.
      if (pulseRef.current) {
        pulseRef.current(x, y, { v: 640, amp: 7, life: 2.1, glow: true });
      }
      // 2. Just behind the wave, the grid tears open where the visitor clicked.
      later(() => riftRef.current && riftRef.current('a', x, y, true), 160);

      const ship = add('gw-twin', shipHtml(), x, y);
      const st = { x, y, vx: 0, vy: 0, s: 0.1, rot: 0, o: 0 };
      let phase = 'wait';
      let p0 = performance.now();
      let exit = null;
      let last = p0;
      const beside = () => {
        const bx = pointer.seen ? pointer.x : x;
        const by = pointer.seen ? pointer.y : y;
        return {
          x: Math.max(28, Math.min(W - 28, bx - 52)),
          y: Math.max(28, Math.min(H - 70, by - 30)),
        };
      };
      const go = name => {
        phase = name;
        p0 = performance.now();
      };
      const spring = (goal, k, dt) => {
        const c = 2 * Math.sqrt(k);
        st.vx += ((goal.x - st.x) * k - st.vx * c) * dt;
        st.vy += ((goal.y - st.y) * k - st.vy * c) * dt;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
      };
      const frame = now => {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const u = now - p0;
        let bank = 0;
        if (phase === 'emerge') {
          // Rises out of the tear, growing to full size as it clears the rim.
          const k = Math.min(1, u / 700);
          const e = ease(k);
          st.x = x + Math.sin(e * Math.PI * 0.5) * 18;
          st.y = y - e * 44;
          st.s = 0.12 + 0.88 * e;
          st.o = Math.min(1, k * 2.5);
          bank = (1 - e) * -16;
          if (k >= 1) {
            go('follow');
            ship.classList.add('is-lit');
          }
        } else if (phase === 'follow' || phase === 'leave') {
          spring(phase === 'leave' && exit ? exit : beside(), phase === 'leave' ? 34 : 18, dt);
          bank = Math.max(-16, Math.min(16, st.vx * 0.035));
          if (
            phase === 'leave' &&
            exit &&
            (Math.hypot(exit.x - st.x, exit.y - st.y) < 10 || u > 900)
          ) {
            exit.ax = Math.atan2(st.y - exit.y, st.x - exit.x);
            exit.r0 = Math.hypot(st.x - exit.x, st.y - exit.y);
            go('enter');
          }
        } else if (phase === 'enter') {
          // Drawn into the tear on a tightening turn, shrinking as it goes.
          const k = Math.min(1, u / 560);
          const e = k * k;
          const ang = exit.ax + e * Math.PI * 1.4;
          const rad = exit.r0 * (1 - e);
          st.x = exit.x + Math.cos(ang) * rad;
          st.y = exit.y + Math.sin(ang) * rad;
          st.s = 1 - 0.92 * e;
          st.o = 1 - e ** 3;
          bank = e * 40;
          if (k >= 1) {
            go('gone');
            riftRef.current && riftRef.current('b', 0, 0, false);
          }
        }
        st.rot += (bank - st.rot) * Math.min(1, dt * 10);
        ship.style.transform = `translate3d(${(st.x - x).toFixed(1)}px,${(st.y - y).toFixed(
          1,
        )}px,0) rotate(${st.rot.toFixed(1)}deg) scale(${st.s.toFixed(3)})`;
        ship.style.opacity = st.o.toFixed(3);
        if (phase !== 'gone') {
          raf = requestAnimationFrame(frame);
        }
      };

      later(() => {
        go('emerge');
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }, 420);
      later(() => riftRef.current && riftRef.current('a', 0, 0, false), 1350);
      // 3. A second tear opens a little ahead of the ship, and it heads for it.
      later(() => {
        // The way out opens on empty grid near the ship, never over text or
        // controls; with no room nearby, it opens right where the ship is.
        const clear = (cx, cy) =>
          cx > 40 &&
          cx < W - 40 &&
          cy > 50 &&
          cy < H - 60 &&
          [
            [0, 0],
            [-34, 0],
            [34, 0],
            [0, -34],
            [0, 34],
          ].every(([ox, oy]) => {
            const el = document.elementFromPoint(cx + ox, cy + oy);
            return el && emptyGrid({ target: el });
          });
        const dir = st.x > W / 2 ? -1 : 1;
        const tries = [
          [dir * 160, -46],
          [dir * 120, 40],
          [-dir * 150, -40],
          [dir * 70, -80],
          [0, -90],
          [-dir * 90, 60],
          [0, 80],
        ];
        const hit = tries.find(([ox, oy]) => clear(st.x + ox, st.y + oy));
        exit = hit ? { x: st.x + hit[0], y: st.y + hit[1] } : { x: st.x, y: st.y + 4 };
        if (riftRef.current) {
          riftRef.current('b', exit.x, exit.y, true);
        }
      }, 3150);
      later(() => {
        ship.classList.remove('is-lit');
      }, 3400);
      later(() => {
        if (phase === 'follow') {
          go('leave');
        }
      }, 3600);
      later(() => {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        made.splice(0).forEach(n => n.remove());
        if (riftRef.current) {
          riftRef.current('*', 0, 0, false);
        }
        open = false;
      }, 5600);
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
          riftRef.current('*', 0, 0, false);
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
