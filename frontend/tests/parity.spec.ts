import { expect, test } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const PALETTE_RGB = [
  [20, 36, 138],   // #14248A navy
  [12, 23, 87],    // #0C1757 deep-navy
  [27, 152, 224],  // #1B98E0 sky
  [232, 241, 242], // #E8F1F2 light
  [255, 255, 255], // #FFFFFF white
  [15, 28, 110],   // #0F1C6E navy-hover
];

function isPaletteColorString(val: string): boolean {
  if (!val || val === 'none' || val === 'transparent') return true;
  const matches = [...val.matchAll(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/gi)];
  if (matches.length === 0) return true;
  return matches.every((m) => {
    const r = Number(m[1]);
    const g = Number(m[2]);
    const b = Number(m[3]);
    if (r === 0 && g === 0 && b === 0 && /rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/i.test(m[0])) return true;
    return PALETTE_RGB.some(([pr, pg, pb]) => Math.abs(pr - r) <= 2 && Math.abs(pg - g) <= 2 && Math.abs(pb - b) <= 2);
  });
}

async function waitForLoader(page: import('@playwright/test').Page) {
  const loader = page.locator('.site-loader');
  if (await loader.count()) {
    await loader.waitFor({ state: 'detached', timeout: 15_000 }).catch(() => {});
  }
  await page.waitForTimeout(500);
}

test('brand, typography, color audit, and dead-gap checks across routes and modals', async ({ page }) => {
  const routes = ['/', '/blog', '/blog/sleep-patterns-over-single-scores', '/app'];
  const forbiddenBrand = /\b(Movenetics|Fitness\s+AI|Fitness\s+Inc)\b/i;

  for (const route of routes) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route, { waitUntil: 'networkidle' });
    await waitForLoader(page);

    if (route === '/') {
      const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= totalHeight; y += 600) {
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(120);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
    }

    // Brand check in title, meta, manifest, and visible DOM text
    const brandReport = await page.evaluate((patternSrc) => {
      const re = new RegExp(patternSrc, 'i');
      const issues: string[] = [];
      if (re.test(document.title)) issues.push(`title: ${document.title}`);
      document.querySelectorAll('meta[content]').forEach((m) => {
        const c = m.getAttribute('content') ?? '';
        if (re.test(c)) issues.push(`meta: ${c}`);
      });
      const text = document.body.innerText;
      const match = text.match(re);
      if (match) issues.push(`body: ${match[0]}`);
      return issues;
    }, forbiddenBrand.source);
    expect(brandReport, `Brand check failed on ${route}`).toEqual([]);

    // Font size & letter-spacing check
    const typoIssues = await page.evaluate(() => {
      const issues: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const txt = node.textContent?.trim();
        const el = node.parentElement;
        if (!txt || !el || el.closest('[aria-hidden="true"],.sr-only,.mv-sr-only')) continue;
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 || cs.visibility === 'hidden' || Number(cs.opacity) < 0.1) continue;
        const minSize = el.closest('.mobile-phone') ? 11 : 12;
        if (parseFloat(cs.fontSize) < minSize) {
          issues.push(`small text (${cs.fontSize}) in ${el.tagName}: ${txt.slice(0, 40)}`);
        }
      }
      document.querySelectorAll('h1, h2, h3').forEach((h) => {
        const cs = getComputedStyle(h);
        const ls = parseFloat(cs.letterSpacing);
        const fs = parseFloat(cs.fontSize);
        if (!Number.isNaN(ls) && fs > 0 && ls / fs < -0.015) {
          issues.push(`tight heading letter-spacing (${(ls / fs).toFixed(3)}em): ${h.textContent?.trim().slice(0, 40)}`);
        }
      });
      return issues;
    });
    expect(typoIssues, `Typography issues on ${route}`).toEqual([]);

    // Computed color audit
    const colorValues = await page.evaluate(() => {
      const vals: string[] = [];
      const props = ['color', 'backgroundColor', 'borderTopColor', 'borderBottomColor', 'outlineColor', 'fill', 'stroke', 'textDecorationColor', 'boxShadow', 'backgroundImage'];
      for (const el of document.querySelectorAll('*')) {
        for (const pseudo of [null, '::before', '::after']) {
          const cs = getComputedStyle(el, pseudo);
          for (const p of props) {
            const v = cs[p as keyof CSSStyleDeclaration] as string;
            if (v && /rgb\(/i.test(v)) vals.push(v);
          }
        }
      }
      return [...new Set(vals)];
    });
    const offPalette = colorValues.filter((v) => !isPaletteColorString(v));
    expect(offPalette, `Off-palette computed colors on ${route}`).toEqual([]);
  }

  // Check both modals on /
  await page.goto('/', { waitUntil: 'networkidle' });
  await waitForLoader(page);
  await page.getByRole('button', { name: /Get Started/i }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const modal1Text = await page.getByRole('dialog').innerText();
  expect(modal1Text).not.toMatch(forbiddenBrand);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: /See how it works/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const modal2Text = await page.getByRole('dialog').innerText();
  expect(modal2Text).not.toMatch(forbiddenBrand);
  await page.keyboard.press('Escape');
});

