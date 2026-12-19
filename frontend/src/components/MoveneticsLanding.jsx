import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Activity, ArrowDown, ArrowRight, Check, ChevronDown, HeartPulse,
  Menu, Moon, ShieldCheck, Sparkles, Utensils, Watch, X,
} from 'lucide-react';
import { MOTION, getMotionCapability, setMotionReduced, useMotionReduced } from '../motion/motionSystem.js';
import { markHeroVisualReady } from '../motion/heroReady.js';
import SignalCursor from '../motion/SignalCursor.jsx';
import { useMotionInteractions } from '../motion/useMotionInteractions.js';
import { useIntro } from '../introContext.js';
import './MoveneticsLanding.css';

gsap.registerPlugin(ScrollTrigger);
const SignalFluidCanvas = lazy(() => import('../motion/SignalFluidCanvas.jsx'));

function FluidVisual({ orb = false, flow = 0.5, className = '', label = '' }) {
  const root = useRef(null);
  const [active, setActive] = useState(false);
  const reducedMotion = useMotionReduced();
  const capability = getMotionCapability();
  useEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    if (reducedMotion || capability.saveData || capability.lowPower) {
      if (orb) markHeroVisualReady('static');
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: '180px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [capability.lowPower, capability.saveData, orb, reducedMotion]);
  return <span className={`fluid-visual ${className}`} ref={root} aria-hidden="true" data-fluid-label={label}><span className="fluid-visual__fallback"/>{active&&<Suspense fallback={null}><SignalFluidCanvas orb={orb} flow={flow}/></Suspense>}</span>;
}

function useLens(rootRef) {
  const activeTouch = useRef(false);
  const update = (event) => {
    if (event.pointerType === 'touch' && !activeTouch.current) return;
    const root = rootRef.current;
    if (!root) return;
    const bounds = root.getBoundingClientRect();
    root.style.setProperty('--lens-x', `${event.clientX - bounds.left}px`);
    root.style.setProperty('--lens-y', `${event.clientY - bounds.top}px`);
    root.classList.add('has-lens');
  };
  return {
    onPointerMove: update,
    onPointerDown: (event) => { activeTouch.current = event.pointerType === 'touch'; update(event); event.currentTarget.classList.add('lens-pressed'); },
    onPointerUp: (event) => { activeTouch.current = false; event.currentTarget.classList.remove('lens-pressed'); },
    onPointerLeave: (event) => { activeTouch.current = false; event.currentTarget.classList.remove('has-lens', 'lens-pressed'); },
  };
}

function characters(text) {
  return Array.from(text).map((character, index) => <span className="hero-title-char" key={`${character}-${index}`}>{character === ' ' ? '\u00a0' : character}</span>);
}

function HeroHeadline() {
  const titleRef = useRef(null);
  const reducedMotion = useMotionReduced();
  const { introDone } = useIntro();
  useLayoutEffect(() => {
    const line = titleRef.current?.querySelector('.hero-title-line--middle');
    if (!line) return undefined;
    line.style.setProperty('font-size', 'clamp(36px, 11cqi, 58px)', 'important');
    return () => line.style.removeProperty('font-size');
  }, []);
  useEffect(() => {
    if (!introDone || reducedMotion || !titleRef.current) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo('.hero-title-line__inner', { yPercent: 108 }, { yPercent: 0, duration: MOTION.duration.entrance, stagger: 0.12, ease: MOTION.ease.out });
      gsap.fromTo('.hero-title-char', { fontVariationSettings: "'wdth' 78, 'wght' 540" }, { fontVariationSettings: "'wdth' 92, 'wght' 720", duration: MOTION.duration.ui, stagger: { each: 0.012, from: 'start' }, ease: MOTION.ease.out, delay: 0.12 });
      gsap.fromTo('.hero-inline-orb', { scale: 0.45, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: MOTION.duration.entrance, ease: MOTION.ease.out, delay: 0.26 });
    }, titleRef);
    return () => context.revert();
  }, [introDone, reducedMotion]);
  useEffect(() => {
    const title = titleRef.current;
    if (!title || reducedMotion) return undefined;
    const media = gsap.matchMedia();
    let handlers;
    media.add(MOTION.query.finePointer, () => {
      const glyphs = [...title.querySelectorAll('.hero-title-char')];
      const tracks = glyphs.map((glyph) => ({
        weight: gsap.quickTo(glyph, '--glyph-weight', { duration: MOTION.duration.micro, ease: MOTION.ease.out }),
        width: gsap.quickTo(glyph, '--glyph-width', { duration: MOTION.duration.micro, ease: MOTION.ease.out }),
      }));
      const move = (event) => glyphs.forEach((glyph, index) => {
        const bounds = glyph.getBoundingClientRect();
        const dx = event.clientX - (bounds.left + bounds.width / 2);
        const dy = event.clientY - (bounds.top + bounds.height / 2);
        const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / 220);
        tracks[index].weight(690 + proximity * 160);
        tracks[index].width(90 + proximity * 10);
      });
      const reset = () => tracks.forEach(({ weight, width }) => { weight(700); width(92); });
      title.addEventListener('pointermove', move, { passive: true });
      title.addEventListener('pointerleave', reset, { passive: true });
      handlers = () => { title.removeEventListener('pointermove', move); title.removeEventListener('pointerleave', reset); };
    });
    return () => { handlers?.(); media.revert(); };
  }, [reducedMotion]);
  return <h1 className="hero-title" ref={titleRef} aria-label="Your health. One connected picture."><span className="hero-title-line" aria-hidden="true"><span className="hero-title-line__inner">{characters('Your health.')}</span></span><span className="hero-title-line hero-title-line--middle" aria-hidden="true" style={{ whiteSpace: 'nowrap' }}><span className="hero-title-line__inner">{characters('One')} <span className="hero-inline-orb"><FluidVisual orb flow={0.55}/></span>{' '}{characters('connected')}</span></span><span className="hero-title-line" aria-hidden="true"><span className="hero-title-line__inner">{characters('picture.')}</span></span></h1>;
}

