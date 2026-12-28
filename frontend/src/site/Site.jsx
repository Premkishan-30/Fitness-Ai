import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionReduced } from '../motion/motionSystem.js';
import { NAV } from './content.js';
import Story from './sections/Story.jsx';
import Dashboard from './sections/Dashboard.jsx';
import Coach from './sections/Coach.jsx';
import Devices from './sections/Devices.jsx';
import Nutrition from './sections/Nutrition.jsx';
import Privacy from './sections/Privacy.jsx';
import Patterns from './sections/Patterns.jsx';
import Plans from './sections/Plans.jsx';
import Faq from './sections/Faq.jsx';
import Finale from './sections/Finale.jsx';
import SiteHeader from './SiteHeader.jsx';
import SiteFooter from './SiteFooter.jsx';
import Loader from './Loader.jsx';
import { intro } from './intro.js';
import './site.css';

export default function Site({ onNavigate }) {
  const reduced = useMotionReduced();
  const [current, setCurrent] = useState('');
  const progress = useRef(null);
  // The loading screen shows once per visit, and not at all with reduced motion.
  const [live, setLive] = useState(() => intro.done || reduced);
  const [loading] = useState(() => !live);
  const lift = useCallback(() => setLive(true), []);
  const root = useRef(null);

  // Section headings rise out from behind a mask the first time they are reached.
  useEffect(() => {
    if (reduced) return undefined;
    const headings = root.current.querySelectorAll('.fx-after h2');
    const watch = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('fx-in');
      watch.unobserve(entry.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    headings.forEach((heading) => {
      heading.classList.add('fx-wait');
      watch.observe(heading);
    });
    return () => {
      watch.disconnect();
      headings.forEach((heading) => heading.classList.remove('fx-wait', 'fx-in'));
    };
  }, [reduced]);
  const openApp = () => onNavigate('/app');

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      let section = '';
      NAV.forEach(([id]) => {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top < window.innerHeight * 0.5) section = id;
      });
      setCurrent(section);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Arriving from another page with a section in the address: go to that section.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id || id === 'top') return undefined;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 350);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={`fx ${reduced ? 'fx-still' : ''} ${live ? 'is-live' : ''}`} ref={root}>
      {loading && !reduced && <Loader onDone={lift} />}
      <a className="fx-skip" href="#content">Skip to content</a>
      <div className="fx-progress" ref={progress} aria-hidden="true" />
      <SiteHeader page="home" current={current} onNavigate={onNavigate} />

      <main id="content">
        <Story reduced={reduced} onOpenApp={openApp} />
        <div className="fx-after">
          <Dashboard reduced={reduced} />
          <Coach reduced={reduced} />
          <Patterns />
          <Devices reduced={reduced} />
          <Nutrition reduced={reduced} />
          <Privacy />
          <Plans onOpenApp={openApp} />
          <Faq />
          <Finale reduced={reduced} onOpenApp={openApp} />
        </div>
      </main>

      <SiteFooter page="home" onNavigate={onNavigate} />
    </div>
  );
}
