import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { setMotionReduced, useMotionReduced } from '../motion/motionSystem.js';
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
import Footer from './sections/Footer.jsx';
import Loader from './Loader.jsx';
import { intro } from './intro.js';
import './site.css';

export default function Site({ onNavigate }) {
  const reduced = useMotionReduced();
  const [open, setOpen] = useState(false);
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
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const links = NAV.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => setOpen(false)}>{label}</a>);
  const brand = (
    <a className="fx-brand" href="#top" aria-label="FitnessAI home">
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 17h6l3-9 6 18 4-12 2 3h5" /></svg>
      FitnessAI
    </a>
  );

  return (
    <div className={`fx ${reduced ? 'fx-still' : ''} ${live ? 'is-live' : ''}`} ref={root}>
      {loading && !reduced && <Loader onDone={lift} />}
      <a className="fx-skip" href="#content">Skip to content</a>
      <div className="fx-progress" ref={progress} aria-hidden="true" />
      <div className="fx-grain" aria-hidden="true" />
      <header className={`fx-nav ${open ? 'is-open' : ''}`}>
        <div className="fx-pillbar">
          {brand}
          <nav aria-label="Main">{links}</nav>
          <button type="button" className="fx-nav-cta" onClick={openApp}>Open app</button>
          <button type="button" className="fx-menu" aria-expanded={open} aria-controls="fx-mobile" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {open && <nav id="fx-mobile" className="fx-mobile" aria-label="Mobile">{links}<button type="button" className="fx-button" onClick={openApp}>Open app</button></nav>}
      </header>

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

      <Footer>
          {brand}
          <nav aria-label="Footer">
            {links}
            <a href="/blog" onClick={(event) => { event.preventDefault(); onNavigate('/blog'); }}>Journal</a>
          </nav>
          <p>FitnessAI offers general wellness information, not diagnosis or treatment. All figures on this page are sample data. AI can make mistakes.</p>
          <button type="button" aria-pressed={reduced} onClick={() => setMotionReduced(!reduced)}>{reduced ? 'Motion reduced' : 'Reduce motion'}</button>
          <small>© {new Date().getFullYear()} FitnessAI</small>
      </Footer>
    </div>
  );
}
