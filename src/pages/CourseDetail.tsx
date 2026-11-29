import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { courses } from '../data/courses';
import { categories, contact, formatFee, whatsappFor } from '../data/site';
import { useTitle } from '../lib/hooks';
import { Button } from '../components/Button';
import { Icon, categoryIcon } from '../components/Icon';
import { Reveal, type StyleVars } from '../components/Motion';
import { NotFound } from './NotFound';

export function CourseDetail() {
  const { id } = useParams();
  const course = courses.find((c) => c.id === id);
  useTitle(course ? `${course.title} · CSC Puliampatti` : 'Course not found · CSC Puliampatti');
  const [open, setOpen] = useState(0);

  if (!course) return <NotFound message="We couldn’t find that course." />;

  const meta = categories[course.category];
  const related = [
    ...courses.filter((c) => c.category === course.category && c.id !== course.id),
    ...courses.filter((c) => c.category !== course.category),
  ].slice(0, 3);
  const enquiry = whatsappFor(`Hi, I’d like details about ${course.title} (${course.code}).`);

  return (
    <main className="page detail" key={course.id} style={{ '--c': meta.color, '--ci': meta.ink } as StyleVars}>
      <header className="detail-hero wrap">
        <span className="detail-code" aria-hidden="true">{course.code}</span>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span>/</span><Link to="/courses">Courses</Link><span>/</span><span aria-current="page">{course.code}</span>
        </nav>
        <Link to={`/courses?cat=${course.category}`} className="chip detail-chip"><Icon name={categoryIcon[course.category]} size={15} />{meta.label}</Link>
        <h1>{course.title}</h1>
        <p className="detail-lead">{course.description}</p>
        <dl className="facts">
          <div><dt>Duration</dt><dd>{course.duration}</dd></div>
          <div><dt>Course fee</dt><dd>{formatFee(course)}</dd></div>
          <div><dt>Who it’s for</dt><dd>{course.audience}</dd></div>
          <div><dt>Prerequisites</dt><dd>{course.prerequisites}</dd></div>
        </dl>
      </header>

      <div className="wrap detail-body">
        <article className="detail-main">
          <Reveal as="section" className="detail-block">
            <h2><span>01</span>Objective</h2>
            <p>{course.objective}</p>
            {course.overview && <p className="muted">{course.overview}</p>}
          </Reveal>
          <Reveal as="section" className="detail-block">
            <h2><span>02</span>You’ll be ready for</h2>
            <ul className="outcomes">{course.outcomeHighlights.map((o) => <li key={o}><Icon name="check" size={16} />{o}</li>)}</ul>
          </Reveal>
          <Reveal as="section" className="detail-block">
            <h2><span>03</span>Syllabus <small>{course.sections.length} modules</small></h2>
            <div className="accordion syllabus">
              {course.sections.map((s, i) => (
                <div key={s.title} className={`acc-item ${open === i ? 'is-open' : ''}`}>
                  <button type="button" aria-expanded={open === i} aria-controls={`mod-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                    <span>{String(i + 1).padStart(2, '0')}</span><b>{s.title}</b><i aria-hidden="true" />
                  </button>
                  <div className="acc-panel" id={`mod-${i}`}><div><ul>{s.topics.map((t) => <li key={t}>{t}</li>)}</ul></div></div>
                </div>
              ))}
            </div>
          </Reveal>
          {course.projects.length > 0 && (
            <Reveal as="section" className="detail-block">
              <h2><span>04</span>Projects</h2>
              <ol className="projects">{course.projects.map((p) => <li key={p}>{p}</li>)}</ol>
            </Reveal>
          )}
        </article>

        <aside className="enquire">
          <div className="enquire-card">
            <span className="enquire-code">{course.code}</span>
            <b className="enquire-fee">{formatFee(course)}</b>
            <span className="enquire-dur"><Icon name="clock" size={15} />{course.duration} · ISO 9001:2015 certificate</span>
            <Button href={enquiry}>Enquire on WhatsApp <Icon name="arrowUpRight" size={18} /></Button>
            <a className="enquire-phone" href={contact.tel}><Icon name="phone" size={16} />{contact.phone}</a>
            <p>Ask for a free 30-minute demo before you enrol.</p>
          </div>
        </aside>
      </div>

      <section className="wrap related">
        <div className="related-head">
          <h2>Keep <em>exploring.</em></h2>
          <Link to="/courses" className="link-arrow">All courses <Icon name="arrow" size={17} /></Link>
        </div>
        <div className="course-grid">
          {related.map((c, i) => {
            const m = categories[c.category];
            return (
              <Link key={c.id} to={`/courses/${c.id}`} className="course-tile" style={{ '--c': m.color, '--ci': m.ink, '--d': `${i * 60}ms` } as StyleVars}>
                <span className="tile-spine" />
                <span className="tile-top"><span className="tile-code">{c.code}</span><span className="tile-cat"><Icon name={categoryIcon[c.category]} size={15} />{m.short}</span></span>
                <h2>{c.title}</h2>
                <span className="tile-meta"><span><Icon name="clock" size={15} />{c.duration}</span><span>{formatFee(c)}</span><b><Icon name="arrow" size={17} /></b></span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
