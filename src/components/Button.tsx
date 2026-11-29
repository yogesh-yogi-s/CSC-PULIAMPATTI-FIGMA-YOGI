import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router';

type Props = {
  children: ReactNode;
  to?: string;
  href?: string;
  variant?: 'primary' | 'ghost' | 'white' | 'dark';
  className?: string;
  onClick?: () => void;
  cursor?: string;
};

/** Pill button with a magnetic pull toward the pointer and a click ripple. */
export function Button({ children, to, href, variant = 'primary', className = '', onClick, cursor }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

  const move = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    ref.current.style.transform = `translate(${x * 0.18}px, ${y * 0.28}px)`;
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = '';
  };
  const down = (event: PointerEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ripple = { id: Date.now(), x: event.clientX - rect.left, y: event.clientY - rect.top };
    setRipples((current) => [...current, ripple]);
    window.setTimeout(() => setRipples((current) => current.filter((r) => r.id !== ripple.id)), 650);
  };

  const inner = (
    <span ref={ref} className={`btn btn-${variant} ${className}`}>
      {children}
      {ripples.map((r) => <span key={r.id} className="ripple" style={{ left: r.x, top: r.y }} />)}
    </span>
  );
  const shared = { className: 'btn-hit', onPointerMove: move, onPointerLeave: leave, onPointerDown: down, 'data-cursor': cursor };

  if (to) return <Link to={to} {...shared} onClick={onClick}>{inner}</Link>;
  if (href) {
    const external = href.startsWith('http');
    return <a href={href} {...shared} onClick={onClick} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>{inner}</a>;
  }
  return <button type="button" {...shared} onClick={onClick}>{inner}</button>;
}
