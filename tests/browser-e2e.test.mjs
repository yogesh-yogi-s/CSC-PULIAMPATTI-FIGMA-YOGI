import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');

function findBrowserExecutable() {
  const candidates = [
    process.env.E2E_BROWSER_PATH,
    process.env.CHROME_PATH,
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(`No local Edge or Chrome executable found. Checked: ${candidates.join(', ')}`);
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

function killProcessTree(proc) {
  if (!proc || proc.pid == null) return;
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    } catch {
      // ignore
    }
  } else {
    try {
      proc.kill('SIGKILL');
    } catch {
      // ignore
    }
  }
}

async function waitForHttpReady(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Preview server did not become ready at ${url}: ${lastErr?.message || 'timeout'}`);
}

async function startPreviewServer() {
  const distIndex = path.join(ROOT, 'dist', 'index.html');
  assert.ok(fs.existsSync(distIndex), 'dist/index.html must exist before running browser E2E tests (run npm run build)');

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const proc = spawn(
    'cmd.exe',
    [
      '/c',
      'npm.cmd',
      'run',
      'preview',
      '--',
      '--port',
      String(port),
      '--host',
      '127.0.0.1',
      '--strictPort',
      '--bypass-lock',
    ],
    {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    },
  );

  let output = '';
  proc.stdout.on('data', (d) => {
    output += d.toString();
  });
  proc.stderr.on('data', (d) => {
    output += d.toString();
  });

  try {
    await waitForHttpReady(baseUrl, 15000);
  } catch (err) {
    killProcessTree(proc);
    throw new Error(`${err.message}\nPreview output:\n${output}`);
  }

  return {
    baseUrl,
    stop: () => killProcessTree(proc),
  };
}

class CdpConnection {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.eventHandlers = new Set();

    ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(typeof evt.data === 'string' ? evt.data : evt.data.toString());
      if (msg.id != null) {
        const entry = this.pending.get(msg.id);
        if (!entry) return;
        this.pending.delete(msg.id);
        clearTimeout(entry.timer);
        if (msg.error) {
          entry.reject(new Error(`CDP ${entry.method} failed: ${msg.error.message} (${msg.error.code})`));
        } else {
          entry.resolve(msg.result ?? {});
        }
      } else {
        for (const fn of this.eventHandlers) fn(msg);
      }
    });

    ws.addEventListener('close', () => {
      for (const [, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.reject(new Error('CDP WebSocket closed'));
      }
      this.pending.clear();
    });
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    const id = this.nextId++;
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out after ${timeoutMs}ms`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer, method });
      this.ws.send(JSON.stringify(payload));
    });
  }

  onEvent(fn) {
    this.eventHandlers.add(fn);
    return () => this.eventHandlers.delete(fn);
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function launchBrowser() {
  const exe = findBrowserExecutable();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csc-e2e-'));

  const proc = spawn(
    exe,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu-sandbox',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--disable-dev-shm-usage',
      '--window-size=1280,800',
      'about:blank',
    ],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    },
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const deadline = setTimeout(() => {
      reject(new Error(`Timed out waiting for DevTools WebSocket URL. stderr:\n${stderrBuf}`));
    }, 15000);

    const checkDevToolsPortFile = () => {
      const activePortFile = path.join(userDataDir, 'DevToolsActivePort');
      if (fs.existsSync(activePortFile)) {
        const lines = fs.readFileSync(activePortFile, 'utf8').trim().split(/\r?\n/);
        if (lines.length >= 2 && /^\d+$/.test(lines[0])) {
          clearTimeout(deadline);
          clearInterval(pollFile);
          resolve(`ws://127.0.0.1:${lines[0]}${lines[1]}`);
        }
      }
    };
    const pollFile = setInterval(checkDevToolsPortFile, 100);

    proc.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const match = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(deadline);
        clearInterval(pollFile);
        resolve(match[1]);
      }
    });

    proc.on('exit', (code) => {
      clearTimeout(deadline);
      clearInterval(pollFile);
      reject(new Error(`Browser exited early with code ${code}. stderr:\n${stderrBuf}`));
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', (e) => reject(new Error(`WebSocket error: ${e.message || 'failed'}`)), { once: true });
  });

  const cdp = new CdpConnection(ws);

  async function openIsolatedPage(viewport = { width: 1280, height: 800, mobile: false }) {
    const { browserContextId } = await cdp.send('Target.createBrowserContext');
    const { targetId } = await cdp.send('Target.createTarget', {
      url: 'about:blank',
      browserContextId,
    });
    const { sessionId } = await cdp.send('Target.attachToTarget', {
      targetId,
      flatten: true,
    });

    const pageErrors = [];
    const consoleErrors = [];

    const offEvent = cdp.onEvent((msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') {
        const desc =
          msg.params?.exceptionDetails?.exception?.description ||
          msg.params?.exceptionDetails?.text ||
          'Uncaught exception';
        pageErrors.push(desc);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(text);
      }
    });

    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: viewport.mobile ? 2 : 1,
      mobile: Boolean(viewport.mobile),
    }, sessionId);

    // Install early CLS observer on every navigation in this page
    await cdp.send(
      'Page.addScriptToEvaluateOnNewDocument',
      {
        source: `
          (() => {
            window.__e2eCls = 0;
            window.__e2eClsEntries = [];
            if ('PerformanceObserver' in window) {
              try {
                const po = new PerformanceObserver((list) => {
                  for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                      window.__e2eCls += entry.value;
                      window.__e2eClsEntries.push(entry.value);
                    }
                  }
                });
                po.observe({ type: 'layout-shift', buffered: true });
              } catch {}
            }
          })();
        `,
      },
      sessionId,
    );

    const evaluate = async (expression) => {
      const res = await cdp.send(
        'Runtime.evaluate',
        { expression, awaitPromise: true, returnByValue: true },
        sessionId,
      );
      if (res.exceptionDetails) {
        const desc =
          res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Evaluation failed';
        throw new Error(`Runtime.evaluate exception: ${desc}`);
      }
      return res.result?.value;
    };

    const waitFor = async (predicateExpr, timeoutMs = 8000, intervalMs = 50, label = predicateExpr) => {
      const deadline = Date.now() + timeoutMs;
      let lastErr;
      let lastVal;
      while (Date.now() < deadline) {
        try {
          lastVal = await evaluate(predicateExpr);
          if (lastVal) return lastVal;
        } catch (err) {
          lastErr = err?.message || String(err);
        }
        await new Promise((r) => setTimeout(r, intervalMs));
      }
      let diag = '';
      try {
        diag = JSON.stringify(
          await evaluate(
            `({ href: location.href, readyState: document.readyState, rootLen: document.querySelector('#root')?.innerHTML.length ?? -1 })`,
          ),
        );
      } catch (e) {
        diag = e?.message || String(e);
      }
      throw new Error(
        `Timed out after ${timeoutMs}ms waiting for: ${label} (lastVal=${JSON.stringify(lastVal)}, lastErr=${lastErr}, diag=${diag})`,
      );
    };

    const navigate = async (url, { waitUntilLoad = true } = {}) => {
      await cdp.send('Page.navigate', { url }, sessionId);
      if (waitUntilLoad) {
        await waitFor(
          `document.readyState === 'complete' && Boolean(document.querySelector('#root > *'))`,
          25000,
          50,
          `page load & React mount at ${url}`,
        );
      }
    };

    const reload = async () => {
      await cdp.send('Page.reload', { ignoreCache: false }, sessionId);
      await waitFor(
        `document.readyState === 'complete' && Boolean(document.querySelector('.site-header'))`,
        20000,
        40,
        'reload mount',
      );
    };

    const setViewport = async (width, height, mobile = width <= 760) => {
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        {
          width,
          height,
          deviceScaleFactor: mobile ? 2 : 1,
          mobile,
        },
        sessionId,
      );
      await evaluate(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    };

    const setReducedMotion = async (enabled) => {
      await cdp.send(
        'Emulation.setEmulatedMedia',
        {
          features: [
            {
              name: 'prefers-reduced-motion',
              value: enabled ? 'reduce' : 'no-preference',
            },
          ],
        },
        sessionId,
      );
    };

    const close = async () => {
      offEvent();
      try {
        await cdp.send('Target.disposeBrowserContext', { browserContextId });
      } catch {
        // ignore
      }
    };

    return {
      sessionId,
      pageErrors,
      consoleErrors,
      evaluate,
      waitFor,
      navigate,
      reload,
      setViewport,
      setReducedMotion,
      close,
    };
  }

  async function closeAll() {
    cdp.close();
    killProcessTree(proc);
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }

  return { openIsolatedPage, closeAll };
}

