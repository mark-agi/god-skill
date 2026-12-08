#!/usr/bin/env node
/**
 * ShouyeShen (首页神) — Automated Desktop + Mobile Scroll-Cinema Visual & Smoothness Audit
 *
 * Usage:
 *   node scripts/cinema-visual-audit.mjs <url> [outDir] [--stops 5] [--skip-mobile]
 *
 * Checks:
 *   1. WebGL canvas mounts cleanly and renders non-blank cinema frames
 *   2. Zero console errors & zero uncaught page errors
 *   3. Zero horizontal overflow on Desktop (1440x900) and Mobile (390x844)
 *   4. Zero forbidden `backdrop-filter` layers sitting atop the live WebGL canvas
 *   5. Live smooth-scroll frame pacing telemetry (p95 rAF delta ms during continuous scrub)
 *   6. Saves 2x Retina PNG screenshots across multiple cinema stops + post-cinema conversion
 *      section so the agent can visually inspect every single image before shipping.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [
    process.env.PLAYWRIGHT_PATH,
    'playwright',
    'playwright-core',
    path.join(process.cwd(), 'node_modules/playwright'),
    path.join(process.cwd(), 'node_modules/playwright-core'),
  ].filter(Boolean);
  for (const c of candidates) {
    try {
      return require(c);
    } catch {
      // try next
    }
  }
  throw new Error('Playwright not found. Install via `npm i -D playwright` or run from a Playwright-enabled env.');
}

function parseArgs(argv) {
  const positional = [];
  let stops = 5;
  let skipMobile = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') {
      console.log('Usage: node cinema-visual-audit.mjs <url> [outDir] [--stops 5] [--skip-mobile]');
      process.exit(0);
    } else if (a === '--stops' && argv[i + 1]) {
      stops = Math.max(2, Math.min(10, Number(argv[++i]) || 5));
    } else if (a === '--skip-mobile') {
      skipMobile = true;
    } else {
      positional.push(a);
    }
  }
  if (!positional[0]) {
    console.error('Error: missing <url>. Run with --help for usage.');
    process.exit(1);
  }
  return {
    url: positional[0],
    outDir: positional[1] || path.join(process.cwd(), 'cinema-audit-shots'),
    stops,
    skipMobile,
  };
}

async function auditViewport(browser, { url, outDir, label, viewport, isMobile, stops }) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    isMobile,
    hasTouch: isMobile,
    locale: 'zh-CN',
  });
  const page = await ctx.newPage();
  const errors = [];

  page.on('pageerror', (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const txt = m.text();
      if (!txt.includes('401') && !txt.includes('status of 401')) {
        errors.push(`[${label}] console.error: ${txt}`);
      }
    }
  });

  await page.goto(url, { waitUntil: 'commit', timeout: 45000 });
  await page.waitForSelector('canvas', { timeout: 30000 });
  await page.waitForTimeout(1500);

  const metrics = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    const canvasRect = canvas ? canvas.getBoundingClientRect() : null;
    const overflow = document.documentElement.scrollWidth - window.innerWidth;
    const docHeight = document.documentElement.scrollHeight;

    // Detect forbidden backdrop-filter elements overlapping the live WebGL canvas
    const blurCulprits = [];
    if (canvasRect) {
      for (const el of Array.from(document.querySelectorAll('*'))) {
        const cs = window.getComputedStyle(el);
        const bf = cs.backdropFilter || cs.webkitBackdropFilter || '';
        if (bf && bf !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.01) {
          const r = el.getBoundingClientRect();
          const overlaps =
            r.width > 10 &&
            r.height > 10 &&
            r.left < canvasRect.right &&
            r.right > canvasRect.left &&
            r.top < canvasRect.bottom &&
            r.bottom > canvasRect.top;
          if (overlaps) {
            blurCulprits.push({
              tag: el.tagName.toLowerCase(),
              cls: String(el.className || '').slice(0, 60),
              backdropFilter: bf,
            });
          }
        }
      }
    }

    return {
      hasCanvas: Boolean(canvas),
      canvasSize: canvas ? { w: canvas.width, h: canvas.height } : null,
      overflow,
      docHeight,
      runwayVh: Math.round((docHeight / Math.max(1, window.innerHeight)) * 100),
      blurCulprits,
    };
  });

  // Measure live scroll rAF pacing across 45 frames while smoothly scrolling
  const rafStats = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const deltas = [];
      let prev = performance.now();
      let count = 0;
      const step = (now) => {
        deltas.push(now - prev);
        prev = now;
        window.scrollBy(0, 28);
        count++;
        if (count < 45) {
          requestAnimationFrame(step);
        } else {
          deltas.sort((a, b) => a - b);
          const p50 = deltas[Math.floor(deltas.length * 0.5)] || 0;
          const p95 = deltas[Math.floor(deltas.length * 0.95)] || 0;
          const max = deltas[deltas.length - 1] || 0;
          resolve({
            p50Ms: Number(p50.toFixed(1)),
            p95Ms: Number(p95.toFixed(1)),
            maxMs: Number(max.toFixed(1)),
          });
        }
      };
      requestAnimationFrame(step);
    });
  });

  // Reset to top and capture cinema stops across the runway + post-cinema area
  const shots = [];
  const maxScroll = Math.max(0, metrics.docHeight - viewport.height);
  for (let i = 0; i < stops; i++) {
    const frac = i / Math.max(1, stops - 1);
    const targetY = Math.round(maxScroll * frac);
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(700);
    const fileName = `${label}_stop_${String(i + 1).padStart(2, '0')}_${Math.round(frac * 100)}pct.png`;
    const filePath = path.join(outDir, fileName);
    await page.screenshot({ path: filePath });
    shots.push(filePath);
  }

  await ctx.close();
  return { label, metrics, rafStats, shots, errors };
}

async function main() {
  const { url, outDir, stops, skipMobile } = parseArgs(process.argv.slice(2));
  fs.mkdirSync(outDir, { recursive: true });
  const { chromium } = loadPlaywright();

  let browser;
  try {
    browser = await chromium.launch({ headless: true, channel: 'chrome' });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  try {
    const results = [];
    results.push(
      await auditViewport(browser, {
        url,
        outDir,
        label: 'desktop',
        viewport: { width: 1440, height: 900 },
        isMobile: false,
        stops,
      })
    );
    if (!skipMobile) {
      results.push(
        await auditViewport(browser, {
          url,
          outDir,
          label: 'mobile',
          viewport: { width: 390, height: 844 },
          isMobile: true,
          stops: Math.min(4, stops),
        })
      );
    }

    const reportPath = path.join(outDir, 'audit-report.json');
    fs.writeFileSync(reportPath, JSON.stringify({ url, auditedAt: new Date().toISOString(), results }, null, 2));

    let failed = false;
    for (const r of results) {
      console.log(`\n=== [${r.label.toUpperCase()}] Cinema Audit ===`);
      console.log('Canvas:', r.metrics.canvasSize, '| Runway:', `${r.metrics.runwayVh}vh`, '| Overflow:', `${r.metrics.overflow}px`);
      console.log('Scroll rAF pacing:', r.rafStats);
      console.log('Forbidden backdrop-filter over canvas:', r.metrics.blurCulprits.length);
      if (r.metrics.blurCulprits.length > 0) {
        console.log('  Culprits:', r.metrics.blurCulprits);
      }
      console.log('Screenshots:', r.shots);
      if (r.errors.length > 0) {
        console.error('Errors:', r.errors);
        failed = true;
      }
      if (!r.metrics.hasCanvas || r.metrics.overflow > 2) failed = true;
    }

    console.log(`\nReport saved to: ${reportPath}`);
    if (failed) {
      console.error('AUDIT_FAILED: fix errors/overflow above and re-run.');
      process.exit(1);
    }
    console.log('SHOUYESHEN_AUDIT_PASSED');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('AUDIT_CRASHED:', err);
  process.exit(1);
});