const navItems = [
  ['Signals', '#signals'], ['How it works', '#how-it-works'], ['Coach', '#coach'],
  ['Privacy', '#privacy'], ['FAQ', '#faq'],
];
const faqItems = [
  ['What does Movenetics bring together?', 'Sleep, recovery, nutrition and activity in one daily view, so you can see how the pieces may relate.'],
  ['Do I need to connect a device?', 'This page is a product preview. No device or health account is connected here.'],
  ['Is the coach giving medical advice?', 'No. The coach explains illustrative wellness patterns and is not a substitute for professional medical advice.'],
  ['Who can see my health data?', 'Privacy and data-handling details need to be confirmed before launch. We will publish plain-language terms before collecting health data.'],
];

function BrandMark() {
  return <a className="mv-brand" href="#home" aria-label="Movenetics home"><span className="mv-brand-mark"><Activity size={19} /></span><span>movenetics</span></a>;
}

function Composer({ onOpenAuth }) {
  const lensRef = useRef(null);
  const lensHandlers = useLens(lensRef);
  const [sleep, setSleep] = useState(7);
  const [workout, setWorkout] = useState(false);
  const [lateMeal, setLateMeal] = useState(false);
  const [displayedRecovery, setDisplayedRecovery] = useState(70);
  const displayedRef = useRef(70);
  const recovery = Math.max(38, Math.min(94, Math.round(70 + (sleep - 7) * 8 - (workout ? 9 : 0) - (lateMeal ? 5 : 0))));
  useEffect(() => {
    const value = { current: displayedRef.current };
    const tween = gsap.to(value, {
      current: recovery,
      duration: 0.38,
      ease: 'power2.out',
      onUpdate: () => {
        displayedRef.current = Math.round(value.current);
        setDisplayedRecovery(displayedRef.current);
      },
      onComplete: () => { displayedRef.current = recovery; },
    });
    return () => tween.kill();
  }, [recovery]);
  const reason = workout && sleep < 7
    ? 'Short sleep and a hard session call for an easier start.'
    : lateMeal ? 'A later meal can shift your wind-down. Keep today flexible.'
      : workout ? 'A hard session is in the mix. Leave room to recover.'
        : sleep < 7 ? 'A shorter night is a good reason to ease into the day.'
          : 'Your sample signals leave room for your planned session.';
  const plan = workout && sleep < 7 ? 'Swap intervals for a walk' : sleep < 6.5 || lateMeal ? 'Start steady, check in at lunch' : workout ? 'Keep the session, protect your evening' : 'Build your day around your energy';
  return (
    <div className="day-composer" aria-label="Interactive sample day composer" ref={lensRef} {...lensHandlers}>
      <div className="composer-threads" aria-hidden="true">
        <svg viewBox="0 0 720 480" preserveAspectRatio="none"><path className="thread thread-sleep" d="M0 30 C180 30 190 130 320 170 S470 230 720 230"/><path className="thread thread-recovery" d="M0 160 C170 160 230 170 330 195 S520 230 720 230"/><path className="thread thread-nutrition" d="M0 300 C150 300 190 260 330 220 S510 230 720 230"/><path className="thread thread-activity" d="M0 445 C170 445 210 310 330 245 S520 230 720 230"/></svg>
      </div>
      <div className="signal-stack" aria-label="Four sample signals feed today's overview">
        <span><Moon size={17}/> Sleep</span><span><HeartPulse size={17}/> Recovery</span><span><Utensils size={17}/> Nutrition</span><span><Activity size={17}/> Activity</span>
      </div>
      <div className="today-card" aria-live="polite">
        <div className="today-card-head"><span className="today-pulse"><FluidVisual orb flow={sleep / 9} label="sample day"/><Sparkles size={16}/></span><div><small>Your sample day</small><h2>Today, together</h2></div><span className="sample-tag">Sample data</span></div>
        <div className="today-score"><div><span>Readiness</span><strong>{displayedRecovery}</strong><small>Illustrative score</small></div><div className="score-ring" style={{ '--score': `${recovery}%` }} role="img" aria-label={`Illustrative sample readiness score: ${recovery} out of 100`}><span>{displayedRecovery}<small>/100</small></span></div></div>
        <div className="plan-readout"><small>One possible plan</small><strong>{plan}</strong><p>{reason}</p></div>
        <p className="sample-note">Illustrative values only. This is not a personal recommendation.</p>
      </div>
      <div className="composer-controls">
        <label className="sleep-control" htmlFor="sleep-range"><span><Moon size={17}/> Sleep last night <b>{sleep} hours</b></span><input id="sleep-range" type="range" min="5" max="9" step="0.5" value={sleep} onChange={(event) => setSleep(Number(event.target.value))} aria-valuetext={`${sleep} illustrative hours`} /><span className="range-ends"><span>5h</span><span>9h</span></span></label>
        <div className="toggle-controls"><button type="button" aria-pressed={workout} onClick={() => setWorkout((value) => !value)}><Activity size={17}/><span>Hard workout</span><i>{workout ? 'On' : 'Off'}</i></button><button type="button" aria-pressed={lateMeal} onClick={() => setLateMeal((value) => !value)}><Utensils size={17}/><span>Late meal</span><i>{lateMeal ? 'On' : 'Off'}</i></button></div>
        <p className="composer-hint">Change a sample signal to see the day update.</p>
        <div className="composer-actions"><button className="button-primary" data-magnetic onClick={() => onOpenAuth('signup')}>Get started</button><a className="button-quiet" href="#signals">See a sample day <ArrowDown size={16}/></a></div>
      </div>
    </div>
  );
}

