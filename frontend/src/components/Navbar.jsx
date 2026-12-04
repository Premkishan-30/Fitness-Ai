import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Activity, Menu, X, ArrowRight } from 'lucide-react';
import { useSmoothScroll } from '../smoothScrollContext';

export default function Navbar({ onOpenAuth }) {
  const { scrollTo } = useSmoothScroll();
  const reducedMotion = useReducedMotion() ?? false;
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [hidden, setHidden] = useState(false);
  const previousScrollY = useRef(0);
  const navbarRef = useRef(null);

  useEffect(() => {
    const navbar = navbarRef.current;
    if (!navbar) return undefined;
    const updateHeight = () => {
      document.documentElement.style.setProperty('--mv-navbar-height', `${Math.ceil(navbar.getBoundingClientRect().height)}px`);
    };
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(navbar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        setScrolled(currentY > 16);
        if (currentY < 80 || document.activeElement?.closest('.site-navbar')) {
          setHidden(false);
        } else if (currentY > previousScrollY.current + 4) {
          setHidden(true);
        } else if (currentY < previousScrollY.current - 4) {
          setHidden(false);
        }
        previousScrollY.current = currentY;
        frame = 0;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: '-92px 0px -52% 0px', threshold: [0.05, 0.2, 0.5] });

    const observedSections = new Set();
    const observeSections = () => {
      ['hero', 'platform', 'rail', 'showcase', 'dashboard', 'how-it-works', 'coach', 'integrations']
        .forEach((id) => {
          const section = document.getElementById(id);
          if (!section || observedSections.has(section)) return;
          observedSections.add(section);
          observer.observe(section);
        });
    };
    const mutations = new MutationObserver(observeSections);
    mutations.observe(document.body, { childList: true, subtree: true });
    observeSections();

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  const navLinks = [
    { name: 'Platform', href: '#platform' },
    { name: 'Experience', href: '#rail' },
    { name: 'App', href: '#showcase' },
    { name: 'Integrations', href: '#integrations' },
  ];

  const handleLinkClick = (e, href) => {
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) {
      e.preventDefault();
      scrollTo(element);
    }
  };

  return (
    <motion.header
      ref={navbarRef}
      className={`site-navbar surface-dark fixed z-50${scrolled ? ' is-scrolled' : ''}`}
      initial={false}
      animate={{ y: hidden ? '-125%' : '0%', opacity: hidden ? 0 : 1 }}
      transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 28 }}
      inert={hidden}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand Wordmark matching Figma */}
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, '#hero')}
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg p-1"
            aria-label="Fitness Homepage"
            data-cursor-label="home"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm shadow-blue-500/25 transition-transform duration-300 group-hover:scale-105">
              <Activity className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg tracking-tight text-slate-900 flex items-center gap-1.5 leading-none">
                Fitness
                <span className="site-navbar__ai-badge text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  AI
                </span>
              </span>
              <span className="site-navbar__tagline text-[10px] text-slate-500 tracking-wider font-medium mt-0.5 hidden sm:block">
                Connected Health Intelligence
              </span>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="site-navbar__links hidden lg:flex items-center gap-1 lg:gap-1.5 px-3 py-1.5 rounded-full">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                aria-current={activeSection === link.href.slice(1) ? 'page' : undefined}
                className="site-nav-link px-3 py-1 text-xs lg:text-sm font-medium rounded-full transition-all duration-200"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => onOpenAuth('signin')}
              type="button"
              data-cursor-label="sign in"
              className="site-navbar__signin px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl"
            >
              Sign in
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              type="button"
              data-cursor-label="start"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-dark bg-accent hover:bg-accent-hover shadow-sm shadow-[0_8px_18px_var(--accent-glow)] transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => onOpenAuth('signup')}
              type="button"
              data-cursor-label="start"
              className="site-navbar__mobile-cta px-3 py-1.5 rounded-xl bg-accent hover:bg-accent-hover text-dark text-xs font-semibold shadow-sm"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-cursor-label={mobileMenuOpen ? 'close' : 'menu'}
              className="site-navbar__menu-toggle p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <motion.div
            className="site-navbar__mobile lg:hidden mt-3 p-4 rounded-2xl shadow-xl space-y-4"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  aria-current={activeSection === link.href.slice(1) ? 'page' : undefined}
                  className="site-navbar__mobile-link px-3 py-2 text-sm font-medium rounded-xl transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </div>

            <div className="site-navbar__mobile-actions pt-3 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signin');
                }}
                className="site-navbar__mobile-signin w-full py-2.5 text-sm font-medium rounded-xl text-center"
              >
                Sign in
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('signup');
                }}
                className="site-navbar__mobile-cta w-full py-2.5 text-sm font-semibold text-dark bg-accent hover:bg-accent-hover rounded-xl shadow-sm flex items-center justify-center gap-2"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
