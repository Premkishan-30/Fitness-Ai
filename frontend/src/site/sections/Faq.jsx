import { Plus } from 'lucide-react';

const FAQS = [
  ['Do I need a wearable?', 'No. You can start with habits, manual nutrition logs and goals. Device-based numbers stay unavailable until you connect one.'],
  ['Is this medical advice?', 'No. FitnessAI offers general wellness information. Take medical concerns to a qualified professional.'],
  ['Can I change what I share?', 'Yes. You choose which categories you connect, and you can change that choice whenever you need to.'],
  ['Is this connected to my data today?', 'No. This is a preview that runs on sample data. No health provider or device is connected.'],
];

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