function Scene() {
  const root = useRef(null);
  const reducedMotion = useMotionReduced();
  useEffect(() => {
    const media = window.matchMedia('(min-width: 900px)');
    if (!media.matches || reducedMotion || !root.current) return undefined;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=100%', pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      timeline.to('.scene-tile--sleep', { x: 210, y: 110, rotate: 6, opacity: 0.65 }, 0).to('.scene-tile--recovery', { x: -175, y: 85, rotate: -5, opacity: 0.65 }, 0).to('.scene-tile--food', { x: 180, y: -100, rotate: 4, opacity: 0.65 }, 0).to('.scene-tile--move', { x: -160, y: -85, rotate: -4, opacity: 0.65 }, 0).to('.scene-core', { scale: 1, opacity: 1 }, 0.28).to('.scene-tile', { x: 0, y: 0, rotate: 0, opacity: 1, stagger: 0.035 }, 0.55);
    }, root);
    return () => context.revert();
  }, [reducedMotion]);
  return <section className="scene-section" id="story" ref={root} aria-labelledby="scene-title"><div className="scene-copy"><p className="section-kicker">One day. Four signals.</p><h2 id="scene-title">Four apps.<br/>Four answers.</h2><p>When each signal lives somewhere else, the day is hard to read. Bring them together and the picture comes into focus.</p></div><div className="scene-stage"><svg className="scene-links" viewBox="0 0 600 440" aria-hidden="true"><path d="M105 82C190 90 198 155 300 220M495 82C410 90 402 155 300 220M105 358C190 350 198 285 300 220M495 358C410 350 402 285 300 220"/></svg><div className="scene-core"><FluidVisual orb flow={0.65} label="connected signals"/><span className="scene-core-mark"><Activity size={23}/></span><strong>Today</strong><small>One connected picture</small></div><div className="scene-tile scene-tile--sleep"><Moon/><span><b>Sleep</b><small>Rest and rhythm</small></span></div><div className="scene-tile scene-tile--recovery"><HeartPulse/><span><b>Recovery</b><small>Ready for what?</small></span></div><div className="scene-tile scene-tile--food"><Utensils/><span><b>Nutrition</b><small>Fuel and timing</small></span></div><div className="scene-tile scene-tile--move"><Activity/><span><b>Activity</b><small>Load and movement</small></span></div><p className="scene-caption">Scroll to bring the signals together</p></div></section>;
}

