import { useEffect, useRef } from 'react';

/**
 * Draws the space-time grid on a full-window canvas and bends it toward a "mass":
 * the pointer, or the link or button under it. A click sends a pulse through the grid.
 * A small floating disc replaces the pointer on devices with a mouse.
 *
 * With Reduce Motion on, the grid is drawn once and stays still, even while scrolling,
 * and the normal cursor is used. Visitors who ask for more contrast, or use a
 * high-contrast theme, keep their own cursor too.
 */
const useGravityField = ({ rootRef, canvasRef, astroRef, grid, pulseRef, riftRef }) => {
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
    // A rift: a deep, narrow well the hidden portal tears in the grid. It eases open
    // and closed, and the lines around it heal back into place.
    const R = { x: 0, y: 0, a: 0, ta: 0 };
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
        if (R.a > 0.005) {
          const rx = R.x - x;
          const ry = R.y - y;
          const g2 = Math.exp(-(rx * rx + ry * ry) / (2 * 120 * 120)) * R.a;
          px += rx * g2 * 0.55;
          py += ry * g2 * 0.55;
        }
        for (let k = 0; k < pulses.length; k += 1) {
          const p = pulses[k];
          const age = t - p.t0;
          const ex = x - p.x;
          const ey = y - p.y;
          const d = Math.hypot(ex, ey) || 1;
          const ph = d - age * p.v;
          if (ph < 90 && ph > -90) {
            const A = Math.cos(((ph / 90) * Math.PI) / 2) * p.amp * (1 - age / p.life);
            px += (ex / d) * A;
            py += (ey / d) * A;
          }
        }
        return [px, py];
      };
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink();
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
        R.a += (R.ta - R.a) * (R.ta > R.a ? 0.14 : 0.05);
        for (let k = pulses.length - 1; k >= 0; k -= 1) {
          if (t - pulses[k].t0 > pulses[k].life) {
            pulses.splice(k, 1);
          }
        }
        draw();
        settled =
          Math.abs(R.ta - R.a) < 0.005 &&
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
    // Leaving a link waits a moment before the cursor changes back, so passing over
    // a run of links (like the side tab) or scrolling past them doesn't make the disc
    // flick between its two looks.
    let leaveTimer = 0;
    const applyLink = (link, depth) => {
      W.tdepth = depth;
      if (root.dataset.link !== link) {
        root.dataset.link = link;
      }
      kick();
    };
    const setTarget = target => {
      const el = target && target.closest ? target.closest('a, button') : null;
      if (el) {
        clearTimeout(leaveTimer);
        leaveTimer = 0;
        applyLink(el.closest('.gw-solid') ? 'solid' : '1', 0.45);
      } else if (root.dataset.link && root.dataset.link !== '0') {
        if (!leaveTimer) {
          leaveTimer = setTimeout(() => {
            leaveTimer = 0;
            if (!dead) {
              applyLink('0', 1);
            }
          }, 140);
        }
      } else {
        W.tdepth = 1;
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
      pulses.push({ x: e.clientX, y: e.clientY, t0: t, v: 520, amp: 6, life: 1.4 });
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
      clearTimeout(leaveTimer);
      leaveTimer = 0;
      root.dataset.link = '0';
      W.tdepth = 1;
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
    // Draw the flat grid at once, and let the well form only once the page has
    // loaded and the browser is idle, so it never competes with the first paint.
    size();
    let idleId = 0;
    const start = () => {
      if (!dead) {
        lastInput = performance.now();
        kick();
      }
    };
    const whenIdle = () => {
      idleId = window.requestIdleCallback
        ? window.requestIdleCallback(start, { timeout: 1500 })
        : window.setTimeout(start, 600);
    };
    if (document.readyState === 'complete') {
      whenIdle();
    } else {
      window.addEventListener('load', whenIdle, { once: true });
    }

    // Lets the page send a slow, wide ripple through the grid from a point, such as
    // when a visitor reaches the contact section.
    if (pulseRef) {
      // eslint-disable-next-line no-param-reassign
      pulseRef.current = (x, y, o = {}) => {
        if (dead || reduce.matches) {
          return;
        }
        pulses.push({ x, y, t0: t, v: o.v || 300, amp: o.amp || 9, life: o.life || 3 });
        lastInput = performance.now();
        kick();
      };
    }
    if (riftRef) {
      // eslint-disable-next-line no-param-reassign
      riftRef.current = (x, y, open) => {
        if (dead || reduce.matches) {
          return;
        }
        if (open) {
          R.x = x;
          R.y = y;
        }
        R.ta = open ? 1 : 0;
        lastInput = performance.now();
        kick();
      };
    }

    redrawRef.current = draw;

    return () => {
      redrawRef.current = null;
      if (pulseRef) {
        // eslint-disable-next-line no-param-reassign
        pulseRef.current = null;
      }
      if (riftRef) {
        // eslint-disable-next-line no-param-reassign
        riftRef.current = null;
      }
      dead = true;
      clearTimeout(leaveTimer);
      window.removeEventListener('load', whenIdle);
      if (window.cancelIdleCallback) {
        window.cancelIdleCallback(idleId);
      }
      clearTimeout(idleId);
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
