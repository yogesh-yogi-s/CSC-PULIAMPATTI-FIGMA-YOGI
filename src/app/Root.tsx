import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Cursor } from '../components/Cursor';
import { Footer } from '../components/Footer';
import { Nav } from '../components/Nav';

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }
    let tries = 0;
    let frame = 0;
    const find = () => {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 30) frame = requestAnimationFrame(find);
    };
    find();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
  return null;
}

export function Root() {
  return (
    <>
      <ScrollManager />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <Nav />
      <Outlet />
      <Footer />
    </>
  );
}
