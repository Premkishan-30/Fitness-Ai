import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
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
const iteration = process.env.QA_ITERATION ?? '1';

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
                if (entry.entryType === 'longtask') metrics.longTasks += 1;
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
        expect(dimensions.document, 'document should not overflow horizontally').toBeLessThanOrEqual(dimensions.viewport);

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
          expect(hiddenVisibleContent, `visible content should be revealed at scroll ${step * 10}%`).toEqual([]);

          const navbarOverlaps = await page.evaluate(() => {
            const navbar = document.querySelector('.site-navbar');
            if (!navbar) return [];
            const navRect = navbar.getBoundingClientRect();
            if (getComputedStyle(navbar).visibility === 'hidden' || Number(getComputedStyle(navbar).opacity) < 0.1) return [];
            return [...document.querySelectorAll('h1,h2,h3,[class*="eyebrow"],.health-network-kicker')]
              .filter((element) => {
                if (element.closest('.site-navbar') || getComputedStyle(element).visibility === 'hidden') return false;
                const rect = element.getBoundingClientRect();
                return rect.width > 0 && rect.height > 0
                  && navRect.left < rect.right && navRect.right > rect.left
                  && navRect.top < rect.bottom && navRect.bottom > rect.top;
              })
              .map((element) => element.textContent?.trim().slice(0, 60));
          });
          expect(navbarOverlaps, 'navbar should not cover section headings or card titles').toEqual([]);
        }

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
        expect(cardOverlaps, 'cards and integration nodes should not overlap').toEqual([]);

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
        expect(heroCardOverlap, 'hero summary and metric stickers should not overlap').toBe(false);

        const featureCardGap = await page.evaluate(() => {
          const card = document.querySelector('#rail .glass-panel');
          const description = card?.querySelector('p');
          const preview = card?.children[1];
          if (!description || !preview) return null;
          return preview.getBoundingClientRect().top - description.getBoundingClientRect().bottom;
        });
        expect(featureCardGap, 'feature card preview should follow its copy without a dead gap').not.toBeNull();
        expect(featureCardGap).toBeLessThan(80);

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
            expect(distance, 'each spoke should terminate within 8px of its node center').toBeLessThanOrEqual(8);
          });
        }

        const axe = await new AxeBuilder({ page }).analyze();
        const seriousViolations = axe.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''));
        const contrastSummary = seriousViolations.map(({ id, impact, nodes }) => ({
          id,
          impact,
          targets: nodes.map(({ html, target }) => ({ html, target })),
        }));
        expect(contrastSummary, 'axe serious and critical violations').toEqual([]);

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

        expect(runtimeMetrics?.cls ?? 0, 'cumulative layout shift').toBeLessThan(0.1);
        console.log(JSON.stringify({
          viewport: viewport.width,
          reducedMotion,
          cls: runtimeMetrics?.cls ?? null,
          longTasks: runtimeMetrics?.longTasks ?? null,
          consoleErrors,
          pageErrors,
          failedRequests,
          axeSeriousCritical: seriousViolations.map(({ id, impact, nodes }) => ({ id, impact, count: nodes.length })),
        }));
        expect(consoleErrors, 'console errors').toEqual([]);
        expect(pageErrors, 'uncaught browser errors').toEqual([]);
        expect(failedRequests, 'failed landing-page requests').toEqual([]);

        const smokePage = await browser.newPage({ viewport, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
        const routeErrors: string[] = [];
        smokePage.on('pageerror', (error) => routeErrors.push(error.message));
        for (const route of appRoutes) {
          await smokePage.goto(route, { waitUntil: 'domcontentloaded' });
          await smokePage.locator('#root').waitFor();
        }
        console.log(JSON.stringify({ appRoutesSmokeTested: appRoutes, appRouteErrors: routeErrors }));
        await smokePage.close();
      });
    }
  }
});
