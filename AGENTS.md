# figma-make-app

React + Vite + Tailwind CSS project running inside Figma Make.

## Development Server

A Vite development server is **already running** on `$PORT` (default 8443). You don't need to start it manually.

- Preview URL: The user can access the running app through the preview panel
- Hot reload: Changes to source files are reflected immediately

## Project Structure

This is the canonical project structure. Start with task-relevant files below. Only follow imports or inspect other files when required, when a documented path is missing, or when the repository contradicts this guide.

- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into the `#root` element
- `src/App.tsx` - Primary application component and the usual starting point for UI work
- `src/index.css` - Global CSS entrypoint and Tailwind CSS v4 import
- `index.html` - Vite HTML shell containing the `#root` element and loading `src/main.tsx`
- `package.json` - Project dependencies and the Vite build, development, preview, and formatting scripts
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, and Figma Make plugins plus the `@` alias for `src`
- `.mise.toml` - Toolchain versions for Node.js and pnpm

## Dependencies

- Runtime: React 19 and React DOM 19
- Styling: Tailwind CSS v4 with the `@tailwindcss/vite` plugin
- Build tooling: Vite 8, TypeScript 5.7, and `@vitejs/plugin-react`
- Formatting: oxfmt

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. This scaffold does not need a Tailwind config file or PostCSS config.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.

Tailwind emits utility classes in `@layer utilities`, and CSS outside any cascade layer overrides every layer regardless of specificity. Put global element styles, such as resets and defaults for `body`, headings, `button`, or `input`, inside `@layer base { ... }` so utility classes on those elements still apply. Tailwind's Preflight already applies `box-sizing: border-box`, removes default margins, and sets `font: inherit` on form controls, so do not repeat those rules.

## Responsive Layout & Navigation Invariants

- **Prevent Grid Track Blowout**: Use `minmax(0, ...)` for fractional CSS Grid tracks (e.g., `minmax(0, 1fr)`) and `min-width: 0` on grid children whenever a column can contain horizontal-scrolling or `white-space: nowrap` elements (such as `.tabs`).
- **Preserve `sticky` & Prevent Mobile Viewport Expansion**: Keep `overflow-x: clip` on `html, body` inside `@layer base` rather than `overflow-x: hidden`. `overflow-x: hidden` on `body` alone does not stop mobile browsers from expanding `window.innerWidth` and `position: fixed` headers when a child overflows, and `overflow-x: hidden` breaks `position: sticky` (`.reviews-pin`, `.toolbar`, `.enquire`).
- **Narrow-Screen Header Controls (`320px+`)**: Keep `flex: none` on `.burger` and `.header-cta` with `min-width: 0` on `.brand` / `.brand span`, and always provide an `aria-label` when responsive CSS hides button/link text.
- **Breakpoint Parity & Touch Safety**: Match `window.matchMedia('(max-width: 1100px)')` with `@media not all and (max-width: 1100px)` (avoid `min-width: 1101px` fractional-DPI gaps), guard collapsed drawers with `inert` + `aria-hidden` + link-click close (including same-hash links), and ignore `pointerType === 'touch'` in hover-pill handlers (`SlidingTabs`) with `@media (hover: hover)` CSS guards.

## Motion, Intro & Verification Invariants

- **SVG `pathLength` vs `non-scaling-stroke`**: Never put `vector-effect: non-scaling-stroke` on animated `pathLength` strokes (Chromium switches `stroke-dasharray`/`stroke-dashoffset` to screen CSS pixels and breaks loops across viewport sizes). Keep `non-scaling-stroke` on static base hairlines only, and size animated neon strokes in SVG user units.
- **Compositor-Only Motion & Sticky-Safe Intro**: Follow `.agents/skills/high-performance-web-motion/SKILL.md` (`transform`/`opacity` only, `IntersectionObserver` gating, WebGL DPR `<= 2`, scoped `will-change`, and `prefers-reduced-motion: reduce`). Keep `[data-intro="active"]` hiding free of `transform` or `overflow` on `.post-hero` / `main` ancestors so `position: sticky` keeps working, and avoid nested `backdrop-filter` inside `.site-header`.
- **Running Browser Suites**: Run `tests/motion-static.test.mjs`, `tests/browser-e2e.test.mjs`, and `tests/boundary-regression.test.mjs` with `node --test --test-concurrency=1` so concurrent headless browser instances do not contend for CPU/CDP ports.
