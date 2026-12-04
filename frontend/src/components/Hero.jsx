import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Activity, ArrowRight, Check, ChevronRight, CircleHelp, Heart, ShieldCheck, Sparkles, Watch, X } from 'lucide-react';
import { useIntro } from '../introContext';
import './Hero.css';

const DEVICE_OPTIONS = ['Apple Watch', 'Garmin', 'Fitbit', 'Oura', 'Wear OS'];
const HeroDeviceCarousel = lazy(() => import('./HeroDeviceCarousel'));
const DeviceStage3D = lazy(() => import('./DeviceStage3D'));

function canUse3DPreview() {
  const connection = navigator.connection;
  const memory = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  return window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches
    && memory >= 6
    && cores >= 6
    && !connection?.saveData;
}

function MagneticButton({ onClick, children }) {
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 20 });

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - bounds.left - bounds.width / 2) * 0.16);
    y.set((event.clientY - bounds.top - bounds.height / 2) * 0.16);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      type="button"
      className="watch-story__primary"
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      style={{ x, y }}
      data-cursor-label="start"
    >
      {children}
    </motion.button>
  );
}

function HeroStats({ x, y, reducedMotion }) {
  const stats = [
    { label: 'Sleep', value: '7h 42m', tone: 'lime' },
    { label: 'Recovery', value: '86', tone: 'pink' },
    { label: 'Activity', value: '42m', tone: 'sky' },
  ];

  return (
    <div className="watch-stats" aria-label="Illustrative demo metrics">
      {stats.map(({ label, value, tone }, index) => (
        <motion.article
          className={`watch-stat watch-stat--${tone}`}
          key={label}
          style={{ x, y }}
          initial={reducedMotion ? false : { opacity: 0, y: 12, rotate: index % 2 ? 5 : -5 }}
          animate={{ opacity: 1, y: 0, rotate: index % 2 ? 3 : -3 }}
          transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 20, delay: 0.35 + index * 0.1 }}
        >
          <small>DEMO · {label}</small>
          <strong>{value}</strong>
        </motion.article>
      ))}
    </div>
  );
}

const storyItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } },
};

function ConnectionModal({ onClose }) {
  const [selectedDevice, setSelectedDevice] = useState('');
  const [pairingState, setPairingState] = useState('idle');
  const [status, setStatus] = useState('Select a device to preview the demo.');
  const timer = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(timer.current);
    };
  }, [onClose]);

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
    <div className="device-modal-backdrop" data-lenis-prevent onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="device-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-modal-title"
        aria-describedby="device-modal-description"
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
        <span className="device-modal__disclaimer">Demo only · no device connected · no data shared</span>
      </section>
    </div>
  );
}

export default function Hero({ onOpenAuth }) {
  const [isConnectionOpen, setIsConnectionOpen] = useState(false);
  const [use3D, setUse3D] = useState(() => canUse3DPreview());
  const [is3DReady, setIs3DReady] = useState(false);
  const heroRef = useRef(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const statX = useMotionValue(0);
  const statY = useMotionValue(0);
  const statSpringX = useSpring(statX, { stiffness: 180, damping: 24 });
  const statSpringY = useSpring(statY, { stiffness: 180, damping: 24 });
  const itemVariants = prefersReducedMotion
    ? { hidden: { opacity: 1, y: 0 }, visible: { opacity: 1, y: 0, transition: { duration: 0 } } }
    : storyItemVariants;
  const { introDone } = useIntro();

  const handleProductPointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    statX.set((event.clientX - bounds.left - bounds.width / 2) * 0.018);
    statY.set((event.clientY - bounds.top - bounds.height / 2) * 0.018);
  };
  const resetProductPointer = () => {
    statX.set(0);
    statY.set(0);
  };

  useEffect(() => {
    const preference = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    const connection = navigator.connection;
    const updatePreference = () => {
      setUse3D(canUse3DPreview());
      setIs3DReady(false);
    };
    preference.addEventListener('change', updatePreference);
    connection?.addEventListener?.('change', updatePreference);
    return () => {
      preference.removeEventListener('change', updatePreference);
      connection?.removeEventListener?.('change', updatePreference);
    };
  }, []);

  useEffect(() => {
    if (!use3D || !introDone) {
      return undefined;
    }

    let idleCallback = null;
    let fallbackTimer = null;
    if ('requestIdleCallback' in window) {
      idleCallback = window.requestIdleCallback(() => setIs3DReady(true), { timeout: 1400 });
    } else {
      fallbackTimer = window.setTimeout(() => setIs3DReady(true), 900);
    }

    return () => {
      if (idleCallback !== null) window.cancelIdleCallback(idleCallback);
      window.clearTimeout(fallbackTimer);
    };
  }, [introDone, use3D]);

  return (
    <section className="watch-experience surface-dark" id="hero" ref={heroRef}>
      <div className="watch-console">
        <motion.div
          className="watch-story"
          initial="hidden"
          animate={introDone ? 'visible' : 'hidden'}
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08, delayChildren: prefersReducedMotion ? 0 : 0.08 } },
          }}
        >
          <motion.div className="watch-story__eyebrow" variants={itemVariants}>
            <span className="watch-story__pulse" />
            <Sparkles size={15} />
            <span>YOUR PERSONAL HEALTH INTELLIGENCE</span>
          </motion.div>
          <motion.h1 className="watch-story__title" variants={{ hidden: {}, visible: { transition: { staggerChildren: prefersReducedMotion ? 0 : 0.08 } } }}>
            {['Every device.', 'One health picture.'].map((line) => (
              <span className="watch-story__title-line" key={line}>
                {line.split(' ').map((word, index) => (
                  <motion.span
                    className="watch-story__title-line-inner"
                    key={`${line}-${word}-${index}`}
                    variants={itemVariants}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            ))}
          </motion.h1>
          <motion.p className="watch-story__description" variants={itemVariants}>
            Watches, phones, rings, and tablets, understood together by one AI.
          </motion.p>
          <motion.div className="watch-story__actions" variants={itemVariants}>
            <MagneticButton onClick={() => onOpenAuth('signup')}>
              Get Started <ArrowRight size={16} />
            </MagneticButton>
            <button type="button" className="watch-story__secondary" onClick={() => setIsConnectionOpen(true)}>
              See how it works <ChevronRight size={16} />
            </button>
          </motion.div>
          <motion.div className="watch-story__trust" variants={itemVariants}>
            <span><ShieldCheck size={15} /> Private by design</span>
            <i />
            <span><Activity size={15} /> Your health, in context</span>
          </motion.div>
          <motion.div className="watch-story__feature" variants={itemVariants}>
            <span>01 / Health overview</span>
            <p>Bring sleep, recovery, and activity together in one clear health snapshot.</p>
          </motion.div>
        </motion.div>
        <motion.div
          className="watch-product"
          onPointerMove={handleProductPointerMove}
          onPointerLeave={resetProductPointer}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={prefersReducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 24, delay: 0.18 }}
        >
          <Suspense fallback={<div className="device-stage__fallback" role="status" aria-label="Loading device preview" />}>
            {use3D && is3DReady ? <DeviceStage3D /> : <HeroDeviceCarousel heroRef={heroRef} />}
          </Suspense>
          <HeroStats x={statSpringX} y={statSpringY} reducedMotion={prefersReducedMotion} />
        </motion.div>
      </div>
      {isConnectionOpen && createPortal(
        <ConnectionModal onClose={() => setIsConnectionOpen(false)} />,
        document.body,
      )}
    </section>
  );
}
