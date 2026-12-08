#!/usr/bin/env node
/**
 * 「审美神」 (shen · Infinity Style) — Automated Dual-Theme & Mobile Playwright Visual Audit Gate
 *
 * Usage:
 *   node scripts/shen-visual-audit.mjs --url "https://your-app.com" --out "./shen-audit"
 *
 * Optional flags:
 *   --viewport 1440x960          Desktop viewport (default 1440x960)
 *   --mobile 390x844             Also audit & capture mobile Light/Dark screenshots
 *   --wait 2200                  Extra settle wait in ms after load (default 2200)
 *   --theme-attr data-theme      Root attribute toggled for light/dark (default data-theme)
 *   --click-selector "<css>"     Optional element to click before capturing
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const args = {
    url: '',
    out: './shen-audit',
    viewport: '1440x960',
    mobile: '',
    wait: 2200,
    themeAttr: 'data-theme',
    clickSelector: '',
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--url' && v) { args.url = v; i++; }
    else if (k === '--out' && v) { args.out = v; i++; }
    else if (k === '--viewport' && v) { args.viewport = v; i++; }
    else if (k === '--mobile' && v) { args.mobile = v; i++; }
    else if (k === '--wait' && v) { args.wait = Number(v) || 2200; i++; }
    else if (k === '--theme-attr' && v) { args.themeAttr = v; i++; }
    else if (k === '--click-selector' && v) { args.clickSelector = v; i++; }
  }
  return args;
}

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    'playwright-core',
    path.resolve(process.cwd(), 'node_modules/playwright'),
    path.resolve(process.cwd(), 'node_modules/playwright-core'),
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      return require(c);
    } catch {}
  }
  throw new Error('Playwright not found. Install via `npm i -D playwright` or set PLAYWRIGHT_PATH.');
}

async function inspectDom(page, themeName) {
  return page.evaluate((theme) => {
    const emojiRe = /[\u{1F300}-\u{1FAFF}\u{26A1}\u{2600}-\u{26FF}\u{1F000}-\u{1F2FF}]/u;
    const selects = [...document.querySelectorAll('select')].filter((el) => {
      const st = getComputedStyle(el);
      return st.display !== 'none' && st.visibility !== 'hidden' && el.offsetWidth > 0;
    });

    const uiNodes = [...document.querySelectorAll('button, nav a, th, h1, h2, h3, [role="tab"]')];
    const emojiLeaks = [];
    for (const n of uiNodes) {
      const st = getComputedStyle(n);
      if (st.display === 'none' || st.visibility === 'hidden' || n.offsetWidth === 0) continue;
      const txt = (n.textContent || '').trim();
      if (txt && emojiRe.test(txt)) {
        emojiLeaks.push(txt.slice(0, 60));
      }
    }

    const imgs = [...document.querySelectorAll('img')].filter((img) => {
      const st = getComputedStyle(img);
      return st.display !== 'none' && st.visibility !== 'hidden' && img.offsetWidth > 0;
    });
    const brokenImages = imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute('src') || '(no-src)');

    const blurredTableCells = [...document.querySelectorAll('table, thead, tbody, tr, td, th')].filter((el) => {
      const st = getComputedStyle(el);
      const bf = st.backdropFilter || st.webkitBackdropFilter || '';
      return bf && bf !== 'none';
    }).length;

    const bodyBg = getComputedStyle(document.body).backgroundColor || '';
    const rgb = bodyBg.match(/\d+/g)?.map(Number) || [0, 0, 0];
    const luminance = (0.299 * (rgb[0] || 0) + 0.587 * (rgb[1] || 0) + 0.114 * (rgb[2] || 0)) / 255;

    return {
      theme,
      title: document.title,
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 2,
      bodyBg,
      luminance: Number(luminance.toFixed(3)),
      nativeSelectCount: selects.length,
      uiEmojiLeakCount: emojiLeaks.length,
      uiEmojiLeaks: emojiLeaks.slice(0, 12),
      brokenImageCount: brokenImages.length,
      brokenImages: brokenImages.slice(0, 10),
      blurredTableCells,
    };
  }, themeName);
}

async function auditViewport(browser, args, width, height, prefix, reportErrors) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  page.on('pageerror', (err) => reportErrors.pageErrors.push(`[${prefix}] ${String(err?.message || err)}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') reportErrors.consoleErrors.push(`[${prefix}] ${msg.text()}`);
  });

  await page.goto(args.url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(args.wait);

  if (args.clickSelector) {
    await page.locator(args.clickSelector).first().click({ timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }

  const results = {};
  for (const mode of ['light', 'dark']) {
    await page.evaluate(
      ({ attr, val }) => {
        document.documentElement.setAttribute(attr, val);
        try {
          localStorage.setItem('theme', val);
        } catch {}
      },
      { attr: args.themeAttr, val: mode }
    );
    await page.waitForTimeout(700);

    const metrics = await inspectDom(page, mode);
    const shotPath = path.join(args.out, `${prefix}_${mode}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });
    const fullPath = path.join(args.out, `${prefix}_${mode}_full.png`);
    await page.screenshot({ path: fullPath, fullPage: true });

    results[mode] = {
      ...metrics,
      screenshot: path.resolve(shotPath),
      fullScreenshot: path.resolve(fullPath),
    };
  }

  await context.close();
  return results;
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.url) {
    console.error('Usage: node scripts/shen-visual-audit.mjs --url <http://...> [--out ./shen-audit] [--mobile 390x844]');
    process.exit(1);
  }

  fs.mkdirSync(args.out, { recursive: true });
  const [vw, vh] = args.viewport.split('x').map((n) => parseInt(n, 10) || 1440);
  const { chromium } = loadPlaywright();

  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const report = {
    url: args.url,
    timestamp: new Date().toISOString(),
    viewport: `${vw}x${vh}@2x`,
    mobileViewport: args.mobile ? `${args.mobile}@2x` : null,
    pageErrors: [],
    consoleErrors: [],
    themes: {},
    mobileThemes: null,
    passed: true,
  };

  try {
    report.themes = await auditViewport(browser, args, vw, vh, 'desktop', report);

    if (args.mobile) {
      const [mw, mh] = args.mobile.split('x').map((n) => parseInt(n, 10) || 390);
      report.mobileThemes = await auditViewport(browser, args, mw, mh, 'mobile', report);
    }

    const allViews = [report.themes.light, report.themes.dark];
    if (report.mobileThemes) {
      allViews.push(report.mobileThemes.light, report.mobileThemes.dark);
    }

    const lightLum = report.themes.light?.luminance ?? 0;
    const darkLum = report.themes.dark?.luminance ?? 1;
    const checks = {
      zeroPageErrors: report.pageErrors.length === 0,
      zeroConsoleErrors: report.consoleErrors.length === 0,
      lightModeBright: lightLum >= 0.72,
      darkModeDeep: darkLum <= 0.16,
      zeroHorizontalOverflow: allViews.every((v) => !v?.horizontalOverflow),
      zeroNativeSelects: allViews.every((v) => (v?.nativeSelectCount || 0) === 0),
      zeroEmojiLeaks: allViews.every((v) => (v?.uiEmojiLeakCount || 0) === 0),
      zeroBrokenImages: allViews.every((v) => (v?.brokenImageCount || 0) === 0),
      zeroBlurredTables: allViews.every((v) => (v?.blurredTableCells || 0) === 0),
    };
    report.checks = checks;
    report.passed = Object.values(checks).every(Boolean);

    const outJson = path.join(args.out, 'audit-report.json');
    fs.writeFileSync(outJson, JSON.stringify(report, null, 2), 'utf8');
    console.log(JSON.stringify(report, null, 2));
    if (!report.passed) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[shen-visual-audit] Fatal error:', err);
  process.exit(1);
});
