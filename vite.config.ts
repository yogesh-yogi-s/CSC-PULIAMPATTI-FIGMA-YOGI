import { defineConfig, type HtmlTagDescriptor, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

import siteConfiguration from "./.figma/make/site.json";

// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === "development";
  const siteUrl = (
    process.env.VITE_SITE_URL ||
    siteConfiguration.siteUrl ||
    "https://yogesh-yogi-s.github.io/CSC-PULIAMPATTI-FIGMA-YOGI"
  ).replace(/\/+$/, "");

  return {
    base: process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : "/",
    define: {
      __CSC_SITE_URL__: JSON.stringify(siteUrl),
    },
    build: {
      sourcemap: emitSourcemaps ? "inline" : false,
      minify: !emitSourcemaps,
    },
    plugins: [
      react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration),
      cscSeoPlugin(siteConfiguration),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: "/src/**/*.stories.{ts,tsx,js,jsx}" }),
      figmaLinkedPackageSourcemaps(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || "0.0.0.0",
      port: parseInt(process.env.PORT || "8443"),
      strictPort: true,
      // Tool files are separate from application source and must not trigger preview updates.
      watch: {
        ignored: ["**/.figma/**"],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || "0.0.0.0",
      port: parseInt(process.env.PORT || "8443"),
    },
  };
});

