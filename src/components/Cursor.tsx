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

    const loop = () => {
      frame = 0;
      current.x += (target.x - current.x) * 0.2;
      current.y += (target.y - current.y) * 0.2;
      if (Math.abs(target.x - current.x) < 0.2 && Math.abs(target.y - current.y) < 0.2) {
        current.x = target.x;
        current.y = target.y;
      }
      if (ref.current) ref.current.style.transform = `translate3d(${current.x}px, ${current.y}px, 0)`;
      if ((current.x !== target.x || current.y !== target.y) && !document.hidden) {
        frame = requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const move = (event: PointerEvent) => {
      target.x = event.clientX;
      target.y = event.clientY;
      const el = (event.target as Element | null)?.closest?.('[data-cursor], a, button, input, select, [role="button"]');
      setHovering(!!el);
      setLabel(el?.getAttribute('data-cursor') ?? '');
      startLoop();
    };

    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (current.x !== target.x || current.y !== target.y) {
        startLoop();
      }
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(frame);
    };
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return (
    <div ref={ref} className={`cursor ${hovering ? 'is-hover' : ''} ${label ? 'has-label' : ''} ${pressed ? 'is-pressed' : ''}`} aria-hidden="true">
      <div className="cursor-inner">
        <span className="cursor-dot" />
        <span className="cursor-ring" />
        <span className="cursor-label">{label}</span>
      </div>
    </div>
  );
}
