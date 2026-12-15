import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { TN_VIEWBOX, tnDistricts, tnPins } from '../data/tnMap';
import { useInView } from '../lib/hooks';

const { w: VW, h: VH } = TN_VIEWBOX;
const viewBox = `0 0 ${VW} ${VH}`;
const home = tnPins[0];
const reach = tnPins.map((p) => Math.hypot(p.x - home.x, p.y - home.y));

// each district links to its nearest already-revealed district, so the network grows outward from home
const arcs = tnPins.map((p, i) => {
  if (i === 0) return '';
  let parent = tnPins[0];
  let best = Infinity;
  for (let j = 0; j < i; j++) {
    const d = Math.hypot(tnPins[j].x - p.x, tnPins[j].y - p.y);
    if (d < best) { best = d; parent = tnPins[j]; }
  }
  const dx = p.x - parent.x, dy = p.y - parent.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len, ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; } // always bow upward, like flight arcs
  const lift = Math.min(len * 0.42, 90) + 10;
  const cx = (p.x + parent.x) / 2 + nx * lift;
  const cy = (p.y + parent.y) / 2 + ny * lift;
  return `M ${parent.x} ${parent.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x} ${p.y}`;
});

const Land = memo(function Land() {
  return (
    <svg className="tn-land" viewBox={viewBox} aria-hidden="true">
      <defs><g id="tn-land">{tnDistricts.map((d) => <path key={d.name} d={d.d} />)}</g></defs>
      <g className="tn-slab">
        <use href="#tn-land" transform="translate(0 22)" fill="#cbbfa8" stroke="#cbbfa8" />
        <use href="#tn-land" transform="translate(0 15)" fill="#d8ceba" stroke="#d8ceba" />
        <use href="#tn-land" transform="translate(0 8)" fill="#e4dccb" stroke="#e4dccb" />
        <use href="#tn-land" className="tn-edge" />
      </g>
      {tnDistricts.map((d, i) => (
        <path key={d.name} className="tn-district" d={d.d} pathLength={1} style={{ '--i': i } as CSSProperties} />
      ))}
    </svg>
  );
});

