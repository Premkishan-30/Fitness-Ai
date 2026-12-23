import { useEffect, useState } from 'react';
import { ScanLine } from 'lucide-react';

const INGREDIENTS = [
  ['Whole grain oats', 'Primary ingredient', '#2bbf8a'],
  ['Added sugars', '6 g per serving · check your preferences', '#e79a2f'],
  ['Pea protein', 'Plant-based protein source', '#1b98e0'],
];
const MACROS = [['Protein', 96, 130], ['Carbohydrates', 182, 250], ['Fat', 58, 75]];

export default function Nutrition({ reduced }) {
  const [phase, setPhase] = useState('idle'); // idle → scanning → done

  useEffect(() => {
    if (phase !== 'scanning') return undefined;
    const timer = setTimeout(() => setPhase('done'), reduced ? 0 : 1800);
    return () => clearTimeout(timer);
  }, [phase, reduced]);

  return (
    <section className="fx-section fx-light fx-wash-sky" id="nutrition" aria-labelledby="fx-food-title">
      <div className="fx-wrap">
        <header className="fx-head">
          <h2 id="fx-food-title">Know what’s in it.</h2>
          <p className="fx-lead">Look up a product, read its ingredients in plain language, and see where it sits in your day.</p>
        </header>
        <div className="fx-food-grid">
          <div className={`fx-scanner is-${phase}`}>
            <div className="fx-frame">
              <i /><i /><i /><i />
              <div className="fx-pack" aria-label="Sample product: oat bar" role="img">
                <span>sample</span>
                <b>oat<br />bar</b>
                <small>1 serving</small>
                <div className="fx-barcode" />
              </div>
              <div className="fx-beam" />
            </div>
            <button type="button" className="fx-button fx-button-navy" onClick={() => setPhase('scanning')} disabled={phase === 'scanning'}>
              <ScanLine size={18} aria-hidden="true" />
              {phase === 'idle' ? 'Run sample scan' : phase === 'scanning' ? 'Reading…' : 'Scan again'}
            </button>
            <p className="fx-fine">A sample result. Camera and barcode services are not connected.</p>
          </div>

          <div className={`fx-result ${phase === 'done' ? 'is-on' : ''}`} aria-live="polite">
            {phase !== 'done' && <p className="fx-result-empty">Ingredients appear here after the scan.</p>}
            {phase === 'done' && (
              <>
                <div className="fx-score"><strong>78<small> / 100</small></strong><p><b>Good fit</b> for the sample preferences. An illustrative score, not a health rating.</p></div>
                <ul>
                  {INGREDIENTS.map(([name, note, color], i) => <li key={name} style={{ '--c': color, '--i': i }}><b>{name}</b><span>{note}</span></li>)}
                </ul>
              </>
            )}
          </div>

          <div className="fx-day">
            <h3>Today so far</h3>
            {MACROS.map(([name, value, goal]) => (
              <div className="fx-macro" key={name}>
                <span>{name}</span><b>{value} / {goal} g</b>
                <i><em style={{ width: `${(value / goal) * 100}%` }} /></i>
              </div>
            ))}
            <p>Meals are logged by you. Lab markers you add, such as Vitamin D or ferritin, sit alongside them for context.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
