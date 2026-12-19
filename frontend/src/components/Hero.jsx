import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowRight, Check, ChevronRight, CircleHelp, Heart, ShieldCheck, Watch, X, Moon, Footprints, HeartPulse } from 'lucide-react';
import Modal from './Modal';
import './Hero.css';

const DEVICE_OPTIONS = ['Apple Watch', 'Garmin', 'Fitbit', 'Oura', 'Wear OS'];

export function ConnectionModal({ isOpen = true, onClose }) {
  const [selectedDevice, setSelectedDevice] = useState('');
  const [pairingState, setPairingState] = useState('idle');
  const [status, setStatus] = useState('Select a device to preview the demo.');
  const timer = useRef(null);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
  }, []);

  const startDemo = () => {
    if (!selectedDevice || pairingState === 'scanning') return;
    setPairingState('scanning');
    setStatus(`Previewing a ${selectedDevice} pairing. No device is being scanned.`);
    timer.current = window.setTimeout(() => {
      setPairingState('complete');
      setStatus('Demo complete. No device has been connected.');
    }, 1400);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="device-modal-title"
      describedBy="device-modal-description"
      backdropClassName="device-modal-backdrop"
      dialogClassName="device-modal"
    >
        <button className="device-modal__close" type="button" onClick={onClose} aria-label="Close device connection demo">
          <X size={19} />
        </button>
        <span className="device-modal__eyebrow"><span /> INTERACTIVE DEMO</span>
        <h2 id="device-modal-title">Your devices, together.</h2>
        <p id="device-modal-description">
          Choose a device to preview the experience. This demo does not connect to a real device or health account.
        </p>
        <div className="device-modal__status" role="status" aria-live="polite">
          {pairingState === 'scanning' ? <span className="device-modal__spinner" /> : <CircleHelp size={17} />}
          <span>{status}</span>
        </div>
        <div className="device-modal__devices" aria-label="Illustrative device options">
          {DEVICE_OPTIONS.map((device, index) => (
            <button
              className={`device-option ${selectedDevice === device ? 'is-selected' : ''}`}
              key={device}
              type="button"
              onClick={() => {
                window.clearTimeout(timer.current);
                setSelectedDevice(device);
                setPairingState('idle');
                setStatus(`${device} selected for the demo. No live connection will be made.`);
              }}
              aria-pressed={selectedDevice === device}
            >
              <span className="device-option__icon">{index === 3 ? <Heart size={20} /> : <Watch size={20} />}</span>
              <span>{device}</span>
              {selectedDevice === device && <Check size={15} />}
            </button>
          ))}
        </div>
        <div className="device-modal__actions">
          <button type="button" className="device-modal__cancel" onClick={onClose}>Cancel</button>
          <button
            type="button"
            className="device-modal__primary"
            onClick={pairingState === 'complete' ? onClose : startDemo}
            disabled={!selectedDevice || pairingState === 'scanning'}
          >
            {pairingState === 'scanning' ? 'Previewing…' : pairingState === 'complete' ? 'Close demo' : 'Preview pairing'}
            {pairingState === 'idle' && <ArrowRight size={16} />}
          </button>
        </div>
        <span className="device-modal__disclaimer">DEMO ONLY · NO DEVICE CONNECTED · NO DATA SHARED</span>
    </Modal>
  );
}

export default function Hero({ onOpenAuth }) {
  return (
    <section className="watch-experience redesign-hero" id="home">
      <div className="redesign-hero__inner">
        <div className="redesign-hero__story">
          <div className="redesign-hero__eyebrow"><span /> Health, in context</div>
          <h1>Make sense of <em>your whole health.</em></h1>
          <p>Sleep, movement, recovery, and the notes that matter—together in one clear daily view.</p>
          <div className="redesign-hero__actions">
            <button type="button" className="redesign-button" onClick={() => onOpenAuth('signup')}>Explore FitnessAI <ArrowRight size={17} /></button>
            <button type="button" className="redesign-text-button" onClick={() => document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>See the product <ChevronRight size={17} /></button>
          </div>
          <div className="redesign-hero__note"><ShieldCheck size={16} /><span>A product preview built around illustrative sample data.</span></div>
        </div>
        <div className="redesign-dashboard" aria-label="Illustrative FitnessAI health dashboard preview">
          <div className="redesign-dashboard__bar"><span className="redesign-dashboard__brand"><i><Activity size={15} /></i> FitnessAI</span><span>DAILY OVERVIEW <b>PREVIEW</b></span></div>
          <div className="redesign-dashboard__heading"><div><small>MONDAY, 24 JUNE</small><h2>Your health today</h2></div><div className="redesign-dashboard__avatar">A</div></div>
          <div className="redesign-dashboard__score"><div><small>READINESS</small><strong>82</strong><span>Illustrative score</span></div><div className="redesign-dashboard__chart"><svg viewBox="0 0 480 150" role="img" aria-label="Illustrative weekly trend"><path d="M0 112 C38 108 38 79 78 87 S130 111 166 73 218 80 253 61 310 75 345 43 407 62 480 22"/><path className="redesign-dashboard__chart-fill" d="M0 112 C38 108 38 79 78 87 S130 111 166 73 218 80 253 61 310 75 345 43 407 62 480 22 L480 150 L0 150Z"/></svg><div><span>Last 7 days</span><b>Sample trend</b></div></div></div>
          <div className="redesign-dashboard__metrics">
            <div><i><Moon size={17} /></i><span>Sleep</span><strong>7h 42m</strong><small>Example value</small></div>
            <div><i><HeartPulse size={17} /></i><span>Recovery</span><strong>78%</strong><small>Example value</small></div>
            <div><i><Footprints size={17} /></i><span>Movement</span><strong>8,240</strong><small>Example value</small></div>
          </div>
          <div className="redesign-dashboard__footer"><span><i /> Sample data</span><span>See how signals fit together <ArrowRight size={14} /></span></div>
        </div>
      </div>
    </section>
  );
}
