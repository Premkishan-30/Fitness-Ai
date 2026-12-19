import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Activity, Droplet, FlaskConical, HeartPulse, LayoutDashboard, Moon, Sparkles, Utensils } from 'lucide-react';
import { VIEWS } from '../content.js';

const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'];
const WATER_TARGET = 2.5;

const TOUR = [
  { id: 'today', name: 'Today', icon: LayoutDashboard, title: 'Start with a read of the day.', text: 'Sleep, recovery, movement and resting heart rate, each set against your own usual.' },
  { id: 'recovery', name: 'Recovery', icon: HeartPulse, title: 'Your recovery, in perspective.', text: 'Seven days of heart-rate variability, with the recorded numbers kept separate from suggestions.' },
  { id: 'sleep', name: 'Sleep', icon: Moon, title: 'Sleep, and a moment for water.', text: 'Last night against your usual, and a small prompt to log a glass. Try the button.' },
  { id: 'activity', name: 'Activity', icon: Activity, title: 'Effort, in proportion.', text: 'Daily strain across the week, so a hard day and an easy one balance out.' },
  { id: 'nutrition', name: 'Nutrition', icon: Utensils, title: 'Fuel, at your own pace.', text: 'Energy and macros from the meals you log, set against targets you choose.' },
  { id: 'biomarkers', name: 'Biomarkers', icon: FlaskConical, title: 'Lab results, in context.', text: 'Keep results you add beside their reference ranges. It is context, not a diagnosis.' },
];

const MACROS = [['Protein', 96, 130], ['Carbohydrates', 182, 250], ['Fat', 58, 75]];

function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
  );
}

function Chart({ view }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...view.series) * 1.08;
  const shown = hover ?? view.series.length - 1;
  return (
    <figure className="fx-chart">
      <figcaption>
        <span>{view.chartTitle}</span>
        <b>{DAYS[shown]} · {view.series[shown]}{view.unit && ` ${view.unit}`}</b>
      </figcaption>
      <div className="fx-bars" onPointerLeave={() => setHover(null)}>
        {view.series.map((value, i) => (
          <button type="button" key={DAYS[i]} className={i === shown ? 'is-on' : ''} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} aria-label={`${DAYS[i]}: ${value} ${view.unit}`}>
            <i style={{ '--h': `${(value / max) * 100}%` }} />
            <small>{DAYS[i]}</small>
          </button>
        ))}
      </div>
    </figure>
  );
}

function Metrics({ items }) {
  return (
    <div className="fx-metrics">
      {items.map(([label, value, change]) => <div key={label}><span>{label}</span><strong>{value}</strong><em>{change}</em></div>)}
    </div>
  );
}

function Suggestion({ view, label = 'Suggestion, not a measurement' }) {
  return (
    <aside className="fx-insight">
      <span><Sparkles size={14} aria-hidden="true" />{label}</span>
      <p className="fx-insight-title">{view.insight[0]}</p>
      <p>{view.insight[1]}</p>
    </aside>
  );
}

function Bar({ value, target }) {
  return <div className="fx-meter"><i style={{ width: `${Math.min(100, (value / target) * 100)}%` }} /></div>;
}

function Water() {
  const [litres, setLitres] = useState(1.4);
  const full = litres >= WATER_TARGET;
  return (
    <div className="fx-card fx-water">
      <p className="fx-card-title"><Droplet size={18} aria-hidden="true" />Water today</p>
      <p className="fx-figure" aria-live="polite">{litres.toFixed(1)} <small>of {WATER_TARGET} L</small></p>
      <Bar value={litres} target={WATER_TARGET} />
      <button type="button" className="fx-log" disabled={full} onClick={() => setLitres((l) => Math.min(WATER_TARGET, l + 0.25))}>{full ? 'Target reached' : 'Log a glass'}</button>
    </div>
  );
}

