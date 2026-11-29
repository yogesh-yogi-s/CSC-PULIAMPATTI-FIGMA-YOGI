# CSC v3: GitHub repo, premium dark theme, readable hero, neon footer, scroll motion, sticky credentials

## 0. GitHub (do first, before any edits)
- The authenticated `gh` account is `yogesh-yogi-s`. GitHub doesn't allow spaces in repository names, so the repo will be **public** `yogesh-yogi-s/CSC-PULIAMPATTI-FIGMA-YOGI`.
- Steps:
  1. Run `git status`. The tree should be clean at commit `1bcaa85`. If anything is uncommitted, leave it alone; only the commits get pushed.
  2. Create and push in one step:
     `gh repo create CSC-PULIAMPATTI-FIGMA-YOGI --public --source=. --remote=github --push --description "CSC Computer Education, Puliampatti — interactive React + R3F site (Figma Make)"`
  3. Confirm with `gh repo view yogesh-yogi-s/CSC-PULIAMPATTI-FIGMA-YOGI --json url` and `git ls-remote github`.
- Push full history, including binaries (images and fonts).
- Don't rewrite or force-push anything.
- After the v3 work is done and committed, `git push github main` so the repo matches. Report the URL.

## 1. Theme system: premium dark (default) + light toggle
- **New `src/theme/ThemeProvider.tsx`**
  - Context `{ theme: 'dark' | 'light', toggle(origin?: {x, y}) }`.
  - Default is `'dark'`. Persist the choice to `localStorage['csc-theme']`.
  - Apply the theme by setting `document.documentElement.dataset.theme` and `style.colorScheme`.
  - In `main.tsx`, set `data-theme` from storage before `createRoot`, so there's no flash for dark users.
- **Toggle animation:** use `document.startViewTransition` for a circular reveal from the toggle's position (CSS `::view-transition-new(root)` clip-path circle). Fall back to an instant switch when the API is missing or reduced motion is on.
- **New `src/components/ThemeToggle.tsx`**
  - Round 44px button in the header, between the CTA and the burger, and visible on mobile.
  - Sun and moon SVG morph: the moon's mask circle slides, and the sun's rays scale and rotate.
  - `aria-label` reads "Switch to light/dark theme"; `aria-pressed` is set.
  - Repeat the toggle as a row inside the mobile drawer.
- **CSS token refactor (`index.css`)**
  - Replace hard-coded colors with semantic tokens: `--bg`, `--bg-2`, `--surface`, `--surface-2`, `--text`, `--text-muted`, `--line`, `--accent` (cobalt), `--accent-2` (gold), `--accent-text`, `--inverse-bg`, `--inverse-text`, `--inverse-muted`, `--glow`, `--header-bg`, `--grain-blend`, `--shelf-wall-a/b`.
  - Every existing rule that uses `--paper`, `--ink`, `#fff`, `rgba(20,22,27,…)` or `rgba(255,255,255,…)` for surfaces or text moves to these tokens.
  - Brand fills stay fixed: category colors, the CTA blue panel, and the gold badge.
  - **Dark theme values:**
    - `--bg #0a0b0f`, `--bg-2 #101219`, `--surface #151821`, `--surface-2 #1b1f2a`
    - `--text #ece8df`, `--text-muted #9a968e` (≥4.5:1 on `--bg`), `--line rgba(236,232,223,.10)`
    - `--accent #5b84ff` (brighter cobalt for contrast), `--accent-2 #f2b441`
    - Inverse sections (founder, lab) use `#05060a` with a faint cobalt radial glow, so the rhythm alternates.
    - The grain uses `mix-blend-mode: overlay` at opacity .06.
    - The header uses `rgba(10,11,15,.72)` with blur.
    - Ambient: a large blurred cobalt radial behind the hero scene and a soft vignette.
  - **Light theme** keeps the current paper palette mapped onto the same tokens.
  - Smooth theme change on non-view-transition browsers: `transition: background-color .4s, color .4s, border-color .4s` on the main surfaces only, not `*`.

