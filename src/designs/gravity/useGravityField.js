import { useEffect, useRef } from 'react';
import { findText } from './useSpotlight';

/**
 * Draws the space-time grid on a full-window canvas and bends it toward a "mass":
 * the pointer, or the link or button under it. A click sends a pulse through the grid.
 * A small floating disc replaces the pointer on devices with a mouse.
 *
 * Over a block of text, that text lights up in the accent color and the grid bends
 * toward it, with the lines nearest it glowing in the accent color too.
 *
 * With Reduce Motion on, the grid is drawn once and stays still, even while scrolling,
 * and the normal cursor is used. Visitors who ask for more contrast, or use a
 * high-contrast theme, keep their own cursor too.
 */
const useGravityField = ({ rootRef, canvasRef, astroRef, grid }) => {
  // The grid color changes with day and night mode, without restarting the field.
  const gridRef = useRef(grid);
  const redrawRef = useRef(null);
  gridRef.current = grid;
  useEffect(() => {
    if (redrawRef.current) {
      redrawRef.current();
    }
  }, [grid]);

  useEffect(() => {
    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv || !cv.getContext) {
      return undefined;
    }
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(pointer: fine)');
    const contrast = window.matchMedia('(prefers-contrast: more), (forced-colors: active)');
    const W = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      depth: 0,
      tdepth: 1,
      cx: 0,
      cy: 0,
      px: 0,
      tilt: 0,
      on: false,
    };
    const pulses = [];
    // The lit text: its box eases toward the hovered block, and its glow (a) fades in
    // and out, so the light travels across the grid from one block to the next.
    const L = { x: 0, y: 0, w: 0, h: 0, a: 0, ta: 0, el: null, rgb: '242,166,90' };
    const LIT_STEPS = 6;
    const litPaths = [];
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let lastDraw = 0;
    let lastT = 0;
    let t = 0;
    let dead = false;
    let mouse = false;
    let recheck = 0;
    let lastInput = 0;
    let column = { left: 0, right: 0 };

    // Quieter lines behind the text column, so nothing runs through small type. The
    // landing section keeps the full grid, and it calms as the visitor scrolls past it.
    const ink = () => {
      const past = reduce.matches ? 1 : Math.min(1, window.scrollY / (h * 0.6 || 1));
      const g0 = gridRef.current;
      const full = `rgba(${g0.rgb},${g0.alpha})`;
      const calm = `rgba(${g0.rgb},${(g0.alpha * (1 - 0.55 * past)).toFixed(4)})`;
      const at = x => Math.max(0, Math.min(1, x / (w || 1)));
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(at(column.left - 56), column.left > 56 ? full : calm);
      g.addColorStop(at(column.left - 8), calm);
      g.addColorStop(at(column.right + 8), calm);
      g.addColorStop(at(column.right + 56), column.right + 56 < w ? full : calm);
      return g;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const g = 48;
      const s = Math.max(150, Math.min(w, h) * 0.23);
      // Scroll parallax, snapped to device pixels so lines stay crisp.
      const sy = reduce.matches ? 0 : Math.round(((window.scrollY * 0.12) % g) * dpr) / dpr;
      const dep = W.depth;
      const warp = (x, y) => {
        const dx = W.x - x;
        const dy = W.y - y;
        const f = Math.exp(-(dx * dx + dy * dy) / (2 * s * s)) * dep;
        let px = x + dx * f * 0.42;
        let py = y + dy * f * 0.42 + f * 16;
        for (let k = 0; k < pulses.length; k += 1) {
          const p = pulses[k];
          const age = t - p.t0;
          const ex = x - p.x;
          const ey = y - p.y;
          const d = Math.hypot(ex, ey) || 1;
          const ph = d - age * 520;
          if (ph < 90 && ph > -90) {
            const A = Math.cos(((ph / 90) * Math.PI) / 2) * 6 * (1 - age / 1.4);
            px += (ex / d) * A;
            py += (ey / d) * A;
          }
        }
        return [px, py];
      };
      const lit = L.a > 0.01;
      const lx0 = L.x - 6;
      const ly0 = L.y - 6;
      const lx1 = L.x + L.w + 6;
      const ly1 = L.y + L.h + 6;
      // How far a point sits from the lit text's box (0 inside it).
      const away = (x, y) => {
        const dx = x < lx0 ? lx0 - x : x > lx1 ? x - lx1 : 0;
        const dy = y < ly0 ? ly0 - y : y > ly1 ? y - ly1 : 0;
        return [dx, dy];
      };
      const bend = (x, y) => {
        const p = warp(x, y);
        if (!lit) {
          return p;
        }
        // The text is a mass too: lines just outside its box lean in toward it.
        const [dx, dy] = away(p[0], p[1]);
        const d2 = dx * dx + dy * dy;
        if (d2 > 0 && d2 < 220 * 220) {
          const f = Math.exp(-d2 / (2 * 70 * 70)) * L.a * 0.38;
          const nx = Math.max(lx0, Math.min(lx1, p[0]));
          const ny = Math.max(ly0, Math.min(ly1, p[1]));
          p[0] += (nx - p[0]) * f;
          p[1] += (ny - p[1]) * f;
        }
        return p;
      };
      // The glow is a halo: brightest just outside the text's edge and faint over the
      // words themselves, so the lines never compete with the text.
      const glow = (x, y) => {
        const [dx, dy] = away(x, y);
        if (dx === 0 && dy === 0) {
          return L.a * 0.12;
        }
        const d = Math.sqrt(dx * dx + dy * dy) - 16;
        return Math.exp(-(d * d) / (2 * 36 * 36)) * L.a;
      };
      if (lit) {
        for (let k = 0; k < LIT_STEPS; k += 1) {
          litPaths[k] = [];
        }
      }
      let last = null;
      // Adds a line piece to the glowing pass, sorted into a few brightness steps so
      // the whole glow is drawn in a handful of strokes.
      const glowSeg = (a, b) => {
        const v = glow((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (v > 0.05) {
          litPaths[Math.min(LIT_STEPS - 1, Math.floor(v * LIT_STEPS))].push(a[0], a[1], b[0], b[1]);
        }
      };
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink();
      ctx.beginPath();
      for (let y = -g - sy; y < h + g; y += g) {
        for (let x = -g; x <= w + g; x += 16) {
          const p = bend(x, y);
          if (x === -g) {
            ctx.moveTo(p[0], p[1]);
          } else {
            ctx.lineTo(p[0], p[1]);
            if (lit) {
              glowSeg(last, p);
            }
          }
          last = p;
        }
      }
      for (let x = -g; x < w + g; x += g) {
        let first = true;
        for (let y = -g - sy; y <= h + g; y += 16) {
          const p = bend(x, y);
          if (first) {
            ctx.moveTo(p[0], p[1]);
            first = false;
          } else {
            ctx.lineTo(p[0], p[1]);
            if (lit) {
              glowSeg(last, p);
            }
          }
          last = p;
        }
      }
      ctx.stroke();
      if (lit) {
        ctx.lineWidth = 1.25;
        for (let k = 0; k < LIT_STEPS; k += 1) {
          const segs = litPaths[k];
          if (segs.length) {
            ctx.strokeStyle = `rgba(${L.rgb},${(((k + 1) / LIT_STEPS) * 0.6).toFixed(3)})`;
            ctx.beginPath();
            for (let i = 0; i < segs.length; i += 4) {
              ctx.moveTo(segs[i], segs[i + 1]);
              ctx.lineTo(segs[i + 2], segs[i + 3]);
            }
            ctx.stroke();
          }
        }
      }
    };

    // The accent color, read from the page so day and night mode both match.
    const readAccent = () => {
      const v = window.getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();
      const m = /^#([0-9a-f]{6})$/i.exec(v);
      if (m) {
        const n = parseInt(m[1], 16);
        L.rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
      }
    };
    const trackLit = ease => {
      if (L.el) {
        const r = L.el.getBoundingClientRect();
        if (L.w === 0) {
          // The first light appears in place instead of sliding in from a corner.
          Object.assign(L, { x: r.left, y: r.top, w: r.width, h: r.height });
        } else {
          L.x += (r.left - L.x) * ease;
          L.y += (r.top - L.y) * ease;
          L.w += (r.width - L.w) * ease;
          L.h += (r.height - L.h) * ease;
        }
      }
      L.a += (L.ta - L.a) * (ease * 0.7);
    };

    const size = () => {
      // Match the bitmap to the box CSS gives the canvas (no scrollbar), so 1px
      // lines are never resampled. iOS fires resize while its toolbar slides;
      // small height-only changes on touch screens keep the current bitmap.
      const nw = cv.clientWidth || window.innerWidth;
      const nh = cv.clientHeight || window.innerHeight;
      const ndpr = Math.min(window.devicePixelRatio || 1, 2);
      const main = root.querySelector('main');
      if (main) {
        const box = main.getBoundingClientRect();
        const pad = window.getComputedStyle(main);
        column = {
          left: box.left + parseFloat(pad.paddingLeft),
          right: box.right - parseFloat(pad.paddingRight),
        };
      }
      if (nw === w && ndpr === dpr && (nh === h || (!fine.matches && Math.abs(nh - h) < 160))) {
        draw();
        return;
      }
      w = nw;
      h = nh;
      dpr = ndpr;
      cv.width = Math.max(1, Math.round(w * dpr));
      cv.height = Math.max(1, Math.round(h * dpr));
      if (!W.on) {
        W.x = W.tx = w * 0.72;
        W.y = W.ty = h * 0.36;
      }
      if (reduce.matches) {
        W.depth = 1;
      }
      draw();
    };

    const loop = now => {
      raf = 0;
      if (dead || reduce.matches || document.hidden) {
        return;
      }
      let settled = false;
      // Draw every frame while the visitor is scrolling or moving, so the grid
      // keeps pace with the page; drop to 30 fps while it settles on its own.
      const busy = now - lastInput < 400;
      if (busy || now - lastDraw >= 1000 / 30 - 3) {
        lastDraw = now;
        t += Math.min(0.08, (now - (lastT || now)) / 1000);
        lastT = now;
        W.x += (W.tx - W.x) * 0.12;
        W.y += (W.ty - W.y) * 0.12;
        W.depth += (W.tdepth - W.depth) * 0.06;
        trackLit(0.16);
        while (pulses.length && t - pulses[0].t0 > 1.4) {
          pulses.shift();
        }
        draw();
        settled =
          Math.abs(L.ta - L.a) < 0.01 &&
          Math.abs(W.tx - W.x) < 0.5 &&
          Math.abs(W.ty - W.y) < 0.5 &&
          Math.abs(W.tdepth - W.depth) < 0.01;
        const disc = astroRef.current;
        if (disc && root.dataset.cursor === 'astro') {
          // The disc banks gently in the direction it moves and levels out at rest.
          const goal = Math.max(-14, Math.min(14, (W.cx - W.px) * 1.2));
          W.px = W.cx;
          W.tilt += (goal - W.tilt) * 0.15;
          disc.style.setProperty('--tilt', `${W.tilt.toFixed(1)}deg`);
        }
      }
      // Rest once everything has settled; the next input starts the loop again.
      if (!(settled && !pulses.length && now - lastInput > 2500)) {
        raf = requestAnimationFrame(loop);
      }
      return;
    };
    const kick = () => {
      if (!raf && !dead && !reduce.matches && !document.hidden) {
        raf = requestAnimationFrame(loop);
      }
    };

    // Over a link the grid calms, so the highlighted link is what stands out. The disc
    // moves off the words and turns see-through (see gravity.css).
    const main = root.querySelector('main') || root;
    const setLit = el => {
      if (el === L.el && (el ? L.ta === 1 : L.ta === 0)) {
        return;
      }
      if (L.el && L.el !== el) {
        L.el.classList.remove('gw-lit');
      }
      if (el) {
        if (!L.el) {
          readAccent();
        }
        L.el = el;
        L.ta = 1;
        el.classList.add('gw-lit');
      } else {
        // Keep the last box so the glow fades where it was.
        if (L.el) {
          L.el.classList.remove('gw-lit');
        }
        L.ta = 0;
      }
    };
    const setTarget = target => {
      const el = target && target.closest ? target.closest('a, button') : null;
      const text = fine.matches && !contrast.matches ? findText(target, main) : null;
      setLit(text);
      // Over text the pointer's own well eases off, so the grid leans toward the words.
      W.tdepth = el ? 0.45 : text ? 0.5 : 1;
      const link = !el ? '0' : el.closest('.gw-solid') ? 'solid' : '1';
      if (root.dataset.link !== link) {
        root.dataset.link = link;
      }
    };

    const onMove = e => {
      W.cx = e.clientX;
      W.cy = e.clientY;
      W.on = true;
      W.tx = e.clientX;
      W.ty = e.clientY;
      lastInput = performance.now();
      setTarget(e.target);
      if (e.pointerType === 'mouse' && fine.matches && !reduce.matches && !contrast.matches) {
        mouse = true;
        if (root.dataset.cursor !== 'astro') {
          root.dataset.cursor = 'astro';
        }
        if (astroRef.current) {
          astroRef.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
        }
      }
      kick();
    };
    const onDown = e => {
      lastInput = performance.now();
      pulses.push({ x: e.clientX, y: e.clientY, t0: t });
      if (pulses.length > 4) {
        pulses.shift();
      }
      kick();
    };
    const onTouch = e => {
      const tt = e.touches && e.touches[0];
      if (!tt) {
        return;
      }
      W.tx = tt.clientX;
      W.ty = tt.clientY;
      W.tdepth = 1;
      W.on = true;
      lastInput = performance.now();
      kick();
    };
    const onLeave = () => {
      mouse = false;
      root.dataset.cursor = '';
      root.dataset.link = '0';
      W.tdepth = 1;
      setLit(null);
    };
    const onScroll = () => {
      if (reduce.matches) {
        return;
      }
      lastInput = performance.now();
      // The page moved under a mouse that didn't, so look again at what it points to.
      if (mouse && !recheck) {
        recheck = setTimeout(() => {
          recheck = 0;
          if (!dead && mouse) {
            setTarget(document.elementFromPoint(W.cx, W.cy));
            kick();
          }
        }, 90);
      }
      kick();
    };
    const onMotionPref = () => {
      if (reduce.matches) {
        if (raf) {
          cancelAnimationFrame(raf);
        }
        raf = 0;
        root.dataset.cursor = '';
        W.depth = 1;
        size();
      } else {
        kick();
      }
    };
    const onContrast = () => {
      if (contrast.matches) {
        root.dataset.cursor = '';
      }
    };
    const onVisible = () => {
      if (!document.hidden) {
        kick();
      }
    };

    window.addEventListener('resize', size);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    if (reduce.addEventListener) {
      reduce.addEventListener('change', onMotionPref);
      contrast.addEventListener('change', onContrast);
    }
    document.addEventListener('visibilitychange', onVisible);
    lastInput = performance.now();
    size();
    kick();

    redrawRef.current = () => {
      readAccent();
      draw();
    };

    return () => {
      redrawRef.current = null;
      dead = true;
      if (L.el) {
        L.el.classList.remove('gw-lit');
      }
      clearTimeout(recheck);
      if (raf) {
        cancelAnimationFrame(raf);
      }
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('scroll', onScroll);
      if (reduce.removeEventListener) {
        reduce.removeEventListener('change', onMotionPref);
        contrast.removeEventListener('change', onContrast);
      }
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
};

export default useGravityField;
