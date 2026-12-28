import { Plus } from 'lucide-react';
import { FAQS } from '../content.js';

export default function Faq() {
  return (
    <section className="fx-section" id="faq" aria-labelledby="fx-faq-title">
      <div className="fx-wrap fx-split">
        <h2 id="fx-faq-title">A few things worth knowing.</h2>
        <div className="fx-faq">
          {FAQS.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}<Plus size={20} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