type FigmaSiteConfiguration = {
  title?: string;
  description?: string;
  language?: string;
  siteUrl?: string;
  robots?: {
    index?: boolean;
  };
  icons?: {
    icon?: string;
  };
  openGraph?: {
    image?: string;
  };
  analytics?: {
    googleAnalyticsId?: string;
  };
  customScripts?: {
    headStart?: string;
    headEnd?: string;
    bodyStart?: string;
    bodyEnd?: string;
  };
  accessibility?: {
    addBypassLinks?: boolean;
  };
};

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, "") || "";
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content);
  }

  const title = config.title ?? "Figma Make App";
  const description = config.description ?? "";
  // Imported HTML keeps its own favicon. New Makes use PNG because Google Search does not
  // support SVG favicons, even though browsers do.
  const favicon = config.icons?.icon ?? "/favicon.png";
  const socialImage = config.openGraph?.image ?? "";
  const language = sanitizeHtmlValue(config.language) || "en";
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId);
  const headStart = config.customScripts?.headStart ?? "";
  const headEnd = config.customScripts?.headEnd ?? "";
  const bodyStart = config.customScripts?.bodyStart ?? "";
  const bodyEnd = config.customScripts?.bodyEnd ?? "";
  const robotsTxt = config.robots?.index === false ? "User-agent: *\nDisallow: /\n" : "";

  return {
    name: "figma-site-configuration",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split("?")[0] !== "/robots.txt") return next();

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.end(robotsTxt);
      });
    },
    generateBundle() {
      if (!robotsTxt) return;

      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt,
      });
    },
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        let result = html;
        result = replaceHtmlCommentSlot(result, "figma:lang", language);
        result = replaceHtmlCommentSlot(result, "figma:title", escapeHtmlText(title));
        result = replaceHtmlCommentSlot(result, "figma:head-start", headStart);
        result = replaceHtmlCommentSlot(result, "figma:head-end", headEnd);
        result = replaceHtmlCommentSlot(result, "figma:body-start", bodyStart);
        result = replaceHtmlCommentSlot(result, "figma:body-end", bodyEnd);

        const tags: HtmlTagDescriptor[] = [];
        if (description) {
          tags.push({
            tag: "meta",
            attrs: { name: "description", content: description },
            injectTo: "head",
          });
        }
        if (config.robots?.index === false) {
          tags.push({
            tag: "meta",
            attrs: { name: "robots", content: "noindex, nofollow" },
            injectTo: "head",
          });
        }
        if (favicon) {
          tags.push({ tag: "link", attrs: { rel: "icon", href: favicon }, injectTo: "head" });
        }
        if (title) {
          tags.push({
            tag: "meta",
            attrs: { property: "og:title", content: title },
            injectTo: "head",
          });
        }
        if (description) {
          tags.push({
            tag: "meta",
            attrs: { property: "og:description", content: description },
            injectTo: "head",
          });
        }
        if (socialImage) {
          tags.push(
            {
              tag: "meta",
              attrs: { property: "og:image", content: socialImage },
              injectTo: "head",
            },
            {
              tag: "meta",
              attrs: { name: "twitter:card", content: "summary_large_image" },
              injectTo: "head",
            },
            {
              tag: "meta",
              attrs: { name: "twitter:image", content: socialImage },
              injectTo: "head",
            },
          );
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: "script",
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: "head",
            },
            {
              tag: "script",
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: "head",
            },
          );
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: "style",
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: "head",
            },
            {
              tag: "a",
              attrs: { class: "figma-bypass-link", href: "#root" },
              children: "Skip to content",
              injectTo: "body-prepend",
            },
          );
        }

        return {
          html: result,
          tags,
        };
      },
    },
  };
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: "figma-error-overlay-replay",
    apply: "serve",
    configureServer(server) {
      let lastError: object | null = null;

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void;
      server.ws.send = ((...args: any[]) => {
        const payload = args[0];
        if (payload && typeof payload === "object" && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type;
          if (type === "error") {
            lastError = payload as object;
          } else if (type === "update" || type === "full-reload") {
            lastError = null;
          }
        }
        return origSend(...args);
      }) as typeof server.ws.send;

      server.ws.on("connection", (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError));
        }
      });
    },
  };
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import("vite").ModuleNode;
  const hadRefreshBoundary = new Map<string, boolean>();
  const lostRefreshBoundaries = new Set<string>();
  let sendFullReload: (() => void) | null = null;

  return {
    name: "figma-react-refresh-boundary-fallback",
    apply: "serve",
    enforce: "post",
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: "full-reload", path: "*" });
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return;

      const visited = new Set<ModuleNode>();
      const pending = [...modules];
      while (pending.length > 0) {
        const current = pending.pop();
        if (!current || visited.has(current)) continue;
        visited.add(current);

        const moduleId = current.id?.split("?")[0];
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>();
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true);
          }
          sendFullReload?.();
          return [];
        }

        pending.push(...current.importers);
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes("/node_modules/")) return null;

      const moduleId = id.split("?")[0] ?? id;
      const hasRefreshBoundary = code.includes("registerExportsForReactRefresh");
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId);
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary);

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId);
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId);
        queueMicrotask(() => sendFullReload?.());
      }

      return null;
    },
  };
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob)
    ? options.storiesGlob
    : [options.storiesGlob];
  const ROUTE = "/.figma/make/kit.html";
  const VIRTUAL_ID = "virtual:figma-stories";
  const RESOLVED_ID = "\0" + VIRTUAL_ID;
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`;
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`;

  return {
    name: "figma-make-kit",
    apply: "serve",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return STORIES_MODULE;
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (url.split("?")[0] !== ROUTE) return next();

        try {
          res.setHeader("Content-Type", "text/html");
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP));
        } catch (err) {
          next(err as Error);
        }
      });
    },
  };
}

/**
 * Reports the sources of dependencies linked from outside node_modules (pnpm
 * or npm workspaces, `file:`, `link:`) under `node_modules/<name>/`, the way
 * installed packages appear in sourcemaps. Vite otherwise reports their real
 * path, such as `libraries/<name>/`.
 */