const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));

test('CSC Puliampatti Browser E2E (R1-R4)', { timeout: 150000 }, async (t) => {
  const preview = await startPreviewServer();
  const browser = await launchBrowser();

  try {
    await t.test('R1: Fresh session map-first intro -> settle -> reveal, then immediate same-session reload', async () => {
      const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
      try {
        // Start navigation without blocking on full load so we catch the initial intro state immediately
        await page.navigate(`${preview.baseUrl}/`, { waitUntilLoad: false });
        await page.waitFor(
          `Boolean(document.querySelector('.hero-map') && document.querySelector('.site-header') && document.querySelector('.post-hero'))`,
          25000,
          25,
          'initial hero & shell DOM',
        );

        const initial = await page.evaluate(`(() => {
          const getState = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const cs = getComputedStyle(el);
            const rect = el.getBoundingClientRect();
            return {
              opacity: cs.opacity,
              visibility: cs.visibility,
              inert: Boolean(el.inert || el.hasAttribute('inert')),
              width: rect.width,
              height: rect.height,
            };
          };
          return {
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            storage: sessionStorage.getItem('csc_intro_played'),
            map: getState('.hero-map'),
            header: getState('.site-header'),
            copy: getState('.hero-copy'),
            postHero: getState('.post-hero'),
            footer: getState('.site-footer'),
          };
        })()`);

        assert.equal(initial.introAttr, 'active', 'Fresh load on / should start with data-intro="active"');
        assert.notEqual(initial.storage, '1', 'sessionStorage csc_intro_played must not be set before map settles');
        assert.ok(initial.map && initial.map.visibility === 'visible' && Number(initial.map.opacity) > 0, 'Map must be visible during intro');
        assert.ok(initial.map.width > 50 && initial.map.height > 50, 'Map must occupy non-zero dimensions');

        for (const [name, state] of [
          ['.site-header', initial.header],
          ['.hero-copy', initial.copy],
          ['.post-hero', initial.postHero],
          ['.site-footer', initial.footer],
        ]) {
          assert.ok(state, `Expected ${name} in DOM`);
          assert.ok(
            state.opacity === '0' || state.visibility === 'hidden',
            `${name} must stay hidden initially during map-first intro (got opacity=${state.opacity}, visibility=${state.visibility})`,
          );
          assert.equal(state.inert, true, `${name} must be inert during map-first intro`);
        }

        // Wait for GPS pin, map drawing, locations cascade, and settle reveal (~8.6s)
        await page.waitFor(
          `sessionStorage.getItem('csc_intro_played') === '1' && getComputedStyle(document.querySelector('.site-header')).opacity === '1' && getComputedStyle(document.querySelector('.hero-copy')).opacity === '1'`,
          13000,
          60,
          'intro completion & reveal',
        );

        const settled = await page.evaluate(`(() => {
          const check = (sel) => {
            const el = document.querySelector(sel);
            const cs = getComputedStyle(el);
            return {
              opacity: cs.opacity,
              visibility: cs.visibility,
              inert: Boolean(el.inert || el.hasAttribute('inert')),
            };
          };
          return {
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            storage: sessionStorage.getItem('csc_intro_played'),
            header: check('.site-header'),
            copy: check('.hero-copy'),
            postHero: check('.post-hero'),
            footer: check('.site-footer'),
          };
        })()`);

        assert.equal(settled.introAttr, 'done');
        assert.equal(settled.storage, '1');
        for (const [name, state] of [
          ['.site-header', settled.header],
          ['.hero-copy', settled.copy],
          ['.post-hero', settled.postHero],
          ['.site-footer', settled.footer],
        ]) {
          assert.equal(state.opacity, '1', `${name} must reveal to opacity: 1`);
          assert.equal(state.visibility, 'visible', `${name} must become visibility: visible`);
          assert.equal(state.inert, false, `${name} must become non-inert after reveal`);
        }

        // Same-session reload must show all sections immediately without replaying blocking intro
        await page.reload();
        const reloaded = await page.evaluate(`(() => {
          const check = (sel) => {
            const el = document.querySelector(sel);
            const cs = getComputedStyle(el);
            return {
              opacity: cs.opacity,
              visibility: cs.visibility,
              inert: Boolean(el.inert || el.hasAttribute('inert')),
            };
          };
          return {
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            storage: sessionStorage.getItem('csc_intro_played'),
            header: check('.site-header'),
            copy: check('.hero-copy'),
            postHero: check('.post-hero'),
            footer: check('.site-footer'),
          };
        })()`);

        assert.equal(reloaded.introAttr, 'done', 'Reload in same session must start with data-intro="done"');
        assert.equal(reloaded.storage, '1');
        for (const [name, state] of [
          ['.site-header', reloaded.header],
          ['.hero-copy', reloaded.copy],
          ['.post-hero', reloaded.postHero],
          ['.site-footer', reloaded.footer],
        ]) {
          assert.equal(state.opacity, '1', `Reloaded ${name} must immediately be opacity: 1`);
          assert.equal(state.visibility, 'visible', `Reloaded ${name} must immediately be visible`);
          assert.equal(state.inert, false, `Reloaded ${name} must immediately be interactive`);
        }

        assert.deepEqual(page.pageErrors, [], `Unexpected page errors: ${page.pageErrors.join('; ')}`);
        assert.deepEqual(page.consoleErrors, [], `Unexpected console errors: ${page.consoleErrors.join('; ')}`);
      } finally {
        await page.close();
      }
    });

    await t.test('R1: prefers-reduced-motion: reduce, /courses, and /#lab bypass blocking intro immediately', async () => {
      // 1) prefers-reduced-motion: reduce on /
      {
        const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
        try {
          await page.setReducedMotion(true);
          await page.navigate(`${preview.baseUrl}/`);
          const state = await page.evaluate(`(() => ({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            headerOpacity: getComputedStyle(document.querySelector('.site-header')).opacity,
            copyOpacity: getComputedStyle(document.querySelector('.hero-copy')).opacity,
            postOpacity: getComputedStyle(document.querySelector('.post-hero')).opacity,
            footerOpacity: getComputedStyle(document.querySelector('.site-footer')).opacity,
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
          }))()`);

          assert.equal(state.introAttr, 'done');
          assert.equal(state.headerOpacity, '1');
          assert.equal(state.copyOpacity, '1');
          assert.equal(state.postOpacity, '1');
          assert.equal(state.footerOpacity, '1');
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }

      // 2) Direct load of /courses
      {
        const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
        try {
          await page.navigate(`${preview.baseUrl}/courses`);
          const state = await page.evaluate(`(() => ({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            headerOpacity: getComputedStyle(document.querySelector('.site-header')).opacity,
            footerOpacity: getComputedStyle(document.querySelector('.site-footer')).opacity,
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
            hasPage: Boolean(document.querySelector('.page')),
          }))()`);

          assert.equal(state.introAttr, 'done');
          assert.equal(state.hasPage, true);
          assert.equal(state.headerOpacity, '1');
          assert.equal(state.footerOpacity, '1');
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }

      // 3) Direct load of /#lab
      {
        const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
        try {
          await page.navigate(`${preview.baseUrl}/#lab`);
          const state = await page.evaluate(`(() => ({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            headerOpacity: getComputedStyle(document.querySelector('.site-header')).opacity,
            postOpacity: getComputedStyle(document.querySelector('.post-hero')).opacity,
            footerOpacity: getComputedStyle(document.querySelector('.site-footer')).opacity,
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
          }))()`);

          assert.equal(state.introAttr, 'done');
          assert.equal(state.headerOpacity, '1');
          assert.equal(state.postOpacity, '1');
          assert.equal(state.footerOpacity, '1');
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }
    });

    await t.test('R2: Header & Footer CSC logo renders crisply (380x204) without aspect distortion or overflow', async () => {
      const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
      try {
        await page.setReducedMotion(true);
        await page.navigate(`${preview.baseUrl}/`);
        await page.waitFor(`Boolean(document.querySelector('.brand img')?.complete)`, 6000, 50, 'header logo load');

        for (const [w, h, mobile] of [
          [1280, 800, false],
          [375, 812, true],
          [320, 568, true],
        ]) {
          await page.setViewport(w, h, mobile);
          const logo = await page.evaluate(`(() => {
            const img = document.querySelector('.brand img');
            const header = document.querySelector('.site-header');
            const imgRect = img.getBoundingClientRect();
            const hdrRect = header.getBoundingClientRect();
            return {
              complete: img.complete,
              naturalWidth: img.naturalWidth,
              naturalHeight: img.naturalHeight,
              src: img.currentSrc || img.src,
              width: imgRect.width,
              height: imgRect.height,
              hdrRight: hdrRect.right,
              hdrScrollWidth: header.scrollWidth,
              hdrClientWidth: header.clientWidth,
              innerWidth: window.innerWidth,
            };
          })()`);

          assert.equal(logo.complete, true, `Header logo must finish loading at ${w}px`);
          assert.equal(logo.naturalWidth, 380, 'Header logo naturalWidth must be 380');
          assert.equal(logo.naturalHeight, 204, 'Header logo naturalHeight must be 204');
          assert.match(logo.src, /\.webp(?:\?|$)/i, `Header logo must be served as .webp (got ${logo.src})`);
          assert.ok(logo.width > 0 && logo.height > 0, 'Header logo must have non-zero rendered size');
          const ratioDiff = Math.abs(logo.width / logo.height - 380 / 204);
          assert.ok(ratioDiff < 0.08, `Header logo aspect ratio distorted at ${w}px (diff=${ratioDiff.toFixed(4)})`);
          assert.ok(logo.hdrRight <= logo.innerWidth + 1, `.site-header overflows viewport at ${w}px`);
          assert.ok(logo.hdrScrollWidth <= logo.hdrClientWidth + 1, `.site-header scrollWidth overflows at ${w}px`);
        }

        // Scroll footer into view to trigger lazy-loaded footer logo and verify it loads intact
        await page.evaluate(`document.querySelector('.site-footer')?.scrollIntoView({ behavior: 'instant' })`);
        await page.waitFor(
          `Boolean(document.querySelector('.footer-brand img')?.complete && document.querySelector('.footer-brand img')?.naturalWidth > 0)`,
          6000,
          50,
          'footer logo load',
        );
        const footerLogo = await page.evaluate(`(() => {
          const img = document.querySelector('.footer-brand img');
          return { naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight };
        })()`);
        assert.equal(footerLogo.naturalWidth, 380);
        assert.equal(footerLogo.naturalHeight, 204);
      } finally {
        await page.close();
      }
    });

    await t.test('R3: 60% blurred navbar background & zero horizontal overflow across mobile and desktop viewports', async () => {
      const page = await browser.openIsolatedPage({ width: 1280, height: 800, mobile: false });
      try {
        await page.setReducedMotion(true);
        await page.navigate(`${preview.baseUrl}/`);

        const viewports = [
          [320, 568, true],
          [375, 812, true],
          [760, 800, true],
          [761, 800, false],
          [1280, 800, false],
          [1440, 900, false],
        ];

        for (const [w, h, mobile] of viewports) {
          await page.setViewport(w, h, mobile);
          const metrics = await page.evaluate(`(() => {
            const hdr = document.querySelector('.site-header');
            const cs = getComputedStyle(hdr);
            return {
              backdropFilter: cs.backdropFilter || cs.webkitBackdropFilter || '',
              backgroundColor: cs.backgroundColor,
              docScrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
            };
          })()`);

          assert.match(
            metrics.backdropFilter,
            /blur\(\s*\d+(?:\.\d+)?px\s*\)/,
            `Navbar must have blur() backdropFilter at ${w}px (got "${metrics.backdropFilter}")`,
          );

          const rgbaMatch = metrics.backgroundColor.match(
            /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/,
          );
          assert.ok(rgbaMatch, `Unexpected header backgroundColor "${metrics.backgroundColor}" at ${w}px`);
          const alpha = rgbaMatch[4] === undefined ? 1 : Number(rgbaMatch[4]);
          assert.ok(
            Math.abs(alpha - 0.2) <= 0.05,
            `Navbar background alpha must be ~0.2 at ${w}px (got ${alpha} from ${metrics.backgroundColor})`,
          );

          assert.ok(
            metrics.docScrollWidth <= metrics.innerWidth,
            `Horizontal overflow detected at ${w}px: scrollWidth=${metrics.docScrollWidth} > innerWidth=${metrics.innerWidth}`,
          );
        }

        // Open mobile nav drawer on 375px and verify no horizontal overflow
        await page.setViewport(375, 812, true);
        await page.evaluate(`document.querySelector('.burger')?.click()`);
        await SLEEP(150);
        const drawerOverflow = await page.evaluate(`({
          isOpen: document.querySelector('.site-header')?.classList.contains('is-open'),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        })`);
        assert.equal(drawerOverflow.isOpen, true, 'Burger click should open mobile nav');
        assert.ok(
          drawerOverflow.scrollWidth <= drawerOverflow.innerWidth,
          `Mobile drawer caused horizontal overflow (${drawerOverflow.scrollWidth} > ${drawerOverflow.innerWidth})`,
        );
      } finally {
        await page.close();
      }
    });

    await t.test('R4: Zero CLS during fresh intro reveal & scroll-driven sections (WhyRoadmap, ReviewDeck) + zero errors', async () => {
      for (const vp of [
        { width: 1280, height: 800, mobile: false },
        { width: 375, height: 812, mobile: true },
      ]) {
        const page = await browser.openIsolatedPage(vp);
        try {
          await page.navigate(`${preview.baseUrl}/`);
          await page.waitFor(
            `sessionStorage.getItem('csc_intro_played') === '1' && getComputedStyle(document.querySelector('.site-header')).opacity === '1'`,
            13000,
            60,
            `intro settle at ${vp.width}px`,
          );

          // Scroll through #why and #reviews to exercise scroll-driven choreography
          await page.evaluate(`document.querySelector('#why')?.scrollIntoView({ behavior: 'instant' })`);
          await page.evaluate(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
          await SLEEP(250);
          await page.evaluate(`(() => {
            const why = document.querySelector('#why');
            if (why) window.scrollTo({ top: why.offsetTop + why.offsetHeight * 0.5, behavior: 'instant' });
          })()`);
          await page.evaluate(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
          await SLEEP(250);

          const whyActiveCount = await page.evaluate(`document.querySelectorAll('#why .why-step.is-on').length`);
          assert.ok(whyActiveCount >= 1, `Expected WhyRoadmap steps to activate on scroll at ${vp.width}px`);

          // Scroll into #reviews sticky deck
          await page.evaluate(`(() => {
            const rev = document.querySelector('#reviews');
            if (rev) window.scrollTo({ top: rev.offsetTop + 300, behavior: 'instant' });
          })()`);
          await page.evaluate(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
          await SLEEP(250);

          const reviewCheck = await page.evaluate(`(() => {
            const pin = document.querySelector('.reviews-pin');
            const cards = Array.from(document.querySelectorAll('.review-card'));
            return {
              pinPos: pin ? getComputedStyle(pin).position : '',
              cardCount: cards.length,
              anyBlurFilter: cards.some((c) => /blur|brightness/.test(c.style.filter || '')),
            };
          })()`);
          assert.equal(reviewCheck.pinPos, 'sticky', `.reviews-pin must preserve position: sticky at ${vp.width}px`);
          assert.ok(reviewCheck.cardCount >= 1, 'Expected ReviewDeck cards to be rendered');
          assert.equal(reviewCheck.anyBlurFilter, false, 'ReviewDeck cards must not animate filter: blur/brightness');

          await page.evaluate(`document.querySelector('.site-footer')?.scrollIntoView({ behavior: 'instant' })`);
          await SLEEP(200);

          const cls = await page.evaluate(`window.__e2eCls`);
          assert.ok(
            typeof cls === 'number' && cls <= 0.001,
            `Expected CLS === 0 (<= 0.001) during intro + scroll at ${vp.width}px, got ${cls}`,
          );

          assert.deepEqual(page.pageErrors, [], `Uncaught page errors at ${vp.width}px: ${page.pageErrors.join('; ')}`);
          assert.deepEqual(
            page.consoleErrors,
            [],
            `Console errors at ${vp.width}px: ${page.consoleErrors.join('; ')}`,
          );
        } finally {
          await page.close();
        }
      }
    });
  } finally {
    await browser.closeAll();
    preview.stop();
  }
});
