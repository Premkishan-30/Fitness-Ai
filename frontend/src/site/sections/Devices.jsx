import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import Stage from '../three/Stage.jsx';
import { DEVICES } from '../content.js';
import { useDeviceImages } from '../three/deviceImages.js';

const ConnectScene = lazy(() => import('../three/ConnectScene.jsx'));

const PHASES = [['search', 'Searching'], ['found', 'Found'], ['sync', 'Syncing'], ['done', 'Connected']];
const DURATION = { search: 1200, found: 900, sync: 2800 };
const ALL = { id: 'all', name: 'All four', role: 'One combined day', via: 'Every source at once', where: 'side by side', adds: ['Movement from your watch', 'Sleep from your ring', 'Recovery from your band', 'Training from your sports watch'] };

export default function Devices({ reduced }) {
  const [id, setId] = useState('apple');
  const [phase, setPhase] = useState('search');
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const photos = useDeviceImages();
  const stage = useRef(null);
  const device = id === 'all' ? ALL : DEVICES.find((d) => d.id === id);
  const shown = reduced ? 'done' : phase;
  const index = PHASES.findIndex(([key]) => key === shown);

  // The simulation waits until the reader can watch it.
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        watch.disconnect();
      }
    }, { threshold: 0.4 });
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || reduced || phase === 'done') return undefined;
    const next = PHASES[PHASES.findIndex(([key]) => key === phase) + 1][0];
    const timer = setTimeout(() => setPhase(next), DURATION[phase]);
    return () => clearTimeout(timer);
  }, [seen, phase, reduced, run]);

  const start = (next) => {
    setId(next);
    setPhase('search');
    setRun((n) => n + 1);
  };

  return (
    <section className="fx-section fx-devices fx-wash-mist" id="devices" aria-labelledby="fx-devices-title">
      <div className="fx-wrap">
        <header className="fx-head">
          <h2 id="fx-devices-title">What you wear,<br />joined up.</h2>
          <p className="fx-lead">Pick a device and watch how its readings would arrive. You can also start with manual logs and no device at all.</p>
        </header>
        <div className="fx-devices-grid">
          <div className="fx-device-list" role="group" aria-label="Choose a device to simulate">
            {[...DEVICES, ALL].map((d) => (
              <button type="button" key={d.id} aria-pressed={id === d.id} onClick={() => start(d.id)}>
                <b>{d.name}</b><span>{d.role}</span>
              </button>
            ))}
          </div>
          <div className="fx-connect" ref={stage}>
            <Stage key={reduced ? id : 'connect'} className="fx-device-stage" label={`Simulation of ${device.name} pairing with a phone and sending its readings.`} still={reduced}>
              <Suspense fallback={null}>
                <ConnectScene device={id} phase={shown} reduced={reduced} />
              </Suspense>
            </Stage>
            <ol className="fx-phases" aria-label="Connection progress">
              {PHASES.map(([key, label], i) => (
                <li key={key} className={i < index ? 'is-past' : i === index ? 'is-now' : ''} aria-current={i === index ? 'step' : undefined}>
                  <i aria-hidden="true">{(i < index || shown === 'done') && <Check size={12} />}</i>{label}
                </li>
              ))}
            </ol>
          </div>
          <div className="fx-device-info">
            <h3>{device.name}</h3>
            <p>{device.via} · {device.where}</p>
            <h4>Adds to your picture</h4>
            <ul>{device.adds.map((a, i) => <li key={a} className={shown === 'done' ? 'is-in' : ''} style={{ '--i': i }}>{a}<Check size={16} aria-hidden="true" /></li>)}</ul>
            <button type="button" className="fx-replay" onClick={() => start(id)}><RotateCcw size={15} aria-hidden="true" />Run again</button>
            <p className="fx-sr" role="status">{shown === 'done' ? `${device.name} simulation complete` : ''}</p>
          </div>
        </div>
        <p className="fx-fine">A simulation with sample data. Nothing is connected to a real device or account. Fitbit and Google Fit also appear in the app preview. {photos ? 'Product photographs are shown to illustrate each device and belong to their manufacturers.' : 'Device models are generic drawings, not the manufacturers\u2019 designs.'}</p>
      </div>
    </section>
  );
}
