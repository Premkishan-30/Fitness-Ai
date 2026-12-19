import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Activity, ArrowRight, Check, ChevronDown, Droplet, HeartPulse, Moon,
  ScanLine, ShieldCheck, Sparkles, Utensils, Watch,
} from 'lucide-react';
import { setMotionReduced, useMotionReduced } from '../motion/motionSystem.js';
import './MoveneticsHome.css';

const SignalFluidCanvas = lazy(() => import('../motion/SignalFluidCanvas.jsx'));

const signals = [
  {
    name: 'Sleep',
    title: 'Rest has a rhythm.',
    value: '6h 42m',
    status: '48m below usual',
    icon: Moon,
    rows: [['Quality', 'Fair · 67%'], ['Usual duration', '7h 30m'], ['Sleep window', '12:08–7:18 AM']],
    note: 'Try winding down around 10:30 PM tonight.',
  },
  {
    name: 'Recovery',
    title: 'Steady signals.',
    value: '77%',
    status: 'Within your usual range',
    icon: HeartPulse,
    rows: [['HRV', '48 ms · baseline 44 ms'], ['Resting heart rate', '58 bpm · baseline 60 bpm'], ['Seven-day average', '71% · up 3 points']],
    note: 'HRV is above baseline and resting heart rate is lower. A little sleep debt.',
  },
  {
    name: 'Nutrition',
    title: 'Fuel across the day.',
    value: '1,640',
    unit: 'kcal',
    status: 'of 2,200 kcal target · Manual log',
    icon: Utensils,
    rows: [['Protein', '96 / 130 g'], ['Carbohydrates', '182 / 250 g'], ['Fat', '58 / 75 g']],
    note: 'Log meals, follow your macros and set goals at your own pace.',
  },
  {
    name: 'Activity',
    title: 'Effort has a pattern.',
    value: '8.4',
    unit: 'strain',
    status: 'Moderate',
    icon: Activity,
    rows: [['Steps', '6,240 / 8,000'], ['Active time', '42 min'], ['Morning walk', '28 min']],
    note: 'A comfortable 20-minute evening walk, if you feel up to it.',
  },
];

const questions = [
  {
    question: 'Why is my recovery lower today?',
    title: 'It’s actually a little higher in today’s sample history.',
    answer: 'Today’s recovery is 77%: 3 points above yesterday’s 74%, and 5 points above your 72% usual. Your sleep score is lower than usual, which you may have noticed.',
    signals: ['Recovery 77%', 'Sleep 6h 42m', 'HRV 48 ms · RHR 58 bpm'],
    suggestion: 'If you feel well, choose comfortable movement and make time for an earlier wind-down. This is a suggestion, not a measured need or exercise clearance.',
  },
  {
    question: 'How did last night’s sleep affect my recovery?',
    title: 'Sleep ran short, while other signals held steady.',
    answer: 'Sleep was 48 minutes shorter than usual (6h 42m against 7h 30m), with a sleep score of 67%. HRV (48 ms) and resting heart rate (58 bpm) are supportive relative to baseline. These signals can move in different directions.',
    signals: ['Sleep 6h 42m', 'HRV 48 ms', 'Resting HR 58 bpm'],
    suggestion: 'Try winding down around 10:30 PM tonight. This is a suggestion, not a measured need.',
  },
  {
    question: 'Help me plan today’s activity.',
    title: 'Room to move, with room to rest.',
    answer: 'Recovery is above your usual 72% and strain sits at a moderate 8.4. You’ve logged 6,240 of 8,000 steps and 42 active minutes, including a 28-minute morning walk.',
    signals: ['Recovery 77%', 'Strain 8.4', 'Steps 6,240'],
    suggestion: 'A 20-minute evening walk at a gentle pace, if you feel up to it. A suggestion, not exercise clearance.',
  },
];

