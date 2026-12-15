import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Icon } from './Icon';

function TabVisual({ id }: { id: string }) {
  switch (id) {
    case 'all':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" fill="var(--gold)" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" stroke="currentColor" strokeWidth="1.9" />
        </svg>
      );
    case 'development':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.4 5.5l-2.8 13" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'office':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="4.5" y="3.5" width="15" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.9" />
          <rect x="7.5" y="6.8" width="9" height="3" rx="0.8" fill="var(--gold)" />
          <path d="M7.5 13h4m2.5 0h2.5M7.5 16.5h4m2.5 0h2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'data':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M5 19v-5M10.5 19v-8.5M16 19v-6.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M18.5 4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" fill="var(--gold)" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M7 18h10a4 4 0 0 0 .7-7.9A5.5 5.5 0 0 0 7 9a3.8 3.8 0 0 0 0 7.5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="2" fill="var(--gold)" />
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M12 3.5l7 2.8v5.2c0 4.5-3 7.9-7 9-4-1.1-7-4.5-7-9V6.3l7-2.8Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M9.2 12l2 2 3.8-4" stroke="var(--gold)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="4" fill="var(--gold)" />
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
  }
}

/** Tab row with animated symbol morph, floating capsule pill, and horizontal scroll slider. */
export function SlidingTabs<T extends string>({ items, active, onChange, label, className = '' }: {
  items: { id: T; label: string; color?: string }[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [pill, setPill] = useState({ left: 0, width: 0, height: 35 });
  const [hover, setHover] = useState<T | null>(null);
  const [scrollState, setScrollState] = useState({
    overflows: false,
    canLeft: false,
    canRight: false,
    offsetPx: 0,
    scaleX: 1,
  });

  const litId = hover ?? active;

  const measureScroll = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    const sw = el.scrollWidth;
    const cw = el.clientWidth;
    const sl = el.scrollLeft;
    const maxScroll = Math.max(0, sw - cw);
    const overflows = maxScroll > 4;
    const tw = track.current?.clientWidth || cw;
    const rawRatio = sw > 0 ? cw / sw : 1;
    const scaleX = overflows ? Math.min(1, Math.max(tw > 0 ? 28 / tw : 0.2, rawRatio)) : 1;
    const progress = maxScroll > 0 ? sl / maxScroll : 0;
    const offsetPx = overflows ? Math.max(0, tw * (1 - scaleX)) * progress : 0;

    setScrollState((prev) =>
      prev.overflows === overflows &&
      prev.canLeft === (sl > 4) &&
      prev.canRight === (sl < maxScroll - 4) &&
      Math.abs(prev.offsetPx - offsetPx) < 0.5 &&
      Math.abs(prev.scaleX - scaleX) < 0.002
        ? prev
        : { overflows, canLeft: sl > 4, canRight: sl < maxScroll - 4, offsetPx, scaleX }
    );
  }, []);

  useLayoutEffect(() => {
    let activeEffect = true;
    const measure = () => {
      if (!activeEffect) return;
      const el = wrap.current?.querySelector<HTMLElement>(`[data-id="${litId}"]`);
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, height: el.offsetHeight || 35 });
      measureScroll();
    };
    measure();
    window.addEventListener('resize', measure);
    const ro = wrap.current ? new ResizeObserver(measure) : null;
    if (wrap.current && ro) ro.observe(wrap.current);
    document.fonts?.ready.then(measure);
    return () => {
      activeEffect = false;
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [active, litId, items.length, measureScroll]);

  const nudge = (dir: -1 | 1) => {
    const el = wrap.current;
    if (!el) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const step = Math.max(140, Math.round(el.clientWidth * 0.55));
    el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  const scrubToClientX = (clientX: number) => {
    const el = wrap.current;
    const tr = track.current;
    if (!el || !tr) return;
    const rect = tr.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    el.scrollLeft = pct * Math.max(0, el.scrollWidth - el.clientWidth);
  };

  const onTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientX(e.clientX);
  };

  const onTrackPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragging.current) scrubToClientX(e.clientX);
  };

  const onTrackPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleSelect = (id: T, el: HTMLButtonElement) => {
    onChange(id);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <div className={`tabs-slider ${scrollState.overflows ? 'is-scrollable' : ''} ${className}`}>
      <div className="tabs-rail">
        {scrollState.overflows && (
          <button
            type="button"
            className="tabs-arrow is-prev"
            aria-label="Scroll categories left"
            disabled={!scrollState.canLeft}
            onClick={() => nudge(-1)}
          >
            <Icon name="chevron" size={14} />
          </button>
        )}
        <div
          ref={wrap}
          role="tablist"
          aria-label={label}
          className={`tabs${scrollState.canLeft ? ' has-left' : ''}${scrollState.canRight ? ' has-right' : ''}`}
          onScroll={measureScroll}
          onPointerLeave={() => setHover(null)}
        >
          <span className="tabs-pill">
            <i className="tabs-pill-cap" style={{ transform: `translate3d(${pill.left}px, 0, 0)` }} />
            <i
              className="tabs-pill-mid"
              style={{
                transform: `translate3d(${pill.left + pill.height / 2}px, 0, 0) scaleX(${Math.max(pill.width - pill.height, 0) / 100})`,
              }}
            />
            <i className="tabs-pill-cap" style={{ transform: `translate3d(${pill.left + pill.width - pill.height}px, 0, 0)` }} />
          </span>
          {items.map((item) => {
            const isActive = active === item.id;
            const isLit = litId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-id={item.id}
                aria-selected={isActive}
                aria-label={item.label}
                title={item.label}
                className={`${isActive ? 'is-active' : ''}${isLit ? ' lit' : ''}`}
                onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHover(item.id); }}
                onFocus={() => setHover(item.id)}
                onBlur={() => setHover(null)}
                onClick={(e) => handleSelect(item.id, e.currentTarget)}
              >
                <span className="tab-label">
                  {item.color && <i className="tab-dot" style={{ background: item.color }} />}
                  <span>{item.label}</span>
                </span>
                <span className="tab-visual" aria-hidden="true">
                  <TabVisual id={item.id} />
                </span>
              </button>
            );
          })}
        </div>
        {scrollState.overflows && (
          <button
            type="button"
            className="tabs-arrow is-next"
            aria-label="Scroll categories right"
            disabled={!scrollState.canRight}
            onClick={() => nudge(1)}
          >
            <Icon name="chevron" size={14} />
          </button>
        )}
      </div>
      {scrollState.overflows && (
        <div
          ref={track}
          className="tabs-scroll-track"
          aria-hidden="true"
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={onTrackPointerUp}
          onPointerCancel={onTrackPointerUp}
        >
          <i
            className="tabs-scroll-thumb"
            style={{ transform: `translate3d(${scrollState.offsetPx}px, 0, 0) scaleX(${scrollState.scaleX})` }}
          />
        </div>
      )}
    </div>
  );
}
