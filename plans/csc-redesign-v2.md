# CSC Puliampatti Redesign v2: Layered Hero, 3D Bookshelf, 360° Lab, Course Pages

## Goal
Move the site away from the generic template look and toward a crafted, interactive experience:
- An overlapped hero, with the 3D scene behind and the headline in front, plus generous breathing room and only the details that matter.
- A responsive layout at every breakpoint.
- A dedicated course catalog and course detail pages, linked from the home navigation.
- An interactive 3D bookshelf for the course listing on the home page.
- The lab panorama as a 360° viewer with a pendulum swing.
- A founder section.
- No marquee anywhere.

## Decisions (confirmed)
- **3D:** real WebGL with `three`, `@react-three/fiber`, and `@react-three/drei`.
- **Courses:** a `/courses` catalog with filters and search, plus `/courses/:id` detail pages.
- **360° lab:** the camera swings automatically about ±70° like a pendulum. Dragging takes over for a full 360°, and the swing resumes after about 3 s idle.
- **Bookshelf:** all 19 courses sit on shelves grouped by category. Hovering lifts a book; clicking pulls it out and opens a summary with a link to its detail page.
- **Routing:** `react-router` (load the `make/react-router` skill before implementing).

## Dependencies
`pnpm add three @react-three/fiber @react-three/drei react-router` and `pnpm add -D @types/three`.

## File structure
```
src/
  main.tsx                 # RouterProvider
  router.tsx               # routes: / , /courses , /courses/:id , * (not found)
  data/courses.ts          # 19 courses ported from reference courses-data.js (typed)
  data/site.ts             # contact, founder, branch heads, FAQs
  components/
    Nav.tsx                # shared header (Home, Courses, Lab, Founder, FAQ, CTA); mobile drawer
    Footer.tsx
    Icon.tsx               # existing inline SVG icon set (extracted)
    Reveal.tsx, Counter.tsx
    MagneticButton.tsx     # micro-interaction: magnetic pull + ripple
    Cursor.tsx             # custom cursor states (desktop pointer:fine only)
    three/HeroScene.tsx    # R3F hero canvas
    three/Bookshelf.tsx    # R3F bookshelf
    three/LabPanorama.tsx  # R3F 360 viewer
    SectionWipe.tsx        # curtain/clip-path transition between dark/light sections
  pages/
    Home.tsx
    Courses.tsx
    CourseDetail.tsx
    NotFound.tsx
  index.css
public/
  founder.png              # downloaded from reference Cloudinary URL
  csc-lab.jpg, logoCSC, safrin.webp, habzar.webp (existing)
```
Split the current monolithic `App.tsx` into these files and delete `App.tsx`, or reduce it to the layout with `<Outlet/>`.

## Course data (`data/courses.ts`)
- Port all 19 entries from `/tmp/csc-reference/courses-data.js` (re-clone if missing). Each entry has `id, code, title, category, audience, duration, fee, description, objective, outcomeHighlights, prerequisites, sections[{title, topics[]}], projects[]`.
- The categories are `office | development | data | cloud | security`, each with a label and a spine color token:
  - office → gold
  - development → blue
  - data → ink
  - cloud → sky
  - security → red-brown
- Codes can repeat (for example, two `HDCA` and two `DCA` entries), so always key by `id`.

## Home page (`pages/Home.tsx`) section order
1. **Hero (overlapped).**
   - Full-viewport section. `HeroScene` is an absolutely positioned R3F `<Canvas>` that fills the section at `z-0`, with `pointer-events` limited to the canvas.
   - The headline layer sits above it at `z-10`, with `pointer-events: none` on the wrapper and `auto` on the buttons.
   - **Content, kept minimal:**
     - Eyebrow: "Since 1986 · Puliampatti"
     - H1: "Rural ambition. *Digital mastery.*" in very large type that overlaps the scene, using `mix-blend-mode` or a text-stroke outline on the second line so the 3D shows through.
     - One line of supporting copy.
     - Two CTAs: "Explore courses" goes to `/courses`; "See the lab" goes to `#lab`.
     - One small trust line: "ISO 9001:2015 · Govt code 33411".
     - Remove the extra badges and the side note.
   - **Scene:** a low-poly isometric desk with a monitor, keyboard, and stacked books, plus floating glyph tiles (`</>`, `₹`, a chart) on a soft gradient floor.
     - Cursor parallax: the camera eases toward the pointer.
     - Scroll: the scene rotates or dollies back slightly as the hero scrolls out, driven by the section's scroll progress.
   - **Breakpoints:**
     - Desktop: the text is left-aligned over the scene, which is offset to the right but extends under the text.
     - Tablet and mobile: the text is centered over the scene, the scene is scaled and centered with reduced DPR (`dpr={[1, 1.5]}`), and the H1 uses `clamp(44px, 11vw, 140px)`.
   - Keep the vertical breathing room at roughly `min-height: 100svh` with generous padding.
