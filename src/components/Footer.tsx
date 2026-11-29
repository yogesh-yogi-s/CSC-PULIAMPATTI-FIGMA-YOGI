import { Link } from 'react-router';
import { contact } from '../data/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-mark" aria-hidden="true">CSC</div>
      <div className="footer-grid">
        <div className="footer-brand">
          <img src="/logoCSC" alt="CSC Computer Education" width={88} height={52} />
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