## 2. Hero readability fix (based on the screenshot)
**Problems:**
- The blue italic "mastery." sits on the blue `</>` tile and the dark monitor.
- The outlined "Digital" is lost over the 3D scene.
- The "LOOK" cursor bubble covers the text.
- The trust line is clipped on short viewports (1024×640).

**Fixes:**
1. **Scene placement (`HeroScene.tsx`).** On wide viewports, move the group further right (`x = viewport.width * 0.27`) and scale it to `min(0.95, width / 10.5)`. Relocate the floating tiles to the right of and above the monitor (none at negative x within the text column). Tablet and mobile keep the centered, lower layout, pushed a bit lower (`y = -viewport.height * 0.24`).
2. **Theme-aware scene.** Pass `theme` as a prop.
   - **Dark:**
     - Graphite desk `#1d2029` with a cobalt rim light, `#0c0e13` bezel, and a brighter emissive screen.
     - Paper-colored mug and keyboard keys.
     - Tiles: `</>` cobalt, `fx` gold, `AI` paper with ink text, `{ }` graphite with cobalt glyph.
     - Lower ambient light plus a cobalt point light below. Contact shadows at opacity .55.
   - **Light:** the current palette.
3. **Text contrast layer.**
   - Add a `.hero-scrim` between the canvas and the text (z-index 1). It's a radial or linear gradient from `--bg` at about 88% opacity behind the text column, fading to transparent toward the scene, over roughly 0–58% of the width on desktop and the top 62% on mobile.
   - The H1 gets a subtle `text-shadow: 0 2px 30px var(--bg)`.
   - The outline "Digital" changes from transparent to `color: color-mix(in srgb, var(--bg) 55%, transparent)` with a `-webkit-text-stroke` of 1.5px in `--text`, so it stays legible over geometry.
   - "mastery." uses `--accent-2` (gold) in dark mode and `--accent` in light mode, so it no longer matches the blue tile.
   - The H1 size goes to `clamp(52px, 8.6vw, 140px)` and its width is constrained to about 62% on desktop.
4. **Cursor.** Remove `data-cursor="Look"` from the hero canvas. The plain ring stays, with no label bubble over text.
5. **Layout and short screens.**
   - The hero becomes a flex column: the layer sits centered with `margin-block: auto`, and `.hero-foot` is in normal flow (`margin-top: auto`) instead of absolute, so it's never clipped.
   - Add `@media (max-height: 760px)` to reduce top padding, the eyebrow margin and H1 size (`clamp(48px, 7.4vw, 112px)`).
6. **Hero credentials row (home "normal" placement)** sits below the CTAs, with `id="hero-credentials"`:
   - Pill 1: award icon + "ISO 9001:2015 Approved".
   - Pill 2: verified icon + "Recognized Certification" + muted "· Valid for government & private sectors" (the muted part is hidden under 480px).
   - `.hero-foot` becomes "Govt code 33411 · Tamil & English" plus the scroll cue.

## 3. Sticky compact credentials (all pages)
- **New `src/components/CredentialsPill.tsx`**, rendered in `Root`.
- **Visibility:**
  - On `/`, it shows only when `#hero-credentials` is out of view (IntersectionObserver; re-query on route change, retrying with rAF until found).
  - On every other route, it's always shown.
  - It's hidden while the mobile drawer is open (theme context or a body class `nav-open`).