function SignalTiles() {
  const rootRef = useRef(null);
  const reducedMotion = useMotionReduced();
  useEffect(() => {
    if (reducedMotion || !rootRef.current) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo('.sleep-bars i, .week-strip i, .macro-stack span', { scaleY: 0.12, transformOrigin: 'center bottom' }, {
        scaleY: 1, duration: 0.5, stagger: 0.035, ease: MOTION.ease.out,
        scrollTrigger: { trigger: rootRef.current, start: 'top 78%', once: true },
      });
    }, rootRef);
    return () => context.revert();
  }, [reducedMotion]);
  const handlePointer = (event) => {
    if (event.pointerType !== 'mouse') return;
    const tile = event.target.closest('.signal-tile');
    if (!tile) return;
    const bounds = tile.getBoundingClientRect();
    tile.style.setProperty('--glow-x', `${event.clientX - bounds.left}px`);
    tile.style.setProperty('--glow-y', `${event.clientY - bounds.top}px`);
  };
  return <section className="signals-section" id="signals" ref={rootRef}><div className="section-heading"><p className="section-kicker">Four signals, one read</p><h2>Life does not happen<br/>in separate tabs.</h2><p>See the patterns beside each other, with context that helps make sense of today.</p></div><div className="signals-grid" onPointerMove={handlePointer}><svg className="signal-connectors" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true"><path d="M440 170 C520 170 490 260 570 260 S640 260 710 200 M420 380 C505 350 510 300 570 275 S700 320 760 390"/></svg>
    <article className="signal-tile sleep-tile" data-tilt><div className="tile-top"><span className="tile-icon"><Moon/></span><span>Sleep</span><small>Sample view</small></div><h3>Rest has a rhythm.</h3><p>Illustrative stages across one sample night.</p><div className="sleep-chart" role="img" aria-label="Illustrative sleep stage chart: deep, light, REM, and awake periods over a sample night"><div className="sleep-chart-labels"><span>Deep</span><span>Light</span><span>REM</span><span>Wake</span></div><div className="sleep-bars"><i style={{height:'62%'}}/><i style={{height:'82%'}}/><i style={{height:'46%'}}/><i style={{height:'72%'}}/><i style={{height:'91%'}}/><i style={{height:'52%'}}/><i style={{height:'77%'}}/><i style={{height:'39%'}}/><i style={{height:'70%'}}/><i style={{height:'88%'}}/><i style={{height:'55%'}}/><i style={{height:'76%'}}/></div><div className="sleep-chart-scale"><span>10 pm</span><span>2 am</span><span>6 am</span></div></div><span className="data-caption">Illustrative sample night</span></article>
    <article className="signal-tile recovery-tile" data-tilt><div className="tile-top"><span className="tile-icon"><HeartPulse/></span><span>Recovery</span></div><div className="recovery-ring" role="img" aria-label="Illustrative sample recovery score: 78 out of 100"><span><strong>78</strong><small>sample score</small></span></div><p>Rest, strain and sleep can shape how ready you feel.</p></article>
    <article className="signal-tile nutrition-tile" data-tilt><div className="tile-top"><span className="tile-icon"><Utensils/></span><span>Nutrition</span></div><h3>Fuel across the day.</h3><p>A sample macro split, shown as context.</p><div className="macro-stack" role="img" aria-label="Illustrative sample macros: 30 percent protein, 45 percent carbohydrates, 25 percent fat"><span style={{width:'30%'}}/><span style={{width:'45%'}}/><span style={{width:'25%'}}/></div><div className="macro-legend"><span><i/>Protein <b>30%</b></span><span><i/>Carbs <b>45%</b></span><span><i/>Fat <b>25%</b></span></div></article>
    <article className="signal-tile activity-tile" data-tilt><div className="tile-top"><span className="tile-icon"><Activity/></span><span>Activity</span></div><h3>Effort has a pattern.</h3><p>Compare illustrative movement across a week.</p><div className="week-strip" role="img" aria-label="Illustrative activity over seven days: Monday through Sunday"><span><i style={{height:'46%'}}/>M</span><span><i style={{height:'72%'}}/>T</span><span><i style={{height:'58%'}}/>W</span><span><i style={{height:'88%'}}/>T</span><span><i style={{height:'50%'}}/>F</span><span><i style={{height:'94%'}}/>S</span><span><i style={{height:'35%'}}/>S</span></div></article>
  </div><p className="signals-footnote">All visualizations show illustrative sample data.</p></section>;
}

