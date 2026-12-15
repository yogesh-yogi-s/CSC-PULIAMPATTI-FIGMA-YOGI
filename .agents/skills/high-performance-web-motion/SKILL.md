---
name: high-performance-web-motion
description: Engineering and design skill for building ultra-smooth (60–120 FPS), fast-loading, interactive 2D, 3D, video, and scroll-driven storytelling web pages without lag, jank, or loading delays.
---

# High-Performance Web Motion & Scrollytelling Skill

Use this skill whenever designing or building modern, agency-grade websites featuring interactive 3D scenes, background video reels, scroll-driven storytelling ("scrollytelling"), kinetic typography, or floating 2D/3D product showcases.

---

## 1. Core Performance Laws (Non-Negotiable)

Every animation and visual asset must adhere to these browser rendering rules to maintain a locked **60–120 FPS** (under **8.3ms–16.6ms** per frame):

1. **GPU Compositor-Only Animations:**
   - **ONLY animate** `transform` (`translate3d`, `scale`, `rotate`) and `opacity`.
   - **NEVER animate** layout-triggering CSS properties (`top`, `left`, `width`, `height`, `margin`, `padding`, `border-width`) or paint-heavy properties (`box-shadow`, `filter: blur()` on large moving layers), which cause main-thread reflows and frame drops.
2. **Pre-Rendered DOM Rule (Zero Scroll-Time Fetching):**
   - All scroll-triggered headlines, captions, and UI overlays must already exist in the initial HTML DOM—hidden via `opacity: 0` and offset via `transform: translateY(...)`—so they appear instantaneously on scroll with zero network or layout delay.
3. **Hybrid 2D/3D Separation:**
   - Keep typography, navigation bars, buttons, and interactive toggles as crisp, accessible **2D HTML/CSS elements** layered (`z-index`) on top of `<canvas>` or `<video>` elements rather than rendering text inside 3D meshes or baked video frames.
4. **Viewport Execution Gating:**
   - Use `IntersectionObserver` to pause WebGL render loops, off-screen `<video>` playback, and continuous CSS animations whenever elements leave the viewport.
5. **Accessibility Fallback:**
   - Always wrap motion choreography in `@media (prefers-reduced-motion: no-preference)` or provide a static fallback for `prefers-reduced-motion: reduce`.

---

## 2. Medium Selection Matrix (Pick the Lightest Tool That Fits)

Do not default to heavy real-time 3D when a lighter technique achieves the same visual storytelling at a fraction of the CPU/GPU cost:

| Visual Goal | Optimal Technique | Why Designers & Devs Choose It |
| :--- | :--- | :--- |
| **Floating product showcase** (cans, bottles, devices, packaging with gentle tilt/parallax) | **Transparent 2D PNG/WebP Studio Mockup** + CSS/GSAP `transform` | Tiny file size, instant load, baked studio lighting, 120 FPS on low-end phones, zero WebGL overhead. |
| **Step-by-step product narrative** (timelines, UI flows, feature breakdowns) | **Sticky Editorial Scrollytelling** (`position: sticky` + SVG/pre-rendered stills) | Scroll wheel acts as a timeline scrubber; swaps states cleanly in place without heavy GPU shaders. |
| **Full-bleed cinematic atmosphere** (brand showreels, live action, fluid motion) | **Hardware-Accelerated HTML5 `<video>`** + `z-index` text overlays | Offloads decoding to the device's dedicated GPU video chip; streams progressively in chunks. |
| **Interactive spatial environment** (3D rooms, camera orbit, custom shaders, real-time hover physics) | **Optimized WebGL / Three.js / React Three Fiber** (`.glb` + baked textures) | True 3D depth, interactive camera control, and custom GLSL visual styling. |

---

## 3. Module A: Real-Time 3D & WebGL Optimization

When building interactive 3D web experiences (e.g., Three.js / React Three Fiber), apply video-game optimization techniques so scenes load fast and run without lag:

### A1. Baked Lighting & Shadows (Critical for Speed)
- **Never compute complex real-time lighting or soft shadows per frame** in the browser.
- Pre-calculate global illumination, ambient occlusion, soft shadows, and emissive glows inside 3D software (e.g., Blender) and **bake them directly onto texture maps**. To the browser GPU, complex room lighting becomes a lightweight flat image mapped onto geometry.

### A2. Low-Poly Geometry Budgets
- Keep 3D meshes low-poly with clean topology. Rely on silhouettes, smooth vertex normals, and baked texture detail rather than high-subdivision meshes.
- Target **< 50k–100k triangles** total for hero web scenes so mobile GPUs render frames in under 2ms.

### A3. Lightweight Custom GLSL Shaders Over Heavy Post-Processing
- Avoid expensive multi-pass post-processing (heavy MSAA, real-time raytraced reflections, multi-pass depth-of-field).
- Use lightweight **custom GLSL shaders** (such as halftone/dithering patterns, matcap shading, or subtle Fresnel rim lighting) to create distinctive art direction at near-zero GPU cost.

### A4. Mandatory 3D Asset Compression
- **Geometry:** Compress `.glb` models using **Draco** or **Meshopt** (`gltf-transform`).
- **Textures:** Compress textures into **KTX2 / Basis Universal** format so they unpack directly into GPU VRAM without blocking the JavaScript main thread.

### A5. Pixel Ratio Clamping
- Always clamp `devicePixelRatio` on the WebGL renderer (`Math.min(window.devicePixelRatio, 2)`) so high-density 4K/Retina screens do not render 4x–9x unnecessary pixels.