- **Look:** a fixed pill at the bottom-left (`left: var(--gutter)`, `bottom: 20px`, z 55) with `--surface` glass, blur, a border, and two stacked icons plus the text "ISO 9001:2015 · Recognized".
- **Expand:** on hover, focus or tap (a `button` with `aria-expanded`), it grows with a width and height ease into two lines: "ISO 9001:2015 Approved" and "Recognized Certification — valid for government & private sectors". Tapping outside or pressing Esc collapses it.
- **Motion:** it enters with a slide-up plus fade and a slight scale (from 0.9), and leaves in reverse; CSS class toggle, 0.5s ease.
- **Mobile:** smaller (36px tall) and icons-only, with "ISO" text until tapped.
- **Collisions:** the lab panorama controls sit inside the section and don't collide. On the course detail page, there's enough bottom spacing.

## 4. Footer neon "CSC"
- Replace the `.footer-mark` text div with an inline SVG: `<svg viewBox="0 0 1200 360" role="img" aria-label="CSC">` with three `<text>` letters (C, S, C) at fixed x positions, Manrope 800, `font-size` about 380, `fill: none`.
- **Three layers per letter:**
  1. Base dim stroke (`--line`, 1.5px).
  2. Neon stroke (`#6c8cff` → `#7ff3ff` gradient via `<linearGradient>`) with `stroke-dasharray: 180 1400` and an animated `stroke-dashoffset`: the light tracer.
  3. Full-glow stroke, opacity 0 by default, with an SVG `<filter>` glow (feGaussianBlur layered plus merge) and CSS `drop-shadow`.
- **Desktop (`(hover: hover) and (pointer: fine)`):**
  - Hovering the mark plays a flicker-on keyframe (opacity steps 0 → .4 → .1 → 1 over 600ms) on the glow layer for all letters.
  - Each letter under the pointer gets extra intensity and a lift of `translateY(-4px)`.
  - The tracer runs only on hover.
  - Mouse leave fades the glow out over 0.6s.
- **Small and touch devices (`(hover: none)`):**
  - When the footer is in view (IntersectionObserver adds `.is-live`), the neon tracer runs continuously, travelling C → S → C in sequence: each letter's animation is 2.4s with delays of 0, 0.8s and 1.6s, looping. A soft glow pulses on the letter currently being traced.
  - It pauses when out of view.
- **Reduced motion:** static soft glow on hover or in view, with no tracer or flicker.
- Works in both themes; the light theme uses a darker cobalt neon so it shows on paper.

## 5. Motion: smooth scroll + scroll-linked section entrances
- **Dependency:** `pnpm add lenis`.
- **New `src/motion/SmoothScroll.tsx`** (provider in `Root`):
  - Creates a `Lenis` instance (`lerp: 0.1`, `smoothWheel: true`; touch stays native) with an rAF loop, and exposes it via context.
  - Import `lenis/dist/lenis.css`. Remove `html { scroll-behavior: smooth }`; Lenis handles it.
  - Disabled when `prefers-reduced-motion`.
  - `ScrollManager` uses `lenis.scrollTo(el, { offset: -84 })` for hash links and `lenis.scrollTo(0, { immediate: true })` on route change, falling back to native when Lenis is off.
- **Scroll-progress engine, `src/motion/ScrollFX.tsx`:**
  - One rAF/Lenis-scroll listener sets `--p` (0→1 progress through the viewport) and `--pin` (0 = entering, 1 = centered) on every `[data-scroll]` element currently in view. Elements are tracked by an IntersectionObserver.
  - Re-scans on route change via a MutationObserver-free approach: `useLocation` triggers a re-query.
