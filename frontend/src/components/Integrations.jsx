import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Droplets, HeartPulse, LockKeyhole, RefreshCw, Search, Smartphone, Sparkles, Watch, Waves, Activity, X } from 'lucide-react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './Integrations.css';

gsap.registerPlugin(ScrollTrigger);

const FILTERS = ['All', 'Wearables', 'Sleep & Recovery', 'Nutrition', 'Clinical Data'];
const INTEGRATIONS = [
  { id: 'healthkit', name: 'Apple HealthKit', category: 'Wearables', description: 'Steps, heart rate, sleep analysis, and workouts.', status: 'Available', icon: Smartphone, color: 'blue' },
  { id: 'whoop', name: 'WHOOP', category: 'Wearables', description: 'Strain, recovery, skin temperature, and heart rate.', status: 'Available', icon: Activity, color: 'violet' },
  { id: 'oura', name: 'Oura Ring', category: 'Sleep & Recovery', description: 'Readiness, sleep stages, nocturnal HRV, and timing.', status: 'Available', icon: Waves, color: 'indigo' },
  { id: 'garmin', name: 'Garmin Connect', category: 'Wearables', description: 'Training status, activity, performance, and GPS data.', status: 'Available', icon: Watch, color: 'sky' },
  { id: 'glucose', name: 'Dexcom / Abbott', category: 'Nutrition', description: 'Compatible glucose trends and metabolic context.', status: 'Available', icon: Droplets, color: 'amber' },
  { id: 'withings', name: 'Withings', category: 'Clinical Data', description: 'Body composition, vascular age, and ECG results.', status: 'Available', icon: HeartPulse, color: 'emerald' },
  { id: 'eight-sleep', name: 'Eight Sleep', category: 'Sleep & Recovery', description: 'Sleep environment and overnight heart-rate trends.', status: 'Available', icon: Waves, color: 'violet' },
  { id: 'labs', name: 'Clinical lab results', category: 'Clinical Data', description: 'Import eligible lab documents for personal context.', status: 'Needs review', icon: LockKeyhole, color: 'slate' },
];

