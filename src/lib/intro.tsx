import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';

export const INTRO_STORAGE_KEY = 'csc_intro_played';

interface IntroContextValue {
  introDone: boolean;
  completeIntro: () => void;
}

const IntroContext = createContext<IntroContextValue>({
  introDone: true,
  completeIntro: () => {},
});

function readIntroPlayed(): boolean {
  try {
    return typeof window !== 'undefined' && window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeIntroPlayed(): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
}

function getInitialIntroDone(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  if (readIntroPlayed()) return true;
  if (window.location.pathname !== '/') return true;
  if (Boolean(window.location.hash)) return true;
  return false;
}

export function IntroProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [introDone, setIntroDone] = useState<boolean>(getInitialIntroDone);

  const completeIntro = useCallback(() => {
    writeIntroPlayed();
    setIntroDone((prev) => (prev ? prev : true));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) completeIntro();
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) completeIntro();
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [completeIntro]);

  useEffect(() => {
    if (!introDone && (location.pathname !== '/' || Boolean(location.hash))) {
      completeIntro();
    }
  }, [introDone, location.pathname, location.hash, completeIntro]);

  return (
    <IntroContext.Provider value={{ introDone, completeIntro }}>
      {children}
    </IntroContext.Provider>
  );
}

export function useIntro(): IntroContextValue {
  return useContext(IntroContext);
}
