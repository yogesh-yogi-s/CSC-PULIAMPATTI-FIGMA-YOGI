import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import { Link, useNavigate } from 'react-router';
import { courses, type CourseCategory } from '../data/courses';
import { branchHeads, categories, categoryOrder, contact, faqs, founder, whatsappFor } from '../data/site';
import { hasWebGL, useInView, useMediaQuery, useReducedMotion } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import { useIntro } from '../lib/intro';
import { Button } from '../components/Button';
import { BeginWord, BuiltWord, ShelfWord, YouAreHereWord } from '../components/HeadingSymbols';
import { Icon, type IconName } from '../components/Icon';
import { Curtain, Reveal, Tilt, WordReveal } from '../components/Motion';
import { SlidingTabs } from '../components/SlidingTabs';
import { TamilNaduMap } from '../components/TamilNaduMap';
import { tnPins } from '../data/tnMap';
import { WhyRoadmap } from '../components/WhyRoadmap';
import { ReviewDeck } from '../components/ReviewDeck';
import { LocateUs } from '../components/LocateUs';
import type { ShelfRow } from '../components/three/Bookshelf';
import type { PanoControl } from '../components/three/LabPanorama';

const Bookshelf = lazy(() => import('../components/three/Bookshelf'));
const LabPanorama = lazy(() => import('../components/three/LabPanorama'));

function SectionIndex({ n, label, light = false }: { n: string; label: string; light?: boolean }) {
  return <div className={`section-index ${light ? 'light' : ''}`}><b>{n}</b><i /><span>{label}</span></div>;
}

/* ---------- 01 Hero ---------- */
const totalPins = tnPins.length;
// intro timeline (ms): GPS pin drops -> map draws centered -> GPS flies to Puliampatti -> districts cascade -> map glides to destination -> reveal UI
const MAP_AT = 1350;           // map starts drawing behind the landed GPS pin
const FLY_AT = 2750;           // GPS pin flies onto Puliampatti on the centered map
const PINS_AT = FLY_AT + 900;  // ...and lands as the home pin lights
const PIN_STEP = 85;           // slower cascade across all 38 districts (~3.15s)
const SETTLE_AT = PINS_AT + (totalPins - 1) * PIN_STEP + 300;
const DONE_FALLBACK_AT = SETTLE_AT + 1700;

type Phase = 'gps' | 'map' | 'settling' | 'done';

function GpsMark({ flying, markRef }: { flying: boolean; markRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div className={`hero-gps ${flying ? 'is-flying' : ''}`} aria-hidden="true">
      <div ref={markRef} className="hero-gps-mark">
        <span className="hero-gps-ring" /><span className="hero-gps-ring late" />
        <svg className="hero-gps-pin" viewBox="0 0 64 72">
          <path className="hero-gps-body" d="M32 4C18.7 4 9 14 9 27c0 17.5 23 39 23 39s23-21.5 23-39C55 14 45.3 4 32 4Z" />
          <path className="hero-gps-trace" d="M32 4C18.7 4 9 14 9 27c0 17.5 23 39 23 39s23-21.5 23-39C55 14 45.3 4 32 4Z" pathLength={1} />
          <circle className="hero-gps-core" cx="32" cy="27" r="8.5" />
        </svg>
        <span className="hero-gps-shadow" />
      </div>
      <p className="hero-gps-caption">Locating CSC centres<span>.</span><span>.</span><span>.</span></p>
    </div>
  );
}