function HowItWorks({ onOpenAuth }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const reducedMotion = useMotionReduced();
  useEffect(() => {
    const media = window.matchMedia('(min-width: 901px)');
    if (!media.matches || reducedMotion || !sectionRef.current || !trackRef.current) return undefined;
    const context = gsap.context(() => {
      const distance = () => Math.max(0, trackRef.current.scrollWidth - sectionRef.current.clientWidth);
      gsap.to(trackRef.current, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.7, invalidateOnRefresh: true } });
    }, sectionRef);
    return () => context.revert();
  }, [reducedMotion]);
  const steps = [['01', 'Connect', 'Bring your everyday health signals into one place.', <Watch/>], ['02', 'Understand', 'See how sleep, recovery, food and activity may relate.', <Sparkles/>], ['03', 'Decide', 'Use clearer context to choose what feels right for your day.', <Check/>]];
  return <section className="how-section" id="how-it-works" ref={sectionRef}><div className="section-heading"><p className="section-kicker">A clearer way through the day</p><h2>Connect the dots.<br/>Choose your next move.</h2></div><div className="steps-viewport"><div className="steps-track" ref={trackRef}>{steps.map(([n,title,body,icon])=><article className="step-panel" key={title}><span className="step-index">{n}</span><span className="step-icon">{icon}</span><h3>{title}</h3><p>{body}</p>{title==='Connect'&&<small>Sleep · recovery · nutrition · activity</small>}{title==='Understand'&&<small>Patterns in context, not a pile of numbers</small>}{title==='Decide'&&<button type="button" className="text-link" onClick={()=>onOpenAuth('signup')}>Explore a sample day <ArrowRight size={16}/></button>}</article>)}</div></div></section>;
}

function CoachSection() {
  return <section className="coach-section" id="coach"><FluidVisual className="coach-fluid" flow={0.38} label="coach insight"/><div className="coach-copy"><p className="section-kicker">A coach that shows its work</p><h2>Good guidance<br/>comes with a reason.</h2><p>See how a coach can connect the dots and explain its thinking in plain language.</p><div className="coach-proof"><span><Check/> Connects the signals behind an insight</span><span><Check/> Explains why a suggestion appeared</span><span><Check/> Leaves the decision with you</span></div></div><div className="coach-phone"><div className="phone-speaker"/><div className="phone-top"><span>9:41</span><span><Activity size={15}/></span></div><div className="coach-avatar"><Sparkles/></div><small>MOVENETICS COACH · SAMPLE</small><h3>Why take it easy today?</h3><div className="coach-message">Recovery is low because sleep was short and training load was high. Swap intervals for a walk, then see how you feel.</div><div className="coach-sources"><span><Moon/> Short sleep</span><span><Activity/> Higher training load</span></div><div className="coach-reply">What would an easier day look like?</div><div className="coach-disclaimer">Illustrative conversation. Not medical advice.</div></div></section>;
}

