import { useLayoutEffect, useRef, useState } from 'react';

/** Tab row with an animated pill that follows the active (or hovered) tab. */
export function SlidingTabs<T extends string>({ items, active, onChange, label, className = '' }: {
  items: { id: T; label: string; color?: string }[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ left: 0, width: 0, height: 35 });
  const [hover, setHover] = useState<T | null>(null);

  useLayoutEffect(() => {
    let activeEffect = true;
    const measure = () => {
      if (!activeEffect) return;
      const el = wrap.current?.querySelector<HTMLElement>(`[data-id="${hover ?? active}"]`);
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, height: el.offsetHeight || 35 });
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
  }, [active, hover, items.length]);

  return (
    <div ref={wrap} role="tablist" aria-label={label} className={`tabs ${className}`} onPointerLeave={() => setHover(null)}>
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
      {items.map((item) => (
        <button key={item.id} type="button" role="tab" data-id={item.id} aria-selected={active === item.id}
          className={active === item.id ? 'is-active' : ''}
          onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHover(item.id); }}
          onClick={() => onChange(item.id)}>
          {item.color && <i style={{ background: item.color }} />}
          {item.label}
        </button>
      ))}
    </div>
  );
}
