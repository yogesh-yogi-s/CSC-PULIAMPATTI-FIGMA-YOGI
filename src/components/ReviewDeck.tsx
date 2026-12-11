import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { courses } from '../data/courses';
import { categories, reviews, whatsappFor } from '../data/site';
import { useReducedMotion } from '../lib/hooks';
import { Button } from './Button';
import { Icon } from './Icon';

const count = reviews.length;
const pad = (n: number) => String(n).padStart(2, '0');
// eased catch-up per frame so the flow glides rather than snapping to the scroll position
const FOLLOW = 0.12;

function Stars({ rating }: { rating: number }) {
  return (
    <span className="review-stars" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" aria-hidden="true" className={i < rating ? 'is-on' : ''}>
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
        </svg>
      ))}
    </span>
  );
}

/** Places every card around the (fractional) active position `p`: centre card sharp, side cards angled, blurred and faded. */
function paintFlow(cards: (HTMLElement | null)[], p: number) {
  cards.forEach((card, i) => {
    if (!card) return;
    const o = i - p, d = Math.abs(o), s = Math.sign(o), a = Math.min(d, 1);
    const w = card.offsetWidth;
    const x = s * (a * w * 0.74 + Math.max(d - 1, 0) * w * 0.2);
    card.style.transform = `translate3d(${x}px, 0, ${-a * 180}px) rotateY(${-s * a * 42}deg) scale(${1 - a * 0.06})`;
    card.style.filter = `blur(${(a * 4 + Math.max(d - 1, 0) * 2).toFixed(2)}px) brightness(${1 - a * 0.18})`;
    card.style.opacity = `${Math.max(1 - Math.max(d - 0.4, 0) * 0.42, 0)}`;
    card.style.zIndex = `${100 - Math.round(d * 10)}`;
  });
}

/** 06 Student voices: a cover-flow of reviews that advances as the section scrolls past. */
export function ReviewDeck() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  // jump to a card: scroll to its point in the pinned section (or set it directly when motion is reduced)
  const goTo = useCallback((i: number) => {
    const idx = Math.min(Math.max(i, 0), count - 1);
    const section = sectionRef.current;
    if (reduced || !section) { setActive(idx); return; }
    const travel = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (travel * idx) / (count - 1) + 2, behavior: 'smooth' });
  }, [reduced]);

  useEffect(() => {
    if (reduced) { paintFlow(cardRefs.current, active); return; }
  }, [reduced, active]);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    if (!section) return;
    let target = 0, current = -1, frame = 0, last = -1;
    const readTarget = () => {
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-section.getBoundingClientRect().top / travel, 0), 1);
      target = progress * (count - 1);
    };
    const render = () => {
      frame = 0;
      current = current < 0 ? target : current + (target - current) * FOLLOW;
      if (Math.abs(target - current) < 0.001) current = target;
      paintFlow(cardRefs.current, current);
      const idx = Math.round(current);
      if (idx !== last) { last = idx; setActive(idx); }
      if (current !== target) frame = requestAnimationFrame(render);
    };
    const onScroll = () => { readTarget(); if (!frame) frame = requestAnimationFrame(render); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
  };

  return (
    <section ref={sectionRef} id="reviews" className={`reviews ${reduced ? 'is-static' : ''}`}
      style={{ '--cards': count } as CSSProperties} aria-labelledby="reviews-title">
      <div className="reviews-pin">
        <header className="reviews-head wrap">
          <div className="section-index light"><b>06</b><i /><span>Student voices</span></div>
          <h2 id="reviews-title">Heard in <em>the lab.</em></h2>
          <p>What learners tell us once the course is done — in their own words.</p>
        </header>

        <div className="reviews-flow" tabIndex={0} onKeyDown={onKey} role="group" aria-roledescription="carousel"
          aria-label="Student reviews. Use the arrow keys to move between reviews.">
          {reviews.map((r, i) => {
            const course = courses.find((c) => c.id === r.courseId)!;
            const cat = categories[course.category];
            const isActive = i === active;
            return (
              <article key={r.name} ref={(el) => { cardRefs.current[i] = el; }}
                className={`review-card ${isActive ? 'is-active' : ''}`}
                style={{ '--bg': cat.color, '--fg': cat.ink } as CSSProperties}
                aria-hidden={!isActive} onClick={() => !isActive && goTo(i)}>
                <div className="review-card-top">
                  <Stars rating={r.rating} />
                  <small>Illustrative review</small>
                </div>
                <span className="review-mark" aria-hidden="true">“</span>
                <blockquote>{r.text}</blockquote>
                <footer>
                  <span className="review-avatar" aria-hidden="true">{r.name[0]}</span>
                  <span className="review-who">
                    <b>{r.name}</b>
                    <Link to={`/courses/${course.id}`} tabIndex={isActive ? 0 : -1}>{course.code} · {course.title}</Link>
                    <small>Batch of {r.batch}</small>
                  </span>
                </footer>
              </article>
            );
          })}
        </div>

        <div className="reviews-controls wrap">
          <button type="button" aria-label="Previous review" onClick={() => goTo(active - 1)} disabled={active === 0}>
            <Icon name="arrow" size={18} className="flip" />
          </button>
          <span className="reviews-count" aria-live="polite"><b>{pad(active + 1)}</b> / {pad(count)}</span>
          <button type="button" aria-label="Next review" onClick={() => goTo(active + 1)} disabled={active === count - 1}>
            <Icon name="arrow" size={18} />
          </button>
          <Button href={whatsappFor('Hi, I studied at CSC Puliampatti and would like to share my review.')} variant="white" className="reviews-share">
            Share your story <Icon name="arrowUpRight" size={17} />
          </Button>
        </div>
      </div>
    </section>
  );
}
