import { memo, useEffect, useRef, type CSSProperties } from 'react';
import { TN_VIEWBOX, tnDistricts, tnPins } from '../data/tnMap';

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
    const gap = 10.5;
    const pts: number[] = [];
    for (let row = 0, y = gap / 2; y < VH; y += gap * 0.866, row++) {
      for (let x = gap / 2 + (row % 2 ? gap / 2 : 0); x < VW; x += gap) {
        if (alpha[(Math.round(y) * VW + Math.round(x)) * 4 + 3] > 140) pts.push(x, y);
      }
    }
    const n = pts.length / 2;
    const hx = new Float32Array(n), hy = new Float32Array(n), x = new Float32Array(n), y = new Float32Array(n);
    const vx = new Float32Array(n), vy = new Float32Array(n), delay = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      hx[i] = pts[i * 2]; hy[i] = pts[i * 2 + 1];
      x[i] = hx[i] + (Math.random() - 0.5) * 46;
      y[i] = hy[i] + (Math.random() - 0.5) * 46 - 12;
      delay[i] = Math.hypot(hx[i] - home.x, hy[i] - home.y) * 1.05 + Math.random() * 160;
    }

    let scale = 1, ox = 0, oy = 0, dpr = 1;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      scale = Math.min(r.width / VW, r.height / VH);
      ox = (r.width - VW * scale) / 2;
      oy = (r.height - VH * scale) / 2;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const mouse = { x: -1e4, y: -1e4 };
    const move = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      mouse.x = (e.clientX - r.left - ox) / scale;
      mouse.y = (e.clientY - r.top - oy) / scale;
    };
    const leave = () => { mouse.x = -1e4; mouse.y = -1e4; };
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerleave', leave);

    let frame = 0;
    let visible = true;
    const R = 96, R2 = R * R;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (startRef.current === null) return;
      const t = now - startRef.current;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
      const calm = new Path2D(), lit = new Path2D();
      for (let i = 0; i < n; i++) {
        const a = Math.min(Math.max((t - delay[i]) / 520, 0), 1);
        if (a <= 0) continue;
        const dx = x[i] - mouse.x, dy = y[i] - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2), f = (1 - d / R) ** 2 * 7;
          vx[i] += (dx / d) * f; vy[i] += (dy / d) * f;
        }
        vx[i] = (vx[i] + (hx[i] - x[i]) * 0.055) * 0.84;
        vy[i] = (vy[i] + (hy[i] - y[i]) * 0.055) * 0.84;
        x[i] += vx[i]; y[i] += vy[i];
        const r = 2.3 * (1 - (1 - a) ** 3);
        const target = Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) > 3 ? lit : calm;
        target.moveTo(x[i] + r, y[i]);
        target.arc(x[i], y[i], r, 0, Math.PI * 2);
      }
      ctx.fillStyle = 'rgba(20, 22, 27, 0.4)';
      ctx.fill(calm);
      ctx.fillStyle = '#2254f4';
      ctx.fill(lit);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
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
export function TamilNaduMap({ lit, particles }: { lit: number; particles: boolean }) {
  const radius = lit > 0 ? reach[lit - 1] + 60 : 0;
  const halo = { transform: `translate(${home.x}px, ${home.y}px) scale(${radius})` };
  return (
    <div className={`tn-wrap ${particles ? 'is-particles' : ''}`} role="img"
      aria-label={`Map of Tamil Nadu with CSC centres in ${lit} of ${tnPins.length} districts`}>
      <Land />
      <ParticleField active={particles} />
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
          <text x="812" y="640" transform="rotate(-72 812 640)">Bay of Bengal</text>
          <text x="560" y="930">Gulf of Mannar</text>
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
                {i === 0 ? (
                  <g className="tn-home-tag">
                    <rect x="-44" y="16" width="196" height="30" rx="15" />
                    <text x="54" y="35.5" textAnchor="middle">PULIAMPATTI · ERODE</text>
                  </g>
                ) : (
                  <text className="tn-pin-label" x={lx} y={ly} textAnchor={anchor}>{p.name}</text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
