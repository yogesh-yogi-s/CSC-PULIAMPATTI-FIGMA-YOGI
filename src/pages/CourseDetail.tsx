import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { courses } from '../data/courses';
import { categories, contact, whatsappFor } from '../data/site';
import { useSeo } from '../lib/seo';
import { Button } from '../components/Button';
import { Icon, categoryIcon } from '../components/Icon';
import { Reveal, type StyleVars } from '../components/Motion';
import { NotFound } from './NotFound';

export function CourseDetail() {
  const { id } = useParams();
  const course = courses.find((c) => c.id === id);
  const [open, setOpen] = useState(0);

  const courseSchema = useMemo(() => {
    if (!course) return undefined;
    const hours = parseInt(course.duration, 10);
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Course',
          name: course.title,
          courseCode: course.code,
          description: course.description,
          url: `${__CSC_SITE_URL__}/courses/${course.id}`,
          ...(hours > 0 ? { timeRequired: `PT${hours}H` } : {}),
          educationalCredentialAwarded: 'ISO 9001:2015 Certificate (Govt code 33411)',
          teaches: course.outcomeHighlights,
          provider: {
            '@type': 'EducationalOrganization',
            name: 'CSC Computer Education — Puliampatti',
            telephone: contact.phone,
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Bala Gokulam Complex, 170 Sathy Main Rd',
              addressLocality: 'Punjai Puliampatti',
              addressRegion: 'Tamil Nadu',
              postalCode: '638459',
              addressCountry: 'IN',
            },
          },
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'onsite',
            inLanguage: ['en', 'ta'],
            location: {
              '@type': 'Place',
              name: 'CSC Computer Education Centre, Puliampatti',
              address: contact.address,
            },
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${__CSC_SITE_URL__}/` },
            { '@type': 'ListItem', position: 2, name: 'Courses', item: `${__CSC_SITE_URL__}/courses` },
            { '@type': 'ListItem', position: 3, name: course.code, item: `${__CSC_SITE_URL__}/courses/${course.id}` },
          ],
        },
      ],
    };
  }, [course]);

  useSeo(
    course
      ? {
          title: `${course.title} (${course.code}) in Puliampatti · CSC Computer Education`,
          description: `Study ${course.title} (${course.code}) at CSC Computer Education in Puliampatti. ${course.description}`,
          path: `/courses/${course.id}`,
          keywords: `${course.code}, ${course.title}, CSC, Puliampatti, Erode, ${course.code} course, CSC ${course.code}, ${course.code} Puliampatti, computer course, ${course.outcomeHighlights.join(', ')}, ${categories[course.category].short}, Sathyamangalam, Annur, CSC Computer Education, ${course.title} in Puliampatti`,
          schema: courseSchema,
        }
      : {
          title: 'Course not found · CSC Puliampatti',
          description: 'Explore 19 computer courses at CSC Computer Education, Puliampatti.',
          path: `/courses/${id ?? ''}`,
          robots: 'noindex, nofollow',
        },
  );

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
          <div><dt>Certificate</dt><dd>ISO 9001:2015</dd></div>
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
            <b className="enquire-headline">{course.duration}</b>
            <span className="enquire-dur"><Icon name="check" size={15} />ISO 9001:2015 certificate · Free demo class</span>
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
                <span className="tile-meta"><span><Icon name="clock" size={15} />{c.duration}</span><b><Icon name="arrow" size={17} /></b></span>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