function figmaLinkedPackageSourcemaps(): Plugin {
  const packageJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, "package.json"), "utf8"));
  const linkedPackages = Object.keys({
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  }).flatMap((name) => {
    const installedDir = path.resolve(__dirname, "node_modules", name);
    try {
      const realDir = fs.realpathSync(installedDir);
      return realDir.split(path.sep).includes("node_modules") ? [] : [{ installedDir, realDir }];
    } catch {
      return [];
    }
  });
  const sourceMappingUrl = /\/\/# sourceMappingURL=(\S+)\s*$/;

  function installedPath(file: string) {
    const linked = linkedPackages.find(({ realDir }) => file.startsWith(realDir + path.sep));
    return linked && path.join(linked.installedDir, path.relative(linked.realDir, file));
  }
  function readSourceMap(file: string, code: string) {
    const url = sourceMappingUrl.exec(code)?.[1];
    try {
      if (url?.startsWith("data:")) {
        return {
          map: JSON.parse(Buffer.from(url.split(",")[1], "base64").toString()),
          mapDir: path.dirname(file),
        };
      }
      if (url) {
        const mapFile = path.resolve(path.dirname(file), url);
        return { map: JSON.parse(fs.readFileSync(mapFile, "utf8")), mapDir: path.dirname(mapFile) };
      }
    } catch {}
    // Without a usable input map, map every line to itself.
    const mappings = code.split("\n").map((_, i) => (i ? "AACA" : "AAAA"));
    const map = {
      version: 3,
      sources: [file],
      sourcesContent: [code],
      names: [],
      mappings: mappings.join(";"),
    };
    return { map, mapDir: path.dirname(file) };
  }

  return {
    name: "figma-linked-package-sourcemaps",
    enforce: "pre",
    load(id) {
      // Leave queried imports such as ?raw and ?url to Vite's own loaders.
      if (id.includes("?") || !/\.[cm]?[jt]sx?$/.test(id) || !installedPath(id)) return null;

      const code = fs.readFileSync(id, "utf8");
      const { map, mapDir } = readSourceMap(id, code);
      const sourceRoot = path.resolve(mapDir, map.sourceRoot ?? "");
      map.sources = map.sources.map((source: string) => {
        const original = path.resolve(sourceRoot, source);
        return installedPath(original) ?? original;
      });
      delete map.sourceRoot;
      return { code: code.replace(sourceMappingUrl, ""), map };
    },
  };
}

type CourseRecord = {
  id: string;
  code: string;
  title: string;
  category: string;
  audience: string;
  duration: string;
  description: string;
  objective: string;
  overview: string;
  outcomeHighlights: string[];
  prerequisites: string;
  sections: { title: string; topics: string[] }[];
  projects: string[];
};

type SiteRecord = {
  contact: {
    phone: string;
    tel: string;
    whatsapp: string;
    email: string;
    address: string;
    map: string;
    mapShare: string;
    directions: string;
    hours: string;
  };
  categories: Record<string, { label: string; short: string }>;
  faqs: readonly (readonly [string, string])[];
};

function loadTsModule<T>(filePath: string): T {
  const source = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} as Record<string, unknown> };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    require: () => ({}),
  };
  vm.runInNewContext(outputText, sandbox, { filename: filePath });
  return mod.exports as T;
}