2. **Section wipe** from the light hero into the next section, using a clip-path curtain on scroll.
3. **Founder.**
   - A two-column editorial layout: `founder.png` in a tilted card that responds to hover with a tilt, next to a quote with the name "Mr. T. Iyamperumal, M.E." and the role "Founder, CSC · Since 1986".
   - The creed quote ("Quality computer education is not a privilege reserved for the metropolis…") reveals word by word on scroll.
   - Branch heads Habzar & Safrin appear as a small secondary row beneath.
4. **Course bookshelf (`#courses`).**
   - Heading plus category legend chips that also filter or highlight a shelf. Below that, the `Bookshelf` canvas, then a "Browse full catalog →" link to `/courses`.
5. **Lab 360° (`#lab`).**
   - `LabPanorama` sits beside short copy covering the three lab points: own workstation, bilingual mentors, and flexible batches.
   - A "Drag to look around" hint, plus a pause/play swing toggle.
6. **Proof.**
   - Count-up stats (38+ years, 1:1 PC access, 19 courses, 4 batch types).
   - Learner-journey stacked carousel with spotlight dimming of non-active cards. Keep the cards but restyle them.
7. **FAQ** accordion, already present; restyle it.
8. **CTA + footer.**

Remove the `.ticker` markup and CSS completely.

## Bookshelf (`three/Bookshelf.tsx`)
- Draw a wooden bookcase with one shelf per category (5 shelves). On narrow screens, use 2–3 shelves with books wrapping. Size the canvas at about 620px tall on desktop and about 520px on mobile.
- **Books:**
  - Each book is a box mesh in its category color.
  - Height and thickness vary with course duration (75h is thin, 450h is thick).
  - The spine label is a `drei` `<Text>` showing the code plus a short title, rotated vertically.
- **Hover:** the book eases up about 0.15 units and tilts slightly, the cursor becomes a pointer, and a tooltip shows the full title.
- **Click:**
  - The book slides out toward the camera and rotates to show its cover, animated with `useFrame` lerp.
  - A DOM overlay card shows the title, duration, fee, a 2-line description, and an "Open course →" link to `/courses/:id`.
  - Close with the ×, Esc, or a click outside; the book returns to the shelf.
- **Camera:**
  - Fixed with slight pointer parallax; no free orbit, to avoid scroll hijack.
  - On mobile, a horizontal swipe pans along the shelf. `touch-action: pan-y` keeps vertical page scrolling.
- **Accessibility:** add a visually hidden `<ul>` of course links mirroring the books, plus keyboard focus. Arrow keys cycle the selected book, and Enter opens it.

## Lab panorama (`three/LabPanorama.tsx`)
- Map `csc-lab.jpg` (equirectangular, 3584×1792) onto an inverted sphere (`side: BackSide`), with the camera at the center and a `fov` of about 75.
- **Pendulum:**
  - When idle, `yaw = base + 70° · sin(t · 0.35)` with light damping easing.
  - On pointer down, the swing stops and dragging changes yaw freely (360°) and pitch within ±25°.
  - Release applies inertia; after 3 s idle the swing resumes, re-centered on the current yaw.
- The wheel does not zoom, so the page can scroll.
- Show a loading state: a skeleton shimmer until the texture loads (Suspense fallback).
- Fallback: if WebGL is unavailable, show a static `<img>` with CSS `object-position` animated left and right.

