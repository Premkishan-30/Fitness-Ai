import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

import { useSmoothScroll } from './smoothScrollContext';
import { IntroContext } from './introContext';
import { MOTION, isMotionReduced, useMotionReduced } from './motion/motionSystem.js';
import { heroVisualReady } from './motion/heroReady.js';


gsap.registerPlugin(CustomEase);
CustomEase.create('fitnessIntroWipe', 'M0,0 C0.76,0 0.24,1 1,1');

const INTRO_SESSION_KEY = 'fitness-ai-intro-shown';
const AppWorkspace = lazy(() => import('./app/AppWorkspace.jsx'));
const Styleguide = lazy(() => import('./components/Styleguide.jsx'));
const BlogPage = lazy(() => import('./blog/BlogPage.jsx'));
const Site = lazy(() => import('./site/Site.jsx'));
const Page = lazy(() => import('./site/Page.jsx'));
const SITE_PAGES = { '/about': 'about', '/contact': 'contact' };
const sitePage = (pathname) => SITE_PAGES[pathname.replace(/\/+$/, '')];

function shouldPlayIntro(pathname) {
  if (
    pathname.startsWith('/app')
    || pathname.startsWith('/blog')
    || pathname === '/styleguide'
    || pathname === '/'
    || sitePage(pathname)
    || isMotionReduced()
  ) return false;
  const forceIntro = new URLSearchParams(window.location.search).get('intro') === '1';
  return forceIntro || window.sessionStorage.getItem(INTRO_SESSION_KEY) !== 'true';
}

function RouteSkeleton() {
  return (
    <div className="mv-route-skeleton" role="status" aria-label="Loading page">
      <span className="mv-sr-only">Loading page</span>
      <i /><i /><i /><i />
    </div>
  );
}