function Hero() {
  const { introDone, completeIntro } = useIntro();
  const reduced = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 760px)');
  const immediate = introDone || reduced;
  const [phase, setPhase] = useState<Phase>(() => (immediate ? 'done' : 'gps'));
  const [lit, setLit] = useState(() => (immediate ? totalPins : 0));
  const [gps, setGps] = useState<'show' | 'fly' | 'gone'>(immediate ? 'gone' : 'show');
  const innerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const gpsRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(immediate);

  const finishIntro = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setLit(totalPins);
    setPhase('done');
    setGps('gone');
    completeIntro();
  }, [completeIntro]);

  useEffect(() => {
    if (!immediate) return;
    finishedRef.current = true;
    setPhase('done');
    setLit(totalPins);
    setGps('gone');
  }, [immediate]);

  useEffect(() => {
    if (immediate) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    at(MAP_AT, () => setPhase('map'));
    at(FLY_AT, () => {
      // aim the pin's tip at the home district's dot on the (still centred) map
      const mark = gpsRef.current, dot = mapRef.current?.querySelector('.tn-pin.is-home .tn-pin-dot');
      if (mark && dot) {
        const m = mark.getBoundingClientRect(), d = dot.getBoundingClientRect();
        mark.style.setProperty('--fx', `${d.left + d.width / 2 - (m.left + m.width / 2)}px`);
        mark.style.setProperty('--fy', `${d.top + d.height / 2 - (m.top + m.height * (66 / 72))}px`);
      }
      setGps('fly');
    });
    at(PINS_AT + 300, () => setGps('gone'));
    for (let i = 1; i <= totalPins; i++) {
      at(PINS_AT + (i - 1) * PIN_STEP, () => setLit(i));
    }
    at(SETTLE_AT, () => setPhase('settling'));
    at(DONE_FALLBACK_AT, finishIntro);
    return () => timers.forEach(window.clearTimeout);
  }, [immediate, finishIntro]);

  // while gps/map draw, offset the map so it sits centered in the hero; settling removes the offset to glide home
  useLayoutEffect(() => {
    if (phase !== 'gps' && phase !== 'map') return;
    const center = () => {
      const inner = innerRef.current, map = mapRef.current;
      if (!inner || !map) return;
      map.style.setProperty('--dx', `${inner.clientWidth / 2 - (map.offsetLeft + map.offsetWidth / 2)}px`);
      map.style.setProperty('--dy', `${inner.clientHeight / 2 - (map.offsetTop + map.offsetHeight / 2)}px`);
    };
    center();
    window.addEventListener('resize', center);
    return () => window.removeEventListener('resize', center);
  }, [phase]);

  return (
    <section className={`hero phase-${phase}`} aria-labelledby="hero-title">
      <div ref={innerRef} className="hero-inner">
        <div
          ref={mapRef}
          className="hero-map"
          onTransitionEnd={(e) => {
            if (phase !== 'settling') return;
            if (e.target === mapRef.current && e.propertyName === 'transform') {
              finishIntro();
            }
          }}
        >
          {phase !== 'gps' && (
            <TamilNaduMap
              lit={lit}
              particles={!isMobile && !reduced && phase === 'done'}
              shortLabels={isMobile}
            />
          )}
        </div>
        {gps !== 'gone' && <GpsMark flying={gps === 'fly'} markRef={gpsRef} />}

        <div className="hero-copy" inert={!introDone}>
          <h1 id="hero-title">
            <span className="line"><span className="hero-rural">Rural</span></span>
            <span className="line">
              <span className="hero-ambition">
                <span className="sr-only">ambition.</span>
                <span className="ambition-word" aria-hidden="true">
                  <span className="ambition-chars">ambiti</span>
                  <span className="ambition-target">
                    <svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
                      <circle className="target-ring-outer" cx="50" cy="50" r="36" />
                      <circle className="target-ring-mid" cx="50" cy="50" r="22" />
                      <circle className="target-bull" cx="50" cy="50" r="9" />
                      <circle className="target-impact" cx="50" cy="50" r="22" />
                      <g className="target-arrow">
                        <line className="arrow-shaft" x1="53" y1="47" x2="114" y2="-10" />
                        <polygon className="arrow-head" points="49,51 64,45 55,36" />
                        <polyline className="arrow-fletch" points="103,-9 114,-10 113,1" />
                        <polyline className="arrow-fletch" points="95,-1 106,-2 105,9" />
                      </g>
                    </svg>
                  </span>
                  <span className="ambition-chars">n.</span>
                </span>
              </span>
            </span>
            <span className="line"><span className="outline">Digital</span></span>
            <span className="line"><span><em>mastery.</em></span></span>
          </h1>
          <div className="hero-actions">
            <Button to="/courses">Explore courses <Icon name="arrow" size={18} /></Button>
            <Button to="/#lab" variant="ghost">See the lab <span className="badge-360">360°</span></Button>
          </div>
          <ul className="sr-only" aria-label="CSC districts">{tnPins.map((pin) => <li key={pin.name}>{pin.name}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- 02 Founder ---------- */
function Founder() {
  return (
    <section id="founder" className="founder">
      <Curtain color="var(--paper)" />
      <div className="wrap">
        <SectionIndex n="02" label="The founder" light />
        <div className="founder-grid">
          <Reveal className="founder-visual">
            <Tilt className="founder-card" max={6}>
              <span className="founder-year" aria-hidden="true">{founder.since}</span>
              <img src={founder.image} alt={founder.name} width={447} height={559} loading="lazy"
                onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <span className="founder-glare" />
              <span className="founder-tag"><b>{founder.name}</b><small>{founder.role}</small></span>
            </Tilt>
          </Reveal>
          <div className="founder-copy">
            <span className="kicker light">Where it began</span>
            <blockquote><WordReveal text={founder.quote} emphasisFrom={16} /></blockquote>
            <Reveal className="founder-story" delay={150}>
              <p>
                In {founder.since}, {founder.name.replace(', M.E.', '')} set out to bring metropolitan-grade computer
                training to the towns of Tamil Nadu. Nearly four decades on, that conviction still shapes every batch in Puliampatti.
              </p>
            </Reveal>
            <Reveal className="branch-heads" delay={250}>
              <div className="heads-stack">
                {branchHeads.map((h) => <img key={h.name} src={h.image} alt={h.name} width={56} height={56} loading="lazy" />)}
              </div>
              <p><b>Habzar &amp; Mrs. Safrin</b><span>Branch Heads · Puliampatti</span></p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 03 Library (bookshelf) ---------- */
const shelfRows: ShelfRow[] = [
  { label: 'Development', courses: courses.filter((c) => c.category === 'development') },
  { label: 'Office & accounting', courses: courses.filter((c) => c.category === 'office') },
  { label: 'Data, cloud & security', courses: courses.filter((c) => ['data', 'cloud', 'security'].includes(c.category)) },
];
const shelfOrder = shelfRows.flatMap((r) => r.courses);

function Library() {
  const navigate = useNavigate();
  const webgl = useMemo(hasWebGL, []);
  const [mountRef, nearStage] = useInView<HTMLElement>({ once: true, threshold: 0, rootMargin: '650px 0px' });
  const [stageRef, inView] = useInView<HTMLDivElement>({ threshold: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<CourseCategory | 'all'>('all');
  const selectedCourse = courses.find((c) => c.id === selected);
  const hoveredCourse = courses.find((c) => c.id === hovered);

  const onKey = (event: KeyboardEvent) => {
    const i = shelfOrder.findIndex((c) => c.id === selected);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected(shelfOrder[(i + 1) % shelfOrder.length].id);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected(shelfOrder[(i - 1 + shelfOrder.length) % shelfOrder.length].id);
    } else if (event.key === 'Enter' && selected) navigate(`/courses/${selected}`);
    else if (event.key === 'Escape') setSelected(null);
  };

  const tabs = [{ id: 'all' as const, label: 'All' }, ...categoryOrder.map((id) => ({ id, label: categories[id].short, color: categories[id].color }))];

  return (
    <section ref={mountRef} id="courses" className="library">
      <div className="wrap">
        <SectionIndex n="03" label="The library" />
        <div className="library-head">
          <Reveal><h2>Nineteen courses.<br /><em>One <ShelfWord /></em></h2></Reveal>
          <Reveal delay={120} className="library-intro">
            <p>Every spine is a pathway. Hover to lift a book, click to pull it out and look inside.</p>
            <SlidingTabs label="Highlight a discipline" items={tabs} active={highlight} onChange={(id) => { setHighlight(id); setSelected(null); }} />
          </Reveal>
        </div>

        <div ref={stageRef} className={`shelf-stage ${selectedCourse ? 'has-selection' : ''}`} tabIndex={0} onKeyDown={onKey}
          role="group" aria-label="Interactive course bookshelf. Use arrow keys to pull out a book and Enter to open it."
          data-cursor={hovered ? 'Pull' : undefined}>
          {webgl ? (
            nearStage ? (
              <Suspense fallback={<div className="stage-loading"><span>Arranging the shelf…</span></div>}>
                <Bookshelf rows={shelfRows} hoveredId={hovered} selectedId={selected} highlight={highlight} active={inView}
                  onHover={setHovered} onSelect={setSelected} />
              </Suspense>
            ) : (
              <div className="stage-loading"><span>Arranging the shelf…</span></div>
            )
          ) : (
            <div className="shelf-fallback">
              {shelfRows.map((row) => (
                <div className="css-shelf" key={row.label}>
                  {row.courses.map((c) => (
                    <button key={c.id} type="button" className="css-book" onClick={() => setSelected(c.id)}
                      style={{ background: categories[c.category].color, color: categories[c.category].ink }}>
                      {c.code}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          <div className="shelf-caption" aria-hidden="true">
            {hoveredCourse ? <><b>{hoveredCourse.code}</b> {hoveredCourse.title}</> : <><Icon name="drag" size={16} /> Hover a spine · click to pull it out</>}
          </div>

          {selectedCourse && (
            <div className="book-card" key={selectedCourse.id} role="dialog" aria-label={selectedCourse.title}>
              <button type="button" className="book-card-close" aria-label="Put the book back" onClick={() => setSelected(null)}>
                <Icon name="close" size={18} />
              </button>
              <span className="chip" style={{ background: categories[selectedCourse.category].color, color: categories[selectedCourse.category].ink }}>
                {categories[selectedCourse.category].label}
              </span>
              <h3>{selectedCourse.title}</h3>
              <div className="book-meta"><span><Icon name="clock" size={15} />{selectedCourse.duration}</span><span>{selectedCourse.code}</span></div>
              <p>{selectedCourse.description}</p>
              <Button to={`/courses/${selectedCourse.id}`} cursor="Open">Open course <Icon name="arrow" size={17} /></Button>
            </div>
          )}
        </div>

        <ul className="sr-only">
          {courses.map((c) => <li key={c.id}><Link to={`/courses/${c.id}`}>{c.title}</Link></li>)}
        </ul>

        <Reveal className="library-foot">
          <span>{categoryOrder.map((id) => <i key={id} style={{ background: categories[id].color }} title={categories[id].label} />)}5 disciplines · 75 to 450 hours</span>
          <Link to="/courses" className="link-arrow">Browse the full catalog <Icon name="arrow" size={17} /></Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 04 Lab 360 ---------- */
const labMarquee: { icon: IconName; stat?: string; text: string }[][] = [
  [
    { icon: 'monitor', stat: '1:1', text: 'Learner to PC' },
    { icon: 'cap', stat: '38+', text: 'Years of teaching' },
    { icon: 'code', stat: '19', text: 'Courses' },
    { icon: 'clock', stat: '75–450', text: 'Hours of training' },
  ],
  [
    { icon: 'monitor', text: 'Your own workstation' },
    { icon: 'cloud', text: 'High-speed internet' },
    { icon: 'shield', text: 'Backup power' },
    { icon: 'users', text: 'Mentors in Tamil & English' },
    { icon: 'award', text: 'ISO 9001:2015 certified' },
  ],
];

function Lab() {
  const reduced = useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const [labRef, labLive] = useInView<HTMLElement>({ threshold: 0 });
  const [nearLabRef, nearLab] = useInView<HTMLDivElement>({ once: true, threshold: 0, rootMargin: '650px 0px' });
  const [stageRef, inView] = useInView<HTMLDivElement>({ threshold: 0 });
  const [swinging, setSwinging] = useState(!reduced);
  const [ready, setReady] = useState(false);
  const needle = useRef<HTMLSpanElement>(null);
  const last = useRef({ x: 0, y: 0 });
  const control = useRef<PanoControl>({
    yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, dragging: false, lastInput: -Infinity, swingBase: 0, swingT: 0, resumed: false,
  });
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => setSwinging(!reduced), [reduced]);

  // compass needle mirrors the camera yaw without re-rendering React
  useEffect(() => {
    if (!inView || !webgl) return;
    let frame = 0;
    let lastDeg = NaN;
    const loop = () => {
      const deg = (-control.current.yaw * 180) / Math.PI;
      if (needle.current && (Number.isNaN(lastDeg) || Math.abs(deg - lastDeg) >= 0.05)) {
        needle.current.style.transform = `rotate(${deg.toFixed(2)}deg)`;
        lastDeg = deg;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [inView, webgl]);

  const touch = () => {
    control.current.lastInput = performance.now();
    control.current.resumed = false;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    control.current.dragging = true;
    control.current.vYaw = 0;
    control.current.vPitch = 0;
    last.current = { x: e.clientX, y: e.clientY };
    touch();
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!control.current.dragging) return;
    const k = 0.0045;
    const dx = (e.clientX - last.current.x) * k;
    const dy = (e.clientY - last.current.y) * k;
    last.current = { x: e.clientX, y: e.clientY };
    control.current.yaw += dx;
    control.current.pitch = Math.max(-0.44, Math.min(0.44, control.current.pitch + dy));
    control.current.vYaw = dx;
    control.current.vPitch = dy;
    touch();
  };
  const up = () => {
    control.current.dragging = false;
    touch();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { control.current.vYaw = 0.06; touch(); }
    if (e.key === 'ArrowRight') { control.current.vYaw = -0.06; touch(); }
  };

  return (
    <section ref={labRef} id="lab" className={`lab ${labLive ? 'is-live' : ''}`}>
      <Curtain color="var(--paper)" />
      <div className="wrap lab-center">
        <SectionIndex n="04" label="Inside the lab" light />
        <Reveal><h2>Theory is spoken.<br /><em>Mastery is <BuiltWord /></em></h2></Reveal>
        <Reveal delay={100}><p className="lab-lead">Step inside our Puliampatti lab. Every learner works at their own station, with high-speed internet and backup power — so practice never pauses.</p></Reveal>

        <Reveal className="pano-wrap" delay={120}>
          <div ref={nearLabRef}>
            <div ref={stageRef} className={`pano-stage ${ready ? 'is-ready' : ''}`} tabIndex={0} onKeyDown={onKey}
              aria-label="360 degree view of the CSC Puliampatti computer lab. Drag or use arrow keys to look around."
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-cursor="Drag">
              {webgl ? (
                nearLab ? (
                  <Suspense fallback={null}>
                    <LabPanorama control={control} swinging={swinging} active={inView} onReady={onReady} />
                  </Suspense>
                ) : null
              ) : <img className="pano-fallback" src="/csc-lab.jpg" alt="CSC Puliampatti computer lab" />}
              {!ready && webgl && <div className="stage-loading dark"><span>Loading the lab…</span></div>}
              <div className="pano-hud">
                <span className="pano-badge">360°</span>
                <span className="compass" aria-hidden="true"><span ref={needle}><i /></span></span>
              </div>
              <div className="pano-controls">
                <span><Icon name="drag" size={16} /> Drag to look around</span>
                <button type="button" onClick={() => { setSwinging(!swinging); control.current.lastInput = -Infinity; control.current.resumed = false; }}
                  aria-pressed={swinging} aria-label={swinging ? 'Pause the swing' : 'Resume the swing'}>
                  <Icon name={swinging ? 'pause' : 'play'} size={15} />{swinging ? 'Pause swing' : 'Swing'}
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="lab-marquee" aria-label="Lab highlights">
        {labMarquee.map((row, r) => (
          <div key={r} className={`marquee-row ${r % 2 ? 'is-reverse' : ''}`}>
            {[0, 1].map((copy) => (
              <div key={copy} className="marquee-track" aria-hidden={copy === 1 || undefined}>
                {[...row, ...row].map((item, i) => (
                  <span key={i} className="marquee-item">
                    <i><Icon name={item.icon} size={16} /></i>
                    {item.stat && <b>{item.stat}</b>}{item.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 06 FAQ ---------- */
function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="faq">
      <div className="wrap faq-grid">
        <div>
          <SectionIndex n="07" label="Questions" />
          <Reveal><h2>Before you<br /><em><BeginWord /></em></h2></Reveal>
          <Reveal delay={100}><p className="faq-lead">Still unsure? <a href={whatsappFor('Hi, I have a question about courses at CSC Puliampatti.')} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>.</p></Reveal>
        </div>
        <Reveal className="accordion" delay={120}>
          {faqs.map(([q, a], i) => (
            <div key={q} className={`acc-item ${open === i ? 'is-open' : ''}`}>
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>0{i + 1}</span><b>{q}</b><i aria-hidden="true" />
              </button>
              <div className="acc-panel" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`}><div><p>{a}</p></div></div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Cta() {
  const [ctaRef, ctaLive] = useInView<HTMLElement>({ threshold: 0 });
  return (
    <section ref={ctaRef} className={`cta ${ctaLive ? 'is-live' : ''}`} id="contact">
      <div className="cta-panel">
        <div className="cta-rings" aria-hidden="true"><i /><i /><i /></div>
        <Reveal className="cta-copy">
          <span className="kicker light">Free 30-minute demo</span>
          <h2>Start where <YouAreHereWord /> are.<br /><em>Build what’s next.</em></h2>
          <div className="cta-actions">
            <Button href={whatsappFor('Hi, I’d like help choosing a course and a free demo.')} variant="white">Message on WhatsApp <Icon name="arrowUpRight" size={18} /></Button>
            <a className="cta-phone" href={contact.tel}><Icon name="phone" size={17} />{contact.phone}</a>
          </div>
        </Reveal>
        <div className="cta-meta">
          <p><Icon name="pin" size={17} /><span>{contact.address}</span></p>
          <p><Icon name="clock" size={17} /><span>{contact.hours}</span></p>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  const { introDone } = useIntro();
  useSeo({
    title: 'CSC Computer Education Puliampatti | Computer Courses',
    description: 'Explore computer courses at CSC Computer Education in Puliampatti, Tamil Nadu. Learn HDCA, DCA, TallyPrime, Python, office applications and programming. Call +91 90424 73352.',
    path: '/',
    keywords: 'CSC, Puliampatti, education, computer, CSC Puliampatti, Punjai Puliampatti, Erode, computer courses, Tally, TallyPrime, Python, Java, HDCA, DCA, Full Stack, AI, Data Science, Cloud, Cybersecurity, CSC Computer Education, computer institute in Puliampatti',
  });
  return (
    <main>
      <Hero />
      <div className="post-hero" inert={!introDone}>
        <Founder />
        <Library />
        <Lab />
        <WhyRoadmap />
        <ReviewDeck />
        <Faq />
        <Cta />
        <LocateUs />
      </div>
    </main>
  );
}
