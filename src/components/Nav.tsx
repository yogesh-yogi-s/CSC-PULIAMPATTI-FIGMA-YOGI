import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { contact } from '../data/site';
import { Icon } from './Icon';

const links = [
  { to: '/', label: 'Home', key: 'home' },
  { to: '/courses', label: 'Courses', key: 'courses' },
  { to: '/#lab', label: 'Lab', key: 'lab' },
  { to: '/#founder', label: 'Founder', key: 'founder' },
  { to: '/#faq', label: 'FAQ', key: 'faq' },
];

export function Nav() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, visible: false });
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

  useLayoutEffect(() => {
    const measure = () => {
      const el = navRef.current?.querySelector<HTMLElement>(`[data-key="${hover ?? activeKey}"]`);
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth, visible: true } : (p) => ({ ...p, visible: false }));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [hover, activeKey]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <div className="header-row">
        <Link to="/" className="brand" aria-label="CSC Computer Education, home">
          <img src="/logoCSC" alt="" width={64} height={38} />
          <span><b>Computer Education</b><small>Puliampatti · Est. 1986</small></span>
        </Link>
        <nav ref={navRef} className="desktop-nav" aria-label="Primary" onPointerLeave={() => setHover(null)}>
          <span className="nav-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width, opacity: pill.visible ? 1 : 0 }} />
          {links.map((link) => (
            <Link key={link.key} to={link.to} data-key={link.key} onPointerEnter={() => setHover(link.key)}
              className={(hover ?? activeKey) === link.key ? 'lit' : ''}
              aria-current={activeKey === link.key ? 'page' : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
        <a className="header-cta" href={contact.whatsapp} target="_blank" rel="noreferrer">
          <i />
          <span>Admissions open</span>
          <Icon name="arrowUpRight" size={16} />
        </a>
        <button type="button" className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
          aria-controls="mobile-nav" onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <div className="mobile-nav" id="mobile-nav">
        <nav aria-label="Mobile">
          {links.map((link, index) => (
            <Link key={link.key} to={link.to} style={{ transitionDelay: open ? `${index * 40 + 80}ms` : '0ms' }}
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
