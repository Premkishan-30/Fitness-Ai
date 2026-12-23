import { Check } from 'lucide-react';

const PLANS = [
  { name: 'Free', line: 'A foundation for your everyday.', items: ['Manual habit and nutrition logs', 'Personal goals', 'A clear daily overview'] },
  { name: 'Pro', line: 'More context, more possibility.', items: ['Wearable trend exploration', 'AI wellness conversations', 'Deeper history and ingredient insights'] },
];

export default function Plans({ onOpenApp }) {
  return (
    <section className="fx-section fx-light fx-wash-royal" id="plans" aria-labelledby="fx-plans-title">
      <div className="fx-wrap">
        <header className="fx-head">
          <h2 id="fx-plans-title">Start simple. Go deeper when you’re ready.</h2>
          <p className="fx-lead">Membership ideas shown for illustration. No price or commitment is set.</p>
        </header>
        <div className="fx-plans">
          {PLANS.map((plan) => (
            <article key={plan.name} className={plan.name === 'Pro' ? 'is-pro' : ''}>
              <h3>{plan.name}</h3>
              <p>{plan.line}</p>
              <ul>{plan.items.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>
              <button type="button" className={`fx-button ${plan.name === 'Pro' ? '' : 'fx-button-navy'}`} onClick={onOpenApp}>Try the {plan.name} preview</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
