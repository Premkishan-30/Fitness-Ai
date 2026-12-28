import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { NAV } from './content.js';
import Brand from './Brand.jsx';

const PAGES = [['home', '/', 'Home'], ['about', '/about', 'About us'], ['contact', '/contact', 'Contact us']];

// Three pages, plus one dropdown that holds every section of the home page.
export default function SiteHeader({ page, current = '', onNavigate }) {
  const [open, setOpen] = useState(false);
  const [explore, setExplore] = useState(false);
  const exploreRef = useRef(null);
  const toggleRef = useRef(null);
  const onHome = page === 'home';

  useEffect(() => {
    if (!open && !explore) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (explore) toggleRef.current?.focus();
      setOpen(false);
      setExplore(false);
    };
    const onDown = (event) => { if (!exploreRef.current?.contains(event.target)) setExplore(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open, explore]);

  const close = () => { setOpen(false); setExplore(false); };
  // Modified clicks keep their normal browser behaviour.
  const go = (path) => (event) => {
    close();
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onNavigate(path);
  };

  const pageLinks = PAGES.map(([id, path, label]) => (
    <a key={id} href={path} aria-current={page === id ? 'page' : undefined} onClick={go(path)}>{label}</a>
  ));
  const sectionLinks = NAV.map(([id, label]) => (
    <a key={id} href={onHome ? `#${id}` : `/#${id}`} aria-current={onHome && current === id ? 'true' : undefined} onClick={onHome ? close : go(`/#${id}`)}>{label}</a>
  ));
  const contact = () => { close(); onNavigate('/contact'); };

  return (
    <header className={`fx-nav ${open ? 'is-open' : ''}`}>
      <div className="fx-pillbar">
        <Brand page={page} onNavigate={onNavigate} />
        <nav aria-label="Main">
          {pageLinks}
          <div className="fx-explore" ref={exploreRef} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setExplore(false); }}>
            <button type="button" ref={toggleRef} aria-expanded={explore} aria-controls="fx-explore-menu" onClick={() => setExplore((o) => !o)}>
              Explore <ChevronDown size={16} aria-hidden="true" />
            </button>
            <div id="fx-explore-menu" className="fx-explore-menu" hidden={!explore}>
              <p>On the home page</p>
              {sectionLinks}
            </div>
          </div>
        </nav>
        <button type="button" className="fx-button fx-nav-cta" onClick={contact}>Get in touch</button>
        <button type="button" className="fx-menu" aria-expanded={open} aria-controls="fx-mobile" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <nav id="fx-mobile" className="fx-mobile" aria-label="Mobile">
          {pageLinks}
          <p>On the home page</p>
          <div className="fx-mobile-sections">{sectionLinks}</div>
          <button type="button" className="fx-button" onClick={contact}>Get in touch</button>
        </nav>
      )}
    </header>
  );
}
