import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import cscLogo from '../../logoCSC (1).webp';
import { contact } from '../data/site';
import { useIntro } from '../lib/intro';
import { Icon } from './Icon';

const links = [
  { to: '/', label: 'Home', key: 'home' },
  { to: '/#founder', label: 'Founder', key: 'founder' },
  { to: '/courses', label: 'Courses', key: 'courses' },
  { to: '/#lab', label: 'Lab', key: 'lab' },
  { to: '/#faq', label: 'FAQ', key: 'faq' },
  { to: '/#locate', label: 'Locate', key: 'locate' },
] as const;

type NavKey = (typeof links)[number]['key'];

function NavVisual({ id }: { id: NavKey }) {
  switch (id) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 10.5 12 4l8.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M6.5 9.5V19a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="14.5" r="2.1" fill="var(--gold)" />
        </svg>
      );
    case 'founder':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" fill="none" />
          <path d="M6.5 11.6v4.3c0 1.7 2.5 3.1 5.5 3.1s5.5-1.4 5.5-3.1v-4.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" fill="none" />
          <path d="M20 10.5v5.2" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="20" cy="16.8" r="1.3" fill="var(--gold)" />
        </svg>
      );
    case 'courses':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="4.5" width="3.8" height="14" rx="1" fill="currentColor" />
          <rect x="9.4" y="6.5" width="3.8" height="12" rx="1" fill="var(--gold)" />
          <rect x="15.2" y="6.5" width="3.8" height="12" rx="1" transform="rotate(11 17 18.5)" fill="var(--blue-soft)" />
          <line x1="3.5" y1="20.2" x2="20.5" y2="20.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'lab':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.75" fill="none" />
          <path d="M9.5 19.5h5M12 16v3.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M8.5 9.5 10.8 11.2 8.5 12.8" stroke="var(--gold)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <line x1="12.5" y1="12.5" x2="15.5" y2="12.5" stroke="var(--gold)" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'faq':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 3v-3H6.5a2 2 0 0 1-2-2v-8Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" fill="none" />
          <path d="M10.2 8.6a2 2 0 0 1 3.7.9c0 1.2-1.7 1.5-1.7 2.5" stroke="var(--gold)" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          <circle cx="12.2" cy="14.3" r="1" fill="var(--gold)" />
        </svg>
      );
    case 'locate':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5c0 4 5.5 9.5 5.5 9.5s5.5-5.5 5.5-9.5A5.5 5.5 0 0 0 12 3.5Z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" fill="none" />
          <circle cx="12" cy="9" r="2" fill="var(--gold)" />
          <path d="M6.5 20.2c1.6.7 3.5 1 5.5 1s3.9-.3 5.5-1" stroke="var(--blue-soft)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}

