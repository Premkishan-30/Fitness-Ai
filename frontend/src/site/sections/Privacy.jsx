import { useState } from 'react';
import { PRIVACY } from '../content.js';

export default function Privacy() {
  const [shared, setShared] = useState(() => Object.fromEntries(PRIVACY.map((p) => [p.id, p.on])));
  const count = Object.values(shared).filter(Boolean).length;

  return (
    <section className="fx-section fx-privacy" id="privacy" aria-labelledby="fx-privacy-title">
      <div className="fx-wrap">
        <header className="fx-head">
          <h2 id="fx-privacy-title">You decide what<br />gets connected.</h2>
          <p className="fx-lead">Switch a category off and its thread to your picture is cut. You can see what each one is used for before you share it.</p>
        </header>
        <div className="fx-flow">
          <ul>
            {PRIVACY.map((p) => (
              <li key={p.id} className={shared[p.id] ? 'is-on' : ''}>
                <div>
                  <b>{p.name}</b>
                  <span>{p.detail}</span>
                </div>
                <button type="button" role="switch" aria-checked={shared[p.id]} aria-label={`Share ${p.name}`} onClick={() => setShared((s) => ({ ...s, [p.id]: !s[p.id] }))}><i /></button>
                <span className="fx-thread" aria-hidden="true" />
              </li>
            ))}
          </ul>
          <div className="fx-picture">
            <p><strong>{count}</strong> of {PRIVACY.length} categories connected</p>
            <h3>What your picture can draw on</h3>
            <ul aria-live="polite">
              {PRIVACY.map((p) => <li key={p.id} className={shared[p.id] ? '' : 'is-off'}><span>{p.used}</span><em>{shared[p.id] ? p.name : 'Not shared'}</em></li>)}
            </ul>
          </div>
        </div>
        <p className="fx-fine">These controls are a demonstration and change nothing. This preview does not store or transmit personal health data.</p>
      </div>
    </section>
  );
}
