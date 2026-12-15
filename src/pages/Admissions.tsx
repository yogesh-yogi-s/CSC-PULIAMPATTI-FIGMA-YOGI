import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { courses } from '../data/courses';
import { categories, categoryOrder, contact, whatsappFor } from '../data/site';
import { useSeo } from '../lib/seo';
import { Icon } from '../components/Icon';
import { BeginWord, YouAreHereWord } from '../components/HeadingSymbols';

const backgrounds = [
  'School student (Class 5–12)',
  'College student',
  'Graduate / Job seeker',
  'Working professional',
  'Business / Accounting',
];

function CoursesInlineCue() {
  return (
    <Link to="/courses" className="admit-course-cue">
      <span className="sr-only">Not yet clear? See the courses we offering</span>
      <span aria-hidden="true" className="admit-cue-text">
        Not yet clear? See the{' '}
        <span className="admit-cue-word">
          c
          <span className="admit-cue-sym">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="var(--blue)" strokeWidth="2.3" />
              <circle cx="10.5" cy="10.5" r="2.2" fill="var(--gold)" />
              <line x1="15.4" y1="15.4" x2="21" y2="21" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>
          urses
        </span>{' '}
        we’re offering
      </span>
      <Icon name="arrowUpRight" size={15} />
    </Link>
  );
}

export function Admissions() {
  const admitSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'ContactPage',
          name: 'Computer Course Admissions at CSC Computer Education, Puliampatti',
          url: `${__CSC_SITE_URL__}/admissions`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${__CSC_SITE_URL__}/` },
            { '@type': 'ListItem', position: 2, name: 'Admissions', item: `${__CSC_SITE_URL__}/admissions` },
          ],
        },
      ],
    }),
    [],
  );

  useSeo({
    title: 'Computer Course Admissions | CSC Puliampatti',
    description: 'Ask about admissions and a free 30-minute demo at CSC Computer Education, Puliampatti. Choose from 19 computer courses and contact the team on +91 90424 73352.',
    path: '/admissions',
    keywords: 'admission, enquiry, apply, demo, CSC, Puliampatti, CSC admission, computer admission, free demo, phone, contact, WhatsApp, CSC Puliampatti, Erode, 638459, 90424 73352, Sathyamangalam, Annur, CSC Puliampatti admission, join computer course',
    schema: admitSchema,
  });

  const firstCourse = courses.find((c) => c.category === categoryOrder[0]) ?? courses[0];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [background, setBackground] = useState(backgrounds[1]);
  const [preferredCourse, setPreferredCourse] = useState(firstCourse ? `${firstCourse.code} — ${firstCourse.title}` : '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.replace(/\D/g, '').length < 8) {
      setError('Please enter a valid phone / WhatsApp number.');
      return;
    }

    setError('');
    const lines = [
      'Hi CSC Computer Education (Puliampatti), I would like to apply for admission.',
      '',
      `Name: ${cleanName}`,
      `Phone: ${cleanPhone}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Background: ${background}`,
      `Preferred Course: ${preferredCourse}`,
      notes.trim() ? `Questions / Notes: ${notes.trim()}` : null,
    ].filter(Boolean);

    const url = whatsappFor(lines.join('\n'));
    setSubmittedUrl(url);

    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      window.location.href = url;
    }
  };

  return (
    <main className="page admit-page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span aria-current="page">Admissions</span>
        </nav>

        <div className="admit-grid">
          <section className="admit-story" aria-labelledby="admit-title">
            <div className="section-index">
              <b>01</b>
              <i />
              <span>Admissions open</span>
            </div>

            <h1 id="admit-title" className="admit-title">
              Where <YouAreHereWord />
              <br />
              <em><BeginWord /></em>
            </h1>

            <p className="admit-lead">
              Share your basic details and the skill track you are aiming for. We’ll send your enquiry straight to our Puliampatti admissions desk on WhatsApp.
            </p>

            <ol className="admit-steps">
              <li>
                <span className="admit-step-num">01</span>
                <div>
                  <b>Your basic details</b>
                  <p>Name, phone number, and where you are starting from.</p>
                </div>
              </li>
              <li>
                <span className="admit-step-num">02</span>
                <div>
                  <b>Choose your goal</b>
                  <p>Pick a preferred course — or explore all 19 tracks first.</p>
                </div>
              </li>
              <li>
                <span className="admit-step-num">03</span>
                <div>
                  <b>Continue on WhatsApp</b>
                  <p>Your filled details open directly in chat with our mentors.</p>
                </div>
              </li>
            </ol>

            <div className="admit-meta">
              <p><Icon name="pin" size={16} /><span>{contact.address}</span></p>
              <p><Icon name="clock" size={16} /><span>{contact.hours}</span></p>
            </div>
          </section>

          <section className="admit-card" aria-label="Admission enquiry form">
            <div className="admit-card-head">
              <span className="kicker">Application form</span>
              <h2>Tell us about yourself</h2>
            </div>

            <form className="admit-form" onSubmit={handleSubmit} noValidate>
              <label className="admit-field">
                <span>Full name <b>*</b></span>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Karthik R."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <div className="admit-row">
                <label className="admit-field">
                  <span>Phone / WhatsApp <b>*</b></span>
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="e.g. +91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </label>

                <label className="admit-field">
                  <span>Email (optional)</span>
                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
              </div>

              <label className="admit-field">
                <span>Current background</span>
                <div className="admit-select-wrap">
                  <select value={background} onChange={(e) => setBackground(e.target.value)}>
                    {backgrounds.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                  <Icon name="chevron" size={16} />
                </div>
              </label>

              <div className="admit-field">
                <label htmlFor="preferred-course">Preferred course <b>*</b></label>
                <div className="admit-select-wrap">
                  <select
                    id="preferred-course"
                    value={preferredCourse}
                    onChange={(e) => setPreferredCourse(e.target.value)}
                  >
                    {categoryOrder.map((catId) => (
                      <optgroup key={catId} label={categories[catId].label}>
                        {courses
                          .filter((c) => c.category === catId)
                          .map((c) => (
                            <option key={c.id} value={`${c.code} — ${c.title}`}>
                              {c.code} · {c.title} ({c.duration})
                            </option>
                          ))}
                      </optgroup>
                    ))}
                    <option value="Not sure yet — please recommend a course">
                      Not sure yet — help me choose a course
                    </option>
                  </select>
                  <Icon name="chevron" size={16} />
                </div>
                <CoursesInlineCue />
              </div>

              <label className="admit-field">
                <span>Questions or note (optional)</span>
                <textarea
                  rows={3}
                  placeholder="Any questions about courses or admissions…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </label>

              {error && <p className="admit-error" role="alert">{error}</p>}

              <button type="submit" className="btn btn-primary admit-submit">
                Submit &amp; open WhatsApp <Icon name="arrowUpRight" size={18} />
              </button>

              {submittedUrl && (
                <p className="admit-sent" role="status">
                  Details prepared for WhatsApp.{' '}
                  <a href={submittedUrl} target="_blank" rel="noreferrer">Open WhatsApp chat now</a>
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
