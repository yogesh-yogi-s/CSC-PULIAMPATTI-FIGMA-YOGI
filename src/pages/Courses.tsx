import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { courses, type CourseCategory } from '../data/courses';
import { categories, categoryOrder, hoursOf, whatsappFor } from '../data/site';
import { useSeo } from '../lib/seo';
import { Button } from '../components/Button';
import { Icon, categoryIcon } from '../components/Icon';
import { SlidingTabs } from '../components/SlidingTabs';
import type { StyleVars } from '../components/Motion';

type Sort = 'recommended' | 'duration';

export function Courses() {
  const [params, setParams] = useSearchParams();
  const rawCat = params.get('cat');
  const cat: CourseCategory | 'all' = rawCat && rawCat in categories ? (rawCat as CourseCategory) : 'all';
  const q = params.get('q') ?? '';
  const sort = (params.get('sort') === 'duration' ? params.get('sort') : 'recommended') as Sort;

  const catLabel = cat === 'all' ? 'Computer Courses' : `${categories[cat].label} Courses`;
  const catalogSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: 'Computer Courses at CSC Computer Education, Puliampatti',
          url: `${__CSC_SITE_URL__}/courses`,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: courses.map((course, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: `${__CSC_SITE_URL__}/courses/${course.id}`,
              name: `${course.code} — ${course.title}`,
            })),
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${__CSC_SITE_URL__}/` },
            { '@type': 'ListItem', position: 2, name: 'Courses', item: `${__CSC_SITE_URL__}/courses` },
          ],
        },
      ],
    }),
    [],
  );
  useSeo({
    title: `${catLabel} in Puliampatti | CSC Computer Education`,
    description: 'Browse 19 computer courses in Puliampatti at CSC Computer Education. Compare course outlines and durations for TallyPrime, Python, programming, office applications, data science and more.',
    path: '/courses',
    keywords: 'courses, CSC courses, Puliampatti, computer courses, HDCA, DCA, ADCA, CCA, DMO, Tally, TallyPrime, GST, Python, Java, Full Stack, AI, Data Science, Power BI, R, Cloud, Cybersecurity, CSC Puliampatti, Tally course Puliampatti, Python course Erode',
    schema: catalogSchema,
  });

  const update = (key: string, value: string, fallback: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (!value || value === fallback) next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const result = courses.filter((c) =>
      (cat === 'all' || c.category === cat) &&
      (!term || `${c.title} ${c.code} ${c.description}`.toLowerCase().includes(term)));
    if (sort === 'duration') result.sort((a, b) => hoursOf(a) - hoursOf(b));
    return result;
  }, [cat, q, sort]);

  const tabs = [
    { id: 'all' as const, label: `All ${courses.length}` },
    ...categoryOrder.map((id) => ({ id, label: `${categories[id].short} ${courses.filter((c) => c.category === id).length}`, color: categories[id].color })),
  ];

  return (
    <main className="page catalog">
      <header className="page-hero wrap">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link><span>/</span><span aria-current="page">Courses</span></nav>
        <div className="catalog-title">
          <h1>Computer <em>courses.</em></h1>
          <p>Looking for computer classes in Puliampatti? Compare 19 courses at CSC Computer Education, from office and accounting to programming, data and cybersecurity.</p>
        </div>
        <span className="catalog-count" aria-hidden="true">{String(list.length).padStart(2, '0')}</span>
      </header>

      <div className="toolbar wrap">
        <SlidingTabs label="Filter by discipline" items={tabs} active={cat} onChange={(id) => update('cat', id, 'all')} className="toolbar-tabs" />
        <div className="toolbar-right">
          <label className="search">
            <Icon name="search" size={18} />
            <input type="search" placeholder="Search Python, Tally, AI…" value={q} onChange={(e) => update('q', e.target.value, '')} aria-label="Search courses" />
            {q && <button type="button" aria-label="Clear search" onClick={() => update('q', '', '')}><Icon name="close" size={15} /></button>}
          </label>
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(e) => update('sort', e.target.value, 'recommended')}>
              <option value="recommended">Recommended</option>
              <option value="duration">Shortest first</option>
            </select>
            <Icon name="chevron" size={16} />
          </label>
        </div>
      </div>

      <section className="wrap" aria-live="polite">
        {list.length ? (
          <div className="course-grid" key={`${cat}-${q}-${sort}`}>
            {list.map((c, i) => {
              const meta = categories[c.category];
              return (
                <Link key={c.id} to={`/courses/${c.id}`} className="course-tile" data-cursor="View"
                  style={{ '--c': meta.color, '--ci': meta.ink, '--d': `${Math.min(i, 12) * 45}ms` } as StyleVars}>
                  <span className="tile-spine" />
                  <span className="tile-top">
                    <span className="tile-code">{c.code}</span>
                    <span className="tile-cat"><Icon name={categoryIcon[c.category]} size={15} />{meta.short}</span>
                  </span>
                  <h2>{c.title}</h2>
                  <p>{c.description}</p>
                  <span className="tile-meta">
                    <span><Icon name="clock" size={15} />{c.duration}</span>
                    <b><Icon name="arrow" size={17} /></b>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <h2>No courses match “{q}”.</h2>
            <p>Try a broader term, or tell us what you want to learn and we’ll point you to the right course.</p>
            <Button onClick={() => setParams({}, { replace: true })} variant="dark">Reset filters</Button>
          </div>
        )}
      </section>

      <section className="wrap catalog-help">
        <div>
          <h2>Not sure where to start?</h2>
          <p>Tell us your goal — we’ll recommend a course and book you a free 30-minute demo.</p>
        </div>
        <Button href={whatsappFor('Hi, can you help me choose a course at CSC Puliampatti?')}>Ask on WhatsApp <Icon name="arrowUpRight" size={18} /></Button>
      </section>
    </main>
  );
}
