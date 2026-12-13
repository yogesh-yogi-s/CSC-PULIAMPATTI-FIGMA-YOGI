import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { useInView } from '../lib/hooks';

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }: {
  children: ReactNode; className?: string; delay?: number; as?: ElementType;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.12 });
  return (
    <Tag ref={ref} className={`reveal ${inView ? 'is-visible' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** Kinetic split-line mask typography: each line translates out of an overflow-hidden mask with exponential ease-out. */
export function SplitLines({ lines, className = '', as: Tag = 'div', id }: {
  lines: ReactNode[]; className?: string; as?: ElementType; id?: string;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.15 });
  return (
    <Tag ref={ref} id={id} className={`split-lines ${inView ? 'is-visible' : ''} ${className}`}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          <span className="line-inner" style={{ '--i': i } as CSSProperties}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Splits text into words that rise in one after another once visible. */
export function WordReveal({ text, className = '', emphasisFrom }: { text: string; className?: string; emphasisFrom?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>({ once: true, threshold: 0.3 });
  return (
    <span ref={ref} className={`word-reveal ${inView ? 'is-visible' : ''} ${className}`} aria-label={text}>
      {text.split(' ').map((word, index) => (
        <span aria-hidden="true" key={index} className={emphasisFrom !== undefined && index >= emphasisFrom ? 'em' : ''}
          style={{ '--i': index } as CSSProperties}>
          {word}{' '}
        </span>
      ))}
    </span>
  );
}

export function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [ref, inView] = useInView<HTMLSpanElement>({ once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / 1400, 1);
      setCount(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);
  return <span ref={ref}>{count}{suffix}</span>;
}

/** Curtain that sweeps away when its section enters the viewport. */
export function Curtain({ color = 'var(--paper)' }: { color?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: true, threshold: 0.05 });
  return (
    <div ref={ref} aria-hidden="true" className={`curtain ${inView ? 'is-open' : ''}`}>
      <span style={{ background: color }} />
      <span style={{ background: color }} />
    </div>
  );
}

/** Tilts its child toward the pointer. */
export function Tilt({ children, className = '', max = 8 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={`tilt ${className}`}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch' || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        ref.current.style.setProperty('--tx', `${x * max * 2}deg`);
        ref.current.style.setProperty('--ty', `${-y * max * 2}deg`);
        ref.current.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        ref.current.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      }}
      onPointerLeave={() => {
        ref.current?.style.setProperty('--tx', '0deg');
        ref.current?.style.setProperty('--ty', '0deg');
      }}>
      {children}
    </div>
  );
}

export type StyleVars = CSSProperties & Record<`--${string}`, string | number>;
