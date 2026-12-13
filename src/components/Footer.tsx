import { Link } from 'react-router';
import cscLogo from '../../logoCSC (1).webp';
import { contact } from '../data/site';
import { useIntro } from '../lib/intro';
import { FooterMark } from './FooterMark';

export function Footer() {
  const { introDone } = useIntro();
  return (
    <footer className="site-footer" inert={!introDone}>
      <FooterMark text="CSC" />
      <div className="footer-grid">
        <div className="footer-brand">
          <img src={cscLogo} alt="CSC Computer Education" width={380} height={204} loading="lazy" decoding="async" />
          <p>Practical computer education for ambitious learners in Puliampatti, since 1986.</p>
        </div>
        <div>
          <span>Explore</span>
          <Link to="/courses">All courses</Link>
          <Link to="/#lab">Lab tour</Link>
          <Link to="/#founder">Our founder</Link>
          <Link to="/#faq">FAQ</Link>
        </div>
        <div>
          <span>Visit</span>
          <a href={contact.map} target="_blank" rel="noreferrer">{contact.address}</a>
          <p>{contact.hours}</p>
        </div>
        <div>
          <span>Talk to us</span>
          <a href={contact.tel}>{contact.phone}</a>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
      <p className="footer-legal">© 2026 CSC Computer Education, Puliampatti · ISO 9001:2015 · Govt code 33411</p>
    </footer>
  );
}