function Screen({ id }) {
  if (id === 'today') {
    return (
      <>
        <p className="fx-panel-date">Good morning, Sam</p>
        <p className="fx-screen-title">{VIEWS.Today.heading}</p>
        <Suggestion view={VIEWS.Today} />
        <Metrics items={VIEWS.Today.metrics} />
      </>
    );
  }
  if (id === 'recovery') {
    return (
      <>
        <div className="fx-card fx-ring-row">
          <div className="fx-ring" role="img" aria-label="Recovery 78 percent"><b>78%</b></div>
          <div>
            <p className="fx-screen-title">{VIEWS.Recovery.heading}</p>
            <p className="fx-muted">HRV 54 ms, resting heart rate 58 bpm, respiratory rate 15.2 per minute.</p>
          </div>
        </div>
        <Chart view={VIEWS.Recovery} />
      </>
    );
  }
  if (id === 'sleep') {
    return (
      <>
        <div className="fx-two">
          <div className="fx-card">
            <p className="fx-card-title"><Moon size={18} aria-hidden="true" />Last night</p>
            <p className="fx-figure">7h 42m</p>
            <p className="fx-muted">24 minutes above your usual. Score 82, efficiency 89%.</p>
          </div>
          <Water />
        </div>
        <Chart view={VIEWS.Sleep} />
      </>
    );
  }
  if (id === 'activity') {
    return (
      <>
        <Metrics items={VIEWS.Activity.metrics} />
        <Chart view={VIEWS.Activity} />
        <Suggestion view={VIEWS.Activity} />
      </>
    );
  }
  if (id === 'nutrition') {
    return (
      <>
        <div className="fx-card">
          <p className="fx-card-title"><Utensils size={18} aria-hidden="true" />Energy today</p>
          <p className="fx-figure">1,640 <small>of 2,200 kcal, logged by you</small></p>
          <Bar value={1640} target={2200} />
        </div>
        <div className="fx-card">
          {MACROS.map(([name, value, target]) => (
            <div className="fx-goal" key={name}>
              <p><span>{name}</span><b>{value} / {target} g</b></p>
              <Bar value={value} target={target} />
            </div>
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      <p className="fx-screen-title">{VIEWS.Biomarkers.heading}</p>
      <table className="fx-markers">
        <thead><tr><th scope="col">Marker</th><th scope="col">Result</th><th scope="col">Context</th></tr></thead>
        <tbody>{VIEWS.Biomarkers.markers.map(([name, value, status]) => <tr key={name}><th scope="row">{name}</th><td>{value}</td><td><span className={status.startsWith('Review') ? 'is-review' : ''}>{status}</span></td></tr>)}</tbody>
      </table>
      <Suggestion view={VIEWS.Biomarkers} label="Please note" />
    </>
  );
}

/** Pinned tablet: page scroll moves the app from screen to screen. */
function Tour() {
  const [active, setActive] = useState(0);
  const track = useRef(null);
  const stage = useRef(null);
  const column = useRef(null);
  const screens = useRef([]);
  const bar = useRef(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const { top, height } = track.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
      bar.current.style.transform = `scaleX(${p})`;
      setActive(Math.min(TOUR.length - 1, Math.floor(p * TOUR.length)));
    };
    const schedule = () => { raf ||= requestAnimationFrame(measure); };
    // The tablet is drawn at one size and scaled to whatever room it has.
    const fit = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      entry.target.style.setProperty('--fit', Math.min(width / 880, height / 660, 1).toFixed(3));
    });
    fit.observe(stage.current);
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      fit.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useEffect(() => {
    column.current.style.transform = `translate3d(0, ${-screens.current[active].offsetTop}px, 0)`;
  }, [active]);

  const jump = (i) => {
    const { top, height } = track.current.getBoundingClientRect();
    const y = window.scrollY + top + ((height - window.innerHeight) * (i + 0.5)) / TOUR.length;
    window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <div className="fx-tour" ref={track}>
      <div className="fx-tour-pin">
        <div className="fx-wrap fx-tour-grid">
          <div className="fx-tour-copy">
            {TOUR.map((step, i) => (
              <div key={step.id} className={i === active ? 'is-on' : ''}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
            <span className="fx-tour-bar" aria-hidden="true"><i ref={bar} /></span>
          </div>

          <div className="fx-tour-stage" ref={stage}>
            <div className="fx-tablet">
              <div className="fx-screen">
                <nav className="fx-rail-nav" aria-label="Product tour screens">
                  <span className="fx-rail-mark" aria-hidden="true"><HeartPulse size={20} /></span>
                  {TOUR.map((step, i) => (
                    <button type="button" key={step.id} aria-label={step.name} aria-current={i === active ? 'true' : undefined} onClick={() => jump(i)}>
                      <step.icon size={20} aria-hidden="true" />
                    </button>
                  ))}
                </nav>
                <div className="fx-work">
                  <p className="fx-crumbs"><span>FitnessAI / <b>{TOUR[active].name}</b></span><span className="fx-badge">Sample data</span></p>
                  <div className="fx-viewport">
                    <div className="fx-column" ref={column}>
                      {TOUR.map((step, i) => (
                        <div className="fx-page" key={step.id} ref={(node) => { screens.current[i] = node; }} inert={i !== active}>
                          <Screen id={step.id} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Narrow or reduced-motion layout: the same screens, one after another. */
function Stacked() {
  return (
    <div className="fx-wrap fx-tour-stack">
      {TOUR.map((step) => (
        <div key={step.id}>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
          <div className="fx-tablet">
            <div className="fx-screen"><div className="fx-page"><Screen id={step.id} /></div></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard({ reduced }) {
  const narrow = useMedia('(max-width: 900px), (max-height: 560px)');
  return (
    <section className="fx-dashboard" id="dashboard" aria-labelledby="fx-dash-title">
      <div className="fx-wrap">
        <header className="fx-head fx-head-centre">
          <h2 id="fx-dash-title">Everything in one place,<br />measured against you.</h2>
          <p className="fx-lead">Each number sits beside your own baseline. Measurements stay separate from suggestions.</p>
        </header>
      </div>
      {narrow || reduced ? <Stacked /> : <Tour />}
    </section>
  );
}