export default function App() {
  const { scrollTo, setEnabled, startLenis, stopLenis } = useSmoothScroll();
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [transitionId, setTransitionId] = useState(0);
  const [introRequested] = useState(() => shouldPlayIntro(window.location.pathname));
  const [introDone, setIntroDone] = useState(() => !introRequested);
  const [introRevealReady, setIntroRevealReady] = useState(() => !introRequested);
  const prefersReducedMotion = useMotionReduced();
  const showIntro = introRequested
    && !introDone
    && !prefersReducedMotion
    && !pathname.startsWith('/app')
    && pathname !== '/styleguide';
  const introCompletionRef = useRef(false);
  const introRef = useRef(null);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const updateRoute = () => setPathname(path);
      if (!prefersReducedMotion && typeof document.startViewTransition === 'function') {
        document.startViewTransition(() => flushSync(updateRoute));
      } else {
        updateRoute();
        if (!prefersReducedMotion) setTransitionId((id) => id + 1);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [prefersReducedMotion]);

  useEffect(() => {
    setEnabled(!pathname.startsWith('/app'));
  }, [pathname, setEnabled]);

  const navigate = (path, replace = false) => {
    const target = new URL(path, window.location.origin);
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const targetUrl = `${target.pathname}${target.search}${target.hash}`;
    if (currentUrl === targetUrl) return;
    const updateRoute = () => {
      if (replace) window.history.replaceState({}, '', targetUrl);
      else window.history.pushState({}, '', targetUrl);
      setPathname(target.pathname);
      scrollTo(0, { immediate: true });
      if (!replace && !prefersReducedMotion && typeof document.startViewTransition !== 'function') {
        setTransitionId((id) => id + 1);
      }
    };

    if (!replace && !prefersReducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(() => flushSync(updateRoute));
    } else {
      updateRoute();
    }
  };

  useEffect(() => {
    if (!showIntro) {
      if (introRequested && prefersReducedMotion && !introCompletionRef.current) {
        introCompletionRef.current = true;
        setIntroDone(true);
        setIntroRevealReady(true);
        window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
      }
      return undefined;
    }
    stopLenis();
    const startedAt = performance.now();
    const readiness = { fonts: false, assets: false, visual: false };
    const counter = { value: 0 };
    const counterElement = introRef.current?.querySelector('.site-loader__counter');
    const progressTo = (value) => gsap.to(counter, { value, duration: 0.3, ease: MOTION.ease.out, overwrite: true });
    let exitTimeline;
    let entranceTimeline;
    let hasExited = false;
    let maxWaitTimer;
    progressTo(16);
    document.fonts?.ready.then(() => { readiness.fonts = true; progressTo(48); });
    const heroImages = [...document.querySelectorAll('.hero-section img')];
    Promise.all(heroImages.map((image) => image.decode?.().catch(() => undefined) || Promise.resolve()))
      .then(() => { readiness.assets = true; progressTo(76); });
    heroVisualReady.then(() => { readiness.visual = true; progressTo(100); });
    const allReady = () => readiness.fonts && readiness.assets && readiness.visual;
    const completeIntro = () => {
      if (hasExited || introCompletionRef.current) return;
      hasExited = true;
      introCompletionRef.current = true;
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
      setIntroRevealReady(true);
      setIntroDone(true);
      startLenis();
    };
    const updateCounter = () => {
      if (counterElement) counterElement.textContent = String(Math.round(counter.value)).padStart(3, '0');
      if (!hasExited && (allReady() || performance.now() - startedAt >= 2200) && performance.now() - startedAt >= 900) {
        if (!allReady()) progressTo(100);
        exitTimeline?.play();
      }
    };
    gsap.ticker.add(updateCounter);
    maxWaitTimer = window.setTimeout(() => {
      readiness.fonts = true;
      readiness.assets = true;
      readiness.visual = true;
      progressTo(100);
    }, 2200);
    const context = gsap.context(() => {
      entranceTimeline = gsap.timeline({ defaults: { ease: MOTION.ease.out } })
        .to('.site-loader__dot', { scale: 1, opacity: 1, duration: 0.24, stagger: 0.08 })
        .to('.site-loader__thread', { strokeDashoffset: 0, duration: 0.34 }, '-=0.12')
        .fromTo('.site-loader__wordmark, .site-loader__message', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06 }, '-=0.08');
      exitTimeline = gsap.timeline({ paused: true, onComplete: completeIntro })
        .to(introRef.current, { yPercent: -105, clipPath: 'inset(0% 0% 100% 0% round 0% 0% 48% 48%)', duration: 0.68, ease: 'fitnessIntroWipe' })
        .to('.mv-frame', { '--frame-inset': '1px', duration: 0.42, ease: MOTION.ease.inOut }, '<');
    }, introRef);
    return () => {
      gsap.ticker.remove(updateCounter);
      window.clearTimeout(maxWaitTimer);
      entranceTimeline?.kill();
      exitTimeline?.kill();
      progressTo(0).kill();
      context.revert();
      startLenis();
    };
  }, [introRequested, pathname, prefersReducedMotion, showIntro, startLenis, stopLenis]);

  const useViewTransition = !prefersReducedMotion && typeof document.startViewTransition === 'function';
  const isStyleguide = import.meta.env.DEV && pathname === '/styleguide';
  const routeMotion = {
    initial: useViewTransition || prefersReducedMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: useViewTransition || prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 },
    transition: { duration: prefersReducedMotion ? 0 : 0.32, ease: [0.2, 0.7, 0.2, 1] },
  };

  return (
    <IntroContext.Provider value={{ introDone, introRevealReady }}>
      <div className="mv-app-shell">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div className="mv-route-frame" key={pathname} {...routeMotion}>
            {pathname.startsWith('/app') ? (
              <Suspense fallback={<RouteSkeleton />}>
                <AppWorkspace pathname={pathname} onNavigate={navigate} />
              </Suspense>
            ) : pathname === '/blog' || pathname.startsWith('/blog/') ? (
              <Suspense fallback={<RouteSkeleton />}>
                <BlogPage pathname={pathname} onNavigate={navigate} />
              </Suspense>
            ) : isStyleguide ? (
              <Suspense fallback={<RouteSkeleton />}>
                <Styleguide />
              </Suspense>
            ) : sitePage(pathname) ? (
              <Suspense fallback={<RouteSkeleton />}>
                <Page name={sitePage(pathname)} onNavigate={navigate} />
              </Suspense>
            ) : (
              <Suspense fallback={<RouteSkeleton />}>
                <Site onNavigate={navigate} />
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
        {!useViewTransition && !prefersReducedMotion && transitionId > 0 && (
          <motion.div
            aria-hidden="true"
            className="mv-route-wipe"
            key={transitionId}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: [0, 1, 0] }}
            transition={{ duration: 0.72, times: [0, 0.48, 1], ease: 'easeInOut' }}
          />
        )}
      </div>
    </IntroContext.Provider>
  );
}