function PrivacySection() {
  // TODO: Confirm privacy, data retention, sharing, and user-control commitments with the product owner before launch.
  return <section className="privacy-section" id="privacy"><div className="privacy-head"><span className="privacy-icon"><ShieldCheck/></span><div><p className="section-kicker">Trust is part of the product</p><h2>Your health stays yours.</h2></div></div><div className="privacy-grid"><article><span>01</span><h3>Clear by default</h3><p>We will explain what data the product uses and why, in plain language.</p></article><article><span>02</span><h3>Your choice matters</h3><p>You should be able to choose what you connect and change that choice.</p></article><article><span>03</span><h3>No mystery insights</h3><p>When the coach offers context, it should show the signals behind it.</p></article></div><p className="medical-note"><ShieldCheck size={18}/> Movenetics is for general wellness information. It is not a substitute for professional medical advice, diagnosis or treatment.</p></section>;
}

function FluidBreak() {
  return <div className="fluid-break" aria-hidden="true"><FluidVisual className="fluid-break__visual" flow={0.24} label=""/><svg viewBox="0 0 1440 180" preserveAspectRatio="none"><path d="M0 86 C220 20 310 168 545 92 S890 18 1090 89 1300 140 1440 60"/></svg></div>;
}

function FaqAndSignup({ onOpenAuth }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const submit = (event) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError(true); setMessage('Enter a valid email address to continue.'); return; }
    // TODO: Connect the validated address to the approved early-access signup service.
    setError(false);
    setMessage('Sign-up is not connected in this preview. Your email has not been sent.');
  };
  return <><section className="faq-section" id="faq"><div className="faq-heading"><p className="section-kicker">The useful details</p><h2>Good questions.<br/>Straight answers.</h2></div><div className="faq-list">{faqItems.map(([question,answer])=><details key={question}><summary>{question}<ChevronDown size={20}/></summary><p>{answer}</p></details>)}</div></section><section className="signup-section" id="get-started"><div className="signup-orbit" aria-hidden="true"><span/><span/><span/></div><div className="signup-content"><p className="section-kicker">Your health. One connected picture.</p><h2>Make today<br/>make more sense.</h2><p>Get a clearer view of the signals that shape your day.</p><form className="signup-form" onSubmit={submit} noValidate><label htmlFor="signup-email">Email address</label><div className="signup-field"><input id="signup-email" type="email" autoComplete="email" value={email} onChange={(event)=>{setEmail(event.target.value); if(message){setMessage('');setError(false);}}} aria-invalid={error} aria-describedby="signup-feedback" placeholder="you@example.com"/><button className="button-primary" type="submit">Join the preview <ArrowRight size={17}/></button></div><p id="signup-feedback" className={error?'form-feedback is-error':'form-feedback'} aria-live="polite">{message || 'No spam. Just a note when the preview is ready.'}</p></form><button type="button" className="signup-alternate" onClick={()=>onOpenAuth('signup')}>Or explore the product preview</button></div></section></>;
}

function Footer({ reducedMotion, onToggleMotion }) {
  return <footer className="mv-footer"><div className="footer-wordmark" aria-label="Movenetics">movenetics</div><div className="footer-bottom"><BrandMark/><nav aria-label="Footer"><a href="#signals">Signals</a><a href="#how-it-works">How it works</a><a href="#privacy">Privacy</a><a href="#faq">FAQ</a></nav><p>© {new Date().getFullYear()} Movenetics. Wellness context, made clearer.</p></div><button className="motion-toggle" type="button" aria-pressed={reducedMotion} onClick={onToggleMotion}>{reducedMotion ? 'Turn motion on' : 'Reduce motion'}</button><p className="footer-medical">General wellness information only. Not a substitute for professional medical advice, diagnosis or treatment.</p></footer>;
}