---

## 4. Module B: Smooth HTML5 Video & Zero-Delay Overlays

For full-screen background reels where text glides smoothly over continuous video:

### B1. Hardware-Accelerated Video Markup
Always configure background videos with these exact attributes so mobile and desktop browsers engage hardware video decoding and allow instant autoplay:
```html
<video
  autoplay
  muted
  loop
  playsinline
  preload="metadata"
  poster="/assets/hero-poster.webp"
>
  <source src="/assets/hero-reel.webm" type="video/webm" />
  <source src="/assets/hero-reel.mp4" type="video/mp4" />
</video>
```

### B2. Encoding & Progressive Streaming
- **Dual Formats:** Encode primary video in **VP9 or AV1 (`.webm`)** for 30–50% smaller file sizes, with an **H.264 (`.mp4`)** fallback.
- **Fast-Start Atom:** Export `.mp4` files with the `moov` atom moved to the front (`-movflags +faststart` in FFmpeg) so browsers begin playback within milliseconds via **HTTP Range Requests** without downloading the entire file first.
- **Resolution & Bitrate Cap:** Cap background web videos at **1080p (or 720p for mobile)** and **2–5 Mbps** bitrate; subtle CSS overlay gradients or grain hide compression artifacts while keeping file sizes under 3–6 MB.

### B3. Sticky Video + Layered Text Architecture
- Pin the video inside a sticky container at `z-index: 1`, and let transparent editorial sections scroll over it at `z-index: 2`:
```css
.video-stage {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  z-index: 1;
}

.video-stage video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.story-overlay {
  position: relative;
  z-index: 2;
  pointer-events: none; /* Allows clicks to pass through unless on interactive buttons */
}

.story-step {
  min-height: 100vh;
  display: flex;
  align-items: center;
  opacity: 0;
  transform: translate3d(0, 32px, 0);
  will-change: transform, opacity;
}
```

---

## 5. Module C: Editorial "Scrollytelling" & Kinetic Typography

To achieve fluid, magazine-like storytelling where scroll movement drives narrative progression:

### C1. Sticky Scroll Track Pattern (Scroll-as-Scrubber)
Create a tall outer track (`300vh–400vh`) containing a locked `100vh` sticky viewport. Map scroll progress (`0.0` to `1.0`) to visual states, timeline markers, and stepped text transitions:
```css
.scrolly-track {
  position: relative;
  height: 350vh;
}

.scrolly-sticky-frame {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
}
```

### C2. Kinetic Split-Line Typography
Wrap each line or word of a display headline inside an `overflow: hidden` mask and animate `transform: translate3d(0, 105%, 0)` to `translate3d(0, 0, 0)` using an exponential ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`):
```css
.line-mask {
  overflow: hidden;
  display: block;
}

.line-inner {
  display: block;
  transform: translate3d(0, 105%, 0);
  transition: transform 0.85s cubic-bezier(0.16, 1, 0.3, 1);
}

.is-visible .line-inner {
  transform: translate3d(0, 0, 0);
}
```

### C3. Smooth Scroll & Trigger Libraries
- Use **GSAP (`ScrollTrigger`)** or **Motion (`useScroll` / `useTransform`)** paired with **Lenis** for normalized wheel momentum.
- Always scrub animations with `scrub: 0.5` to `1` (or spring damping) so rapid mouse-wheel ticks interpolate into silky motion.

---

## 6. Module D: 2D Studio Mockups & Faux-3D Depth

When showcasing physical products (cans, bottles, devices, cards) without full 3D camera orbit:

1. **Export Pre-Lit Transparent Mockups:** Render or composite the product in studio lighting with realistic label curvature and export as a trimmed, lossless-alpha **WebP or compressed PNG** (around `800px–1200px` max dimension).
2. **Multi-Layer Scroll Parallax:** Assign different scroll speeds (`data-speed`) and subtle rotation angles (`-6deg` to `+6deg`) to foreground product mockups, mid-ground typography, and background accents.
3. **Subtle Ambient Float:** Combine scroll-linked `translateY` / `rotate` with a slow, GPU-composited ambient keyframe float (`translate3d(0, -8px, 0)`) to make static 2D mockups feel tactile and alive.

---

## 7. Fast-Loading Page Checklist (Pre-Flight Audit)

Before shipping any motion-heavy webpage, verify every item below:

- [ ] **Instant First Contentful Paint (< 1.0s):** Hero headline and primary layout render immediately in HTML/CSS without waiting for WebGL bundles or video files to finish downloading.
- [ ] **Code-Split Heavy 3D:** Dynamically import Three.js / R3F canvases (`React.lazy` / dynamic `import()`) so initial JS bundle size stays under **150 KB gzipped**.
- [ ] **Zero Cumulative Layout Shift (CLS = 0):** Every `<img>`, `<video>`, and `<canvas>` container has explicit aspect ratios or dimensions reserved in CSS before media loads.
- [ ] **Poster Frames & Preloads:** Hero `<video>` has an optimized `.webp` `poster` image, and critical above-the-fold fonts/hero assets use `<link rel="preload">`.
- [ ] **Clean `will-change` Hygiene:** Apply `will-change: transform, opacity` only to actively animated hero/scroll elements—never globally (`* { will-change: transform }`), which exhausts GPU memory.
- [ ] **60 FPS DevTools Verification:** Verify in Chrome DevTools Performance panel that scrolling triggers **Composite Layers** only—zero red **Layout** or **Paint** bars during scroll.
