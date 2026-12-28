import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Stage from '../three/Stage.jsx';
import { OVERVIEW, STEPS } from '../content.js';
import Count from './Count.jsx';

const StoryScene = lazy(() => import('../three/StoryScene.jsx'));
const clamp = (v) => Math.min(1, Math.max(0, v));
// Scene 0 is the whole body; scenes 1-4 visit one region each; the last returns to the whole body.
const SCENES = [OVERVIEW, ...STEPS];

/** Hero and the four signals share one canvas, so the phone carries through. */
export default function Story({ reduced, onOpenApp }) {
  const root = useRef(null);
  const steps = useRef([]);
  const content = useRef(null);
  const sticky = useRef(null);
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
      // The next section rises over the pinned stage as the story's content ends; the body and phone fade with it.
      const end = content.current.getBoundingClientRect().bottom;
      progress.current.exit = clamp(1 - (end - vh * 0.2) / (vh * 0.8));
      sticky.current.style.opacity = String(1 - clamp((progress.current.exit - 0.05) / 0.7));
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
      <div className="fx-story-sticky" ref={sticky}>
        <Stage
          className="fx-story-stage"
          label="A phone showing the FitnessAI Today screen beside a watch and a ring. Further down, one translucent human figure is explored region by region: the brain for sleep, the heart for recovery, the abdomen for nutrition and the legs for activity, with one region lit at a time, before the whole body returns."
        >
          <Suspense fallback={null}>
            <StoryScene progress={progress} reduced={reduced} />
          </Suspense>
        </Stage>
      </div>

      <div className="fx-story-content" ref={content}>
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
          {SCENES.map((item, i) => (
            <div className={`fx-step ${step === i ? 'is-active' : ''}`} key={item.key} ref={(node) => { steps.current[i] = node; }}>
              <div className="fx-wrap">
                <div className="fx-step-card">
                  <p className="fx-step-name">{item.key}</p>
                  <h2>{item.title}</h2>
                  {item.value && <div className="fx-big"><Count value={item.value} run={step === i && entered} /><small>{item.unit}</small></div>}
                  {item.status && <p className="fx-pill">{item.status}</p>}
                  <p>{item.body}</p>
                  {item.stats && <dl>{item.stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
                  {item.stats && <p className="fx-fine">Sample data</p>}
                </div>
              </div>
            </div>
          ))}
          <div className={`fx-rail ${entered ? 'is-on' : ''}`}>
            {SCENES.map((item, i) => (
              <button type="button" key={item.key} className={`fx-chip ${step === i ? 'is-active' : ''}`} aria-current={step === i ? 'step' : undefined} onClick={() => goTo(i)}>{item.key}</button>
            ))}
          </div>
        </section>
      </div>
      <div className="fx-story-tail" aria-hidden="true" />
    </div>
  );
}
