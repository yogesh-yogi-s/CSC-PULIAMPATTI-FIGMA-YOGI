import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { courses } from '../data/courses';
import { whatsappFor } from '../data/site';
import { useMediaQuery, useReducedMotion } from '../lib/hooks';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { PathOneWord } from './HeadingSymbols';
import { Reveal, SplitLines } from './Motion';

const reasons: { tag: string; icon: IconName; title: string; why: string; get: string }[] = [
  {
    tag: 'Expert faculty', icon: 'cap', title: 'Mentors teaching since 1986',
    why: 'Nearly four decades of computer education in Tamil Nadu. Mentors sit beside you and explain in Tamil or English.',
    get: 'Doubts cleared in the moment, never saved for later.',
  },
  {
    tag: 'Modern lab', icon: 'monitor', title: 'A computer of your own',
    why: 'A dedicated workstation for every learner, every session — with high-speed internet and backup power.',
    get: 'Every scheduled hour spent practising, never waiting.',
  },
  {
    tag: 'Recognised certification', icon: 'award', title: 'Certified, and celebrated',
    why: 'An ISO 9001:2015 recognised centre, registered under government code 33411.',
    get: 'A certificate presented in person at our awarding function.',
  },
  {
    tag: 'Personal attention', icon: 'users', title: 'Tutors who follow your pace',
    why: 'Mentors work closely with every learner, explaining each concept clearly in Tamil or English.',
    get: 'Individual attention from day one until completion.',
  },
  {
    tag: 'Affordable learning', icon: 'rupee', title: 'Quality kept within reach',
    why: `${courses.length} courses from 75 to 450 hours, priced for rural families, with every detail explained before you join.`,
    get: 'A free 30-minute demo before you decide.',
  },
  {
    tag: 'Career guidance', icon: 'bulb', title: 'Guidance toward your first role',
    why: 'We point you to relevant openings and help with applications when opportunities arise.',
    get: 'Real portfolio projects and a clear next step.',
  },
];

type Layout = {
  w: number;
  h: number;
  d: string;
  nodes: { x: number; y: number; len: number }[];
  stops: { y: number; len: number }[];
  lut: Float32Array;
  total: number;
  end: { x: number; y: number };
};
const LUT_STEPS = 160;

/** Builds the winding road through each node; desktop gets two loops like a hand-drawn route. */
function buildSegments(pts: { x: number; y: number }[], cx: number, h: number, wide: boolean) {
  const segs: string[] = [];
  const first = pts[0];
  segs.push(`M ${cx} 0 C ${cx} ${first.y * 0.55} ${first.x} ${first.y * 0.45} ${first.x} ${first.y}`);
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dy = b.y - a.y;
    if (wide && (i === 1 || i === 3)) {
      const s = Math.sign(b.x - a.x) || 1;
      const r = Math.min(64, dy * 0.2);
      const my = a.y + dy * 0.5;
      segs.push(
        `C ${a.x} ${my - dy * 0.2} ${cx + s * r} ${my - r * 1.6} ${cx + s * r} ${my}`,
        `C ${cx + s * r} ${my + r * 1.35} ${cx - s * r} ${my + r * 1.35} ${cx - s * r} ${my}`,
        `C ${cx - s * r} ${my - r * 2.2} ${b.x} ${my + dy * 0.05} ${b.x} ${b.y}`,
      );
    } else {
      segs.push(`C ${a.x} ${a.y + dy * 0.55} ${b.x} ${b.y - dy * 0.55} ${b.x} ${b.y}`);
    }
  }
  const last = pts[pts.length - 1];
  segs.push(`C ${last.x} ${last.y + (h - last.y) * 0.6} ${cx} ${h - (h - last.y) * 0.4} ${cx} ${h}`);
  return segs;
}

function Ribbon({ className, d, text, offsetRef }: { className: string; d: string; text: string; offsetRef: (el: SVGTextPathElement | null) => void }) {
  const id = `ribbon-${className.replace(/\s/g, '')}`;
  return (
    <svg className={`why-ribbon ${className}`} viewBox="0 0 260 340" aria-hidden="true">
      <path id={id} d={d} fill="none" />
      <use href={`#${id}`} className="why-ribbon-shadow" />
      <use href={`#${id}`} className="why-ribbon-band" />
      <text><textPath ref={offsetRef} href={`#${id}`}>{text.repeat(8)}</textPath></text>
    </svg>
  );
}