export default function MoveneticsLanding({ onOpenAuth }) {
  const rootRef = useRef(null);
  const indicatorRef = useRef(null);
  const lastScrollY = useRef(0);
  const reducedMotion = useMotionReduced();
  useMotionInteractions(rootRef);
  const [scrolled, setScrolled] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [active, setActive] = useState('signals');
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const context = gsap.context(() => {
      gsap.fromTo(['.hero-kicker', '.hero-section h1', '.hero-subtitle', '.hero-mark', '.day-composer'],
        { y: 16, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.42, stagger: 0.065, ease: 'power2.out', delay: 0.12 }
      );
    });
    return () => context.revert();
  }, [reducedMotion]);
  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (!menuOpen && y > 140 && Math.abs(y - lastScrollY.current) > 3) setHeaderHidden(y > lastScrollY.current);
      else if (y <= 140 || menuOpen) setHeaderHidden(false);
      lastScrollY.current = y;
    };
    update(); window.addEventListener('scroll', update, { passive: true });
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); }), { rootMargin: '-25% 0px -60% 0px' });
    navItems.forEach(([, href]) => { const target = document.querySelector(href); if (target) observer.observe(target); });
    return () => { window.removeEventListener('scroll', update); observer.disconnect(); };
  }, [menuOpen]);
  useEffect(() => {
    const activeLink = rootRef.current?.querySelector(`.desktop-nav a[href="#${active}"]`);
    const nav = activeLink?.parentElement;
    const indicator = indicatorRef.current;
    if (!activeLink || !nav || !indicator) return undefined;
    const x = activeLink.offsetLeft;
    const width = activeLink.offsetWidth;
    if (reducedMotion) gsap.set(indicator, { x, width });
    else gsap.to(indicator, { x, width, duration: MOTION.duration.ui, ease: MOTION.ease.out, overwrite: true });
    return undefined;
  }, [active, reducedMotion]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.activeElement;
    const closeOnEscape = (event) => { if (event.key === 'Escape') setMenuOpen(false); };
    document.body.classList.add('mv-menu-open'); window.addEventListener('keydown', closeOnEscape);
    document.querySelector('.mobile-sheet a')?.focus();
    return () => { document.body.classList.remove('mv-menu-open'); window.removeEventListener('keydown', closeOnEscape); previous?.focus?.(); };
  }, [menuOpen]);
  return <div className={`mv-redesign ${reducedMotion ? 'mv-motion-reduced' : 'mv-motion-full'}`} ref={rootRef}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <span className="mv-frame" aria-hidden="true"/>
    <header className={`mv-header ${scrolled?'is-scrolled':''} ${headerHidden&&!menuOpen?'is-hidden':''}`}><div className="nav-pill"><BrandMark/><nav className="desktop-nav" aria-label="Main navigation">{navItems.map(([name,href])=><a href={href} key={name} className={active===href.slice(1)?'is-active':''}>{name}</a>)}<span className="nav-indicator" ref={indicatorRef} aria-hidden="true"/></nav><button className="nav-cta" data-magnetic onClick={()=>onOpenAuth('signup')}>Get started <ArrowRight size={16}/></button><button className="menu-toggle" aria-label={menuOpen?'Close menu':'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button></div></header>
    {menuOpen&&<div className="mobile-sheet" id="mobile-navigation"><nav aria-label="Mobile navigation">{navItems.map(([name,href])=><a href={href} key={name} onClick={()=>setMenuOpen(false)}>{name}<ArrowRight/></a>)}</nav><button className="button-primary" onClick={()=>{setMenuOpen(false);onOpenAuth('signup');}}>Get started</button></div>}
    <main id="main-content"><section className="hero-section" id="home"><div className="hero-intro"><p className="hero-kicker"><span/> Four signals, one read</p><HeroHeadline/><p className="hero-subtitle">Sleep, recovery, nutrition and activity—understood together, so you can make better decisions about your day.</p><div className="hero-mark"><span>Sleep</span><i/><span>Recovery</span><i/><span>Nutrition</span><i/><span>Activity</span></div></div><Composer onOpenAuth={onOpenAuth}/><a className="hero-scroll" href="#story">Scroll to see the signals connect <ArrowDown size={16}/></a></section>
      <Scene/><SignalTiles/><HowItWorks onOpenAuth={onOpenAuth}/><CoachSection/><FluidBreak/><PrivacySection/><FaqAndSignup onOpenAuth={onOpenAuth}/></main><Footer reducedMotion={reducedMotion} onToggleMotion={() => setMotionReduced(!reducedMotion)}/><SignalCursor/>
    <div className="mobile-bottom-cta"><button className="button-primary" onClick={()=>onOpenAuth('signup')}>Get started <ArrowRight size={17}/></button></div>
  </div>;
}
