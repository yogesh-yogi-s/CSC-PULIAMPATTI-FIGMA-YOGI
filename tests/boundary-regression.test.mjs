import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function startDistServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST_DIR, reqPath === '/' ? 'index.html' : reqPath);
      if (!filePath.startsWith(DIST_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        stop: () => {
          server.closeAllConnections?.();
          return new Promise((r) => server.close(r));
        },
      });
    });
  });
}

function findBrowserExecutable() {
  for (const p of [
    process.env.E2E_BROWSER_PATH,
    process.env.CHROME_PATH,
    process.env.EDGE_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean)) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No local Edge or Chrome executable found');
}

function killProcessTree(proc) {
  if (!proc || proc.pid == null) return;
  if (process.platform === 'win32') {
    try {
      spawnSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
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
        if (msg.error) entry.reject(new Error(`CDP ${entry.method}: ${msg.error.message}`));
        else entry.resolve(msg.result ?? {});
      } else {
        for (const fn of this.eventHandlers) fn(msg);
      }
    });
  }

  send(method, params = {}, sessionId = undefined, timeoutMs = 15000) {
    const id = this.nextId++;
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`CDP ${method} timed out`));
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
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csc-reg-'));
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
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderrBuf = '';
    const deadline = setTimeout(() => reject(new Error(`DevTools timeout: ${stderrBuf}`)), 15000);
    const poll = setInterval(() => {
      const f = path.join(userDataDir, 'DevToolsActivePort');
      if (fs.existsSync(f)) {
        const lines = fs.readFileSync(f, 'utf8').trim().split(/\r?\n/);
        if (lines.length >= 2 && /^\d+$/.test(lines[0])) {
          clearTimeout(deadline);
          clearInterval(poll);
          resolve(`ws://127.0.0.1:${lines[0]}${lines[1]}`);
        }
      }
    }, 100);
    proc.stderr.on('data', (d) => {
      stderrBuf += d.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(deadline);
        clearInterval(poll);
        resolve(m[1]);
      }
    });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  const cdp = new CdpConnection(ws);

  async function openPage(vp = { width: 1280, height: 800, mobile: false, dpr: 1 }, initScript = '') {
    const { browserContextId } = await cdp.send('Target.createBrowserContext');
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const pageErrors = [];
    const consoleErrors = [];
    const off = cdp.onEvent((msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params?.exceptionDetails?.exception?.description || msg.params?.exceptionDetails?.text || 'Exception');
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        consoleErrors.push((msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' '));
      }
    });
    await cdp.send('Page.enable', {}, sessionId);
    await cdp.send('Runtime.enable', {}, sessionId);
    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.dpr ?? (vp.mobile ? 2 : 1),
        mobile: Boolean(vp.mobile),
      },
      sessionId,
    );
    if (initScript) {
      await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: initScript }, sessionId);
    }

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
      if (r.exceptionDetails) {
        throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || 'Eval failed');
      }
      return r.result?.value;
    };

    const navigate = async (url) => {
      await cdp.send('Page.navigate', { url }, sessionId);
      const deadline = Date.now() + 25000;
      while (Date.now() < deadline) {
        try {
          if (await evalJs(`Boolean(document.querySelector('#root > *'))`)) return;
        } catch {
          // ignore transient navigation errors
        }
        await new Promise((r) => setTimeout(r, 25));
      }
      throw new Error(`Timed out waiting for #root > * at ${url}`);
    };

    const setViewport = async (width, height, mobile = width <= 760, dpr = undefined) => {
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        {
          width,
          height,
          deviceScaleFactor: dpr ?? (mobile ? 2 : 1),
          mobile,
        },
        sessionId,
      );
      await evalJs(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    };

    const setReducedMotion = async (enabled) => {
      await cdp.send(
        'Emulation.setEmulatedMedia',
        { features: [{ name: 'prefers-reduced-motion', value: enabled ? 'reduce' : 'no-preference' }] },
        sessionId,
      );
    };

    const close = async () => {
      off();
      try {
        await cdp.send('Target.disposeBrowserContext', { browserContextId });
      } catch {
        // ignore
      }
    };

    return { pageErrors, consoleErrors, evalJs, navigate, setViewport, setReducedMotion, close };
  }

  async function closeAll() {
    cdp.close();
    killProcessTree(proc);
    for (let i = 0; i < 5; i++) {
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }

  return { openPage, closeAll };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test('Main bundle gzipped size stays under 150 KiB (153,600 bytes)', () => {
  const assetsDir = path.join(DIST_DIR, 'assets');
  const mainJs = fs.readdirSync(assetsDir).find((f) => /^index-.*\.js$/i.test(f));
  assert.ok(mainJs, 'Expected main index-*.js in dist/assets');
  const gz = zlib.gzipSync(fs.readFileSync(path.join(assetsDir, mainJs)));
  assert.ok(gz.length < 153600, `Expected ${mainJs} gzipped < 153,600 bytes, got ${gz.length}`);
});

test('Boundary & edge-case regression probes (R1-R4)', { timeout: 90000 }, async (t) => {
  const server = await startDistServer();
  const browser = await launchBrowser();

  try {
    await t.test('R1: GPS + Map arrive/settle before UI reveal at t=200ms, t=4500ms, t=9100ms on desktop & mobile', async () => {
      for (const vp of [
        { width: 1280, height: 800, mobile: false, dpr: 1 },
        { width: 375, height: 812, mobile: true, dpr: 2 },
      ]) {
        const page = await browser.openPage(vp);
        try {
          await page.navigate(`${server.baseUrl}/`);
          const tMount = Date.now();
          const snapAt = async (targetMs) => {
            const rem = targetMs - (Date.now() - tMount);
            if (rem > 0) await sleep(rem);
            return page.evalJs(`(() => {
              const check = (sel) => {
                const el = document.querySelector(sel);
                const cs = getComputedStyle(el);
                return { opacity: cs.opacity, visibility: cs.visibility, inert: Boolean(el.inert || el.hasAttribute('inert')) };
              };
              return {
                heroClass: document.querySelector('.hero')?.className,
                introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
                storage: sessionStorage.getItem('csc_intro_played'),
                map: check('.hero-map'),
                gps: Boolean(document.querySelector('.hero-gps svg.hero-gps-pin')),
                header: check('.site-header'),
                copy: check('.hero-copy'),
                postHero: check('.post-hero'),
                footer: check('.site-footer'),
              };
            })()`);
          };

          const s200 = await snapAt(200);
          assert.match(s200.heroClass, /phase-gps/);
          assert.equal(s200.gps, true, 'GPS SVG pin must render at t=200ms');
          assert.equal(s200.introAttr, 'active');
          assert.equal(s200.storage, null);
          assert.equal(s200.map.visibility, 'visible');
          for (const ui of [s200.header, s200.copy, s200.postHero, s200.footer]) {
            assert.equal(ui.opacity, '0');
            assert.equal(ui.visibility, 'hidden');
            assert.equal(ui.inert, true);
          }

          const sMid = await snapAt(4500);
          assert.match(sMid.heroClass, /(phase-map|phase-settling)/);
          assert.equal(sMid.introAttr, 'active');
          assert.equal(sMid.storage, null);
          for (const ui of [sMid.header, sMid.copy, sMid.postHero, sMid.footer]) {
            assert.equal(ui.opacity, '0', `Premature reveal at 4500ms on ${vp.width}px`);
            assert.equal(ui.inert, true);
          }
          // Ensure phase-settling is entered by 7600ms while UI stays hidden
          let settling = sMid;
          if (!/phase-settling/.test(settling.heroClass)) {
            for (const tCheck of [7250, 7600]) {
              settling = await snapAt(tCheck);
              if (/phase-settling/.test(settling.heroClass)) break;
            }
          }
          assert.match(settling.heroClass, /phase-settling/);
          assert.equal(settling.introAttr, 'active');
          for (const ui of [settling.header, settling.copy, settling.postHero, settling.footer]) {
            assert.equal(ui.opacity, '0', `Premature reveal during settling on ${vp.width}px`);
            assert.equal(ui.inert, true);
          }

          const sDone = await snapAt(9100);
          assert.match(sDone.heroClass, /phase-done/);
          assert.equal(sDone.introAttr, 'done');
          assert.equal(sDone.storage, '1');
          for (const ui of [sDone.header, sDone.copy, sDone.postHero, sDone.footer]) {
            assert.equal(ui.visibility, 'visible');
            assert.equal(ui.inert, false);
          }
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }
    });

    await t.test('R1: SecurityError on sessionStorage, mid-intro navigation, and mid-intro reduced-motion toggle', async () => {
      // sessionStorage SecurityError
      {
        const page = await browser.openPage(
          { width: 1280, height: 800, mobile: false, dpr: 1 },
          `Object.defineProperty(window, 'sessionStorage', { configurable: true, get() { throw new DOMException('Blocked', 'SecurityError'); } });`,
        );
        try {
          await page.navigate(`${server.baseUrl}/`);
          await sleep(9100);
          const state = await page.evalJs(`({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
          })`);
          assert.equal(state.introAttr, 'done');
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }

      // Mid-intro navigation to /courses and /#faq
      for (const target of ['/courses', '/#faq']) {
        const page = await browser.openPage({ width: 1280, height: 800, mobile: false, dpr: 1 });
        try {
          await page.navigate(`${server.baseUrl}/`);
          await page.evalJs(`window.history.pushState({}, '', ${JSON.stringify(target)}); window.dispatchEvent(new PopStateEvent('popstate'));`);
          await sleep(250);
          const state = await page.evalJs(`({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
          })`);
          assert.equal(state.introAttr, 'done', `Mid-intro navigation to ${target} must complete intro`);
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }

      // Mid-intro prefers-reduced-motion toggle
      {
        const page = await browser.openPage({ width: 1280, height: 800, mobile: false, dpr: 1 });
        try {
          await page.navigate(`${server.baseUrl}/`);
          await page.setReducedMotion(true);
          await sleep(600);
          const state = await page.evalJs(`({
            introAttr: document.querySelector('.app-shell')?.getAttribute('data-intro'),
            heroClass: document.querySelector('.hero')?.className,
            headerOpacity: getComputedStyle(document.querySelector('.site-header')).opacity,
            headerInert: Boolean(document.querySelector('.site-header')?.inert),
          })`);
          assert.equal(state.introAttr, 'done');
          assert.match(state.heroClass, /phase-done/);
          assert.equal(state.headerOpacity, '1');
          assert.equal(state.headerInert, false);
          assert.deepEqual(page.pageErrors, []);
        } finally {
          await page.close();
        }
      }
    });

    await t.test('R2 & R3: Logo 380x204, 60% blur, zero overflow across 320-1440px, and drawer toggle', async () => {
      const page = await browser.openPage({ width: 1280, height: 800, mobile: false, dpr: 1 });
      try {
        await page.setReducedMotion(true);
        await page.navigate(`${server.baseUrl}/`);
        await sleep(200);

        for (const [w, h, mobile] of [
          [320, 568, true],
          [360, 740, true],
          [375, 812, true],
          [420, 800, true],
          [760, 800, true],
          [761, 800, false],
          [1024, 768, false],
          [1280, 800, false],
          [1440, 900, false],
        ]) {
          await page.setViewport(w, h, mobile);
          const m = await page.evalJs(`(() => {
            const img = document.querySelector('.brand img');
            const rect = img.getBoundingClientRect();
            const hdr = document.querySelector('.site-header');
            const cs = getComputedStyle(hdr);
            return {
              nw: img.naturalWidth,
              nh: img.naturalHeight,
              ratioDiff: Math.abs(rect.width / rect.height - 380 / 204),
              scrollW: document.documentElement.scrollWidth,
              innerW: window.innerWidth,
              hdrScrollW: hdr.scrollWidth,
              hdrClientW: hdr.clientWidth,
              blur: cs.backdropFilter || cs.webkitBackdropFilter,
              bg: cs.backgroundColor,
            };
          })()`);
          assert.equal(m.nw, 380);
          assert.equal(m.nh, 204);
          assert.ok(m.ratioDiff < 0.02, `Aspect ratio distorted at ${w}px`);
          assert.ok(m.scrollW <= m.innerW, `Document overflow at ${w}px`);
          assert.ok(m.hdrScrollW <= m.hdrClientW, `Header overflow at ${w}px`);
          assert.match(m.blur, /blur\(20px\)/);
          assert.match(m.bg, /0\.6\)$/);
        }

        await page.setViewport(375, 812, true);
        await page.evalJs(`document.querySelector('.burger').click()`);
        await sleep(150);
        const opened = await page.evalJs(`({
          isOpen: document.querySelector('.site-header').classList.contains('is-open'),
          inert: Boolean(document.querySelector('.mobile-nav').inert),
          overflow: document.documentElement.scrollWidth > window.innerWidth,
        })`);
        assert.equal(opened.isOpen, true);
        assert.equal(opened.inert, false);
        assert.equal(opened.overflow, false);

        await page.evalJs(`document.querySelector('.burger').click()`);
        await sleep(150);
        const closed = await page.evalJs(`({
          isOpen: document.querySelector('.site-header').classList.contains('is-open'),
          inert: Boolean(document.querySelector('.mobile-nav').inert),
        })`);
        assert.equal(closed.isOpen, false);
        assert.equal(closed.inert, true);
      } finally {
        await page.close();
      }
    });

    await t.test('R4: Sticky positioning (.reviews-pin, .toolbar, .enquire) and DPR<=2 clamping', async () => {
      const page = await browser.openPage({ width: 1280, height: 800, mobile: false, dpr: 3 });
      try {
        await page.navigate(`${server.baseUrl}/`);
        await sleep(9100);

        const mapDpr = await page.evalJs(`(() => {
          const c = document.querySelector('.tn-particles');
          return c ? c.width / c.getBoundingClientRect().width : null;
        })()`);
        assert.ok(mapDpr !== null && mapDpr <= 2.02, `Expected ParticleField DPR <= 2 when dpr=3, got ${mapDpr}`);

        await page.evalJs(`(() => {
          const rev = document.querySelector('#reviews');
          window.scrollTo({ top: rev.offsetTop + 500, behavior: 'instant' });
        })()`);
        await sleep(200);
        const revTop = await page.evalJs(`Math.round(document.querySelector('.reviews-pin').getBoundingClientRect().top)`);
        assert.equal(revTop, 0, '.reviews-pin must stick to top: 0');

        await page.navigate(`${server.baseUrl}/courses`);
        await page.evalJs(`window.scrollTo({ top: 700, behavior: 'instant' })`);
        await sleep(100);
        const toolbarTop = await page.evalJs(`Math.round(document.querySelector('.toolbar').getBoundingClientRect().top)`);
        assert.equal(toolbarTop, 76, '.toolbar must stick to top: 76px on /courses');

        await page.navigate(`${server.baseUrl}/courses/hdca-tally`);
        await page.evalJs(`window.scrollTo({ top: 700, behavior: 'instant' })`);
        await sleep(100);
        const enquireTop = await page.evalJs(`Math.round(document.querySelector('.enquire').getBoundingClientRect().top)`);
        assert.equal(enquireTop, 100, '.enquire must stick to top: 100px on /courses/:id');

        assert.deepEqual(page.pageErrors, []);
        assert.deepEqual(page.consoleErrors, []);
      } finally {
        await page.close();
      }
    });
  } finally {
    await browser.closeAll();
    await server.stop();
  }
});