## Hero scene (`three/HeroScene.tsx`)
- Build the geometry from primitives (rounded boxes from `drei`); no external models.
- Use soft hemisphere light plus a directional light with contact shadows (`drei` `ContactShadows`).
- Floating tiles use `drei` `<Float>`.
- Respect `prefers-reduced-motion`: disable float and scroll rotation.

## Courses page (`/courses`)
- **Header:** title "All courses", count, and a search input that filters by title, code, or description.
- **Filters:** category tabs from `courseCategories` (All, Office & accounting, Software development, Data/AI, Cloud, Cybersecurity), with an animated active pill. Sort by duration or fee.
- **Grid:** responsive at 1, 2, and 3 columns.
  - Each card shows the code, title, category color edge, duration, fee, and a 2-line description.
  - Cards have a hover lift and tilt and appear with a staggered reveal.
  - Filter changes animate with a FLIP-style fade and scale; CSS transitions are sufficient.
- **Empty state:** "No courses match" with a reset button.
- Sync the filter and search to URL search params (`?cat=data&q=python`).

## Course detail (`/courses/:id`)
- Breadcrumb (Home / Courses / Code), title, and category chip.
- Fact strip: duration, fee, audience, and prerequisites.
- Objective and overview.
- Outcome highlights as chips.
- Syllabus sections in an accordion with smooth height and chevron rotation; the first section starts open.
- Projects list.
- Sticky enquiry card: the "Enquire on WhatsApp" link pre-fills `Hi, I'd like details about {title} ({code}).` Also include a phone link.
- "Related courses": 3 courses from the same category.
- An unknown id renders `NotFound` with a link back to `/courses`.
- Scroll to top on route change, and set `document.title` per page.

## Navigation
- The shared `Nav` on all pages has these links:
  - Home (`/`)
  - Courses (`/courses`)
  - Lab (`/#lab`)
  - Founder (`/#founder`)
  - FAQ (`/#faq`)
- When the page loads with a hash, scroll to that section.
- The active route is highlighted by a sliding indicator.
- The mobile drawer opens with a height and opacity ease, and the hamburger morphs into an ×. Esc closes it, and so does following a link.
- The CTA "Admissions open" links to WhatsApp.

## Creative direction (de-"AI slop")
- Keep the warm paper and cobalt palette, but add texture: a subtle noise grain overlay, hairline grid rules, and big editorial numerals for section indices (01–06).
- Mix the type: Manrope for body, Playfair italic for accents, and DM Mono for labels. Avoid generic gradient blobs and remove the radial glow.
- **Micro-interactions:**
  - Magnetic CTA buttons with a click ripple.
  - Custom cursor ring that grows over interactive elements and shows "Drag" over the 3D canvases. It applies only to `pointer: fine` and is hidden for reduced motion.
  - Icon wiggle on hover.
- Use section wipe or curtain transitions between the light and dark sections (hero → founder, proof → lab).

## Responsiveness
- Breakpoints: ≥1200 desktop, 768–1199 tablet, <768 mobile. Test widths 375, 768, 1024, and 1440.
- Canvases use `dpr={[1, 1.5]}` and `frameloop="demand"` where idle. Pause rendering when offscreen using an IntersectionObserver that toggles `frameloop`.
- No horizontal overflow at any width.

## Edge cases and failure modes
- **No WebGL:** the hero shows a static CSS composition, the bookshelf falls back to the DOM grid of book spines (CSS 3D), and the lab uses an animated `<img>`.
- **Founder image:** if the download fails, use initials in a circle.
- **Reduced motion:** no swing, float, or cursor; reveals become instant.
- **Deep links:** `/courses/:id` must work on reload. The Vite dev server handles SPA fallback; note this for deploy.

## Verification
- `pnpm build` passes (type and compile).
- Check in the preview:
  - Hero text overlaps the canvas.
  - Bookshelf hover and click open the overlay, and its link navigates to the right detail page.
  - The lab swings, drag takes over, and the swing resumes.
  - `/courses` filter, search, and URL params work.
  - A bad id shows the not-found page.
  - Mobile layout at 375px has no overflow.
- Check console logs once for runtime errors after implementation.