/** Dot-matrix version of the state; dots ripple in from home and scatter away from the pointer. */
function ParticleField({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef<number | null>(null);

  useEffect(() => {
    if (active && startRef.current === null) startRef.current = performance.now();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !wrap || !ctx) return;

    // rasterise the districts once and sample a hex grid inside them
    const off = document.createElement('canvas');
    off.width = VW; off.height = VH;
    const octx = off.getContext('2d')!;
    tnDistricts.forEach((d) => octx.fill(new Path2D(d.d)));
    const alpha = octx.getImageData(0, 0, VW, VH).data;
    const gap = 6.5;
    const pts: number[] = [];
    for (let row = 0, y = gap / 2; y < VH; y += gap * 0.866, row++) {
      for (let x = gap / 2 + (row % 2 ? gap / 2 : 0); x < VW; x += gap) {
        if (alpha[(Math.round(y) * VW + Math.round(x)) * 4 + 3] > 140) pts.push(x, y);
      }
    }
    const n = pts.length / 2;
    const hx = new Float32Array(n), hy = new Float32Array(n), x = new Float32Array(n), y = new Float32Array(n);
    const vx = new Float32Array(n), vy = new Float32Array(n), delay = new Float32Array(n);
    const baked = new Uint8Array(n);
    const flowDuration = 950;
    let maxDelay = 0;
    // spatial grid buckets (6x7 cells) so mouse interaction only scans local neighbors instead of 10k dots
    const COLS = 6, ROWS = 7;
    const cellW = VW / COLS, cellH = VH / ROWS;
    const buckets: number[][] = Array.from({ length: COLS * ROWS }, () => []);
    for (let i = 0; i < n; i++) {
      hx[i] = pts[i * 2]; hy[i] = pts[i * 2 + 1];
      x[i] = hx[i] + (Math.random() - 0.5) * 64;
      y[i] = hy[i] + (Math.random() - 0.5) * 64 - 16;
      delay[i] = Math.hypot(hx[i] - home.x, hy[i] - home.y) * 2.1 + Math.random() * 340;
      if (delay[i] > maxDelay) maxDelay = delay[i];
      const cx = Math.min(COLS - 1, Math.max(0, Math.floor(hx[i] / cellW)));
      const cy = Math.min(ROWS - 1, Math.max(0, Math.floor(hy[i] / cellH)));
      buckets[cy * COLS + cx].push(i);
    }

    const arrivedCanvas = document.createElement('canvas');
    const arrivedCtx = arrivedCanvas.getContext('2d')!;
    const homeCanvas = document.createElement('canvas');
    const homeCtx = homeCanvas.getContext('2d')!;
    let waveComplete = false;

    let scale = 1, ox = 0, oy = 0, dpr = 1;
    let rect = wrap.getBoundingClientRect();
    const mouse = { x: -1e4, y: -1e4 };
    let pointerActive = false;
    let frame = 0;
    let visible = true;
    const R = 96, R2 = R * R;

    const rebakeCanvases = () => {
      arrivedCanvas.width = canvas.width;
      arrivedCanvas.height = canvas.height;
      arrivedCtx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      arrivedCtx.fillStyle = 'rgba(20, 22, 27, 0.42)';
      const arrivedPath = new Path2D();
      let anyArrived = false;
      for (let i = 0; i < n; i++) {
        if (baked[i]) {
          arrivedPath.moveTo(hx[i] + 1.38, hy[i]);
          arrivedPath.arc(hx[i], hy[i], 1.38, 0, Math.PI * 2);
          anyArrived = true;
        }
      }
      if (anyArrived) arrivedCtx.fill(arrivedPath);

      homeCanvas.width = canvas.width;
      homeCanvas.height = canvas.height;
      homeCtx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      homeCtx.fillStyle = 'rgba(20, 22, 27, 0.42)';
      const homePath = new Path2D();
      for (let i = 0; i < n; i++) {
        homePath.moveTo(hx[i] + 1.38, hy[i]);
        homePath.arc(hx[i], hy[i], 1.38, 0, Math.PI * 2);
      }
      homeCtx.fill(homePath);
    };

    // active disturbed dot set during interactive cursor scatter (avoids scanning 10k settled dots)
    const activeSet = new Set<number>();

    const draw = (now: number) => {
      frame = 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (startRef.current === null) {
        if (visible) frame = requestAnimationFrame(draw);
        return;
      }
      const t = now - startRef.current;

      // Fast path once arrival wave is complete: blit cached homeCanvas and only simulate local/active dots
      if (waveComplete) {
        ctx.drawImage(homeCanvas, 0, 0);
        ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
        if (pointerActive) {
          const minC = Math.max(0, Math.floor((mouse.x - R - 8) / cellW));
          const maxC = Math.min(COLS - 1, Math.floor((mouse.x + R + 8) / cellW));
          const minR = Math.max(0, Math.floor((mouse.y - R - 8) / cellH));
          const maxR = Math.min(ROWS - 1, Math.floor((mouse.y + R + 8) / cellH));
          for (let r = minR; r <= maxR; r++) {
            for (let c = minC; c <= maxC; c++) {
              const bucket = buckets[r * COLS + c];
              for (let k = 0; k < bucket.length; k++) {
                const i = bucket[k];
                const dx = x[i] - mouse.x, dy = y[i] - mouse.y;
                if (dx * dx + dy * dy < R2) activeSet.add(i);
              }
            }
          }
        }
        let anyMoving = false;
        const calm = new Path2D(), lit = new Path2D();
        let hasCalm = false, hasLit = false;
        for (const i of activeSet) {
          const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2), f = (1 - d / R) ** 2 * 5.2;
            vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
          }
          vx[i] = (vx[i] + (hx[i] - x[i]) * 0.032) * 0.88;
          vy[i] = (vy[i] + (hy[i] - y[i]) * 0.032) * 0.88;
          x[i] += vx[i]; y[i] += vy[i];
          const disp = Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]);
          const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
          if (disp > 0.05 || speed > 0.015) {
            // erase stationary home dot before drawing live displaced position
            ctx.clearRect(hx[i] - 2.2, hy[i] - 2.2, 4.4, 4.4);
            if (disp > 3) {
              lit.moveTo(x[i] + 1.38, y[i]);
              lit.arc(x[i], y[i], 1.38, 0, Math.PI * 2);
              hasLit = true;
            } else {
              calm.moveTo(x[i] + 1.38, y[i]);
              calm.arc(x[i], y[i], 1.38, 0, Math.PI * 2);
              hasCalm = true;
            }
            anyMoving = true;
          } else {
            x[i] = hx[i]; y[i] = hy[i]; vx[i] = 0; vy[i] = 0;
            activeSet.delete(i);
          }
        }
        if (hasCalm) { ctx.fillStyle = 'rgba(20, 22, 27, 0.42)'; ctx.fill(calm); }
        if (hasLit) { ctx.fillStyle = '#2254f4'; ctx.fill(lit); }
        if (visible && (anyMoving || (pointerActive && activeSet.size > 0))) {
          frame = requestAnimationFrame(draw);
        }
        return;
      }

      // Arrival wave: bake dots incrementally as they finish landing
      ctx.drawImage(arrivedCanvas, 0, 0);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      const calm = new Path2D(), lit = new Path2D(), newBaked = new Path2D();
      let hasCalm = false, hasLit = false, hasNewBaked = false;
      let settled = t > maxDelay + flowDuration;
      for (let i = 0; i < n; i++) {
        if (baked[i]) continue;
        const a = Math.min(Math.max((t - delay[i]) / flowDuration, 0), 1);
        if (a <= 0) {
          settled = false;
          continue;
        }
        const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d2 = dx * dx + dy * dy;
        const nearMouse = d2 < R2 && d2 > 0.01;
        if (nearMouse) {
          const d = Math.sqrt(d2), f = (1 - d / R) ** 2 * 5.2;
          vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
        }
        vx[i] = (vx[i] + (hx[i] - x[i]) * 0.032) * 0.88;
        vy[i] = (vy[i] + (hy[i] - y[i]) * 0.032) * 0.88;
        x[i] += vx[i]; y[i] += vy[i];
        const disp = Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]);
        const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
        if (a >= 1 && !nearMouse && disp <= 0.08 && speed <= 0.02) {
          x[i] = hx[i]; y[i] = hy[i]; vx[i] = 0; vy[i] = 0;
          baked[i] = 1;
          newBaked.moveTo(hx[i] + 1.38, hy[i]);
          newBaked.arc(hx[i], hy[i], 1.38, 0, Math.PI * 2);
          hasNewBaked = true;
          continue;
        }
        settled = false;
        const r = 1.38 * (1 - (1 - a) ** 3);
        if (disp > 3) {
          lit.moveTo(x[i] + r, y[i]);
          lit.arc(x[i], y[i], r, 0, Math.PI * 2);
          hasLit = true;
        } else {
          calm.moveTo(x[i] + r, y[i]);
          calm.arc(x[i], y[i], r, 0, Math.PI * 2);
          hasCalm = true;
        }
      }
      if (hasNewBaked) {
        arrivedCtx.fill(newBaked);
        ctx.fillStyle = 'rgba(20, 22, 27, 0.42)';
        ctx.fill(newBaked);
      }
      if (hasCalm) { ctx.fillStyle = 'rgba(20, 22, 27, 0.42)'; ctx.fill(calm); }
      if (hasLit) { ctx.fillStyle = '#2254f4'; ctx.fill(lit); }
      if (settled) waveComplete = true;
      if (visible && !settled) {
        frame = requestAnimationFrame(draw);
      }
    };

    const ensureLoop = () => {
      if (visible && frame === 0) frame = requestAnimationFrame(draw);
    };

    const updateRect = () => {
      rect = wrap.getBoundingClientRect();
    };
    const resize = () => {
      updateRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      scale = Math.min(rect.width / VW, rect.height / VH);
      ox = (rect.width - VW * scale) / 2;
      oy = (rect.height - VH * scale) / 2;
      rebakeCanvases();
      ensureLoop();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener('scroll', updateRect, { passive: true });

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      mouse.x = (e.clientX - rect.left - ox) / scale;
      mouse.y = (e.clientY - rect.top - oy) / scale;
      pointerActive = true;
      ensureLoop();
    };
    const leave = () => {
      mouse.x = -1e4;
      mouse.y = -1e4;
      pointerActive = false;
      ensureLoop();
    };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerleave', leave);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        updateRect();
        ensureLoop();
      } else if (frame !== 0) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(wrap);

    return () => {
      if (frame !== 0) cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', updateRect);
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={canvasRef} className="tn-particles" aria-hidden="true" />;
}

