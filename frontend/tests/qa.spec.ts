import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 720 },
  { width: 1366, height: 768 },
  { width: 1536, height: 960 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];
const appOverflowViewports = viewports.filter(({ width }) => [360, 390, 768].includes(width));
const appRoutes = [
  '/app',
  '/app/sleep',
  '/app/recovery',
  '/app/activity',
  '/app/nutrition',
  '/app/biomarkers',
  '/app/coach',
  '/app/scanner',
  '/app/devices',
  '/app/settings',
];
const iteration = process.env.QA_ITERATION ?? 'before';

async function saveScreenshot(page: Page, directory: string, name: string) {
  await page.screenshot({ path: path.join(directory, `${name}.png`), animations: 'disabled' });
}

async function scrollTo(page: Page, top: number) {
  await page.evaluate((position) => window.scrollTo(0, position), top);
  await page.waitForTimeout(850);
}

async function scrollToFullPageEnd(page: Page) {
  let previousHeight = 0;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await scrollTo(page, height);
    if (height === previousHeight) return;
    previousHeight = height;
  }
}

async function findHiddenVisibleContent(page: Page) {
  return page.evaluate(() => {
    const viewportHeight = window.innerHeight;
    return [...document.querySelectorAll('body *')]
      .filter((element) => {
        if (element.closest('[data-qa-hidden]')) return false;
        const textOrImage = element.matches('img,[role="img"],svg[aria-label]') || element.textContent?.trim();
        if (!textOrImage) return false;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 || rect.bottom <= 0 || rect.top >= viewportHeight) return false;
        const style = getComputedStyle(element);
        return Number(style.opacity) < 0.99 || style.visibility === 'hidden';
      })
      .map((element) => ({
        selector: element.tagName.toLowerCase() + (element.id ? `#${element.id}` : ''),
        text: element.textContent?.trim().slice(0, 60),
        opacity: getComputedStyle(element).opacity,
        visibility: getComputedStyle(element).visibility,
      }));
  });
}

async function findSmallText(page: Page) {
  return page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const failures: { text: string; fontSize: string; tag: string }[] = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent?.trim();
      const element = node.parentElement;
      if (!text || !element || element.closest('[aria-hidden="true"],.sr-only,.mv-sr-only')) continue;
      if (element.closest('.workspace-sidebar:not(.is-open)')) continue;
      const style = getComputedStyle(element);
      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || style.visibility === 'hidden' || Number(style.opacity) < 0.1) continue;
      const minFontSize = element.closest('.mobile-phone') ? 11 : 12;
      if (Number.parseFloat(style.fontSize) < minFontSize) {
        failures.push({ text: text.slice(0, 60), fontSize: style.fontSize, tag: element.tagName.toLowerCase() });
      }
    }
    return failures;
  });
}

async function seriousAxeViolations(page: Page) {
  const axe = await new AxeBuilder({ page }).analyze();
  return axe.violations
    .filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))
    .map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(({ target }) => target) }));
}

