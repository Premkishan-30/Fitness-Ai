import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

import { useSmoothScroll } from './smoothScrollContext';
import { IntroContext } from './introContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Footer from './components/Footer';
import EarlyAccessModal from './components/EarlyAccessModal';
import CustomCursor from './components/CustomCursor';

const FragmentedProblem = lazy(() => import('./components/FragmentedProblem.jsx'));
const HorizontalRail = lazy(() => import('./components/HorizontalRail.jsx'));
const MobileShowcase = lazy(() => import('./components/MobileShowcase.jsx'));
const DashboardShowcase = lazy(() => import('./components/DashboardShowcase.jsx'));
const HowItWorks = lazy(() => import('./components/HowItWorks.jsx'));
const ScienceSection = lazy(() => import('./components/ScienceSection.jsx'));
const AiCoach = lazy(() => import('./components/AiCoach.jsx'));
const Integrations = lazy(() => import('./components/Integrations.jsx'));
const CtaSection = lazy(() => import('./components/CtaSection.jsx'));

gsap.registerPlugin(CustomEase);
CustomEase.create('fitnessIntroWipe', 'M0,0 C0.76,0 0.24,1 1,1');

const INTRO_SESSION_KEY = 'fitness-ai-intro-shown';
const AppWorkspace = lazy(() => import('./app/AppWorkspace.jsx'));
const Styleguide = lazy(() => import('./components/Styleguide.jsx'));

