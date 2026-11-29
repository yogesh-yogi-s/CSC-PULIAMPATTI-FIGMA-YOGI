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
  const [pill, setPill] = useState({ left: 0, width: 0 });
  const [hover, setHover] = useState<T | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = wrap.current?.querySelector<HTMLElement>(`[data-id="${hover ?? active}"]`);
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active, hover, items.length]);

  return (
    <div ref={wrap} role="tablist" aria-label={label} className={`tabs ${className}`} onPointerLeave={() => setHover(null)}>
      <span className="tabs-pill" style={{ transform: `translateX(${pill.left}px)`, width: pill.width }} />
      {items.map((item) => (
        <button key={item.id} type="button" role="tab" data-id={item.id} aria-selected={active === item.id}
          className={active === item.id ? 'is-active' : ''} onPointerEnter={() => setHover(item.id)} onClick={() => onChange(item.id)}>
          {item.color && <i style={{ background: item.color }} />}
          {item.label}
        </button>
      ))}
    </div>
  );
}
