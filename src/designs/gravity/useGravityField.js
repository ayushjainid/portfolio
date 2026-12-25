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
    // Rifts: tears the hidden portal makes in the grid. Each pulls the lines around it
    // into a slow spiral with a dark core, eases open and closed, and the grid heals.
    const rifts = [];
    // Grid points sampled each frame, with how strongly each one glows.
    let pts = new Float32Array(0);
    let glow = new Float32Array(0);
    let LIT = 0;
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
      const lighting = rifts.some(r => r.a > 0.003) || pulses.some(p => p.glow);
      const warp = (x, y) => {
        const dx = W.x - x;
        const dy = W.y - y;
        const f = Math.exp(-(dx * dx + dy * dy) / (2 * s * s)) * dep;
        let px = x + dx * f * 0.42;
        let py = y + dy * f * 0.42 + f * 16;
        let lit = 0;
        for (let k = 0; k < rifts.length; k += 1) {
          const r = rifts[k];
          if (r.a > 0.003) {
            const rx = r.x - x;
            const ry = r.y - y;
            const d2 = rx * rx + ry * ry;
            const g2 = Math.exp(-d2 / (2 * 84 * 84)) * r.a;
            // Pulled in and turned a little, so the lines spiral into the core.
            const spin = 0.24 + 0.05 * Math.sin(t * 1.6 + r.seed);
            px += (rx * 0.56 - ry * spin) * g2;
            py += (ry * 0.56 + rx * spin) * g2;
            // Only the lines closest to the rim catch its light.
            const rim = (Math.sqrt(d2) - 70) / 34;
            lit = Math.max(lit, Math.exp(-rim * rim) * r.a * 0.9);
          }
        }
        for (let k = 0; k < pulses.length; k += 1) {
          const p = pulses[k];
          const age = t - p.t0;
          const ex = x - p.x;
          const ey = y - p.y;
          const d = Math.hypot(ex, ey) || 1;
          const ph = d - age * p.v;
          if (p.glow) {
            // One front carries both the ripple and the light: sharp ahead of it,
            // trailing off behind it, fading as it travels.
            if (ph < 36 && ph > -170) {
              const env = (ph > 0 ? 1 - ph / 36 : Math.exp(ph / 48)) * (1 - age / p.life) ** 1.4;
              const A = Math.sin(ph / 13) * p.amp * env;
              px += (ex / d) * A;
              py += (ey / d) * A;
              lit = Math.max(lit, env * Math.min(1, age * 6));
            }
          } else if (ph < 90 && ph > -90) {
            const A = Math.cos(((ph / 90) * Math.PI) / 2) * p.amp * (1 - age / p.life);
            px += (ex / d) * A;
            py += (ey / d) * A;
          }
        }
        LIT = lit;
        return [px, py];
      };
      // Sample every line once: rows, then columns, 16px apart along each line.
      const cols = Math.floor((w + 2 * g) / 16) + 1;
      const rows = Math.ceil((h + 2 * g + sy) / g) + 1;
      const vcols = Math.ceil((w + 2 * g) / g);
      const vrows = Math.floor((h + 2 * g) / 16) + 1;
      const n = rows * cols + vcols * vrows;
      if (pts.length < n * 2) {
        pts = new Float32Array(n * 2);
        glow = new Float32Array(n);
      }
      let i = 0;
      for (let r = 0; r < rows; r += 1) {
        const y = -g - sy + r * g;
        for (let c = 0; c < cols; c += 1) {
          const p = warp(-g + c * 16, y);
          pts[i * 2] = p[0];
          pts[i * 2 + 1] = p[1];
          glow[i] = LIT;
          i += 1;
        }
      }
      for (let c = 0; c < vcols; c += 1) {
        const x = -g + c * g;
        for (let r = 0; r < vrows; r += 1) {
          const p = warp(x, -g - sy + r * 16);
          pts[i * 2] = p[0];
          pts[i * 2 + 1] = p[1];
          glow[i] = LIT;
          i += 1;
        }
      }
      const lines = [
        [0, rows, cols],
        [rows * cols, vcols, vrows],
      ];
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink();
      ctx.beginPath();
      lines.forEach(([o, count, len]) => {
        for (let l = 0; l < count; l += 1) {
          const b0 = o + l * len;
          ctx.moveTo(pts[b0 * 2], pts[b0 * 2 + 1]);
          for (let k = 1; k < len; k += 1) {
            ctx.lineTo(pts[(b0 + k) * 2], pts[(b0 + k) * 2 + 1]);
          }
        }
      });
      ctx.stroke();
      if (lighting) {
        // Lit segments, drawn in a few strengths of the accent so it stays cheap.
        const steps = 6;
        const rgb = gridRef.current.acc || '242,166,90';
        for (let q = 1; q <= steps; q += 1) {
          const lo = (q - 0.5) / steps;
          const hi = (q + 0.5) / steps;
          ctx.beginPath();
          let any = false;
          lines.forEach(([o, count, len]) => {
            for (let l = 0; l < count; l += 1) {
              const b0 = o + l * len;
              for (let k = 1; k < len; k += 1) {
                const v = (glow[b0 + k - 1] + glow[b0 + k]) / 2;
                if (v >= lo && (v < hi || q === steps)) {
                  ctx.moveTo(pts[(b0 + k - 1) * 2], pts[(b0 + k - 1) * 2 + 1]);
                  ctx.lineTo(pts[(b0 + k) * 2], pts[(b0 + k) * 2 + 1]);
                  any = true;
                }
              }
            }
          });
          if (any) {
            ctx.strokeStyle = `rgba(${rgb},${(0.9 * q) / steps})`;
            ctx.lineWidth = 1 + (0.4 * q) / steps;
            ctx.stroke();
          }
        }
        ctx.lineWidth = 1;
        // The core of each rift: depth that falls away to nothing at its edge.
        rifts.forEach(r => {
          if (r.a < 0.01) {
            return;
          }
          const e = (1 - (1 - r.a) ** 3) * (gridRef.current.coreA || 1);
          const rad = 30 * e;
          const gr = ctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, rad * 1.6);
          const core = gridRef.current.core || '2,4,11';
          // A clean dark core with a thin lit edge, so it reads as a hole, not a smudge.
          gr.addColorStop(0, `rgba(${core},${0.97 * e})`);
          gr.addColorStop(0.5, `rgba(${core},${0.92 * e})`);
          gr.addColorStop(0.57, `rgba(${rgb},${0.6 * e})`);
          gr.addColorStop(0.66, `rgba(${rgb},${0.18 * e})`);
          gr.addColorStop(1, `rgba(${rgb},0)`);
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(r.x, r.y, rad * 1.6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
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
      const busy = now - lastInput < 400 || rifts.length > 0 || pulses.some(p => p.glow);
      if (busy || now - lastDraw >= 1000 / 30 - 3) {
        lastDraw = now;
        const dt = Math.min(0.08, (now - (lastT || now)) / 1000);
        t += dt;
        lastT = now;
        W.x += (W.tx - W.x) * 0.12;
        W.y += (W.ty - W.y) * 0.12;
        W.depth += (W.tdepth - W.depth) * 0.06;
        for (let k = rifts.length - 1; k >= 0; k -= 1) {
          const r = rifts[k];
          // Opens with a long ease out; closes faster, as exits should.
          r.a += (r.ta - r.a) * (1 - Math.exp(-dt * (r.ta > r.a ? 5 : 9)));
          if (r.ta === 0 && r.a < 0.003) {
            rifts.splice(k, 1);
          }
        }
        for (let k = pulses.length - 1; k >= 0; k -= 1) {
          if (t - pulses[k].t0 > pulses[k].life) {
            pulses.splice(k, 1);
          }
        }
        draw();
        settled =
          !rifts.length &&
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
      // The top-right buttons count as one target, so the small gap between them doesn't
      // switch the disc back and forth.
      const el = target && target.closest ? target.closest('a, button, .gw-tools') : null;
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
        pulses.push({
          x,
          y,
          t0: t,
          v: o.v || 300,
          amp: o.amp || 9,
          life: o.life || 3,
          glow: !!o.glow,
        });
        lastInput = performance.now();
        kick();
      };
    }
    if (riftRef) {
      // eslint-disable-next-line no-param-reassign
      riftRef.current = (id, x, y, open) => {
        if (dead || reduce.matches) {
          return;
        }
        let r = rifts.find(q => q.id === id);
        if (open) {
          if (!r) {
            r = { id, x, y, a: 0, ta: 1, seed: Math.random() * 6 };
            rifts.push(r);
          }
          r.ta = 1;
        } else if (r) {
          r.ta = 0;
        } else if (id === '*') {
          rifts.forEach(q => {
            // eslint-disable-next-line no-param-reassign
            q.ta = 0;
          });
        }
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
