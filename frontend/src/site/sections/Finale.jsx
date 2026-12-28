import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

// `share` is how much of each ring is filled: score, percentage, share of target, strain out of 21.
const RINGS = [
  { id: 'sleep', name: 'Sleep', value: '7h 42m', note: 'Score 82 of 100', share: 0.82, radius: 182, color: '#8fa6ff' },
  { id: 'recovery', name: 'Recovery', value: '78%', note: 'HRV 54 ms', share: 0.78, radius: 152, color: '#6fe0ff' },
  { id: 'nutrition', name: 'Nutrition', value: '1,640 kcal', note: 'Of a 2,200 kcal target', share: 0.75, radius: 122, color: '#e3e9ff' },
  { id: 'activity', name: 'Activity', value: '11.4 strain', note: 'Moderate, on a scale to 21', share: 0.54, radius: 92, color: '#4da3ff' },
];
const BEAT = 'M0 60h150l14-24 20 44 24-72 22 66 16-14h74';

/** The four signals as rings that close into one day. */
function DayRings() {
  const [picked, setPicked] = useState(null);
  const [drawn, setDrawn] = useState(false);
  const root = useRef(null);
  const ring = RINGS.find((r) => r.id === picked);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setDrawn(entry.isIntersecting), { threshold: 0.35 });
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div className={`fx-rings ${drawn ? 'is-drawn' : ''}`} ref={root}>
      <svg className="fx-rings-beat" viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d={BEAT} />
      </svg>
      <div className="fx-rings-keys" role="group" aria-label="Show one signal">
        {RINGS.map((r) => (
          <button type="button" key={r.id} aria-pressed={picked === r.id} className="fx-chip" style={{ '--c': r.color }} onClick={() => setPicked(picked === r.id ? null : r.id)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPicked(r.id); }}>
            <i aria-hidden="true" /><span>{r.name}</span>
          </button>
        ))}
      </div>
      <div className="fx-rings-dial">
        <svg viewBox="-210 -210 420 420" aria-hidden="true">
          {RINGS.map((r, i) => (
            <g key={r.id} className={picked && picked !== r.id ? 'is-dim' : ''} style={{ '--i': i, '--share': r.share, color: r.color }}>
              <circle className="fx-rings-track" r={r.radius} />
              <circle className="fx-rings-fill" r={r.radius} pathLength="1" transform="rotate(-90)" />
              <g className="fx-rings-bead"><circle cx="0" cy={-r.radius} r="6" /></g>
            </g>
          ))}
        </svg>
        <p className="fx-rings-centre" aria-live="polite">
          <span>{ring ? ring.name : 'Today'}</span>
          <b>{ring ? ring.value : 'A steady day'}</b>
          <small>{ring ? ring.note : 'Room for easy movement'}</small>
        </p>
      </div>
    </div>
  );
}

export default function Finale({ onOpenApp }) {
  return (
    <section className="fx-finale" id="start" aria-labelledby="fx-end-title">
      <div className="fx-wrap">
        <h2 id="fx-end-title">A clearer day<br />starts with you.</h2>
        <p className="fx-lead">Explore the FitnessAI workspace with sample data: sleep, recovery, activity, biomarkers, coach and more.</p>
        <DayRings />
        <button type="button" className="fx-button" onClick={onOpenApp}>Open the app preview <ArrowRight size={17} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
