import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { courses, type CourseCategory } from '../data/courses';
import { branchHeads, categories, categoryOrder, contact, faqs, formatFee, founder, journeys, whatsappFor } from '../data/site';
import { hasWebGL, useInView, useReducedMotion, useTitle } from '../lib/hooks';
import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { Counter, Curtain, Reveal, Tilt, WordReveal, type StyleVars } from '../components/Motion';
import { SlidingTabs } from '../components/SlidingTabs';
import type { ShelfRow } from '../components/three/Bookshelf';
import type { PanoControl } from '../components/three/LabPanorama';

const HeroScene = lazy(() => import('../components/three/HeroScene'));
const Bookshelf = lazy(() => import('../components/three/Bookshelf'));
const LabPanorama = lazy(() => import('../components/three/LabPanorama'));

function SectionIndex({ n, label, light = false }: { n: string; label: string; light?: boolean }) {
  return <div className={`section-index ${light ? 'light' : ''}`}><b>{n}</b><i /><span>{label}</span></div>;
}

/* ---------- 01 Hero ---------- */
function Hero() {
  const reduced = useReducedMotion();
  const progress = useRef(0);
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0 });
  const webgl = useMemo(hasWebGL, []);

  useEffect(() => {
    const onScroll = () => {
      const h = ref.current?.offsetHeight ?? 1;
      progress.current = Math.min(Math.max(window.scrollY / h, 0), 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ref]);

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero-grid-lines" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-stage">
        {webgl ? (
          <Suspense fallback={<div className="hero-fallback is-loading" />}>
            <HeroScene progress={progress} reduced={reduced} active={inView} />
          </Suspense>
        ) : <div className="hero-fallback" />}
      </div>
      <div className="hero-layer">
        <p className="hero-eyebrow load-in"><span>Since 1986</span><i />Puliampatti, Erode</p>
        <h1 id="hero-title">
          <span className="line"><span>Rural ambition.</span></span>
          <span className="line"><span><span className="outline">Digital</span> <em>mastery.</em></span></span>
        </h1>
        <p className="hero-sub load-in" style={{ animationDelay: '.55s' }}>
          Hands-on IT and accounting courses — with a dedicated computer for every learner, every session.
        </p>
        <div className="hero-actions load-in" style={{ animationDelay: '.7s' }}>
          <Button to="/courses">Explore courses <Icon name="arrow" size={18} /></Button>
          <Button to="/#lab" variant="ghost">See the lab <span className="badge-360">360°</span></Button>
        </div>
      </div>
      <div className="hero-foot load-in" style={{ animationDelay: '.9s' }}>
        <span>ISO 9001:2015 · Govt code 33411 · Tamil &amp; English</span>
        <span className="scroll-cue"><i />Scroll</span>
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
    <section id="courses" className="library">
      <div className="wrap">
        <SectionIndex n="03" label="The library" />
        <div className="library-head">
          <Reveal><h2>Nineteen courses.<br /><em>One shelf.</em></h2></Reveal>
          <Reveal delay={120} className="library-intro">
            <p>Every spine is a pathway. Hover to lift a book, click to pull it out and look inside.</p>
            <SlidingTabs label="Highlight a discipline" items={tabs} active={highlight} onChange={(id) => { setHighlight(id); setSelected(null); }} />
          </Reveal>
        </div>

        <div ref={stageRef} className={`shelf-stage ${selectedCourse ? 'has-selection' : ''}`} tabIndex={0} onKeyDown={onKey}
          role="group" aria-label="Interactive course bookshelf. Use arrow keys to pull out a book and Enter to open it."
          data-cursor={hovered ? 'Pull' : undefined}>
          {webgl ? (
            <Suspense fallback={<div className="stage-loading"><span>Arranging the shelf…</span></div>}>
              <Bookshelf rows={shelfRows} hoveredId={hovered} selectedId={selected} highlight={highlight} active={inView}
                onHover={setHovered} onSelect={setSelected} />
            </Suspense>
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
              <div className="book-meta"><span><Icon name="clock" size={15} />{selectedCourse.duration}</span><span>{formatFee(selectedCourse)}</span></div>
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
function Lab() {
  const reduced = useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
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
    if (!inView) return;
    let frame = 0;
    const loop = () => {
      if (needle.current) needle.current.style.transform = `rotate(${(-control.current.yaw * 180) / Math.PI}deg)`;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [inView]);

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
    <section id="lab" className="lab">
      <Curtain color="var(--paper)" />
      <div className="wrap lab-grid">
        <div className="lab-copy">
          <SectionIndex n="04" label="Inside the lab" light />
          <Reveal><h2>Theory is spoken.<br /><em>Mastery is built.</em></h2></Reveal>
          <Reveal delay={100}><p className="lab-lead">Step inside our Puliampatti lab. Every learner works at their own station, with high-speed internet and backup power — so practice never pauses.</p></Reveal>
          <ol className="lab-points">
            {[
              ['Your own workstation', 'No sharing, no waiting. Every scheduled hour is yours.'],
              ['Mentors beside you', 'Doubts cleared in the moment, in Tamil or English.'],
              ['Batches that fit', 'Morning, afternoon, evening and weekends.'],
            ].map(([title, text], i) => (
              <Reveal as="li" key={title} delay={160 + i * 90}><span>0{i + 1}</span><p><b>{title}</b>{text}</p></Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="pano-wrap" delay={120}>
          <div ref={stageRef} className={`pano-stage ${ready ? 'is-ready' : ''}`} tabIndex={0} onKeyDown={onKey}
            aria-label="360 degree view of the CSC Puliampatti computer lab. Drag or use arrow keys to look around."
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} data-cursor="Drag">
            {webgl ? (
              <Suspense fallback={null}>
                <LabPanorama control={control} swinging={swinging} active={inView} onReady={onReady} />
              </Suspense>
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
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- 05 Proof ---------- */
function Proof() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const count = journeys.length;

  useEffect(() => {
    if (paused || reduced) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % count), 6000);
    return () => window.clearInterval(id);
  }, [paused, reduced, count]);

  const stats = [
    { value: 38, suffix: '+', label: 'Years of teaching', note: 'Since 1986' },
    { value: 1, suffix: ':1', label: 'Learner to PC', note: 'Every session' },
    { value: 19, suffix: '', label: 'Courses', note: '75 – 450 hours' },
    { value: 4, suffix: '', label: 'Batch timings', note: 'Built around you' },
  ];

  return (
    <section className="proof">
      <div className="wrap">
        <SectionIndex n="05" label="Proof, in numbers" />
        <div className="stats">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 90} className="stat">
              <b><Counter value={s.value} suffix={s.suffix} /></b>
              <span>{s.label}</span>
              <small>{s.note}</small>
            </Reveal>
          ))}
        </div>

        <div className="journeys" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
          <div className="journeys-head">
            <Reveal><h2>Picture your<br /><em>next chapter.</em></h2></Reveal>
            <Reveal delay={100}>
              <p>Illustrative learner paths built around the goals students bring to us most often.</p>
              <div className="carousel-nav">
                <button type="button" aria-label="Previous journey" onClick={() => setActive((active - 1 + count) % count)}><Icon name="arrow" size={18} className="flip" /></button>
                <span aria-live="polite">{String(active + 1).padStart(2, '0')} <i /> {String(count).padStart(2, '0')}</span>
                <button type="button" aria-label="Next journey" onClick={() => setActive((active + 1) % count)}><Icon name="arrow" size={18} /></button>
              </div>
            </Reveal>
          </div>
          <div className="spotlight">
            {journeys.map((j, i) => {
              let offset = i - active;
              if (offset > count / 2) offset -= count;
              if (offset < -count / 2) offset += count;
              const course = courses.find((c) => c.id === j.courseId)!;
              const cat = categories[course.category];
              return (
                <article key={j.name} className={`journey-card ${offset === 0 ? 'is-active' : ''}`}
                  style={{ '--o': offset, '--abs': Math.abs(offset) } as StyleVars}
                  onClick={() => setActive(i)} aria-hidden={offset !== 0}>
                  <div className="journey-art" style={{ background: cat.color, color: cat.ink }}>
                    <span className="journey-initial">{j.name[0]}</span>
                    <small>Illustrative profile</small>
                  </div>
                  <div className="journey-body">
                    <small>{j.role}</small>
                    <h3>{j.name}</h3>
                    <p>{j.text}</p>
                    <Link to={`/courses/${course.id}`} tabIndex={offset === 0 ? 0 : -1}>{course.code} · {course.title} <Icon name="arrowUpRight" size={15} /></Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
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
          <SectionIndex n="06" label="Questions" />
          <Reveal><h2>Before you<br /><em>begin.</em></h2></Reveal>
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
  return (
    <section className="cta" id="contact">
      <div className="cta-panel">
        <div className="cta-rings" aria-hidden="true"><i /><i /><i /></div>
        <Reveal className="cta-copy">
          <span className="kicker light">Free 30-minute demo</span>
          <h2>Start where you are.<br /><em>Build what’s next.</em></h2>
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
  useTitle('CSC Computer Education · Puliampatti');
  return (
    <main>
      <Hero />
      <Founder />
      <Library />
      <Lab />
      <Proof />
      <Faq />
      <Cta />
    </main>
  );
}