function escapeAttr(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeHtml(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function replaceMetaOrTitle(
  html: string,
  opts: {
    title: string;
    description: string;
    keywords: string;
    canonical: string;
    robots?: string;
    ogImage: string;
    dynamicSchema?: object;
    noscriptHtml: string;
  },
): string {
  const robotsVal = opts.robots ?? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(opts.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="${escapeAttr(opts.description)}">`)
    .replace(/<meta name="keywords" content="[^"]*">/i, `<meta name="keywords" content="${escapeAttr(opts.keywords)}">`)
    .replace(/<meta name="robots" content="[^"]*">/i, `<meta name="robots" content="${escapeAttr(robotsVal)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${escapeAttr(opts.canonical)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/i, `<meta property="og:title" content="${escapeAttr(opts.title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/i, `<meta property="og:description" content="${escapeAttr(opts.description)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/i, `<meta property="og:url" content="${escapeAttr(opts.canonical)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/i, `<meta property="og:image" content="${escapeAttr(opts.ogImage)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/i, `<meta name="twitter:title" content="${escapeAttr(opts.title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/i, `<meta name="twitter:description" content="${escapeAttr(opts.description)}">`)
    .replace(/<noscript>[\s\S]*?<\/noscript>/i, `<noscript>\n${opts.noscriptHtml}\n    </noscript>`);

  if (opts.dynamicSchema) {
    out = out.replace(/<script id="csc-org-jsonld"[\s\S]*?<\/script>\s*/i, "");
    const jsonTag = `<script id="dynamic-jsonld" type="application/ld+json">${JSON.stringify(opts.dynamicSchema)}</script>`;
    out = out.replace("</head>", `  ${jsonTag}\n  </head>`);
  } else {
    out = out.replace(/<script id="csc-org-jsonld"[\s\S]*?<\/script>\s*/i, "");
  }
  return out;
}

/** Build-time SEO generator: meta tags, JSON-LD graphs, per-route pre-rendered HTML shells, sitemap.xml, and robots.txt. */
function cscSeoPlugin(config: FigmaSiteConfiguration): Plugin {
  const siteUrl = (process.env.VITE_SITE_URL || config.siteUrl || "https://yogesh-yogi-s.github.io/CSC-PULIAMPATTI-FIGMA-YOGI").replace(/\/+$/, "");
  const indexable = config.robots?.index !== false;
  const ogImg = config.openGraph?.image
    ? (config.openGraph.image.startsWith("http") ? config.openGraph.image : `${siteUrl}${config.openGraph.image}`)
    : `${siteUrl}/og-cover.png`;

  const loadSeoData = () => {
    const { courses } = loadTsModule<{ courses: CourseRecord[] }>(path.resolve(__dirname, "src/data/courses.ts"));
    const { contact, categories, faqs } = loadTsModule<SiteRecord>(path.resolve(__dirname, "src/data/site.ts"));
    return { courses, contact, categories, faqs };
  };

  const buildRobotsTxt = () =>
    indexable
      ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
      : `User-agent: *\nDisallow: /\n`;

  const buildSitemapXml = () => {
    const { courses } = loadSeoData();
    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      { loc: `${siteUrl}/`, changefreq: "weekly", priority: "1.0" },
      { loc: `${siteUrl}/courses`, changefreq: "weekly", priority: "0.9" },
      { loc: `${siteUrl}/admissions`, changefreq: "monthly", priority: "0.85" },
      ...courses.map((c) => ({
        loc: `${siteUrl}/courses/${c.id}`,
        changefreq: "monthly",
        priority: "0.85",
      })),
    ];
    const entries = urls
      .map(
        (u) =>
          `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
      )
      .join("\n");
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
  };

  return {
    name: "csc-seo-prerender",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url?.split("?")[0];
        if (indexable && urlPath === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(buildRobotsTxt());
          return;
        }
        if (indexable && urlPath === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(buildSitemapXml());
          return;
        }
        next();
      });
    },
    transformIndexHtml: {
      order: "post",
      handler(html) {
        if (!indexable) return html;
        const { courses, contact, faqs } = loadSeoData();
        const orgAddress = {
          "@type": "PostalAddress",
          streetAddress: "Bala Gokulam Complex, 170 Sathy Main Rd",
          addressLocality: "Punjai Puliampatti",
          addressRegion: "Tamil Nadu",
          postalCode: "638459",
          addressCountry: "IN",
        };
        const homeGraph = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": ["EducationalOrganization", "LocalBusiness"],
              "@id": `${siteUrl}/#organization`,
              name: "CSC Computer Education — Puliampatti",
              alternateName: [
                "CSC Puliampatti",
                "CSC Computer Software College Puliampatti",
                "CSC Punjai Puliampatti",
                "King Institute CSC Puliampatti",
              ],
              url: `${siteUrl}/`,
              logo: `${siteUrl}/apple-touch-icon.png`,
              image: ogImg,
              description: config.description ?? "",
              foundingDate: "1986",
              founder: { "@type": "Person", name: "Mr. T. Iyamperumal, M.E." },
              telephone: "+91-90424-73352",
              email: contact.email,
              identifier: "Govt Code 33411",
              hasCredential: "ISO 9001:2015",
              address: orgAddress,
              geo: { "@type": "GeoCoordinates", latitude: 11.3508, longitude: 77.1672 },
              hasMap: contact.mapShare,
              sameAs: [contact.mapShare, contact.map],
              areaServed: [
                "Puliampatti",
                "Punjai Puliampatti",
                "Sathyamangalam",
                "Annur",
                "Gobichettipalayam",
                "Avinashi",
                "Mettupalayam",
                "Erode",
                "Coimbatore",
                "Tamil Nadu",
              ],
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                  opens: "09:00",
                  closes: "19:00",
                },
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "CSC Computer Education Puliampatti Courses",
                itemListElement: courses.map((c) => ({
                  "@type": "Course",
                  name: c.title,
                  courseCode: c.code,
                  description: c.description,
                  url: `${siteUrl}/courses/${c.id}`,
                })),
              },
            },
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              url: `${siteUrl}/`,
              name: "CSC Computer Education · Puliampatti",
              publisher: { "@id": `${siteUrl}/#organization` },
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: `${siteUrl}/courses?q={search_term_string}`,
                },
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "FAQPage",
              mainEntity: faqs.map(([q, a]) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        };

        const homeKeywords =
          "CSC, Puliampatti, education, computer, CSC Puliampatti, Punjai Puliampatti, Erode, 638459, computer education, computer centre, computer class, computer courses, Tally, TallyPrime, Python, Java, HDCA, DCA, ADCA, CCA, Full Stack, AI, Data Science, Cloud, Cybersecurity, Excel, MS Office, Sathyamangalam, Annur, Gobichettipalayam, Avinashi, CSC Computer Education, CSC Computer Education Puliampatti, computer institute in Puliampatti, Tally course Puliampatti, Python course Puliampatti, computer coaching centre near me";

        const seoHeadTags = [
          `<link rel="canonical" href="${escapeAttr(`${siteUrl}/`)}">`,
          `<link rel="alternate" hreflang="en-IN" href="${escapeAttr(`${siteUrl}/`)}">`,
          `<link rel="alternate" hreflang="x-default" href="${escapeAttr(`${siteUrl}/`)}">`,
          `<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`,
          `<meta name="theme-color" content="#f3efe6">`,
          `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
          `<meta name="googlebot" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`,
          `<meta name="keywords" content="${escapeAttr(homeKeywords)}">`,
          `<meta name="author" content="CSC Computer Education, Puliampatti">`,
          `<meta name="geo.region" content="IN-TN">`,
          `<meta name="geo.placename" content="Punjai Puliampatti, Puliampatti, Erode, Tamil Nadu">`,
          `<meta name="geo.position" content="11.3508;77.1672">`,
          `<meta name="ICBM" content="11.3508, 77.1672">`,
          `<meta property="og:type" content="website">`,
          `<meta property="og:locale" content="en_IN">`,
          `<meta property="og:site_name" content="CSC Computer Education · Puliampatti">`,
          `<meta property="og:url" content="${escapeAttr(`${siteUrl}/`)}">`,
          `<meta property="og:image:width" content="1200">`,
          `<meta property="og:image:height" content="630">`,
          `<meta property="og:image:alt" content="CSC Computer Education in Puliampatti, Tamil Nadu">`,
          `<meta name="twitter:title" content="${escapeAttr(config.title ?? "CSC Computer Education Puliampatti")}">`,
          `<meta name="twitter:description" content="${escapeAttr(config.description ?? "")}">`,
          `<script id="csc-org-jsonld" type="application/ld+json">${JSON.stringify(homeGraph)}</script>`,
        ].join("\n    ");

        const homeNoscript = `<noscript>
      <main>
        <h1>CSC Computer Education — Puliampatti computer courses</h1>
        <p>${escapeHtml(config.description ?? "")}</p>
        <p>Address: ${escapeHtml(contact.address)} · Hours: ${escapeHtml(contact.hours)} · Phone: ${escapeHtml(contact.phone)}</p>
        <h2>Courses Offered</h2>
        <ul>${courses.map((c) => `<li><a href="/courses/${escapeAttr(c.id)}">${escapeHtml(c.code)} — ${escapeHtml(c.title)} (${escapeHtml(c.duration)})</a></li>`).join("")}</ul>
        <h2>Frequently Asked Questions</h2>
        <dl>${faqs.map(([q, a]) => `<dt>${escapeHtml(q)}</dt><dd>${escapeHtml(a)}</dd>`).join("")}</dl>
      </main>
    </noscript>`;

        return html
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(config.title ?? "CSC Computer Education Puliampatti")}</title>`)
          .replace(/<meta property="og:image" content="[^"]*">/i, `<meta property="og:image" content="${escapeAttr(ogImg)}">`)
          .replace(/<meta name="twitter:image" content="[^"]*">/i, `<meta name="twitter:image" content="${escapeAttr(ogImg)}">`)
          .replace("</head>", `    ${seoHeadTags}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root"></div>\n    ${homeNoscript}`);
      },
    },
    closeBundle() {
      if (!indexable) return;
      const distDir = path.resolve(__dirname, "dist");
      const baseIndexPath = path.join(distDir, "index.html");
      if (!fs.existsSync(baseIndexPath)) return;

      const baseHtml = fs.readFileSync(baseIndexPath, "utf8");
      const { courses, contact, categories } = loadSeoData();

      fs.writeFileSync(path.join(distDir, "robots.txt"), buildRobotsTxt(), "utf8");
      fs.writeFileSync(path.join(distDir, "sitemap.xml"), buildSitemapXml(), "utf8");

      const orgSummary = {
        "@type": "EducationalOrganization",
        name: "CSC Computer Education — Puliampatti",
        telephone: contact.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Bala Gokulam Complex, 170 Sathy Main Rd",
          addressLocality: "Punjai Puliampatti",
          addressRegion: "Tamil Nadu",
          postalCode: "638459",
          addressCountry: "IN",
        },
      };

      // /courses catalog route
      const coursesDir = path.join(distDir, "courses");
      fs.mkdirSync(coursesDir, { recursive: true });
      fs.writeFileSync(
        path.join(coursesDir, "index.html"),
        replaceMetaOrTitle(baseHtml, {
          title: "Computer Courses in Puliampatti | CSC Computer Education",
          description:
            "Browse 19 computer courses in Puliampatti at CSC Computer Education. Compare course outlines and durations for TallyPrime, Python, programming, office applications, data science and more.",
          keywords:
            "courses, CSC courses, Puliampatti, computer courses, HDCA, DCA, ADCA, CCA, DMO, Tally, TallyPrime, GST, Python, Java, C, C++, HTML, SQL, MongoDB, Django, Spring Boot, Full Stack, AI, Data Science, Power BI, R, Cloud, Hadoop, Spark, Cybersecurity, Ethical Hacking, Excel, VBA, CSC Puliampatti, computer class Puliampatti, Tally course Puliampatti, Python course Erode, coding classes Sathyamangalam, CSC Computer Education courses",
          canonical: `${siteUrl}/courses`,
          ogImage: ogImg,
          dynamicSchema: {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: "Computer Courses at CSC Computer Education, Puliampatti",
                url: `${siteUrl}/courses`,
                mainEntity: {
                  "@type": "ItemList",
                  itemListElement: courses.map((c, idx) => ({
                    "@type": "ListItem",
                    position: idx + 1,
                    url: `${siteUrl}/courses/${c.id}`,
                    name: `${c.code} — ${c.title}`,
                  })),
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                  { "@type": "ListItem", position: 2, name: "Courses", item: `${siteUrl}/courses` },
                ],
              },
            ],
          },
          noscriptHtml: `<main><h1>All 19 Computer Courses — CSC Computer Education Puliampatti</h1><p>Address: ${escapeHtml(contact.address)} · ${escapeHtml(contact.hours)} · ${escapeHtml(contact.phone)}</p><ul>${courses.map((c) => `<li><a href="/courses/${escapeAttr(c.id)}">${escapeHtml(c.code)} · ${escapeHtml(c.title)} (${escapeHtml(c.duration)} · ${escapeHtml(categories[c.category]?.label ?? c.category)})</a> — ${escapeHtml(c.description)}</li>`).join("")}</ul></main>`,
        }),
        "utf8",
      );

      // /admissions route
      const admitDir = path.join(distDir, "admissions");
      fs.mkdirSync(admitDir, { recursive: true });
      fs.writeFileSync(
        path.join(admitDir, "index.html"),
        replaceMetaOrTitle(baseHtml, {
          title: "Computer Course Admissions | CSC Puliampatti",
          description:
            "Ask about admissions and a free 30-minute demo at CSC Computer Education, Puliampatti. Choose from 19 computer courses and contact the team on +91 90424 73352.",
          keywords:
            "admission, enquiry, apply, demo, CSC, Puliampatti, CSC admission, computer admission, free demo, phone, contact, WhatsApp, address, timings, CSC Puliampatti, Punjai Puliampatti, Erode, 638459, Sathy Main Road, 90424 73352, Sathyamangalam, Annur, CSC Puliampatti admission, computer class admission, join computer course, CSC contact number",
          canonical: `${siteUrl}/admissions`,
          ogImage: ogImg,
          dynamicSchema: {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "ContactPage",
                name: "Computer Course Admissions at CSC Computer Education, Puliampatti",
                url: `${siteUrl}/admissions`,
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                  { "@type": "ListItem", position: 2, name: "Admissions", item: `${siteUrl}/admissions` },
                ],
              },
            ],
          },
          noscriptHtml: `<main><h1>Computer Course Admissions — CSC Computer Education Puliampatti</h1><p>Visit us at ${escapeHtml(contact.address)} (${escapeHtml(contact.hours)}) or call ${escapeHtml(contact.phone)} to ask about our 19 computer courses and a free 30-minute demo.</p></main>`,
        }),
        "utf8",
      );

      // /courses/:id pages for all 19 courses
      for (const c of courses) {
        const courseDir = path.join(coursesDir, c.id);
        fs.mkdirSync(courseDir, { recursive: true });
        const hours = parseInt(c.duration, 10);
        const courseCanonical = `${siteUrl}/courses/${c.id}`;
        const courseSchema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Course",
              name: c.title,
              courseCode: c.code,
              description: c.description,
              url: courseCanonical,
              ...(hours > 0 ? { timeRequired: `PT${hours}H` } : {}),
              educationalCredentialAwarded: "ISO 9001:2015 Certificate (Govt code 33411)",
              teaches: c.outcomeHighlights,
              provider: orgSummary,
              hasCourseInstance: {
                "@type": "CourseInstance",
                courseMode: "onsite",
                inLanguage: ["en", "ta"],
                location: { "@type": "Place", name: "CSC Computer Education Centre, Puliampatti", address: contact.address },
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
                { "@type": "ListItem", position: 2, name: "Courses", item: `${siteUrl}/courses` },
                { "@type": "ListItem", position: 3, name: c.code, item: courseCanonical },
              ],
            },
          ],
        };

        fs.writeFileSync(
          path.join(courseDir, "index.html"),
          replaceMetaOrTitle(baseHtml, {
            title: `${c.title} (${c.code}) in Puliampatti · CSC Computer Education`,
            description: `Study ${c.title} (${c.code}) at CSC Computer Education in Puliampatti. ${c.description}`,
            keywords: `${c.code}, ${c.title}, CSC, Puliampatti, Erode, ${c.code} course, CSC ${c.code}, ${c.code} Puliampatti, computer course, ${c.outcomeHighlights.join(", ")}, ${categories[c.category]?.short ?? c.category}, Sathyamangalam, Annur, CSC Computer Education, ${c.title} in Puliampatti`,
            canonical: courseCanonical,
            ogImage: ogImg,
            dynamicSchema: courseSchema,
            noscriptHtml: `<main><h1>${escapeHtml(c.title)} (${escapeHtml(c.code)})</h1><p>${escapeHtml(c.duration)} · ${escapeHtml(categories[c.category]?.label ?? c.category)} · ISO 9001:2015 Certificate</p><p>${escapeHtml(c.description)}</p><p>${escapeHtml(c.objective)}</p><h2>Syllabus</h2><ul>${c.sections.map((s) => `<li><strong>${escapeHtml(s.title)}</strong>: ${escapeHtml(s.topics.join("; "))}</li>`).join("")}</ul><p>Enquire: ${escapeHtml(contact.phone)} · ${escapeHtml(contact.address)}</p></main>`,
          }),
          "utf8",
        );
      }

      // 404.html fallback for static hosts
      fs.writeFileSync(
        path.join(distDir, "404.html"),
        replaceMetaOrTitle(baseHtml, {
          title: "Page not found · CSC Computer Education Puliampatti",
          description: "Explore 19 computer courses at CSC Computer Education, Puliampatti.",
          keywords: "CSC, Puliampatti, CSC Computer Education, computer courses Puliampatti",
          canonical: `${siteUrl}/`,
          robots: "noindex, nofollow",
          ogImage: ogImg,
          noscriptHtml: `<main><h1>Page not found</h1><p><a href="/">Return to CSC Computer Education Puliampatti</a> or <a href="/courses">browse all 19 courses</a>.</p></main>`,
        }),
        "utf8",
      );
    },
  };
}
