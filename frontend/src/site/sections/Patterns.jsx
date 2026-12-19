const PATTERNS = [
  ['Evening walks, steadier mornings', 'On 4 logged walk evenings, next-day recovery averaged 6 points higher.'],
  ['Late caffeine, shorter sleep', 'On 3 evenings with caffeine after 4 PM, sleep averaged 38 minutes shorter.'],
];

export default function Patterns() {
  return (
    <section className="fx-section fx-patterns" aria-labelledby="fx-patterns-title">
      <div className="fx-wrap fx-split">
        <div>
          <h2 id="fx-patterns-title">Some days, doing less is moving forward.</h2>
          <p className="fx-lead">See how last night’s sleep and recent activity sit against your usual patterns, with what was measured kept apart from what is only suggested.</p>
        </div>
        <div className="fx-patterns-list">
          <p>From a sample history</p>
          {PATTERNS.map(([title, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
          <small>Small samples, not proof of cause. Many other factors may contribute.</small>
        </div>
      </div>
    </section>
  );
}