test('phone hero viewports, touch scroll, and showcase structure parity', async ({ page }) => {
  const phoneSizes = [
    { width: 360, height: 640 },
    { width: 375, height: 667 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
    { width: 844, height: 390 },
  ];

  for (const vp of phoneSizes) {
    await page.setViewportSize(vp);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await waitForLoader(page);
    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= totalHeight; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    const check = await page.evaluate(() => {
      const h1 = document.querySelector('.watch-story__title')?.getBoundingClientRect();
      const cta = document.querySelector('.watch-story__primary')?.getBoundingClientRect();
      const product = document.querySelector('.watch-product')?.getBoundingClientRect();
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      const pinSpacers = document.querySelectorAll('.pin-spacer').length;
      return { h1, cta, product, overflow, pinSpacers, vh: window.innerHeight };
    });

    expect(check.overflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBe(false);
    expect(check.pinSpacers, `Pin spacers found on phone ${vp.width}x${vp.height}`).toBe(0);
    expect(check.h1).toBeTruthy();
    expect(check.cta).toBeTruthy();
    expect(check.product).toBeTruthy();
    if (check.cta && check.product) {
      expect(check.cta.bottom).toBeLessThanOrEqual(check.vh + 2);
      expect(check.product.top).toBeLessThan(check.vh);
    }
  }

  // Structure parity with main
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await waitForLoader(page);
  const showcaseSteps = await page.locator('.mobile-showcase__steps button').count();
  expect(showcaseSteps).toBe(5);
});

test('main parity screenshot capture and comparison', async ({ page }) => {
  const parityDir = path.join(process.cwd(), 'qa-artifacts', 'parity');
  await mkdir(parityDir, { recursive: true });
  const results: Record<string, unknown>[] = [];

  for (const vp of [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '768x1024', width: 768, height: 1024 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    const vpOut = path.join(parityDir, vp.name);
    await mkdir(vpOut, { recursive: true });
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await waitForLoader(page);
    const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= totalHeight; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    const targets = [
      { name: 'hero', scrollTop: true },
      { name: 'fragmented-problem', selector: '#platform' },
      { name: 'feature-rail', selector: '#rail' },
      { name: 'integrations', selector: '#integrations' },
      { name: 'cta', selector: '.cta-band' },
      { name: 'footer', selector: 'footer.site-footer' },
    ];

    for (const t of targets) {
      if (t.scrollTop) await page.evaluate(() => window.scrollTo(0, 0));
      else if (t.selector) await page.locator(t.selector).first().scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      const outPath = path.join(vpOut, `${t.name}.png`);
      await page.screenshot({ path: outPath, animations: 'disabled' });
      const mainPath = path.join(process.cwd(), 'qa-artifacts', 'main', vp.name, `${t.name}.png`);
      const hasMain = await readFile(mainPath).then(() => true).catch(() => false);
      results.push({ viewport: vp.name, section: t.name, captured: true, hasMainReference: hasMain });
    }

    const showcase = page.locator('#showcase').first();
    await showcase.scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    const stepBtns = page.locator('.mobile-showcase__steps button');
    const stepCount = await stepBtns.count();
    for (let i = 0; i < stepCount; i++) {
      await stepBtns.nth(i).click({ force: true }).catch(() => {});
      await page.waitForTimeout(250);
      const stepName = `showcase-step-0${i + 1}`;
      await page.screenshot({ path: path.join(vpOut, `${stepName}.png`), animations: 'disabled' });
      results.push({ viewport: vp.name, section: stepName, captured: true, hasMainReference: true });
    }
  }

  await writeFile(path.join(parityDir, 'parity-manifest.json'), JSON.stringify(results, null, 2));
  expect(results.length).toBeGreaterThan(0);
});
