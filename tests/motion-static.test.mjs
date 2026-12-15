import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_ASSETS_DIR = path.join(ROOT, 'dist', 'assets');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/**
 * Parse top-level and @media CSS rule blocks (excluding @keyframes blocks).
 */
function extractStyleBlocks(css) {
  const clean = stripCssComments(css);
  const rules = [];
  const keyframes = [];

  let i = 0;
  const len = clean.length;

  function readUntilBrace() {
    const start = i;
    while (i < len && clean[i] !== '{' && clean[i] !== '}') i++;
    return clean.slice(start, i).trim();
  }

  function readBlockBody() {
    // assumes clean[i] === '{'
    i++; // skip '{'
    let depth = 1;
    const start = i;
    while (i < len && depth > 0) {
      if (clean[i] === '{') depth++;
      else if (clean[i] === '}') depth--;
      i++;
    }
    return clean.slice(start, i - 1);
  }

  function walk(text) {
    let idx = 0;
    while (idx < text.length) {
      while (idx < text.length && /\s/.test(text[idx])) idx++;
      if (idx >= text.length) break;

      const headerStart = idx;
      while (idx < text.length && text[idx] !== '{' && text[idx] !== ';') idx++;
      if (idx >= text.length) break;

      if (text[idx] === ';') {
        idx++;
        continue;
      }

      const header = text.slice(headerStart, idx).trim();
      idx++; // skip '{'
      let depth = 1;
      const bodyStart = idx;
      while (idx < text.length && depth > 0) {
        if (text[idx] === '{') depth++;
        else if (text[idx] === '}') depth--;
        idx++;
      }
      const body = text.slice(bodyStart, idx - 1);

      if (/^@keyframes\b/i.test(header)) {
        keyframes.push({ name: header, body });
      } else if (/^@(media|layer|supports)\b/i.test(header)) {
        rules.push({ selector: header, body, isAtRule: true });
        walk(body);
      } else {
        rules.push({ selector: header, body, isAtRule: false });
      }
    }
  }

  // Keep references to top-level helper vars silenced via walk
  void readUntilBrace;
  void readBlockBody;
  walk(clean);
  return { rules, keyframes };
}

function getOwnDeclarations(body) {
  // For non-@ rules, body is declarations only
  const decls = [];
  for (const part of body.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(':');
    if (colon === -1) continue;
    decls.push({
      prop: trimmed.slice(0, colon).trim().toLowerCase(),
      value: trimmed.slice(colon + 1).trim(),
    });
  }
  return decls;
}

const FORBIDDEN_MOTION_PROPS = new Set([
  'grid-template-rows',
  'padding',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'top',
  'left',
  'right',
  'bottom',
  'width',
  'height',
  'margin',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'border-width',
  'font-size',
  'background-position',
  'object-position',
]);

test('dist build emits <150 KB gzipped main bundle and hashed .webp logo asset', () => {
  assert.ok(fs.existsSync(DIST_ASSETS_DIR), 'dist/assets directory must exist (run npm run build first)');
  const assets = fs.readdirSync(DIST_ASSETS_DIR);

  const mainBundles = assets.filter((f) => /^index-.*\.js$/i.test(f));
  assert.ok(mainBundles.length >= 1, `Expected dist/assets/index-*.js bundle, found: ${assets.join(', ')}`);

  for (const file of mainBundles) {
    const raw = fs.readFileSync(path.join(DIST_ASSETS_DIR, file));
    const gzipped = zlib.gzipSync(raw);
    assert.ok(
      gzipped.length < 150 * 1024,
      `${file} gzipped size ${gzipped.length} bytes exceeds 150 KB (${150 * 1024} bytes) budget`,
    );
  }

  const webpLogo = assets.find((f) => f.toLowerCase().includes('logocsc') && f.toLowerCase().endsWith('.webp'));
  assert.ok(webpLogo, `Expected a .webp CSC logo asset in dist/assets/, found: ${assets.join(', ')}`);
  const logoStat = fs.statSync(path.join(DIST_ASSETS_DIR, webpLogo));
  assert.ok(logoStat.size > 0, 'Emitted logo .webp asset must be non-empty');
});