export function Nav() {
  const location = useLocation();
  const { introDone } = useIntro();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollSection, setScrollSection] = useState<NavKey>(() => {
    const hashKey = location.hash.slice(1) as NavKey;
    return hashKey && links.some((l) => l.key === hashKey) ? hashKey : 'home';
  });
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, height: 36, visible: false });
  const navRef = useRef<HTMLElement>(null);

  const activeKey = location.pathname.startsWith('/courses')
    ? 'courses'
    : location.pathname === '/'
      ? scrollSection
      : '';

  useEffect(() => {
    if (location.pathname !== '/') return;
    const hashKey = location.hash.slice(1) as NavKey;
    if (hashKey && links.some((l) => l.key === hashKey)) {
      setScrollSection(hashKey);
    } else if (!location.hash) {
      setScrollSection('home');
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const sectionOrder: NavKey[] = ['locate', 'faq', 'lab', 'courses', 'founder'];
    const updateActiveFromScroll = () => {
      if (location.pathname !== '/') return;
      const threshold = window.innerHeight * 0.42;
      let next: NavKey = 'home';
      const locateEl = document.getElementById('locate');
      if (
        locateEl &&
        locateEl.getBoundingClientRect().top < window.innerHeight * 0.72 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60
      ) {
        next = 'locate';
      } else {
        for (const id of sectionOrder) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= threshold) {
            next = id;
            break;
          }
        }
      }
      setScrollSection((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      updateActiveFromScroll();
    };
    setScrolled(window.scrollY > 24);
    if (!location.hash) updateActiveFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname, location.hash]);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1100px)');
    const onChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setOpen(false);
    };
    if (!media.matches) setOpen(false);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    let activeEffect = true;
    const measure = () => {
      if (!activeEffect) return;
      const el = navRef.current?.querySelector<HTMLElement>(`[data-key="${hover ?? activeKey}"]`);
      setPill(
        el
          ? { left: el.offsetLeft, width: el.offsetWidth, height: el.offsetHeight || 36, visible: true }
          : (p) => ({ ...p, visible: false }),
      );
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = navRef.current ? new ResizeObserver(measure) : null;
    if (navRef.current && ro) ro.observe(navRef.current);
    document.fonts?.ready.then(measure);
    return () => {
      activeEffect = false;
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [hover, activeKey]);

  const scrollIfSameHash = (to: string) => {
    if (location.pathname !== '/' || !to.startsWith('/#')) return;
    const hash = to.slice(1);
    if (location.hash === hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`} inert={!introDone}>
      <div className="header-row">
        <Link to="/" className="brand" aria-label="CSC Computer Education, home">
          <img src={cscLogo} alt="CSC" width={380} height={204} decoding="async" fetchPriority="high" />
          <span><b>Computer Education</b><small>Puliampatti · Est. 1986</small></span>
        </Link>
        <nav ref={navRef} className="desktop-nav" aria-label="Primary" onPointerLeave={() => setHover(null)}>
          <span className="nav-pill" style={{ opacity: pill.visible ? 1 : 0 }}>
            <i className="nav-pill-cap" style={{ transform: `translate3d(${pill.left}px, 0, 0)` }} />
            <i
              className="nav-pill-mid"
              style={{
                transform: `translate3d(${pill.left + pill.height / 2}px, 0, 0) scaleX(${Math.max(pill.width - pill.height, 0) / 100})`,
              }}
            />
            <i className="nav-pill-cap" style={{ transform: `translate3d(${pill.left + pill.width - pill.height}px, 0, 0)` }} />
          </span>
          {links.map((link) => (
            <Link key={link.key} to={link.to} data-key={link.key}
              onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHover(link.key); }}
              onClick={() => scrollIfSameHash(link.to)}
              className={(hover ?? activeKey) === link.key ? 'lit' : ''}
              aria-current={activeKey === link.key ? 'page' : undefined}>
              <span className="nav-label">{link.label}</span>
              <span className="nav-visual" aria-hidden="true">
                <NavVisual id={link.key} />
              </span>
            </Link>
          ))}
        </nav>
        <Link className="header-cta" to="/admissions" aria-label="Admissions open">
          <span className="cta-story-sym" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M5 19V6.5A1.5 1.5 0 0 1 6.5 5H13" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              <path d="M5 19h13.5A1.5 1.5 0 0 0 20 17.5V12" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              <path className="cta-story-nib" d="M12.5 13.5L19.5 6.5a1.6 1.6 0 0 1 2.2 2.2L14.7 15.7l-3.2.8.8-3z" fill="var(--gold)" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            <i className="cta-live-dot" />
          </span>
          <span className="cta-text">Admissions open</span>
          <Icon name="arrowUpRight" size={16} />
        </Link>
        <button type="button" className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
          aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <div className="mobile-nav" id="mobile-nav" aria-hidden={!open} inert={!open}>
        <nav aria-label="Mobile" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(false); }}>
          {links.map((link, index) => (
            <Link key={link.key} to={link.to} onClick={() => scrollIfSameHash(link.to)}
              style={{ transitionDelay: open ? `${index * 40 + 80}ms` : '0ms' }}
              aria-current={activeKey === link.key ? 'page' : undefined}>
              <small>0{index + 1}</small>{link.label}
            </Link>
          ))}
          <a href={contact.tel} className="mobile-call"><Icon name="phone" size={18} /> {contact.phone}</a>
        </nav>
      </div>
    </header>
  );
}