function Ring({ value, label, tone = 'primary' }) { const circumference = 2 * Math.PI * 24; return <div className={`integration-ring integration-ring--${tone}`}><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" /><circle className="integration-ring__value" cx="30" cy="30" r="24" style={{ strokeDashoffset: circumference - (circumference * value) / 100 }} /></svg><strong>{value}</strong><small>{label}</small></div>; }
function HeartLine({ tone = 'primary' }) { return <svg className={`integration-heartline integration-heartline--${tone}`} viewBox="0 0 260 58" preserveAspectRatio="none" aria-label="Simulated animated trend"><path d="M0 38 C18 38 20 38 32 38 L43 38 51 16 60 47 70 30 80 38 C104 38 112 38 130 38 S158 29 174 35 194 42 211 25 225 38 260 18" /></svg>; }

function ApplePreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--watch"><div className={`device-watch device-watch--apple ${syncing ? 'is-syncing' : ''}`}><div className="device-watch__crown" /><div className="device-watch__screen"><small>FITNESS AI · DEMO</small><strong>{syncing ? Math.max(0, Math.round(progress * .86)) : 86}</strong><span>DAILY READINESS</span><HeartLine /><div className="device-watch__rings"><i /><i /><i /></div><b>♥ 72 BPM</b></div></div><div className="device-preview__metrics"><span><b>8,432</b><small>steps</small></span><span><b>7h 42m</b><small>sleep</small></span><span><b>42m</b><small>workout</small></span></div></div>; }
function WhoopPreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--whoop"><div className={`device-product device-product--whoop ${syncing ? 'is-syncing' : ''}`}><img src="/assests/whoop.png" alt="WHOOP band and companion app preview" /><i /><i /><i /></div><div className="device-preview__dashboard"><Ring value={syncing ? Math.round(progress * .86) : 86} label="recovery" tone="violet" /><div><span><b>{syncing ? (progress * .14).toFixed(1) : '14.2'}</b> strain</span><span><b>91%</b> sleep</span><span><b>52</b> HRV</span></div></div></div>; }
function OuraPreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--oura"><div className={`device-product device-product--oura ${syncing ? 'is-syncing' : ''}`}><img src="/assests/oura.png" alt="Silver Oura Ring product preview" /><i /><i /><i /></div><div className="device-preview__dashboard device-preview__dashboard--oura"><Ring value={syncing ? Math.round(progress * .92) : 92} label="readiness" tone="indigo" /><div><span><b>88</b> sleep</span><span><b>79</b> activity</span><span><b>38ms</b> night HRV</span></div></div></div>; }
function GarminPreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--garmin"><div className="device-watch device-watch--garmin"><div className="device-watch__screen"><small>GARMIN · DEMO</small><strong>VO₂ 48</strong><span>TRAINING STATUS</span><HeartLine tone="green" /><b>GPS · {syncing ? Math.round(progress) : 74}%</b></div></div><div className="device-preview__metrics"><span><b>Productive</b><small>status</small></span><span><b>142</b><small>avg HR</small></span><span><b>5.8</b><small>load</small></span></div></div>; }
function GlucosePreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--glucose"><div className="device-cgm"><span>CGM</span><strong>{syncing ? Math.round(96 + progress * .08) : 104}</strong><small>mg/dL · DEMO</small><b>↗ In range</b></div><div className="device-preview__chart"><HeartLine tone="amber" /><div><span>70</span><span>120</span><span>180</span></div></div><div className="device-preview__glucose-meta"><span><b>96%</b> time in range</span><span><b>+0.8</b> trend</span></div></div>; }
function WithingsPreview() { return <div className="device-preview__visual device-preview__visual--withings"><div className="device-scale"><div className="device-scale__display">72.4 <small>kg</small></div><div className="device-scale__mark" /></div><div className="device-preview__metrics device-preview__metrics--grid"><span><b>18.6%</b><small>body fat</small></span><span><b>57.9kg</b><small>muscle mass</small></span><span><b>31</b><small>vascular age</small></span><span><b>Healthy</b><small>composition</small></span></div></div>; }
function EightSleepPreview({ syncing, progress }) { return <div className="device-preview__visual device-preview__visual--sleep"><div className={`device-bed ${syncing ? 'is-syncing' : ''}`}><div className="device-bed__pillow" /><div className="device-bed__person" /><span>68°</span></div><div className="device-preview__sleep-timeline"><span><b>Sleep score</b><strong>{syncing ? Math.round(progress * .9) : 90}</strong></span><i><em style={{ width: `${syncing ? progress : 76}%` }} /></i><small>Awake&nbsp;&nbsp;&nbsp; Light sleep &nbsp;&nbsp;&nbsp; Deep sleep &nbsp;&nbsp;&nbsp; REM</small></div></div>; }
function LabsPreview() { return <div className="device-preview__visual device-preview__visual--labs"><div className="device-lab-report"><div className="device-lab-report__head"><span>FITNESS AI</span><b>LAB REPORT · DEMO</b></div><h3>Personal biomarker panel</h3>{[['Blood glucose', '92 mg/dL', 'In range'], ['Total cholesterol', '168 mg/dL', 'Optimal'], ['Vitamin D', '42 ng/mL', 'Healthy'], ['Hemoglobin', '14.2 g/dL', 'Normal']].map(([label, value, status]) => <div className="device-lab-row" key={label}><span>{label}<small>{status}</small></span><b>{value}</b></div>)}<small className="device-lab-report__note">Illustrative results · not medical advice</small></div></div>; }

function DevicePreview({ selected, syncing, progress, onSync, onReset }) {
  const previews = { healthkit: ApplePreview, whoop: WhoopPreview, oura: OuraPreview, garmin: GarminPreview, glucose: GlucosePreview, withings: WithingsPreview, 'eight-sleep': EightSleepPreview, labs: LabsPreview };
  const Preview = previews[selected.id];
  const phase = progress >= 100 ? 'insights' : syncing && progress >= 34 ? 'syncing' : 'collecting';
  return <aside className="integrations-hub integration-device-preview" aria-live="polite"><div className="integration-device-preview__eyebrow"><i /> LIVE DEVICE PREVIEW</div><div className="integration-device-preview__title"><div><span>Selected integration</span><h2>{selected.name}</h2></div><span className="integration-device-preview__demo">SIMULATED</span></div><div className={`integration-flow integration-flow--${phase}`}><Preview syncing={syncing} progress={progress} /><div className="integration-flow__connector" aria-hidden="true"><i /><i /><i /><span>SYNC</span></div><div className="integration-flow__insight"><Sparkles size={12} /><span>FITNESS AI<br /><b>INSIGHTS</b></span></div></div><div className="integration-timeline" aria-label="Simulation progress"><span className={phase === 'collecting' ? 'is-active' : ''}><i>01</i>Collecting</span><b /><span className={phase === 'syncing' ? 'is-active' : ''}><i>02</i>Syncing</span><b /><span className={phase === 'insights' ? 'is-active' : ''}><i>03</i>Insights ready</span></div><div className="integration-device-preview__status"><span><i className={syncing ? 'is-live' : ''} /> {syncing ? phase === 'syncing' ? 'Synchronizing device data' : 'Collecting device signals' : progress >= 100 ? 'Insights generated' : 'Ready for simulation'}</span><b>{progress}%</b></div><div className="hub-progress"><span style={{ transform: `scaleX(${progress / 100})` }} /></div><div className="integration-device-preview__actions"><button type="button" onClick={progress >= 100 ? onReset : onSync} disabled={syncing}>{progress >= 100 ? 'Replay simulation' : syncing ? 'Simulating…' : 'Simulate Sync'} {progress >= 100 ? <RefreshCw size={15} /> : <ArrowRight size={15} />}</button>{progress > 0 && <button type="button" onClick={onReset} disabled={syncing} aria-label="Reset sync preview"><RefreshCw size={15} /></button>}</div><small className="integrations-hub__disclaimer">Illustrative demo only — no device or health data is accessed.</small></aside>;
}

export default function Integrations({ onOpenAuth }) {
  const [query, setQuery] = useState(''); const [filter, setFilter] = useState('All'); const [selectedId, setSelectedId] = useState('healthkit'); const [progress, setProgress] = useState(0); const [syncing, setSyncing] = useState(false); const sectionRef = useRef(null); const timerRef = useRef(null);
  const selected = INTEGRATIONS.find((item) => item.id === selectedId) || INTEGRATIONS[0];
  const integrations = useMemo(() => INTEGRATIONS.filter((item) => (filter === 'All' || item.category === filter) && `${item.name} ${item.category} ${item.description}`.toLowerCase().includes(query.toLowerCase().trim())), [filter, query]);
  useEffect(() => () => window.clearInterval(timerRef.current), []);
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined; const context = gsap.context(() => { gsap.fromTo('.integrations-split__right, .integrations-hub', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .65, stagger: .12, ease: 'power2.out', scrollTrigger: { trigger: sectionRef.current, start: 'top 76%' } }); }, sectionRef); return () => context.revert(); }, []);
  const resetSync = () => { window.clearInterval(timerRef.current); setSyncing(false); setProgress(0); };
  const selectIntegration = (id) => {
    if (id === selectedId) return;
    window.clearInterval(timerRef.current);
    setProgress(0);
    setSyncing(false);
    setSelectedId(id);
  };
  const simulateSync = () => { window.clearInterval(timerRef.current); setProgress(0); setSyncing(true); if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setProgress(100); setSyncing(false); return; } timerRef.current = window.setInterval(() => setProgress((value) => { const next = Math.min(100, value + 4); if (next === 100) { window.clearInterval(timerRef.current); setSyncing(false); } return next; }), 90); };
  return (
    <section id="integrations" className="integrations-minimal surface-dark" ref={sectionRef}>
      <div className="integrations-split">
        <DevicePreview
          selected={selected}
          syncing={syncing}
          progress={progress}
          onSync={simulateSync}
          onReset={resetSync}
        />
        <div className="integrations-split__right">
          <header className="integrations-minimal__heading">
            <span><Sparkles size={14} /> INTEGRATIONS</span>
            <h2>Your Health. <em>All Connected.</em></h2>
            <p>Connect wearable devices, health platforms, and clinical data sources in one place.</p>
            <div>
              <b>{INTEGRATIONS.length}</b>
              <small>available integrations</small>
              <i />
              <b>One</b>
              <small>connected health view</small>
            </div>
          </header>

          <div
            className="integrations-marquee"
            role="img"
            aria-label={`Integration examples: ${INTEGRATIONS.map((item) => item.name).join(', ')}`}
          >
            <div className="integrations-marquee__track" aria-hidden="true">
              {[...INTEGRATIONS, ...INTEGRATIONS].map((item, index) => (
                <span className="integrations-marquee__item" key={`${item.id}-${index}`}>
                  {item.name}
                </span>
              ))}
            </div>
          </div>

          <div className="integrations-minimal__controls">
            <label>
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search integrations"
                aria-label="Search integrations"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={14} />
                </button>
              )}
            </label>
            <nav aria-label="Integration categories">
              {FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? 'is-active' : ''}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          <div className="integration-minimal-grid">
            {integrations.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.article
                  className={`integration-minimal-card integration-minimal-card--${item.color} ${selectedId === item.id ? 'is-selected' : ''}`}
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24, delay: index * 0.04 }}
                  whileHover={{ y: -4, rotate: -0.5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <button
                    className="integration-minimal-card__select"
                    type="button"
                    aria-pressed={selectedId === item.id}
                    onClick={() => selectIntegration(item.id)}
                  >
                    <span className="integration-minimal-card__header">
                      <span className="integration-minimal-card__icon"><Icon size={19} /></span>
                      <i className={item.status === 'Needs review' ? 'is-review' : ''}>{item.status}</i>
                    </span>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </button>
                  <button className="integration-minimal-card__connect" type="button" onClick={() => onOpenAuth('signup')}>
                    {item.status === 'Needs review' ? 'View Details' : 'Connect'} <ChevronRight size={14} />
                  </button>
                </motion.article>
              );
            })}
          </div>

          {!integrations.length && (
            <div className="integration-minimal-empty">
              <Search size={20} />
              <strong>No integrations found</strong>
              <span>Try another search or clear your filter.</span>
              <button type="button" onClick={() => { setQuery(''); setFilter('All'); }}>
                Show all
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