function shouldPlayIntro(pathname) {
  if (
    pathname.startsWith('/app')
    || pathname === '/styleguide'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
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

function DeferredSection({ children, minHeight }) {
  const sectionRef = useRef(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !('IntersectionObserver' in window)) {
      setIsNearViewport(true);
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsNearViewport(true);
      observer.disconnect();
    }, { rootMargin: '700px 0px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sectionRef} style={{ minHeight }}>
      {isNearViewport && (
        <Suspense fallback={<div className="mv-section-skeleton" style={{ minHeight }} aria-hidden="true" />}>
          {children}
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  const { scrollTo, setEnabled, startLenis, stopLenis } = useSmoothScroll();
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signup' });
  const [transitionId, setTransitionId] = useState(0);
  const [introRequested] = useState(() => shouldPlayIntro(window.location.pathname));
  const [introDone, setIntroDone] = useState(() => !introRequested);
  const [introRevealReady, setIntroRevealReady] = useState(() => !introRequested);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const showIntro = introRequested
    && !introDone
    && !prefersReducedMotion
    && !pathname.startsWith('/app')
    && pathname !== '/styleguide';
  const introCompletionRef = useRef(false);
  const pageRef = useRef(null);
  const mainRef = useRef(null);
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
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = (event) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    setEnabled(!pathname.startsWith('/app'));
  }, [pathname, setEnabled]);

  const navigate = (path, replace = false) => {
    if (window.location.pathname === path) return;
    const updateRoute = () => {
      if (replace) window.history.replaceState({}, '', path);
      else window.history.pushState({}, '', path);
      setPathname(path);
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
    if (!showIntro) return undefined;
    stopLenis();
    let revealReady = false;
    const markRevealReady = () => {
      if (revealReady) return;
      revealReady = true;
      setIntroRevealReady(true);
    };
    const completeIntro = () => {
      if (introCompletionRef.current) return;
      introCompletionRef.current = true;
      window.sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
      markRevealReady();
      setIntroDone(true);
      startLenis();
    };
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: completeIntro });
      const counter = { value: 0 };
      const revealOnWipe = function revealOnWipe() {
        if (this.progress() >= 0.7) markRevealReady();
      };

      timeline
        .to('.site-loader__mark path', {
          strokeDashoffset: 0,
          duration: 0.9,
          ease: 'power1.inOut',
        }, 0)
        .fromTo('.site-loader__mark',
          { y: 18, scale: 0.8, rotation: -12, opacity: 0 },
          { y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: 'back.out(2)' },
          0.24
        )
        .to('.site-loader__mark', {
          y: -7,
          duration: 0.16,
          ease: 'power1.out',
          repeat: 3,
          yoyo: true,
        }, 0.84)
        .fromTo('.site-loader__wordmark, .site-loader__message',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.54, ease: 'power2.out', stagger: 0.08 },
          0.48
        )
        .to(counter, {
          value: 100,
          duration: 1.4,
          ease: 'power1.out',
          onUpdate: () => {
            const counterElement = introRef.current?.querySelector('.site-loader__counter');
            if (counterElement) counterElement.textContent = `${Math.round(counter.value)}%`;
          },
        }, 0.4)
        .to(introRef.current, {
          yPercent: -100,
          duration: 0.9,
          ease: 'fitnessIntroWipe',
          onUpdate: revealOnWipe,
        }, 1.65);
    }, introRef);
    return () => {
      context.revert();
      startLenis();
    };
  }, [pathname, prefersReducedMotion, showIntro, startLenis, stopLenis]);

  useEffect(() => {
    if (pathname.startsWith('/app') || pathname === '/styleguide' || !introRevealReady || prefersReducedMotion) {
      return undefined;
    }
    const main = mainRef.current;
    if (!main) return undefined;

    const context = gsap.context(() => {
      gsap.utils.toArray('.health-network-heading, .mobile-showcase__intro, .integrations-minimal__heading')
        .forEach((target) => {
          gsap.fromTo(target,
            { autoAlpha: 0, y: 28 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.72,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: target,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

      gsap      .fromTo('.site-footer > div > div',
        { autoAlpha: 0, y: 26 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.site-footer',
            start: 'top 88%',
            once: true,
          },
        }
      );

      gsap.to('.site-scroll-sheet__wave', {
        yPercent: 34,
        scaleY: 1.12,
        rotate: 2,
        ease: 'none',
        scrollTrigger: {
          trigger: main,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
    }, pageRef);

    return () => context.revert();
  }, [introRevealReady, pathname, prefersReducedMotion]);

  useEffect(() => {
    if (pathname.startsWith('/app') || pathname === '/styleguide' || prefersReducedMotion) return undefined;
    const selector = [
      '.health-network-heading',
      '.mobile-showcase__intro',
      '.integrations-minimal__heading',
      '.site-footer > div > div',
      '.dashboard-card',
      '.step-card',
      '.science-stat-card',
      '.science-pillar-card',
      '#coach',
      '.coach-message',
      '.cta-heading',
      '.cta-reveal',
    ].join(',');
    const pending = new Map();
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting || pending.has(entry.target)) return;
        const timer = window.setTimeout(() => {
          pending.delete(entry.target);
          if (!entry.target.isConnected || entry.target.closest('[data-qa-hidden]')) return;
          const style = window.getComputedStyle(entry.target);
          if (style.visibility !== 'hidden' && Number(style.opacity) >= 0.99) return;
          gsap.set(entry.target, {
            autoAlpha: 1,
            clearProps: 'opacity,visibility,clipPath,transform',
          });
        }, 2000);
        pending.set(entry.target, timer);
      });
    });
    const observeWithin = (root) => {
      if (root instanceof Element && root.matches(selector)) revealObserver.observe(root);
      if (root.querySelectorAll) root.querySelectorAll(selector).forEach((target) => revealObserver.observe(target));
    };
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeWithin));
    });
    const root = pageRef.current;
    if (!root) return undefined;
    observeWithin(root);
    mutationObserver.observe(root, { childList: true, subtree: true });
    return () => {
      mutationObserver.disconnect();
      revealObserver.disconnect();
      pending.forEach((timer) => window.clearTimeout(timer));
      pending.clear();
    };
  }, [introRevealReady, pathname, prefersReducedMotion]);

  const handleOpenAuth = (mode = 'signup') => {
    setAuthModal({ open: true, mode });
  };

  const handleCloseAuth = () => {
    setAuthModal({ open: false, mode: 'signup' });
  };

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
            ) : isStyleguide ? (
              <Suspense fallback={<RouteSkeleton />}>
                <Styleguide />
              </Suspense>
            ) : (
              <div ref={pageRef} className="mv-landing-page surface-light min-h-screen bg-light-bg text-dark flex flex-col font-sans selection:bg-blue-600 selection:text-white relative">
                {showIntro && (
                  <div ref={introRef} className="site-loader" role="status" aria-live="polite" aria-label="Loading Movenetics">
                    <div className="site-loader__content">
                      <div className="site-loader__mark">
                        <svg className="site-loader__pulse-mark" viewBox="0 0 32 32" aria-hidden="true">
                          <path pathLength="1" d="M2 16h6l4-9 6 18 4-9h8" />
                        </svg>
                      </div>
                      <div className="site-loader__wordmark">Movenetics<span>AI</span></div>
                      <p className="site-loader__message">Bringing your health into focus.</p>
                      <span className="site-loader__counter" aria-hidden="true">0%</span>
                    </div>
                  </div>
                )}

                <Navbar onOpenAuth={handleOpenAuth} />
                <div className="site-scroll-sheet" aria-hidden="true">
                  <svg viewBox="0 0 1440 900" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="site-scroll-sheet-gradient" x1="0" x2="1" y1="0" y2="1">
                        <stop offset="0%" stopColor="var(--primary)" />
                        <stop offset="100%" stopColor="var(--btn)" />
                      </linearGradient>
                    </defs>
                    <path
                      className="site-scroll-sheet__wave"
                      d="M-120 510C180 360 350 680 650 520S1120 360 1560 560L1560 760C1130 600 970 800 650 700S180 560-120 760Z"
                    />
                  </svg>
                </div>

                <main ref={mainRef} className="flex-1 w-full overflow-x-clip">
                  <Hero onOpenAuth={handleOpenAuth} />
                  <DeferredSection minHeight="780px">
                    <FragmentedProblem />
                  </DeferredSection>
                  <DeferredSection minHeight="760px">
                    <HorizontalRail onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="180vh">
                    <MobileShowcase onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="900px">
                    <DashboardShowcase onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="900px">
                    <HowItWorks onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="1000px">
                    <ScienceSection />
                  </DeferredSection>
                  <DeferredSection minHeight="900px">
                    <AiCoach onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="1100px">
                    <Integrations onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                  <DeferredSection minHeight="760px">
                    <CtaSection onOpenAuth={handleOpenAuth} />
                  </DeferredSection>
                </main>

                <Footer onOpenAuth={handleOpenAuth} />

                <EarlyAccessModal
                  isOpen={authModal.open}
                  mode={authModal.mode}
                  onClose={handleCloseAuth}
                  onContinue={() => navigate('/app')}
                />
              </div>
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
        <CustomCursor />
      </div>
    </IntroContext.Provider>
  );
}
