import { useEffect } from 'react';

/**
 * Draws the space-time grid on a full-window canvas and bends it toward a "mass":
 * the pointer, or the link or button under it. A click sends a pulse through the grid.
 * A small floating disc replaces the pointer on devices with a mouse.
 *
 * With Reduce Motion on, the grid is drawn once and stays still, and the normal
 * cursor is used.
 */
const useGravityField = ({ rootRef, canvasRef, astroRef, colors }) => {
  useEffect(() => {
    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv || !cv.getContext) {
      return undefined;
    }
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fine = window.matchMedia('(pointer: fine)');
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
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let lastDraw = 0;
    let lastT = 0;
    let t = 0;
    let dead = false;
    let hovering = false;
    let lastInput = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const g = 48;
      const s = Math.max(150, Math.min(w, h) * 0.23);
      // Scroll parallax, snapped to device pixels so lines stay crisp.
      const sy = Math.round(((window.scrollY * 0.12) % g) * dpr) / dpr;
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
      ctx.lineWidth = 1;
      ctx.strokeStyle = colors.line;
      ctx.beginPath();
      for (let y = -g - sy; y < h + g; y += g) {
        for (let x = -g; x <= w + g; x += 16) {
          const p = warp(x, y);
          if (x === -g) {
            ctx.moveTo(p[0], p[1]);
          } else {
            ctx.lineTo(p[0], p[1]);
          }
        }
      }
      for (let x = -g; x < w + g; x += g) {
        let first = true;
        for (let y = -g - sy; y <= h + g; y += 16) {
          const p = warp(x, y);
          if (first) {
            ctx.moveTo(p[0], p[1]);
            first = false;
          } else {
            ctx.lineTo(p[0], p[1]);
          }
        }
      }
      ctx.stroke();
    };

    const size = () => {
      // Match the bitmap to the box CSS gives the canvas (no scrollbar), so 1px
      // lines are never resampled. iOS fires resize while its toolbar slides;
      // small height-only changes on touch screens keep the current bitmap.
      const nw = cv.clientWidth || window.innerWidth;
      const nh = cv.clientHeight || window.innerHeight;
      const ndpr = Math.min(window.devicePixelRatio || 1, 2);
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
        while (pulses.length && t - pulses[0].t0 > 1.4) {
          pulses.shift();
        }
        draw();
        settled =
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

    const onMove = e => {
      W.cx = e.clientX;
      W.cy = e.clientY;
      W.on = true;
      const el = e.target && e.target.closest ? e.target.closest('a, button') : null;
      hovering = !!el;
      // Over a link the grid calms, so the highlighted link is what stands out.
      W.tx = e.clientX;
      W.ty = e.clientY;
      W.tdepth = el ? 0.45 : 1;
      lastInput = performance.now();
      if (e.pointerType === 'mouse' && fine.matches && !reduce.matches) {
        const link = el ? '1' : '0';
        if (root.dataset.cursor !== 'astro') {
          root.dataset.cursor = 'astro';
        }
        if (root.dataset.link !== link) {
          root.dataset.link = link;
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
      root.dataset.cursor = '';
      root.dataset.link = '0';
      W.tdepth = 1;
    };
    const onScroll = () => {
      lastInput = performance.now();
      if (hovering) {
        hovering = false;
        W.tdepth = 1;
        root.dataset.link = '0';
      }
      if (reduce.matches) {
        draw();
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
    }
    document.addEventListener('visibilitychange', onVisible);
    lastInput = performance.now();
    size();
    kick();

    return () => {
      dead = true;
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
      }
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
};

export default useGravityField;
