import { useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '../lib/hooks';

/** Desktop-only cursor ring that grows over interactive elements and labels 3D canvases. */
export function Cursor() {
  const fine = useMediaQuery('(pointer: fine)');
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!fine || reduced) return;
    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let frame = 0;
    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      const el = (event.target as Element | null)?.closest?.('[data-cursor], a, button, input, select, [role="button"]');
      setHovering(!!el);
      setLabel(el?.getAttribute('data-cursor') ?? '');
    };
    const loop = () => {
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;
      if (ref.current) ref.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      frame = requestAnimationFrame(loop);
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    frame = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      cancelAnimationFrame(frame);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return (
    <div ref={ref} className={`cursor ${hovering ? 'is-hover' : ''} ${label ? 'has-label' : ''} ${pressed ? 'is-pressed' : ''}`} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}
