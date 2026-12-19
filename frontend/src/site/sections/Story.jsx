import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Stage from '../three/Stage.jsx';
import { STEPS } from '../content.js';
import Count from './Count.jsx';

const StoryScene = lazy(() => import('../three/StoryScene.jsx'));
const clamp = (v) => Math.min(1, Math.max(0, v));

/** Hero and the four signals share one canvas, so the phone carries through. */
export default function Story({ reduced, onOpenApp }) {
  const root = useRef(null);
  const steps = useRef([]);
  const progress = useRef({ enter: 0, step: 0, exit: 0 });
  const [step, setStep] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const box = root.current.getBoundingClientRect();
      progress.current.enter = clamp(-box.top / (vh * 0.92));
      progress.current.exit = clamp(1 - (box.bottom - vh) / (vh * 0.4));
      let current = 0;
      steps.current.forEach((element, i) => {
        if (element && element.getBoundingClientRect().top < vh * 0.55) current = i;
      });
      progress.current.step = current;
      setStep(current);
      setEntered(progress.current.enter > 0.6 && progress.current.exit < 0.3);
    };
    const schedule = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const goTo = (i) => steps.current[i]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

  return (
    <div className="fx-story" ref={root}>
      <div className="fx-story-sticky">
        <Stage
          className="fx-story-stage"
          label="A phone showing the FitnessAI Today screen beside a watch and a ring, with sleep, recovery, nutrition and activity flowing into it. Further down, a translucent human figure sends each signal to the phone."
        >
          <Suspense fallback={null}>
            <StoryScene progress={progress} reduced={reduced} />
          </Suspense>
        </Stage>
      </div>

      <div className="fx-story-content">
        <section className="fx-hero" id="top" aria-labelledby="fx-hero-title">
          <div className="fx-wrap">
            <div className="fx-hero-copy">
              <h1 id="fx-hero-title"><b><i>Your health,</i></b> <b><i>understood</i></b> <b><i><span>as one.</span></i></b></h1>
              <p className="fx-lead">FitnessAI connects sleep, recovery, nutrition and activity, then explains what they mean together, so today’s choice is easier to make.</p>
              <div className="fx-actions">
                <button type="button" className="fx-button" onClick={onOpenApp}>Open the app preview <ArrowRight size={17} aria-hidden="true" /></button>
                <a className="fx-button fx-button-quiet" href="#signals">See how it connects</a>
              </div>
              <p className="fx-fine">General wellness information, not medical advice.</p>
            </div>
          </div>
        </section>

        <section id="signals" aria-label="Four health signals, one connected understanding">
          {STEPS.map((item, i) => (
            <div className={`fx-step ${step === i ? 'is-active' : ''}`} key={item.key} ref={(node) => { steps.current[i] = node; }}>
              <div className="fx-wrap">
                <div className="fx-step-card">
                  <p className="fx-step-name">{item.key}</p>
                  <h2>{item.title}</h2>
                  <div className="fx-big"><Count value={item.value} run={step === i && entered} /><small>{item.unit}</small></div>
                  <p className="fx-pill">{item.status}</p>
                  <p>{item.body}</p>
                  <dl>{item.stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                  <p className="fx-fine">Sample data</p>
                </div>
              </div>
            </div>
          ))}
          <div className={`fx-rail ${entered ? 'is-on' : ''}`}>
            {STEPS.map((item, i) => (
              <button type="button" key={item.key} className={step === i ? 'is-active' : ''} aria-current={step === i ? 'step' : undefined} onClick={() => goTo(i)}>{item.key}</button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