export function WhyRoadmap() {
  const wide = useMediaQuery('(min-width: 900px)');
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const baseRef = useRef<SVGPathElement>(null);
  const haloRef = useRef<SVGPathElement>(null);
  const fillRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const ribbonRefs = useRef<(SVGTextPathElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const metricsRef = useRef({ trackDocTop: 0, secDocTop: 0, secHeight: 0 });
  const lastSizeRef = useRef({ w: 0, h: 0, wide: false });
  const [layout, setLayout] = useState<Layout | null>(null);
  const [reached, setReached] = useState(-1);
  const reachedRef = useRef(-1);

  const measure = useCallback(() => {
    const track = trackRef.current;
    const base = baseRef.current;
    if (!track || !base) return;
    const w = track.offsetWidth;
    const h = track.offsetHeight;
    const trackRect = track.getBoundingClientRect();
    const secRect = sectionRef.current?.getBoundingClientRect();
    metricsRef.current = {
      trackDocTop: trackRect.top + window.scrollY,
      secDocTop: (secRect?.top ?? 0) + window.scrollY,
      secHeight: secRect?.height ?? 0,
    };
    const prev = lastSizeRef.current;
    if (prev.w === w && prev.h === h && prev.wide === wide) return;
    lastSizeRef.current = { w, h, wide };
    const cx = wide ? w / 2 : 30;
    const pts = stepRefs.current.map((el, i) => ({
      x: wide ? cx + (i % 2 ? 72 : -72) : cx + (i % 2 ? 8 : -6),
      y: (el?.offsetTop ?? 0) + (wide ? 40 : 26),
    }));
    const segs = buildSegments(pts, cx, h, wide);
    // measure the cumulative length to each node with the (not yet re-rendered) base path
    const nodes = pts.map((p) => {
      const upto = segs.slice(0, 1 + segs.findIndex((seg) => seg.endsWith(` ${p.x} ${p.y}`))).join(' ');
      base.setAttribute('d', upto);
      return { ...p, len: base.getTotalLength() };
    });
    const d = segs.join(' ');
    base.setAttribute('d', d);
    const total = base.getTotalLength();
    const lut = new Float32Array((LUT_STEPS + 1) * 2);
    for (let i = 0; i <= LUT_STEPS; i++) {
      const pt = base.getPointAtLength(Math.max((total * i) / LUT_STEPS, 0.01));
      lut[i * 2] = pt.x;
      lut[i * 2 + 1] = pt.y;
    }
    const stops = [{ y: 0, len: 0 }, ...nodes, { y: h, len: total }];
    setLayout({ w, h, d, nodes, stops, lut, total, end: { x: cx, y: h } });
  }, [wide]);

  useLayoutEffect(() => {
    let activeEffect = true;
    const onMeasure = () => { if (activeEffect) measure(); };
    measure();
    const ro = new ResizeObserver(onMeasure);
    if (sectionRef.current) ro.observe(sectionRef.current);
    if (trackRef.current) ro.observe(trackRef.current);
    document.fonts?.ready.then(onMeasure);
    window.addEventListener('load', onMeasure);
    window.addEventListener('resize', onMeasure);
    return () => {
      activeEffect = false;
      ro.disconnect();
      window.removeEventListener('load', onMeasure);
      window.removeEventListener('resize', onMeasure);
    };
  }, [measure]);

  useEffect(() => {
    if (!layout) return;
    if (reduced) {
      if (fillRef.current) fillRef.current.style.strokeDashoffset = '0';
      if (haloRef.current) haloRef.current.style.strokeDashoffset = '0';
      if (headRef.current) headRef.current.style.opacity = '0';
      const allIdx = reasons.length - 1;
      if (reachedRef.current !== allIdx) {
        reachedRef.current = allIdx;
        setReached(allIdx);
      }
      return;
    }

    const section = sectionRef.current;
    if (!section) return;
    let frame = 0;
    let isVisible = false;
    let lastDrawn = -1;
    let lastOpacity = '';
    const lastRibbons = [NaN, NaN];

    const update = () => {
      frame = 0;
      if (!isVisible) return;
      const fill = fillRef.current;
      if (!fill) return;
      const { trackDocTop, secDocTop, secHeight } = metricsRef.current;
      const y = window.innerHeight * 0.6 - (trackDocTop - window.scrollY);
      const stops = layout.stops;
      let drawn = y <= 0 ? 0 : layout.total;
      for (let i = 0; i < stops.length - 1; i++) {
        const a = stops[i], b = stops[i + 1];
        if (y >= a.y && y < b.y) { drawn = a.len + ((y - a.y) / (b.y - a.y)) * (b.len - a.len); break; }
      }
      if (Math.abs(drawn - lastDrawn) >= 0.25) {
        lastDrawn = drawn;
        const offset = `${(layout.total - drawn).toFixed(1)}`;
        fill.style.strokeDashoffset = offset;
        if (haloRef.current) haloRef.current.style.strokeDashoffset = offset;
        const fIdx = layout.total > 0 ? Math.min(Math.max((drawn / layout.total) * LUT_STEPS, 0), LUT_STEPS) : 0;
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(i0 + 1, LUT_STEPS);
        const frac = fIdx - i0;
        const tipX = layout.lut[i0 * 2] + (layout.lut[i1 * 2] - layout.lut[i0 * 2]) * frac;
        const tipY = layout.lut[i0 * 2 + 1] + (layout.lut[i1 * 2 + 1] - layout.lut[i0 * 2 + 1]) * frac;
        if (headRef.current) {
          headRef.current.style.transform = `translate3d(${tipX.toFixed(1)}px, ${tipY.toFixed(1)}px, 0)`;
          const nextOp = drawn > 2 && drawn < layout.total - 2 ? '1' : '0';
          if (nextOp !== lastOpacity) {
            headRef.current.style.opacity = nextOp;
            lastOpacity = nextOp;
          }
        }
        const idx = layout.nodes.reduce((n, node, i) => (drawn >= node.len - 1 ? i : n), -1);
        if (idx !== reachedRef.current) { reachedRef.current = idx; setReached(idx); }
      }
      if (window.innerWidth > 1100 && secHeight > 0) {
        const p = (window.innerHeight - (secDocTop - window.scrollY)) / (secHeight + window.innerHeight);
        if (p >= -0.08 && p <= 0.58) {
          ribbonRefs.current.forEach((t, i) => {
            if (!t) return;
            const nextOff = Math.round(-(p * 520) - i * 140);
            if (Number.isNaN(lastRibbons[i]) || Math.abs(nextOff - lastRibbons[i]) >= 2) {
              t.setAttribute('startOffset', `${nextOff}`);
              lastRibbons[i] = nextOff;
            }
          });
        }
      }
    };

    const onScroll = () => {
      if (!isVisible) return;
      if (!frame) frame = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          update();
        } else {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: '250px 0px' },
    );
    io.observe(section);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [layout, reduced]);

  const ribbonText = 'CSC · SINCE 1986 /// ISO 9001:2015 /// ';
  const activeReached = reduced ? reasons.length - 1 : reached;

  return (
    <section ref={sectionRef} id="why" className="why" aria-labelledby="why-title">
      <div className="wrap">
        <div className="section-index"><b>05</b><i /><span>Why choose us</span></div>
        <div className="why-head">
          <SplitLines as="h2" id="why-title" lines={['Six reasons,', <em key="em"><PathOneWord /> clear path.</em>]} />
          <Reveal delay={120} className="why-intro">
            <p>Why learners across Puliampatti choose CSC — and exactly what each reason puts in your hands.</p>
          </Reveal>
          <Ribbon className="r1" offsetRef={(el) => { ribbonRefs.current[0] = el; }} text={ribbonText}
            d="M 40 20 C 220 0 250 110 150 130 C 40 150 40 60 130 70 C 230 80 230 210 120 230 C 20 250 40 330 200 330" />
        </div>

        <div ref={trackRef} className="why-track">
          <svg className="why-road" width={layout?.w ?? 0} height={layout?.h ?? 0} aria-hidden="true">
            <path ref={baseRef} className="why-road-base" d={layout?.d ?? ''} />
            <path ref={haloRef} className="why-road-halo" d={layout?.d ?? ''}
              style={{ strokeDasharray: layout?.total ?? 0, strokeDashoffset: reduced ? 0 : (layout?.total ?? 0) }} />
            <path ref={fillRef} className="why-road-fill" d={layout?.d ?? ''}
              style={{ strokeDasharray: layout?.total ?? 0, strokeDashoffset: reduced ? 0 : (layout?.total ?? 0) }} />
            <g ref={headRef} className="why-road-head"><circle r="14" /><circle r="6" /></g>
          </svg>

          {layout?.nodes.map((n, i) => (
            <span key={i} className={`why-node ${i <= activeReached ? 'is-on' : ''}`} style={{ left: n.x, top: n.y }} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
          ))}

          <ol className="why-steps">
            {reasons.map((r, i) => (
              <li key={r.tag} ref={(el) => { stepRefs.current[i] = el; }}
                className={`why-step ${i % 2 ? 'is-right' : 'is-left'} ${i <= activeReached ? 'is-on' : ''}`}>
                <span className="why-tag"><Icon name={r.icon} size={16} />{r.tag}</span>
                <h3>{r.title}</h3>
                <p className="why-why">{r.why}</p>
                <p className="why-get"><span>You get</span>{r.get}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={`why-finish ${activeReached >= reasons.length - 1 ? 'is-on' : ''}`}>
          <span className="why-finish-dot" aria-hidden="true"><Icon name="arrow" size={18} /></span>
          <h3>Your path starts with a free demo.</h3>
          <p>Meet the mentors, try a workstation, and leave with a course plan — in 30 minutes.</p>
          <Button href={whatsappFor('Hi, I’d like to book a free 30-minute demo at CSC Puliampatti.')}>Book a free demo <Icon name="arrowUpRight" size={18} /></Button>
          <Ribbon className="r2" offsetRef={(el) => { ribbonRefs.current[1] = el; }} text={ribbonText}
            d="M 230 10 C 60 30 40 120 140 140 C 240 160 220 250 120 260 C 30 270 30 320 90 335" />
        </div>
      </div>
    </section>
  );
}

