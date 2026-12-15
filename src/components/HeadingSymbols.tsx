import type { ReactNode } from 'react';
import { useInView } from '../lib/hooks';

function SymbolWord({ text, children }: { text: string; children: ReactNode }) {
  const [ref, inView] = useInView<HTMLSpanElement>({ threshold: 0 });
  return (
    <span ref={ref} className={`h-word${inView ? ' is-sym-live' : ''}`}>
      <span className="sr-only">{text}</span>
      <span className="h-word-vis" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

/** Leaning book spines replacing "l" in italic "shelf." */
export function ShelfWord() {
  return (
    <SymbolWord text="shelf.">
      she
      <span className="h-sym h-sym-shelf">
        <svg viewBox="0 0 64 100" overflow="visible" aria-hidden="true">
          <rect className="sym-book-1" x="10" y="10" width="12" height="76" rx="2.5" />
          <rect className="sym-book-2" x="26" y="34" width="11" height="52" rx="2" />
          <rect className="sym-book-3" x="41" y="40" width="11" height="46" rx="2" />
          <line className="sym-shelf-bar" x1="6" y1="90" x2="58" y2="90" />
        </svg>
      </span>
      f.
    </SymbolWord>
  );
}

/** Stacked building blocks forming "i" in italic "built." */
export function BuiltWord() {
  return (
    <SymbolWord text="built.">
      bu
      <span className="h-sym h-sym-built">
        <svg viewBox="0 0 46 100" overflow="visible" aria-hidden="true">
          <rect className="sym-block-base" x="11" y="42" width="22" height="46" rx="3" />
          <rect className="sym-block-mid" x="11" y="42" width="22" height="16" rx="2" />
          <polygon className="sym-block-top" points="22,12 36,21 22,30 8,21" />
        </svg>
      </span>
      lt.
    </SymbolWord>
  );
}

/** Compass dial replacing "o" in italic "one" ("one clear path."). */
export function PathOneWord() {
  return (
    <SymbolWord text="one">
      <span className="h-sym h-sym-compass">
        <svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
          <circle className="sym-compass-ring" cx="50" cy="50" r="35" />
          <g className="sym-compass-needle">
            <polygon className="sym-needle-n" points="50,21 58,50 42,50" />
            <polygon className="sym-needle-s" points="50,79 58,50 42,50" />
          </g>
          <circle className="sym-compass-pivot" cx="50" cy="50" r="6" />
        </svg>
      </span>
      ne
    </SymbolWord>
  );
}

/** Voice-wave crossbar inside "H" of "Heard". */
export function HeardWord() {
  return (
    <SymbolWord text="Heard">
      <span className="h-sym h-sym-heard">
        <svg viewBox="0 0 88 100" overflow="visible" aria-hidden="true">
          <line className="sym-h-pillar" x1="17" y1="14" x2="17" y2="88" />
          <line className="sym-h-pillar" x1="71" y1="14" x2="71" y2="88" />
          <line className="sym-wave sym-wave-1" x1="32" y1="41" x2="32" y2="61" />
          <line className="sym-wave sym-wave-2" x1="44" y1="30" x2="44" y2="72" />
          <line className="sym-wave sym-wave-3" x1="56" y1="41" x2="56" y2="61" />
        </svg>
      </span>
      eard
    </SymbolWord>
  );
}

/** Starting pennant flag forming "i" in italic "begin." */
export function BeginWord() {
  return (
    <SymbolWord text="begin.">
      beg
      <span className="h-sym h-sym-begin">
        <svg viewBox="0 0 58 100" overflow="visible" aria-hidden="true">
          <line className="sym-flag-mast" x1="19" y1="16" x2="19" y2="88" />
          <path className="sym-flag-cloth" d="M22 18 L54 27 L22 39 Z" />
          <circle className="sym-flag-dot" cx="19" cy="88" r="5" />
        </svg>
      </span>
      n.
    </SymbolWord>
  );
}

/** "You are here" beacon replacing "o" in "you" on the CTA banner. */
export function YouAreHereWord() {
  return (
    <SymbolWord text="you">
      y
      <span className="h-sym h-sym-beacon">
        <svg viewBox="0 0 100 100" overflow="visible" aria-hidden="true">
          <circle className="sym-beacon-pulse" cx="50" cy="50" r="32" />
          <circle className="sym-beacon-ring" cx="50" cy="50" r="34" />
          <circle className="sym-beacon-dot" cx="50" cy="50" r="13" />
        </svg>
      </span>
      u
    </SymbolWord>
  );
}

/** Map location pin forming "i" in "Visit". */
export function VisitWord() {
  return (
    <SymbolWord text="Visit">
      V
      <span className="h-sym h-sym-visit">
        <svg viewBox="0 0 52 100" overflow="visible" aria-hidden="true">
          <line className="sym-visit-stem" x1="26" y1="53" x2="26" y2="88" />
          <g className="sym-visit-pin">
            <path className="sym-pin-body" d="M26 8 C16.5 8 10 14.5 10 23.5 C10 34 26 46 26 46 C26 46 42 34 42 23.5 C42 14.5 35.5 8 26 8 Z" />
            <circle className="sym-pin-core" cx="26" cy="23.5" r="5.5" />
          </g>
        </svg>
      </span>
      sit
    </SymbolWord>
  );
}