test.describe('landing page responsive and motion QA', () => {
  for (const viewport of viewports) {
    for (const reducedMotion of [false, true]) {
      test(`${viewport.width}px ${reducedMotion ? 'reduced' : 'normal'} motion`, async ({ page, browser }) => {
        await page.setViewportSize(viewport);
        await page.emulateMedia({ reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });

        const directory = path.join(
          process.cwd(),
          'qa-artifacts',
          iteration,
          `${viewport.width}-${reducedMotion ? 'reduced' : 'normal'}`,
        );
        await mkdir(directory, { recursive: true });

        const consoleErrors: string[] = [];
        const pageErrors: string[] = [];
        const failedRequests: string[] = [];
        page.on('console', (message) => {
          if (message.type() === 'error') consoleErrors.push(message.text());
        });
        page.on('pageerror', (error) => pageErrors.push(error.message));
        page.on('requestfailed', (request) => {
          failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`);
        });
        await page.addInitScript(() => {
          const metrics = { cls: 0, longTasks: 0, captureCLS: true };
          Object.defineProperty(window, '__qaMetrics', { value: metrics, configurable: true });
          try {
            new PerformanceObserver((entries) => {
              for (const entry of entries.getEntries() as (PerformanceEntry & { value?: number; hadRecentInput?: boolean })[]) {
                if (entry.entryType === 'layout-shift' && !entry.hadRecentInput && metrics.captureCLS) metrics.cls += entry.value ?? 0;
              }
            }).observe({ type: 'layout-shift', buffered: true });
            new PerformanceObserver((entries) => { metrics.longTasks += entries.getEntries().length; })
              .observe({ type: 'longtask', buffered: true });
          } catch {
            // Performance entry types are optional in some browser builds.
          }
        });

        await page.goto('/', { waitUntil: 'networkidle' });
        if (await page.locator('.site-loader').count()) {
          await page.locator('.site-loader').waitFor({ state: 'detached' });
        }
        await page.waitForTimeout(1_000);
        await saveScreenshot(page, directory, 'scroll-00');
        const runtimeMetrics = await page.evaluate(() => {
          const metrics = (window as Window & { __qaMetrics?: { cls: number; longTasks: number; captureCLS: boolean } }).__qaMetrics;
          if (!metrics) return null;
          metrics.captureCLS = false;
          return { cls: metrics.cls, longTasks: metrics.longTasks };
        });

        const dimensions = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
        }));
        expect.soft(dimensions.document, 'document should not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport);

        for (let step = 0; step <= 10; step += 1) {
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          const top = Math.round((height - viewport.height) * step / 10);
          await scrollTo(page, top);
          if (step === 10) await scrollToFullPageEnd(page);
          if (step > 0) await saveScreenshot(page, directory, `scroll-${String(step * 10).padStart(2, '0')}`);

          let hiddenVisibleContent = await findHiddenVisibleContent(page);
          if (hiddenVisibleContent.length) {
            await page.waitForTimeout(1_200);
            hiddenVisibleContent = await findHiddenVisibleContent(page);
          }
          expect.soft(hiddenVisibleContent, `visible content should be revealed at scroll ${step * 10}%`).toEqual([]);

          const navbarOverlaps = await page.evaluate(() => {
            const navbar = document.querySelector('.site-navbar');
            if (!navbar) return [];
            const navRect = navbar.getBoundingClientRect();
            if (getComputedStyle(navbar).visibility === 'hidden' || Number(getComputedStyle(navbar).opacity) < 0.1) return [];
            const selector = 'h1,h2,h3,[class*="eyebrow"],.health-network-kicker,.rail-header .inline-flex';
            return [...document.querySelectorAll(selector)]
              .filter((element) => {
                if (element.closest('.site-navbar') || getComputedStyle(element).visibility === 'hidden') return false;
                const rect = element.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0
                  && navRect.left < rect.right && navRect.right > rect.left
                  && navRect.top < rect.bottom && navRect.bottom > rect.top;
              })
              .map((element) => element.textContent?.trim().slice(0, 60));
          });
          expect.soft(navbarOverlaps, 'navbar should not cover section headings, eyebrow pills, or card titles').toEqual([]);
        }

        const undersizedText = await findSmallText(page);
        expect.soft(undersizedText, 'landing page should not render visible text below 11px').toEqual([]);

        const cardOverlaps = await page.evaluate(() => {
          const selectors = '.health-network-node,.step-card,.dashboard-card,.science-stat-card,.science-pillar-card,.integration-minimal-card';
          const nodes = [...document.querySelectorAll(selectors)].filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          });
          const overlaps: string[] = [];
          for (let first = 0; first < nodes.length; first += 1) {
            for (let second = first + 1; second < nodes.length; second += 1) {
              const a = nodes[first].getBoundingClientRect();
              const b = nodes[second].getBoundingClientRect();
              const siblingCards = nodes[first].parentElement === nodes[second].parentElement;
              if (siblingCards && a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2) {
                overlaps.push(`${nodes[first].className} / ${nodes[second].className}`);
              }
            }
          }
          const hub = document.querySelector('.health-network-hub');
          if (hub) {
            const a = hub.getBoundingClientRect();
            for (const node of document.querySelectorAll('.health-network-node')) {
              const b = node.getBoundingClientRect();
              if (a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2) {
                overlaps.push(`health-network-hub / ${node.textContent?.trim()}`);
              }
            }
          }
          return overlaps;
        });
        expect.soft(cardOverlaps, 'cards and integration nodes should not overlap').toEqual([]);

        const heroCardOverlap = await page.evaluate(() => {
          const summary = document.querySelector('.device-carousel__card');
          const metrics = document.querySelector('.watch-stats');
          if (!summary || !metrics) return false;
          const summaryRect = summary.getBoundingClientRect();
          const metricsRect = metrics.getBoundingClientRect();
          return summaryRect.left < metricsRect.right
            && summaryRect.right > metricsRect.left
            && summaryRect.top < metricsRect.bottom
            && summaryRect.bottom > metricsRect.top;
        });
        expect.soft(heroCardOverlap, 'hero summary and metric stickers should not overlap').toBe(false);

        const featureCardGeometry = await page.evaluate(() => {
          const card = document.querySelector('#rail .glass-panel');
          const description = card?.querySelector('p');
          const title = card?.querySelector('h3');
          const preview = card?.children[1];
          if (!card || !description || !title || !preview) return null;
          const cardRect = card.getBoundingClientRect();
          return {
            titleText: title.textContent?.trim(),
            titleOffset: title.getBoundingClientRect().top - cardRect.top,
            previewGap: preview.getBoundingClientRect().top - description.getBoundingClientRect().bottom,
          };
        });
        expect.soft(featureCardGeometry?.titleText, 'feature rail card should render a non-empty title').toBeTruthy();
        expect.soft(featureCardGeometry?.titleOffset, 'feature rail title should not be separated by a large empty gap')
          .toBeLessThan(150);
        expect.soft(featureCardGeometry?.previewGap, 'feature card preview should follow its copy without a dead gap')
          .toBeLessThan(80);

        const limePills = await page.evaluate(() => [...document.querySelectorAll('body *')]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            const background = style.backgroundColor;
            return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden'
              && /rgb\(216,\s*255,\s*62\)/i.test(background)
              && rect.top < 200 && rect.right > window.innerWidth * 0.75;
          })
          .map((element) => element.textContent?.trim().slice(0, 50))
          .filter(Boolean));
        console.log(JSON.stringify({ viewport: viewport.width, reducedMotion, limePills }));

        if (viewport.width > 640) {
          const endpointErrors = await page.evaluate(() => {
            const network = document.querySelector('.health-network-orbit');
            const svg = document.querySelector('.health-network-lines');
            if (!network || !svg) return [];
            return [...svg.querySelectorAll('.health-network-line')].map((line, index) => {
              const path = line as SVGPathElement;
              const point = path.getPointAtLength(path.getTotalLength());
              const screenPoint = svg.createSVGPoint();
              screenPoint.x = point.x;
              screenPoint.y = point.y;
              const endpoint = screenPoint.matrixTransform(svg.getScreenCTM()!);
              const node = document.querySelectorAll('.health-network-node')[index];
              const rect = node.getBoundingClientRect();
              return Math.hypot(endpoint.x - (rect.left + rect.width / 2), endpoint.y - (rect.top + rect.height / 2));
            });
          });
          endpointErrors.forEach((distance) => {
            expect.soft(distance, 'each spoke should terminate within 8px of its node center').toBeLessThanOrEqual(8);
          });
        }

        const contrastSummary = await seriousAxeViolations(page);
        expect.soft(contrastSummary, 'axe serious and critical violations').toEqual([]);

        const pinnedSections = [
          { name: 'network', selector: '.health-network-orbit' },
          { name: 'rail', selector: '#rail' },
          { name: 'showcase', selector: '.mobile-showcase__scroll' },
        ];
        for (const section of pinnedSections) {
          const range = await page.locator(section.selector).evaluate((element) => {
            const pinned = element.closest('.pin-spacer') ?? element;
            const rect = pinned.getBoundingClientRect();
            return { top: rect.top + window.scrollY, height: Math.max(pinned.scrollHeight, rect.height) };
          }).catch(() => null);
          if (!range) continue;
          for (let progress = 0; progress <= 4; progress += 1) {
            await scrollTo(page, range.top + Math.max(0, range.height - viewport.height) * progress / 4);
            await saveScreenshot(page, directory, `${section.name}-${progress * 25}`);
          }
        }

        expect.soft(runtimeMetrics?.cls ?? 0, 'cumulative layout shift').toBeLessThan(0.1);
        console.log(JSON.stringify({
          viewport: viewport.width,
          reducedMotion,
          cls: runtimeMetrics?.cls ?? null,
          longTasks: runtimeMetrics?.longTasks ?? null,
          consoleErrors,
          pageErrors,
          failedRequests,
          axeSeriousCritical: contrastSummary,
        }));
        expect.soft(consoleErrors, 'console errors').toEqual([]);
        expect.soft(pageErrors, 'uncaught browser errors').toEqual([]);
        expect.soft(failedRequests, 'failed landing-page requests').toEqual([]);

        const smokePage = await browser.newPage({ viewport, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
        const routeErrors: string[] = [];
        smokePage.on('pageerror', (error) => routeErrors.push(error.message));
        for (const route of appRoutes) {
          await smokePage.goto(route, { waitUntil: 'domcontentloaded' });
          await smokePage.locator('#root').waitFor();
        }
        expect.soft(routeErrors, 'uncaught app route errors').toEqual([]);
        console.log(JSON.stringify({ appRoutesSmokeTested: appRoutes, appRouteErrors: routeErrors }));
        await smokePage.close();
      });
    }
  }
});

test.describe('app route responsive and touch QA', () => {
  for (const viewport of appOverflowViewports) {
    test(`${viewport.width}px app routes have no page overflow or undersized controls`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const directory = path.join(process.cwd(), 'qa-artifacts', iteration, 'app-routes', String(viewport.width));
      await mkdir(directory, { recursive: true });

      for (const route of appRoutes) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.locator('.workspace-page-heading h1').waitFor({ state: 'visible' });

        const dimensions = await page.evaluate(() => ({
          viewport: window.innerWidth,
          document: document.documentElement.scrollWidth,
        }));
        expect.soft(dimensions.document, `${route} should not overflow at ${viewport.width}px`)
          .toBeLessThanOrEqual(dimensions.viewport);

        const targetAudit = await page.evaluate(() => {
          const selector = 'button,input,select,textarea,[role="button"],[role="switch"],[role="tab"],a';
          const targets = [...document.querySelectorAll(selector)]
            .filter((element) => {
              if (element.matches('a.workspace-text-link')) return false;
              if ('disabled' in element && (element as HTMLButtonElement).disabled) return false;
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth
                && rect.bottom > 0 && rect.top < window.innerHeight && style.visibility !== 'hidden';
            })
            .map((element) => ({
              label: (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().slice(0, 50),
              width: Math.round(element.getBoundingClientRect().width),
              height: Math.round(element.getBoundingClientRect().height),
              left: element.getBoundingClientRect().left,
              right: element.getBoundingClientRect().right,
              top: element.getBoundingClientRect().top,
              bottom: element.getBoundingClientRect().bottom,
            }));
          const spacingFailures: string[] = [];
          for (let first = 0; first < targets.length; first += 1) {
            for (let second = first + 1; second < targets.length; second += 1) {
              const a = targets[first];
              const b = targets[second];
              const horizontalGap = Math.max(0, a.left - b.right, b.left - a.right);
              const verticalGap = Math.max(0, a.top - b.bottom, b.top - a.bottom);
              if (horizontalGap < 8 && verticalGap < 8) spacingFailures.push(`${a.label} / ${b.label}`);
            }
          }
          return {
            smallTargets: targets.filter((target) => target.width < 44 || target.height < 44)
              .map(({ label, width, height }) => ({ label, width, height })),
            spacingFailures,
          };
        });
        expect.soft(targetAudit.smallTargets, `${route} interactive controls should have 44x44px targets`).toEqual([]);
        expect.soft(targetAudit.spacingFailures, `${route} interactive targets should be spaced by at least 8px`).toEqual([]);

        const undersizedText = await findSmallText(page);
        expect.soft(undersizedText, `${route} should not render visible text below 11px`).toEqual([]);

        if (viewport.width === 390) {
          await page.screenshot({
            path: path.join(directory, `${route.slice(1).replaceAll('/', '-') || 'app'}.png`),
            fullPage: true,
            animations: 'disabled',
          });
        }
      }
    });
  }
});

test('axe accessibility scan on all app routes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const route of appRoutes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await page.locator('.workspace-page-heading h1').waitFor({ state: 'visible' });
    expect.soft(await seriousAxeViolations(page), `axe serious/critical violations on ${route}`).toEqual([]);
  }
});

test.describe('modal accessibility and focus QA', () => {
  for (const modal of ['early-access', 'device-pairing'] as const) {
    test(`${modal} modal has accessible focus behavior`, async ({ page }) => {
      await page.setViewportSize({ width: 1366, height: 768 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/', { waitUntil: 'domcontentloaded' });

      const trigger = modal === 'early-access'
        ? page.getByRole('button', { name: 'Get Started' }).first()
        : page.getByRole('button', { name: 'Preview device pairing' });
      await trigger.waitFor({ state: 'visible' });
      await trigger.click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor({ state: 'visible' });

      const initialFocusInside = await page.evaluate(() => {
        const dialogElement = document.querySelector('[role="dialog"]');
        return !!dialogElement && dialogElement.contains(document.activeElement);
      });
      expect.soft(initialFocusInside, `${modal} should move initial focus into the dialog`).toBe(true);

      const backgroundInert = await page.evaluate(() => {
        const appRoot = document.querySelector('#root');
        return !!appRoot && (appRoot as HTMLElement).inert;
      });
      expect.soft(backgroundInert, `${modal} should make background content inert`).toBe(true);
      await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

      let focusEscaped = false;
      for (let index = 0; index < 24; index += 1) {
        await page.keyboard.press('Tab');
        focusEscaped ||= !(await page.evaluate(() => {
          const dialogElement = document.querySelector('[role="dialog"]');
          return !!dialogElement && dialogElement.contains(document.activeElement);
        }));
      }
      expect.soft(focusEscaped, `${modal} should trap Tab focus`).toBe(false);

      await page.keyboard.press('Shift+Tab');
      const reverseFocusStayedInside = await page.evaluate(() => {
        const dialogElement = document.querySelector('[role="dialog"]');
        return !!dialogElement && dialogElement.contains(document.activeElement);
      });
      expect.soft(reverseFocusStayedInside, `${modal} should trap Shift+Tab focus`).toBe(true);

      expect.soft(await seriousAxeViolations(page), `axe serious/critical violations in ${modal}`).toEqual([]);
      await page.keyboard.press('Escape');
      await expect.soft(dialog).toBeHidden();
      expect.soft(await trigger.evaluate((element) => element === document.activeElement),
        `${modal} should restore focus to its trigger`).toBe(true);

      await trigger.click();
      await dialog.waitFor({ state: 'visible' });
      const backdrop = page.locator(modal === 'early-access' ? '.early-access-backdrop' : '.device-modal-backdrop');
      await backdrop.click({ position: { x: 1, y: 1 } });
      await expect(dialog).toBeHidden();
      expect.soft(await trigger.evaluate((element) => element === document.activeElement),
        `${modal} should restore focus after backdrop dismissal`).toBe(true);
    });
  }
});

test('Early Access resets only completed submissions', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const trigger = page.getByRole('button', { name: 'Get Started' }).first();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await page.getByLabel('Full Name').fill('Jordan Example');
  await page.getByLabel('Email Address').fill('jordan@example.test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.soft(dialog.getByText('Step 2 of 2')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await trigger.click();
  await expect.soft(dialog.getByText('Step 1 of 2')).toBeVisible();
  await expect.soft(page.getByLabel('Full Name')).toHaveValue('Jordan Example');
  await expect.soft(page.getByLabel('Email Address')).toHaveValue('jordan@example.test');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Request Early Access Key' }).click();
  await expect.soft(dialog.getByRole('heading', { name: 'Welcome to Fitness' })).toBeVisible();
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();

  await trigger.click();
  await expect.soft(dialog.getByText('Step 1 of 2')).toBeVisible();
  await expect.soft(page.getByLabel('Full Name')).toHaveValue('');
  await expect.soft(page.getByLabel('Email Address')).toHaveValue('');
});

test('data charts have summaries and accessible value tables', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/app/sleep', { waitUntil: 'domcontentloaded' });

  const sleepChart = page.getByRole('img', { name: /Sleep duration/ });
  await expect.soft(sleepChart).toHaveAttribute('aria-label', /Trend .*Minimum .*maximum/);
  const sleepTable = page.locator('.workspace-visually-hidden');
  await expect.soft(sleepTable.locator('tbody tr')).toHaveCount(7);
  await page.getByRole('button', { name: '30 days' }).click();
  await expect.soft(sleepTable.locator('tbody tr')).toHaveCount(5);

  await page.goto('/app/activity', { waitUntil: 'domcontentloaded' });
  const movementChart = page.getByRole('img', { name: /Daily movement/ });
  await expect.soft(movementChart).toBeVisible();
  const movementTable = page.locator('.workspace-visually-hidden');
  await expect.soft(movementTable.locator('tbody tr')).toHaveCount(7);
  await page.getByRole('button', { name: '4 weeks' }).click();
  await expect.soft(page.getByRole('img', { name: /Weekly movement/ })).toBeVisible();
  await expect.soft(movementTable.locator('tbody tr')).toHaveCount(4);
});

test('Hero CTA hierarchy and Integrations pairing preview work', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const heroActions = page.locator('.watch-story__actions');
  await expect(heroActions.getByRole('button')).toHaveCount(2);
  await expect(heroActions.getByRole('button', { name: 'Get Started' })).toBeVisible();
  await expect(heroActions.getByRole('button', { name: 'See how it works' })).toBeVisible();

  await page.locator('.watch-story__pairing-link').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const integrationsPairing = page.locator('.integrations-minimal__pairing-link');
  await integrationsPairing.waitFor({ state: 'visible' });
  await integrationsPairing.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
});

test('Section 3 demo controls update sample data and preserve preview behavior', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: 'See how it works' }).click();
  await expect.soft(page.locator('#how-it-works')).toBeInViewport();
  await expect.soft(page.locator('.how-it-works-section')).toBeAttached();
  await expect.soft(page.getByRole('dialog')).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole('button', { name: 'Preview device pairing' }).click();
  await expect.soft(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.goto('/app', { waitUntil: 'domcontentloaded' });
  await page.locator('.workspace-date-control > button').click();
  await page.locator('.workspace-date-options').getByRole('button', { name: 'Yesterday' }).click();
  await expect.soft(page.locator('.workspace-page-heading h1')).toHaveText('Yesterday at a glance');
  await expect.soft(page.locator('.workspace-score-ring strong')).toHaveText('72');
  await expect.soft(page.locator('.workspace-metric-value').filter({ hasText: '7h 18m' })).toBeVisible();
  await expect.soft(page.getByText('7,610', { exact: true })).toBeVisible();

  await page.goto('/app/sleep', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '30 days' }).click();
  await expect.soft(page.locator('.workspace-chart-labels span')).toHaveCount(5);
  await expect.soft(page.locator('.workspace-chart-labels span').first()).toHaveText('Apr 22–28');
  await expect.soft(page.locator('.workspace-metric-value').filter({ hasText: '7h 18m' })).toBeVisible();

  await page.goto('/app/recovery', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Month' }).click();
  await expect.soft(page.locator('.workspace-chart-labels span')).toHaveCount(5);
  await expect.soft(page.locator('.workspace-chart-labels span').first()).toHaveText('Apr 22–28');
  await expect.soft(page.locator('.workspace-score-ring strong')).toHaveText('74');

  await page.goto('/app/activity', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: '4 weeks' }).click();
  await expect.soft(page.locator('.workspace-bar-column')).toHaveCount(4);
  await expect.soft(page.locator('.workspace-bar-column small').first()).toHaveText('Apr 22–28');
  await expect.soft(page.getByText('236', { exact: true })).toBeVisible();

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'See how it works' }).waitFor();
  const deferredSections = page.locator('main > div');
  await deferredSections.nth(3).scrollIntoViewIfNeeded();
  const dashboard = page.locator('#dashboard');
  await expect.soft(dashboard).toBeAttached();
  await dashboard.scrollIntoViewIfNeeded();
  await dashboard.getByRole('button', { name: 'Sleep & CNS' }).click();
  await expect.soft(dashboard.locator('.dashboard-category-tag')).toHaveCount(1);
  await expect.soft(dashboard.locator('.dashboard-category-tag')).toHaveText('Sleep & CNS');
  await dashboard.getByRole('button', { name: 'All', exact: true }).click();
  await expect.soft(dashboard.locator('.dashboard-category-tag')).toHaveCount(8);

  const integrations = page.locator('#integrations');
  await deferredSections.nth(7).scrollIntoViewIfNeeded();
  await expect.soft(integrations).toBeAttached();
  await integrations.scrollIntoViewIfNeeded();
  await integrations.getByRole('button', { name: 'Clinical Data', exact: true }).click();
  await expect.soft(integrations.locator('.integration-device-preview__title h2')).toHaveText('Withings');
  await expect.soft(integrations.locator('.integrations-minimal__heading')).toContainText('7');
  await expect.soft(integrations.locator('.integrations-minimal__heading')).toContainText('1');
  await integrations.getByLabel('Search integrations').fill('Clinical lab results');
  await expect.soft(integrations.locator('.integration-device-preview__title h2')).toHaveText('Clinical lab results');
  await integrations.getByLabel('Search integrations').fill('no matching integration');
  await expect.soft(integrations.locator('.integration-device-preview')).toHaveCount(0);
  await expect.soft(integrations.locator('.integration-minimal-empty')).toBeVisible();

  await page.goto('/app/scanner', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Product name').fill('chocolate oat snack');
  await page.getByRole('button', { name: 'Analyze' }).click();
  await expect.soft(page.getByText('You searched: chocolate oat snack')).toBeVisible();
  await expect.soft(page.getByRole('heading', { name: 'Sample: oat bar' })).toBeVisible();
  await expect.soft(page.getByText('No product database connected: showing a fixed sample analysis')).toBeVisible();
});

test('FitnessAI branding and responsive layouts stay aligned', async ({ page }) => {
  await page.setViewportSize({ width: 698, height: 598 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page).toHaveTitle('FitnessAI — Connected Health Intelligence');
  await expect(page.getByRole('link', { name: 'FitnessAI homepage' })).toBeVisible();
  await expect(page.locator('.mv-cursor')).toHaveCount(0);

  const mobileAlignment = await page.evaluate(() => {
    const product = document.querySelector('.watch-product')?.getBoundingClientRect();
    const carousel = document.querySelector('.device-carousel')?.getBoundingClientRect();
    if (!product || !carousel) return null;
    return {
      productLeft: product.left,
      productWidth: product.width,
      carouselWidth: carousel.width,
      carouselHeight: carousel.height,
    };
  });
  expect(mobileAlignment).not.toBeNull();
  if (!mobileAlignment) return;
  expect(mobileAlignment.carouselWidth).toBeLessThanOrEqual(mobileAlignment.productWidth + 1);
  expect(mobileAlignment.carouselHeight).toBeGreaterThan(100);

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.locator('.site-footer').scrollIntoViewIfNeeded();
  const footerAlignment = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.site-footer .grid > div')];
    const legalRows = [...document.querySelectorAll('.site-footer [aria-disabled="true"]')];
    return {
      cardRows: [...new Set(cards.map((card) => Math.round(card.getBoundingClientRect().top)))],
      legalCount: legalRows.length,
    };
  });
  expect(footerAlignment.cardRows).toHaveLength(1);
  expect(footerAlignment.legalCount).toBe(5);

  await page.setViewportSize({ width: 1366, height: 646 });
  await page.evaluate(() => window.scrollTo(0, 1700));
  const featureCard = page.locator('#rail .glass-panel').first();
  await expect(featureCard).toBeAttached();
  await featureCard.scrollIntoViewIfNeeded();
  const featureCardBounds = await featureCard.boundingBox();
  expect(featureCardBounds).not.toBeNull();
  if (!featureCardBounds) return;
  expect(featureCardBounds.y).toBeGreaterThanOrEqual(0);
  expect(featureCardBounds.y + featureCardBounds.height).toBeLessThanOrEqual(646);
});

test('FitnessAI Journal supports static search, article routes, metadata, and share fallback', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
  });
  await page.goto('/blog?q=sleep', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { name: 'Health, in context.' })).toBeVisible();
  await expect(page.getByLabel('Search articles')).toHaveValue('sleep');
  await expect(page.locator('.blog-card')).toHaveCount(1);
  expect(await seriousAxeViolations(page)).toEqual([]);
  await page.getByLabel('Topic').selectOption('Recovery');
  await expect(page).toHaveURL(/category=Recovery/);
  await expect(page.getByText('No sample articles match these filters.')).toBeVisible();

  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.blog-card')).toHaveCount(7);
  await page.getByRole('link', { name: 'Sleep patterns are more useful than one score' }).click();
  await expect(page).toHaveURL(/\/blog\/sleep-patterns-over-single-scores$/);
  await expect(page).toHaveTitle('Sleep patterns are more useful than one score | FitnessAI Journal');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'A single night is a snapshot. A steady routine gives your sleep data more context.',
  );
  expect(await seriousAxeViolations(page)).toEqual([]);
  await page.getByRole('button', { name: 'Share article' }).click();
  await expect(page.locator('.blog-share__fallback input')).toHaveValue(/\/blog\/sleep-patterns-over-single-scores$/);
  await expect(page.getByText('Copy the link from the field below.')).toBeVisible();
});
