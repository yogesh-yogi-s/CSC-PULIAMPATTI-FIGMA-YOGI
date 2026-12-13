import { useId, type CSSProperties } from 'react';
import { useInView } from '../lib/hooks';

interface GlyphData {
  adv: number;
  d: string;
}

// Exact vector outlines extracted from public/fonts/manrope-800.woff (unitsPerEm = 2000).
const GLYPHS: Record<string, GlyphData> = {
  C: {
    adv: 1492,
    d: 'M758,30Q542,30 385.5,-64Q229,-158 144.5,-327Q60,-496 60,-720Q60,-944 144.5,-1113Q229,-1282 385.5,-1376Q542,-1470 758,-1470Q1006,-1470 1174.5,-1347Q1343,-1224 1412,-1014L1138,-938Q1098,-1069 1003,-1141.5Q908,-1214 758,-1214Q621,-1214 529.5,-1153Q438,-1092 392,-981Q346,-870 346,-720Q346,-570 392,-459Q438,-348 529.5,-287Q621,-226 758,-226Q908,-226 1003,-299Q1098,-372 1138,-502L1412,-426Q1343,-216 1174.5,-93Q1006,30 758,30Z',
  },
  S: {
    adv: 1342,
    d: 'M684,30Q524,30 395.5,-26.5Q267,-83 184.5,-188.5Q102,-294 80,-440L364,-482Q394,-358 488,-291Q582,-224 702,-224Q769,-224 832,-245Q895,-266 935.5,-307Q976,-348 976,-408Q976,-430 969.5,-450.5Q963,-471 948,-489Q933,-507 905.5,-523Q878,-539 836,-552L462,-662Q420,-674 364.5,-696Q309,-718 257,-759Q205,-800 170.5,-867.5Q136,-935 136,-1038Q136,-1183 209,-1279Q282,-1375 404,-1422Q526,-1469 674,-1468Q823,-1466 940,-1417Q1057,-1368 1136,-1274.5Q1215,-1181 1250,-1046L956,-996Q940,-1066 897,-1114Q854,-1162 794.5,-1187Q735,-1212 670,-1214Q606,-1216 549.5,-1196.5Q493,-1177 457.5,-1140Q422,-1103 422,-1052Q422,-1005 451,-975.5Q480,-946 524,-928Q568,-910 614,-898L864,-830Q920,-815 988,-790.5Q1056,-766 1118.5,-722.5Q1181,-679 1221.5,-608Q1262,-537 1262,-428Q1262,-312 1213.5,-225.5Q1165,-139 1083,-82.5Q1001,-26 897.5,2Q794,30 684,30Z',
  },
};

const TRACKING = -100; // -0.05em at 2000 UPM

/** Outlined SVG wordmark with an animated neon pulse flowing along each character's edge. */
export function FooterMark({ text = 'CSC' }: { text?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0 });
  const uid = useId().replace(/:/g, '');
  const gradId = `footer-neon-grad-${uid}`;
  const glowId = `footer-neon-glow-${uid}`;

  let cursorX = 0;
  const chars = Array.from(text).map((ch, idx) => {
    const glyph = GLYPHS[ch.toUpperCase()];
    const x = cursorX;
    cursorX += (glyph?.adv ?? 1250) + TRACKING;
    return { ch, idx, x, glyph };
  });

  const totalWidth = Math.max(cursorX - TRACKING, 1400);
  const padX = 120;
  const viewBox = `${-padX} -1590 ${totalWidth + padX * 2} 1740`;

  return (
    <div ref={ref} className={`footer-mark ${inView ? 'is-live' : ''}`} aria-hidden="true">
      <svg className="footer-mark-svg" viewBox={viewBox} focusable="false">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2254f4" />
            <stop offset="26%" stopColor="#6489ff" />
            <stop offset="46%" stopColor="#9fb4ff" />
            <stop offset="58%" stopColor="#f4d58d" />
            <stop offset="74%" stopColor="#f2b441" />
            <stop offset="90%" stopColor="#6489ff" />
            <stop offset="100%" stopColor="#2254f4" />
          </linearGradient>
          <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="26" result="blurOuter" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blurInner" />
            <feMerge>
              <feMergeNode in="blurOuter" />
              <feMergeNode in="blurInner" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {chars.map(({ ch, idx, x, glyph }) => {
          const style = { '--char-i': idx } as CSSProperties;
          if (!glyph) {
            return (
              <g key={`${ch}-${idx}`} className="footer-char" transform={`translate(${x} 0)`} style={style}>
                <text className="footer-char-fallback" x="0" y="0">{ch}</text>
              </g>
            );
          }
          return (
            <g key={`${ch}-${idx}`} className="footer-char" transform={`translate(${x} 0)`} style={style}>
              <path className="footer-char-base" d={glyph.d} pathLength={1000} />
              <path className="footer-char-glow" d={glyph.d} pathLength={1000} stroke={`url(#${gradId})`} filter={`url(#${glowId})`} />
              <path className="footer-char-beam" d={glyph.d} pathLength={1000} stroke={`url(#${gradId})`} />
              <path className="footer-char-core" d={glyph.d} pathLength={1000} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
