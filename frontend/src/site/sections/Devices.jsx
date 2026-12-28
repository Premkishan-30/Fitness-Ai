import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { DEVICES } from '../content.js';
import Stage from '../three/Stage.jsx';
import { useDeviceImages } from '../three/deviceImages.js';

const ConnectScene = lazy(() => import('../three/ConnectScene.jsx'));

const PHASES = [['search', 'Searching'], ['found', 'Found'], ['sync', 'Syncing'], ['done', 'Connected']];
const DURATION = { search: 1200, found: 900, sync: 2800 };

// Pairing steps as each maker's support pages describe them.
const GUIDES = {
  apple: {
    steps: [
      'Update your iPhone in Settings > General > Software Update, then turn on Bluetooth and Wi-Fi or mobile data.',
      'Put on the watch and hold its side button until the Apple logo appears.',
      'Hold your iPhone near the watch and tap Continue when the pairing screen appears. If it does not, open the Apple Watch app and start pairing there.',
      'Choose Set Up for Myself, then set it up as new or restore a backup.',
      'Sign in to your Apple Account and set a passcode. The watch face appears when setup is done.',
    ],
    help: 'https://support.apple.com/en-us/109015',
  },
  garmin: {
    steps: [
      'Install the Garmin Connect app on your phone and open it.',
      'Put the watch in pairing mode: answer Yes to pairing during first setup, or hold MENU and choose Connectivity > Phone > Pair Phone. Button and menu names vary by model.',
      'Keep the phone within 10 m of the watch.',
      'Follow the app to add the watch. If Garmin Connect already has another device, choose Garmin Devices > Add Device. Some newer watches show a QR code to scan.',
    ],
    help: 'https://www8.garmin.com/manuals/webhelp/GUID-C144B465-A0C8-4FE9-AFE6-41A3FE3F1D9A/EN-US/GUID-AA356C1E-94FB-4E7E-B7F5-042F134AA86D.html',
  },
  whoop: {
    steps: [
      'Charge the sensor, then wake it with its charger or PowerPack. A flashing blue light means it is ready. If there is no light, charge it for 15 minutes.',
      'Turn on Bluetooth. On Android, also turn on Location Services.',
      'Log in to the WHOOP app, tap Pair New Device and choose your WHOOP model.',
      'Select your sensor when it appears. Finish pairing inside the WHOOP app, not in your phone\u2019s Bluetooth settings.',
    ],
    help: 'https://support.whoop.com/s/article/WHOOP-4-0-iOS-Connectivity-and-Pairing',
  },
  oura: {
    steps: [
      'Download the Oura app, turn on Bluetooth and check your internet connection.',
      'Plug the charger made for your ring size into USB power.',
      'Place the ring on the charger. Ring 4 and 5: line up the dimple with the charger light. Gen3: put the sensor bumps opposite the light, above the USB-C port.',
      'When the ring\u2019s light blinks blue, follow the app to create your account and finish pairing.',
    ],
    help: 'https://support.ouraring.com/hc/en-us/articles/4411128662291',
  },
};

export default function Devices({ reduced }) {
  const [id, setId] = useState('apple');
  const [phase, setPhase] = useState('search');
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const photos = useDeviceImages();
  const stage = useRef(null);
  const device = DEVICES.find((d) => d.id === id);
  const guide = GUIDES[id];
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
          <p className="fx-lead">Pick a device to watch how its readings would arrive and see how to pair it with your phone. You can also start with manual logs and no device at all.</p>
        </header>
        <div className="fx-devices-grid">
          <div className="fx-device-list" role="group" aria-label="Choose a device">
            {DEVICES.map((d) => (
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
          <div className="fx-guide">
            <h3>How to pair your {device.name}</h3>
            <ol>{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <a href={guide.help} target="_blank" rel="noreferrer">{device.name} help page (opens in a new tab)</a>
            {!reduced && <button type="button" className="fx-chip fx-replay" onClick={() => start(id)}><RotateCcw size={15} aria-hidden="true" />Run again</button>}
            <p className="fx-sr" role="status">{shown === 'done' ? `${device.name} simulation complete` : ''}</p>
          </div>
        </div>
        <p className="fx-fine">These steps pair a device with its maker’s own app. The simulation above uses sample data, and this preview does not connect to a real device or account. {photos ? 'Product photographs are shown to illustrate each device and belong to their manufacturers.' : 'Device models are generic drawings, not the manufacturers\u2019 designs.'}</p>
      </div>
    </section>
  );
}