const faqs = [
  ['Do I need a wearable?', 'No. Start with habits, manual nutrition logs and goals. Device-based metrics remain unavailable until connected.'],
  ['Is this medical advice?', 'No. Movenetics provides general wellness information. Discuss medical concerns with a qualified professional.'],
  ['Can I change what I share?', 'Yes. Choose which categories you connect and change your choices whenever you need to.'],
  ['Who can see my health data?', 'You decide what to connect. Product data-handling details should be published before launch.'],
];

const recoveryWeek = [['Thu', 64], ['Fri', 72], ['Sat', 61], ['Sun', 83], ['Mon', 69], ['Tue', 74], ['Wed', 77]];

function Brand({ onClick }) {
  return (
    <a className="mvh-brand" href="#home" onClick={onClick} aria-label="Movenetics home">
      <span className="mvh-brand-icon"><Activity size={17} aria-hidden="true" /></span>
      movenetics
    </a>
  );
}

function Dashboard() {
  return (
    <div className="mvh-device" aria-label="Illustrative Movenetics dashboard">
      <div className="mvh-device-screen">
        <aside className="mvh-sidebar" aria-hidden="true">
          <span className="mvh-sidebar-mark"><Activity size={18} /></span>
          {[Activity, Moon, HeartPulse, Utensils, ScanLine, ShieldCheck].map((Icon, index) => (
            <span className={index === 0 ? 'is-selected' : ''} key={Icon.displayName || Icon.name}><Icon size={17} /></span>
          ))}
        </aside>
        <div className="mvh-dashboard">
          <div className="mvh-dash-top"><span>Workspace / <b>Home</b></span><span className="mvh-avatar">S</span></div>
          <div className="mvh-dash-content">
            <div className="mvh-dash-heading"><div><h3>Good morning, Sam</h3><p>Wednesday October 21, 2026 · A little context for the day.</p></div><span className="mvh-sample-tag">Sample data</span></div>
            <article className="mvh-suggestion"><span><Sparkles size={15} /> AI suggestion · Not a measurement</span><h4>You’re in a good place to move today.</h4><p>Recovery is above your usual 72%. Sleep was shorter than usual—leave room for rest.</p></article>
            <div className="mvh-metric-grid">
              <article><span>Recovery</span><strong>77<small>%</small></strong><em>↑ 5 points vs 72% usual</em></article>
              <article><span>Sleep score</span><strong>67<small>%</small></strong><em className="is-down">↓ 8 points vs 75% usual</em></article>
              <article><span>HRV</span><strong>48<small> ms</small></strong><em>↑ 4 ms vs 44 ms baseline</em></article>
              <article><span>Resting heart rate</span><strong>58<small> bpm</small></strong><em>↓ 2 bpm vs 60 bpm baseline</em></article>
            </div>
            <article className="mvh-chart-card">
              <div className="mvh-chart-title"><div><h4>Your recovery, in perspective</h4><p>Recorded sample measurements · Sample sync 8:42 AM</p></div><span className="mvh-range">Usual range 62–80%</span></div>
              <div className="mvh-chart" role="img" aria-label="Sample seven-day recovery values from 61 to 83 percent">
                {recoveryWeek.map(([day, value], index) => <span className={index === recoveryWeek.length - 1 ? 'is-today' : ''} key={day}><b>{value}%</b><i style={{ height: `${value}%` }} /><small>{day}</small></span>)}
              </div>
              <p className="mvh-chart-note">Recovery combines available sleep, HRV and resting heart-rate context. It is not a medical assessment.</p>
            </article>
            <div className="mvh-dash-columns">
              <article><h4>Last night’s sleep</h4><strong>6h 42m</strong><span>48m below usual</span><div className="mvh-progress"><i style={{ width: '67%' }} /></div><p>Try winding down around 10:30 PM tonight.</p></article>
              <article className="mvh-hydration"><h4>A moment for hydration</h4><Droplet size={23} /><strong>1.4 / 2.5 L</strong><div className="mvh-progress"><i style={{ width: '56%' }} /></div><p>You’ve logged 5 glasses. A glass of water is a simple next step.</p><button type="button">Log water</button></article>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MoveneticsHome({ onOpenAuth }) {
  const [activeSignal, setActiveSignal] = useState(0);
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [consent, setConsent] = useState([true, true, true, true, false]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [formMessage, setFormMessage] = useState('No spam. Just a note when the preview is ready.');
  const [formError, setFormError] = useState(false);
  const reducedMotion = useMotionReduced();
  const currentQuestion = questions[activeQuestion];

  useEffect(() => {
    const elements = document.querySelectorAll('.mvh [data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const start = () => onOpenAuth?.('signup');
  const toggleConsent = (index) => {
    setConsent((current) => current.map((enabled, item) => item === index ? !enabled : enabled));
  };
  const submitEmail = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError(true);
      setFormMessage('Enter an email like you@example.com.');
      return;
    }
    setFormError(false);
    setFormMessage('This preview form is not connected yet. Your email has not been sent.');
  };

  return (
    <div className={`mvh ${reducedMotion ? 'mvh-reduced-motion' : ''}`}>
      <a className="mvh-skip" href="#main-content">Skip to content</a>
      <div className="mvh-grain" aria-hidden="true" />
      <header className="mvh-header">
        <nav className="mvh-nav" aria-label="Main navigation">
          <Brand />
          <div className="mvh-nav-links">
            <a href="#signals">Signals</a><a href="#product">Product</a><a href="#coach">Coach</a>
            <a href="#how">How it works</a><a href="#privacy">Privacy</a><a href="#faq">FAQ</a>
          </div>
          <button className="mvh-nav-cta" type="button" onClick={start}>Get started <ArrowRight size={16} /></button>
          <button className="mvh-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mvh-mobile-nav" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} onClick={() => setMenuOpen((open) => !open)}>
            <span /><span />
          </button>
        </nav>
        {menuOpen && <nav className="mvh-mobile-nav" id="mvh-mobile-nav" aria-label="Mobile navigation">{[['Signals', '#signals'], ['Product', '#product'], ['Coach', '#coach'], ['How it works', '#how'], ['Privacy', '#privacy'], ['FAQ', '#faq']].map(([label, href]) => <a href={href} key={href} onClick={() => setMenuOpen(false)}>{label}<ArrowRight size={16} /></a>)}<button type="button" onClick={() => { setMenuOpen(false); start(); }}>Get started</button></nav>}
      </header>

      <main id="main-content">
        <section className="mvh-hero" id="home">
          <div className="mvh-orb-field" aria-hidden="true">
            <div className="mvh-orbit mvh-orbit-one" /><div className="mvh-orbit mvh-orbit-two" /><div className="mvh-orbit mvh-orbit-three" />
            <div className="mvh-orb"><Suspense fallback={null}><SignalFluidCanvas orb flow={0.55} /></Suspense><span /></div>
            <div className="mvh-orb-node mvh-node-sleep" /><div className="mvh-orb-node mvh-node-recovery" /><div className="mvh-orb-node mvh-node-nutrition" /><div className="mvh-orb-node mvh-node-activity" />
          </div>
          <div className="mvh-hero-copy">
            <p className="mvh-eyebrow"><span /> Four signals, one read</p>
            <h1>Your health.<br />One connected<br /><em>picture.</em></h1>
            <p className="mvh-lead">Sleep, recovery, nutrition and activity—understood together, so you can make better decisions about your day.</p>
            <div className="mvh-actions"><button type="button" className="mvh-button" onClick={start}>Get started <ArrowRight size={17} /></button><a className="mvh-button mvh-button-quiet" href="#product">Explore the platform</a></div>
            <p className="mvh-reassurance">Your data. Your choices. Gentle wellness, thoughtfully connected.</p>
          </div>
          <div className="mvh-hero-values" data-reveal>
            <span><Activity /> One place for your health context</span>
            <span><Sparkles /> Guidance, not guesswork</span>
            <span><ShieldCheck /> Privacy you control</span>
          </div>
          <a className="mvh-scroll" href="#signals">Scroll to explore <span /></a>
        </section>

        <section className="mvh-signals" id="signals" aria-labelledby="mvh-signals-title">
          <div className="mvh-section-wrap">
            <div className="mvh-section-intro" data-reveal><p className="mvh-eyebrow">The whole day, in context</p><h2 id="mvh-signals-title">Four signals.<br />One read.</h2><p className="mvh-lead">Read side by side, the day makes more sense than any single number does.</p></div>
            <div className="mvh-signals-layout">
              <div className="mvh-signal-tabs" role="tablist" aria-label="Choose a health signal">
                {signals.map(({ name, icon: Icon }, index) => <button type="button" role="tab" aria-selected={activeSignal === index} aria-controls="mvh-signal-detail" className={activeSignal === index ? 'is-active' : ''} key={name} onClick={() => setActiveSignal(index)}><Icon size={18} />{name}<ArrowRight size={15} /></button>)}
              </div>
              <article className="mvh-signal-detail" id="mvh-signal-detail" role="tabpanel" key={activeSignal}>
                <div className="mvh-signal-top"><span>{String(activeSignal + 1).padStart(2, '0')} / {signals[activeSignal].name}</span><span>Sample data for illustration</span></div>
                <h3>{signals[activeSignal].title}</h3>
                <div className="mvh-signal-value">{signals[activeSignal].value}<small>{signals[activeSignal].unit}</small></div>
                <span className="mvh-pill">{signals[activeSignal].status}</span>
                <dl>{signals[activeSignal].rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                <p className="mvh-signal-note">{signals[activeSignal].note}</p>
              </article>
              <div className="mvh-signal-visual" aria-hidden="true">
                <div className="mvh-mini-orb"><span /></div>
                <span className="mvh-visual-caption">YOUR DAY, CONNECTED</span>
                {signals.map(({ name }, index) => <span key={name} className={`mvh-visual-label mvh-visual-label-${index} ${activeSignal === index ? 'is-active' : ''}`}><i />{name}</span>)}
              </div>
            </div>
            <p className="mvh-disclaimer">Illustrative sample data · General wellness information, not medical advice.</p>
          </div>
        </section>

        <section className="mvh-product" id="product" aria-labelledby="mvh-product-title">
          <div className="mvh-section-wrap mvh-product-layout">
            <div className="mvh-product-copy" data-reveal><p className="mvh-eyebrow">The Movenetics app</p><h2 id="mvh-product-title">Start with a read of the day.</h2><p className="mvh-lead">A calm overview: recovery, sleep score, HRV and resting heart rate, each set against your own baseline.</p><ul><li><Check /> Measurements stay separate from suggestions</li><li><Check /> Trends shown alongside your usual range</li><li><Check /> Your next steps, on your terms</li></ul><button type="button" className="mvh-button" onClick={start}>Explore the preview <ArrowRight size={17} /></button></div>
            <Dashboard />
          </div>
        </section>

        <section className="mvh-coach" id="coach" aria-labelledby="mvh-coach-title">
          <div className="mvh-section-wrap mvh-coach-layout">
            <div className="mvh-coach-copy" data-reveal><p className="mvh-eyebrow">A coach that shows its work</p><h2 id="mvh-coach-title">Good guidance comes with a reason.</h2><p className="mvh-lead">Ask a question and see the signals behind the answer. Every suggestion is labelled as one, and kept apart from what was measured.</p><ul><li><Check /> Connects the signals behind an insight</li><li><Check /> Explains why a suggestion appeared</li><li><Check /> Leaves the decision with you</li></ul></div>
            <div className="mvh-chat">
              <div className="mvh-chat-head"><span className="mvh-chat-mark"><Sparkles size={17} /></span><div><b>Your health, a conversation away</b><small>Sample data</small></div></div>
              <div className="mvh-chat-question"><small>Sam</small><p>{currentQuestion.question}</p></div>
              <div className="mvh-chat-answer" aria-live="polite"><small><Sparkles size={14} /> Movenetics AI · Sample response</small><h3>{currentQuestion.title}</h3><p>{currentQuestion.answer}</p><div className="mvh-chat-sources" aria-label="Signals behind this answer">{currentQuestion.signals.map((signal) => <span key={signal}>{signal}</span>)}</div><aside><b>AI suggestion</b><p>{currentQuestion.suggestion}</p></aside><small className="mvh-chat-note">AI may make mistakes and is not medical advice. All measurements shown are demonstration data.</small></div>
              <div className="mvh-chat-questions"><b>Keep exploring</b>{questions.map(({ question }, index) => <button type="button" className={activeQuestion === index ? 'is-active' : ''} key={question} onClick={() => setActiveQuestion(index)}>{question}<ArrowRight size={15} /></button>)}</div>
            </div>
          </div>
        </section>

        <section className="mvh-story" aria-labelledby="mvh-story-title">
          <div className="mvh-section-wrap mvh-story-layout">
            <div data-reveal><p className="mvh-eyebrow">A gentler start, not a competition</p><h2 id="mvh-story-title">Some days, doing less is moving forward.</h2><p className="mvh-lead">Understand how last night’s sleep and recent activity relate to your usual patterns. See what was measured, and what is only a suggestion.</p></div>
            <div className="mvh-patterns"><span className="mvh-pill">Sample-history associations</span><article><b>Evening walks, steadier mornings</b><p>On 4 logged walk evenings, next-day recovery averaged 6 points higher.</p></article><article><b>Late caffeine, shorter sleep</b><p>On 3 evenings with caffeine after 4 PM, sleep averaged 38 minutes shorter.</p></article><small>Small samples, not proof of cause. Many other factors may contribute.</small></div>
          </div>
        </section>

        <section className="mvh-how" id="how" aria-labelledby="mvh-how-title">
          <div className="mvh-section-wrap"><p className="mvh-eyebrow">A clearer way through the day</p><h2 id="mvh-how-title">From numbers to next steps.</h2><div className="mvh-steps"><article><span>01</span><Watch /><h3>Connect your device</h3><p>Choose a wearable and the permissions you’re comfortable sharing. You can also start manually.</p></article><article><span>02</span><Activity /><h3>Understand your health</h3><p>See today’s readings alongside your usual patterns, with plain explanations.</p></article><article><span>03</span><Sparkles /><h3>Receive personalised guidance</h3><p>Ask questions, review connections and explore realistic habits for the day ahead.</p></article></div></div>
        </section>

        <section className="mvh-devices" aria-labelledby="mvh-devices-title">
          <div className="mvh-section-wrap mvh-devices-layout"><div><p className="mvh-eyebrow">Your devices</p><h2 id="mvh-devices-title">Make your wearable part of the picture.</h2><p className="mvh-lead">Explore connection options. Device support and feature availability must be confirmed for your platform.</p><div className="mvh-device-chips"><span><Watch /> Apple Health / Apple Watch</span><span><Activity /> Oura Ring</span><span><HeartPulse /> WHOOP</span><span><Watch /> Garmin</span><span><Activity /> Google Fit / Fitbit</span><span><Watch /> Wear OS</span></div><p className="mvh-disclaimer">Integration overview only. No connection is made on this page.</p></div><div className="mvh-ring-art" aria-hidden="true"><div /><span><Activity /></span></div></div>
        </section>

        <section className="mvh-privacy" id="privacy" aria-labelledby="mvh-privacy-title">
          <div className="mvh-section-wrap">
            <div className="mvh-privacy-layout"><div><p className="mvh-eyebrow">Trust is part of the product</p><h2 id="mvh-privacy-title">Health is personal. So is your data.</h2><p className="mvh-lead">Choose consent by data category. Location is optional and off by default.</p><div className="mvh-consents">{[['Sleep', 'Duration, window and score'], ['Recovery', 'HRV and resting heart rate'], ['Nutrition', 'Manual meal and macro logs'], ['Activity', 'Steps, strain and active time'], ['Location', 'Optional · off by default']].map(([name, description], index) => <div key={name}><span><b>{name}</b><small>{description}</small></span><button type="button" role="switch" aria-checked={consent[index]} aria-label={`${name} sharing`} onClick={() => toggleConsent(index)}><i /></button></div>)}</div><p className="mvh-disclaimer">Illustrative controls only. They do not change any data sharing.</p></div><div className="mvh-privacy-art" aria-hidden="true"><ShieldCheck size={86} /><span>Your data.<br />Your choices.</span></div></div>
            <div className="mvh-trust-grid"><article><h3>Clear by default</h3><p>We will explain what data the product uses and why, in plain language.</p></article><article><h3>Your choice matters</h3><p>You should be able to choose what you connect and change that choice.</p></article><article><h3>No mystery insights</h3><p>When the coach offers context, it should show the signals behind it.</p></article></div>
            <p className="mvh-medical-note">Movenetics supports general wellness, not diagnosis. It does not replace qualified medical advice.</p>
          </div>
        </section>

        <section className="mvh-plans" aria-labelledby="mvh-plans-title"><div className="mvh-section-wrap"><p className="mvh-eyebrow">Room to grow</p><h2 id="mvh-plans-title">Start simple. Go deeper when you’re ready.</h2><p className="mvh-lead">Membership concepts shown for illustration.</p><div className="mvh-plan-grid"><article><span>Free concept</span><h3>Free</h3><p>A foundation for your everyday.</p><ul><li><Check /> Manual habits &amp; nutrition logs</li><li><Check /> Personal goals</li><li><Check /> A clear daily overview</li></ul><button type="button" className="mvh-button mvh-button-outline" onClick={start}>View membership</button><small>No pricing or agreed commitment in this preview.</small></article><article className="mvh-plan-pro"><span>Pro concept</span><h3>Pro</h3><p>More context, more possibility.</p><ul><li><Check /> Wearable trend exploration</li><li><Check /> AI wellness conversations</li><li><Check /> Deeper history &amp; ingredient insights</li></ul><button type="button" className="mvh-button" onClick={start}>View membership</button><small>No pricing or agreed commitment in this preview.</small></article></div></div></section>

        <section className="mvh-faq" id="faq" aria-labelledby="mvh-faq-title"><div className="mvh-section-wrap mvh-faq-layout"><div><p className="mvh-eyebrow">The useful details</p><h2 id="mvh-faq-title">A few things worth knowing.</h2></div><div className="mvh-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown size={19} /></summary><p>{answer}</p></details>)}</div></div></section>

        <section className="mvh-end" id="end" aria-labelledby="mvh-end-title"><div className="mvh-section-wrap"><p className="mvh-eyebrow">Your health. One connected picture.</p><h2 id="mvh-end-title">A clearer day starts with you.</h2><p className="mvh-lead">Get to know your patterns. Build your own rhythm.</p><form className="mvh-signup" onSubmit={submitEmail} noValidate><label className="mvh-sr-only" htmlFor="mvh-email">Email address</label><input id="mvh-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => { setEmail(event.target.value); setFormMessage('No spam. Just a note when the preview is ready.'); setFormError(false); }} aria-invalid={formError} aria-describedby="mvh-form-message" /><button className="mvh-button" type="submit">Join the preview <ArrowRight size={16} /></button></form><p className={`mvh-form-message ${formError ? 'is-error' : ''}`} id="mvh-form-message" role="status">{formMessage}</p></div></section>
      </main>

      <footer className="mvh-footer"><div className="mvh-section-wrap"><div className="mvh-footer-top"><Brand /><nav aria-label="Footer navigation"><a href="#signals">Signals</a><a href="#product">Product</a><a href="#coach">Coach</a><a href="#privacy">Privacy</a><a href="#faq">Questions</a></nav></div><div className="mvh-footer-bottom"><p>© {new Date().getFullYear()} Movenetics. Product design concept. Sample data for illustration; general wellness information, not medical advice. AI may make mistakes.</p><button type="button" aria-pressed={reducedMotion} onClick={() => setMotionReduced(!reducedMotion)}>{reducedMotion ? 'Motion reduced' : 'Reduce motion'}</button></div></div></footer>
    </div>
  );
}