- **Section entrances, driven by `--p` and CSS:**
  - **Section headings (all h2 inside `.reveal-lines`):** masked line rise. Split into lines with a `SplitLines` component (manual `<br/>` lines are already present, so each line is wrapped in `.line > span`) with `translateY(105%) → 0` and 90ms stagger when visible.
  - **Founder:** the card parallaxes (`translateY(calc((0.5 - var(--p)) * 80px))`) and the "1986" numeral moves at a different rate (depth). The quote word-reveal stays.
  - **Library:** the shelf stage scales `0.92 → 1`, its radius goes `24px → 10px`, and its clip-path insets from 6% to 0 as `--p` goes 0 → 0.4.
  - **Lab:** the panorama gets a clip-path reveal (`inset(12% 12% 12% 12% round 24px) → inset(0 round 10px)`) and the copy slides in from the left.
  - **Proof:** stats rise staggered (existing), and the spotlight carousel fades and lifts in.
  - **FAQ:** accordion items stagger in (`--i` delay).
  - **CTA panel:** scale `0.9 → 1` and border-radius `40px → 14px` with `--p`, and the rings rotate faster as it enters.
  - **Section index labels:** the numeral counts or slides in, and its line grows `scaleX(0 → 1)`.
  - **Catalog/detail pages:** the page hero title masks in; course tiles keep their stagger. The detail facts strip reveals cell by cell.
- **Component micro-motion:**
  - The header shrinks (76 → 64px) and gains a background after 24px. The nav pill stays.
  - Category tabs keep the sliding pill. Course tiles keep spine fill and tilt. The journey card initial rotates on hover. Buttons keep magnetic pull and ripple.
- **Section transitions:** keep the curtain wipes, recolored per theme (paper → `--bg` color via a `color` prop that reads tokens). Add a curtain into the Proof section from the lab.
- **Reduced motion:** Lenis is off, `--p` is forced to 1 (final states), and there's no parallax or clip animation.

## 6. Files touched / added
- **Add:**
  - `src/theme/ThemeProvider.tsx`
  - `src/components/ThemeToggle.tsx`
  - `src/components/CredentialsPill.tsx`
  - `src/components/NeonMark.tsx`
  - `src/motion/SmoothScroll.tsx`
  - `src/motion/ScrollFX.tsx`
- **Edit:**
  - `src/main.tsx` (initial theme attribute)
  - `src/app/App.tsx` (ThemeProvider wraps RouterProvider)
  - `src/app/Root.tsx` (SmoothScroll, ScrollFX, CredentialsPill; ScrollManager uses Lenis)
  - `src/components/Nav.tsx` (toggle, shrink, `nav-open` body class)
  - `src/components/Footer.tsx` (NeonMark)
  - `src/components/Icon.tsx` (add `award`, `verified`, `sun`, `moon`)
  - `src/components/Motion.tsx` (Curtain color tokens, SplitLines)
  - `src/components/three/HeroScene.tsx` (theme palette, placement, tiles)
  - `src/components/three/Bookshelf.tsx` (theme-aware lights and stage)
  - `src/pages/Home.tsx` (scrim, credentials row, `data-scroll` hooks, line reveals)
  - `src/pages/Courses.tsx`
  - `src/pages/CourseDetail.tsx`
  - `src/index.css` (tokens, dark theme, new components, motion rules)
- **Dependency:** `lenis`.

## 7. Edge cases
- WebGL fallbacks stay theme-aware (the CSS fallback uses tokens).
- A `localStorage` failure, such as private mode, is caught in try/catch and defaults to dark.
- The view-transition API is missing in Firefox and Safari < 18: instant switch.
- Lenis with the sticky catalog toolbar and sticky enquiry aside: fine, since Lenis uses native scroll.
- Lenis with the bookshelf and lab canvases: wheel events still scroll the page, and dragging is unaffected.
- The credentials pill must not cover the bookshelf card on mobile. The bookshelf sheet sits inside the stage while the pill is fixed, so lower the pill's z below the header and let it hide while `.book-card` is open on mobile via a body class `shelf-open`.

## 8. Verification
- `pnpm build` passes.
- In the preview, do one console check and one viewport screenshot of the hero (dark) to confirm the headline, sub text and credentials are readable over the scene.
- Toggle to light and confirm the theme persists on reload.
- Scroll to confirm the pill appears after the hero; navigate to `/courses` and confirm the pill is always visible and expands on click.
- Footer neon: hover on desktop; the tracer runs in a narrow viewport via the media query.
- Commit via `figma make versions create`, then `git push github main`.
