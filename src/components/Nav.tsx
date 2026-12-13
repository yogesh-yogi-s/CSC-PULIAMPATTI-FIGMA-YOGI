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
];

export function Nav() {
  const location = useLocation();
  const { introDone } = useIntro();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, height: 36, visible: false });
  const navRef = useRef<HTMLElement>(null);

  const activeKey = location.pathname.startsWith('/courses')
    ? 'courses'
    : location.pathname === '/'
      ? (location.hash.slice(1) || 'home')
      : '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
              {link.label}
            </Link>
          ))}
        </nav>
        <a className="header-cta" href={contact.whatsapp} target="_blank" rel="noreferrer" aria-label="Admissions open">
          <i />
          <span>Admissions open</span>
          <Icon name="arrowUpRight" size={16} />
        </a>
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
