import { setMotionReduced, useMotionReduced } from '../motion/motionSystem.js';
import { NAV } from './content.js';
import Brand from './Brand.jsx';
import Footer from './sections/Footer.jsx';

export default function SiteFooter({ page, onNavigate }) {
  const reduced = useMotionReduced();
  const onHome = page === 'home';
  const go = (path) => (event) => { event.preventDefault(); onNavigate(path); };

  return (
    <Footer>
      <Brand page={page} onNavigate={onNavigate} />
      <nav aria-label="Footer">
        {NAV.map(([id, label]) => <a key={id} href={onHome ? `#${id}` : `/#${id}`} onClick={onHome ? undefined : go(`/#${id}`)}>{label}</a>)}
        <a href="/about" aria-current={page === 'about' ? 'page' : undefined} onClick={go('/about')}>About us</a>
        <a href="/contact" aria-current={page === 'contact' ? 'page' : undefined} onClick={go('/contact')}>Contact us</a>
        <a href="/blog" onClick={go('/blog')}>Journal</a>
      </nav>
      <p>FitnessAI offers general wellness information, not diagnosis or treatment. All figures on this site are sample data. AI can make mistakes.</p>
      <button type="button" className="fx-chip" aria-pressed={reduced} onClick={() => setMotionReduced(!reduced)}>{reduced ? 'Motion reduced' : 'Reduce motion'}</button>
      <small>© {new Date().getFullYear()} FitnessAI</small>
    </Footer>
  );
}