/**
 * Tamil Nadu district map. `lit` pins (ordered outward from Puliampatti) link in one by one;
 * with `particles` the solid map dissolves into an interactive dot field.
 */
export function TamilNaduMap({
  lit,
  particles,
  shortLabels = false,
}: {
  lit: number;
  particles: boolean;
  shortLabels?: boolean;
}) {
  const [wrapRef, inView] = useInView<HTMLDivElement>({ threshold: 0 });
  const radius = lit > 0 ? reach[lit - 1] + 60 : 0;
  const halo = { transform: `translate(${home.x}px, ${home.y}px) scale(${radius})` };
  return (
    <div ref={wrapRef} className={`tn-wrap ${inView ? 'is-in-view' : ''} ${particles ? 'is-particles' : ''} ${shortLabels ? 'is-short-labels' : ''}`.trim()} role="img"
      aria-label={`Map of Tamil Nadu with CSC centres in ${lit} of ${tnPins.length} districts`}>
      <Land />
      {particles && <ParticleField active={particles} />}
      <svg className="tn-overlay" viewBox={viewBox} aria-hidden="true">
        <defs>
          <radialGradient id="tn-halo">
            <stop offset="0" stopColor="#f2b441" stopOpacity="0.26" />
            <stop offset="0.7" stopColor="#f2b441" stopOpacity="0.07" />
            <stop offset="1" stopColor="#f2b441" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle className="tn-halo" r="1" fill="url(#tn-halo)" style={halo} />
        <circle className="tn-halo-ring" r="1" style={halo} />
        <g className="tn-sea">
          <g className="tn-north" transform="translate(860 64)"><path d="M0 -26 L8 6 L0 0 L-8 6 Z" /><text y="26">N</text></g>
        </g>
        <g className="tn-arcs">
          {arcs.map((d, i) => d && (
            <g key={tnPins[i].name} className={`tn-arc ${i < lit ? 'is-lit' : ''}`}>
              <path className="tn-arc-glow" d={d} pathLength={1} />
              <path className="tn-arc-line" d={d} pathLength={1} />
            </g>
          ))}
        </g>
        <g className="tn-pins">
          {tnPins.map((p, i) => {
            const state = i < lit ? (i === lit - 1 ? 'is-lit is-latest' : 'is-lit') : '';
            const lx = p.side === 'l' ? -12 : p.side === 'b' ? 0 : 12;
            const ly = p.side === 'b' ? 24 : 5;
            const anchor = p.side === 'l' ? 'end' : p.side === 'b' ? 'middle' : 'start';
            return (
              <g key={p.name} className={`tn-pin ${i === 0 ? 'is-home' : ''} ${state}`} transform={`translate(${p.x} ${p.y})`}
                style={{ '--d': `${((i * 0.37) % 2.6).toFixed(2)}s` } as CSSProperties}>
                <circle className="tn-pin-ring" r="7" />
                <circle className="tn-pin-ring late" r="7" />
                <circle className="tn-pin-dot" r={i === 0 ? 8 : 6} />
                {i === 0 && (
                  <g className="tn-home-tag">
                    <rect x="-44" y="16" width="196" height="30" rx="15" />
                    <text x="54" y="35.5" textAnchor="middle">PULIAMPATTI · ERODE</text>
                  </g>
                )}
                <text className="tn-pin-label" x={lx} y={ly} textAnchor={anchor}>{shortLabels ? p.short : p.name}</text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