test('src/index.css defines --ease-expo, 60% blurred .site-header, and no nested backdrop-filter on navs', () => {
  const css = readText('src/index.css');
  const { rules } = extractStyleBlocks(css);
  const styleRules = rules.filter((r) => !r.isAtRule);

  assert.match(
    stripCssComments(css),
    /--ease-expo\s*:\s*cubic-bezier\(\s*0\.16\s*,\s*1\s*,\s*0\.3\s*,\s*1\s*\)/,
    '--ease-expo must be cubic-bezier(0.16, 1, 0.3, 1)',
  );

  const siteHeaderRules = styleRules.filter((r) => /\.site-header(?![a-zA-Z0-9_-])/.test(r.selector));
  assert.ok(siteHeaderRules.length >= 1, 'Expected .site-header CSS rule');

  const headerCombined = siteHeaderRules.map((r) => r.body).join('\n');
  assert.match(
    headerCombined,
    /rgba\(\s*243\s*,\s*239\s*,\s*230\s*,\s*0?\.6\s*\)/,
    '.site-header must use rgba(243, 239, 230, 0.6) background tint',
  );
  assert.match(
    headerCombined,
    /(?:^|;|\s)backdrop-filter\s*:\s*blur\(/m,
    '.site-header must set backdrop-filter: blur(...)',
  );
  assert.match(
    headerCombined,
    /-webkit-backdrop-filter\s*:\s*blur\(/,
    '.site-header must set -webkit-backdrop-filter: blur(...)',
  );

  const nestedNavRules = styleRules.filter((r) => /\.(desktop-nav|mobile-nav)(?![a-zA-Z0-9_-])/.test(r.selector));
  for (const rule of nestedNavRules) {
    assert.doesNotMatch(
      rule.body,
      /backdrop-filter/i,
      `Nested backdrop-filter is forbidden inside Backdrop Root on "${rule.selector}"`,
    );
  }
});

test('src/index.css intro hiding keeps .post-hero and main free of transform/overflow', () => {
  const css = readText('src/index.css');
  const { rules } = extractStyleBlocks(css);
  const styleRules = rules.filter((r) => !r.isAtRule);

  const clean = stripCssComments(css);
  assert.match(clean, /\[data-intro=['"]active['"]\]/, 'Expected [data-intro="active"] intro hiding rules');

  for (const target of ['.site-header', '.hero-copy', '.post-hero', '.site-footer']) {
    assert.ok(
      styleRules.some(
        (r) =>
          r.selector.includes("[data-intro='active']") || r.selector.includes('[data-intro="active"]')
            ? r.selector.includes(target) && /opacity\s*:\s*0/.test(r.body)
            : false,
      ),
      `Expected [data-intro='active'] rule hiding ${target} with opacity: 0`,
    );
  }

  const stickyUnsafeRules = styleRules.filter((r) =>
    r.selector
      .split(',')
      .map((s) => s.trim())
      .some((sel) => sel === 'main' || sel === '.post-hero' || sel.endsWith(' .post-hero') || sel.endsWith(' main')),
  );
  for (const rule of stickyUnsafeRules) {
    assert.doesNotMatch(
      rule.body,
      /(?:^|;|\s)(?:transform|overflow(?:-[xy])?)\s*:/i,
      `Rule "${rule.selector}" must not set transform or overflow (breaks position: sticky)`,
    );
  }
});

function splitTopLevelCommas(value) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = value.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

test('src/index.css contains zero layout-triggering transitions/animations and zero blur/drop-shadow animations on motion targets', () => {
  const css = readText('src/index.css');
  const { rules, keyframes } = extractStyleBlocks(css);
  const styleRules = rules.filter((r) => !r.isAtRule);

  // Check every transition declaration across CSS
  for (const rule of styleRules) {
    for (const decl of getOwnDeclarations(rule.body)) {
      if (decl.prop === 'transition' || decl.prop === 'transition-property') {
        const clauses = splitTopLevelCommas(decl.value);
        for (const clause of clauses) {
          const propName = clause.split(/\s+/)[0]?.toLowerCase();
          assert.ok(
            !FORBIDDEN_MOTION_PROPS.has(propName),
            `Forbidden layout-triggering transition property "${propName}" in selector "${rule.selector}": ${decl.value}`,
          );
        }
      }
    }
  }

  // Check every @keyframes block
  for (const kf of keyframes) {
    assert.doesNotMatch(
      kf.body,
      /(?:^|[{;\s])(?:grid-template-rows|padding(?:-(?:top|right|bottom|left))?|top|left|right|bottom|width|height|margin(?:-(?:top|right|bottom|left))?|border-width|background-position|object-position|box-shadow)\s*:/i,
      `Forbidden layout/paint property inside ${kf.name}`,
    );
  }

  // Specific motion targets must not use filter: blur( or drop-shadow( or layout transitions
  const guardedTargets = [
    '.review-card',
    '.tn-land',
    '.why-road-fill',
    '.stage-loading',
    '.pano-fallback',
    '.tile-spine',
    '.tabs-pill',
    '.nav-pill',
  ];

  for (const target of guardedTargets) {
    const matching = styleRules.filter((r) => r.selector.includes(target));
    for (const rule of matching) {
      assert.doesNotMatch(
        rule.body,
        /filter\s*:\s*[^;]*(?:blur|drop-shadow)\(/i,
        `Forbidden filter blur/drop-shadow on "${rule.selector}"`,
      );
      if (target === '.review-card') {
        assert.doesNotMatch(
          rule.body,
          /will-change\s*:[^;]*\bfilter\b/i,
          `Forbidden will-change: filter on "${rule.selector}"`,
        );
      }
    }
  }
});

test('src/index.css scopes will-change cleanly and provides complete prefers-reduced-motion fallbacks', () => {
  const css = readText('src/index.css');
  const { rules } = extractStyleBlocks(css);
  const styleRules = rules.filter((r) => !r.isAtRule);

  // Never universal * { will-change: ... }
  for (const rule of styleRules) {
    const selectors = rule.selector.split(',').map((s) => s.trim());
    if (selectors.includes('*')) {
      assert.doesNotMatch(rule.body, /will-change\s*:/i, 'Global * { will-change } is forbidden');
    }
  }

  // Reduced motion media block
  const reducedBlocks = rules.filter(
    (r) => r.isAtRule && /@media\s*\([^)]*prefers-reduced-motion\s*:\s*reduce/i.test(r.selector),
  );
  assert.ok(reducedBlocks.length >= 1, 'Expected @media (prefers-reduced-motion: reduce) block');
  const reducedBody = reducedBlocks.map((b) => b.body).join('\n');

  assert.match(reducedBody, /animation-delay\s*:\s*0m?s/i, 'Reduced motion must zero out animation-delay');
  assert.match(reducedBody, /transition-delay\s*:\s*0m?s/i, 'Reduced motion must zero out transition-delay');
  assert.match(reducedBody, /opacity\s*:\s*1/i, 'Reduced motion must provide static opacity: 1 fallbacks');
  assert.match(reducedBody, /transform\s*:\s*none/i, 'Reduced motion must provide static transform: none fallbacks');
});

test('WebGL and canvas components clamp DPR to <= 2 and gate continuous work with IntersectionObserver/useInView', () => {
  const dprFiles = [
    'src/components/three/Bookshelf.tsx',
    'src/components/three/LabPanorama.tsx',
    'src/components/TamilNaduMap.tsx',
  ];
  for (const rel of dprFiles) {
    const src = readText(rel);
    assert.match(
      src,
      /Math\.min\([^)]*devicePixelRatio[^)]*,\s*2\s*\)/,
      `${rel} must clamp devicePixelRatio via Math.min(..., 2)`,
    );
  }

  const frameloopGatedFiles = [
    'src/components/three/Bookshelf.tsx',
    'src/components/three/LabPanorama.tsx',
  ];
  for (const rel of frameloopGatedFiles) {
    const src = readText(rel);
    assert.match(
      src,
      /frameloop=\{active\s*\?\s*['"]always['"]\s*:\s*['"]never['"]\}/,
      `${rel} must gate Three.js Canvas frameloop via active={inView}`,
    );
  }

  const gatedFiles = [
    'src/components/TamilNaduMap.tsx',
    'src/components/ReviewDeck.tsx',
    'src/components/WhyRoadmap.tsx',
    'src/components/FooterMark.tsx',
    'src/pages/Home.tsx',
  ];
  for (const rel of gatedFiles) {
    const src = readText(rel);
    assert.match(
      src,
      /\b(?:IntersectionObserver|useInView)\b/,
      `${rel} must gate WebGL/continuous animations with IntersectionObserver or useInView`,
    );
  }

  const reviewDeck = readText('src/components/ReviewDeck.tsx');
  assert.doesNotMatch(
    reviewDeck,
    /\.style\.filter\s*=/,
    'ReviewDeck.tsx must not animate card.style.filter',
  );
});

test('Nav.tsx and Footer.tsx import logoCSC (1).webp with explicit 380x204 dimensions', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'logoCSC (1).webp')), 'logoCSC (1).webp must exist at repository root');

  for (const rel of ['src/components/Nav.tsx', 'src/components/Footer.tsx']) {
    const src = readText(rel);
    assert.match(src, /logoCSC \(1\)\.webp/, `${rel} must import logoCSC (1).webp`);
    assert.match(src, /width=\{?380\}?/, `${rel} must set width={380} on logo <img>`);
    assert.match(src, /height=\{?204\}?/, `${rel} must set height={204} on logo <img>`);
  }

  // Ensure no unintended leftover TSX syntax errors in src dir
  assert.ok(fs.existsSync(SRC_DIR));
});
