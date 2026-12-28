import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Check, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { QUESTIONS } from '../content.js';

const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Today'];
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

const format = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });

/** Today against the average of the six days before it, worked out from the data. */
function compare({ series, unit }) {
  const today = series.at(-1);
  const before = series.slice(0, -1);
  const average = before.reduce((sum, v) => sum + v, 0) / before.length;
  const gap = today - average;
  const amount = format(Math.abs(gap) >= 100 ? Math.round(gap) : Math.round(gap * 10) / 10).replace('-', '');
  return { today, average, text: `${amount}${unit === '%' ? ' points' : unit} ${gap >= 0 ? 'above' : 'below'} your six-day average` };
}

function Evidence({ signal, checked }) {
  const { today, average, text } = compare(signal);
  const low = Math.min(...signal.series);
  const high = Math.max(...signal.series);
  const y = (v) => 40 - ((v - low) / (high - low || 1)) * 34;
  const points = signal.series.map((v, i) => `${4 + i * 32},${y(v).toFixed(1)}`).join(' ');
  return (
    <li className={checked ? 'is-checked' : ''}>
      <p>
        <span>{signal.label}</span>
        <b>{format(today)}{signal.unit}</b>
        <i aria-hidden="true"><Check size={13} /></i>
      </p>
      <svg viewBox="0 0 200 46" role="img" aria-label={`${signal.label}, ${DAYS[0]} to today: ${signal.series.join(', ')}`}>
        <line x1="4" x2="196" y1={y(average)} y2={y(average)} />
        <polyline points={points} pathLength="1" />
        <circle cx="196" cy={y(today)} r="4" />
      </svg>
      <small>{text}</small>
    </li>
  );
}

/**
 * One scripted exchange, played out step by step: the question is typed, each
 * signal is checked, then the answer is written. `tick` counts those steps.
 */
function Conversation({ item, instant, voice }) {
  const words = item.answer.split(' ');
  const asked = item.q.length;
  const checked = asked + 6 + item.signals.length * 6;
  const end = checked + words.length;
  const [tick, setTick] = useState(0);
  const now = instant ? end : tick;
  const thread = useRef(null);

  useEffect(() => {
    if (instant || tick >= end) return undefined;
    const delay = tick < asked ? 32 : tick < checked ? 110 : 75;
    const timer = setTimeout(() => setTick(tick + 1), delay);
    return () => clearTimeout(timer);
  }, [tick, instant, asked, checked, end]);

  const phase = now < asked ? 'asking' : now < checked ? 'checking' : now < end ? 'answering' : 'done';
  const found = Math.max(0, Math.floor((now - asked - 6) / 6) + 1);
  const answering = phase === 'answering' || phase === 'done';

  // The answer is read aloud only if the visitor asked for it.
  useEffect(() => {
    if (!voice || !answering || !canSpeak) return undefined;
    const speech = new SpeechSynthesisUtterance(item.answer);
    speech.rate = 1.02;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [voice, answering, item]);

  useEffect(() => {
    thread.current.scrollTop = thread.current.scrollHeight;
  }, [now]);

  const status = { asking: 'Listening', checking: 'Checking your signals', answering: 'Answering', done: 'Ready' }[phase];

  return (
    <>
      <div className="fx-chat">
        <div className={`fx-chat-screen is-${phase}`}>
          <div className="fx-chat-top">
            <span className="fx-orb" aria-hidden="true" />
            <p><b>FitnessAI Coach</b><small>{status}</small></p>
            <span className="fx-voice-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>
          </div>
          <div className="fx-talk" ref={thread}>
            <p className="fx-said" aria-hidden="true">{item.q.slice(0, now) || ' '}</p>
            {now >= asked && (
              <ul className="fx-checks" aria-hidden="true">
                {item.signals.map((s, i) => <li key={s.label} className={i < found ? 'is-done' : ''}><i>{i < found && <Check size={11} />}</i>Reading {s.label.toLowerCase()}</li>)}
              </ul>
            )}
            {answering && (
              <div className="fx-reply" aria-hidden="true">
                <p>{words.slice(0, now - checked).join(' ')}</p>
                {phase === 'done' && <small>{item.note}</small>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fx-proof">
        <h3>The proof behind it</h3>
        <ul>{item.signals.map((s, i) => <Evidence key={s.label} signal={s} checked={i < found} />)}</ul>
      </div>
      <p className="fx-sr" role="status">{phase === 'done' ? `${item.q} ${item.answer} ${item.note}` : ''}</p>
    </>
  );
}

export default function Coach({ reduced }) {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0);
  const [seen, setSeen] = useState(false);
  const [voice, setVoice] = useState(false);
  const stage = useRef(null);
  const speaks = useSyncExternalStore(() => () => {}, () => canSpeak, () => false);

  // Starts when the reader can watch it, and falls silent once they leave.
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setSeen(true);
      else setVoice(false);
    }, { threshold: 0.25 });
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  const ask = (i) => {
    setActive(i);
    setRun((n) => n + 1);
  };

  return (
    <section className="fx-section fx-coach" id="coach" aria-labelledby="fx-coach-title">
      <div className="fx-wrap">
        <header className="fx-head">
          <h2 id="fx-coach-title">Good guidance comes with a reason.</h2>
          <p className="fx-lead">Ask a question and watch the coach check your signals, answer, and show the numbers behind it.</p>
        </header>
        <div className="fx-coach-grid" ref={stage}>
          <div className="fx-questions" role="group" aria-label="Sample questions">
            {QUESTIONS.map((question, i) => (
              <button type="button" key={question.q} aria-pressed={active === i} onClick={() => ask(i)}>{question.q}</button>
            ))}
            <div className="fx-coach-tools">
              <button type="button" className="fx-chip" onClick={() => ask(active)}><RotateCcw size={15} aria-hidden="true" />Replay</button>
              {speaks && (
                <button type="button" className="fx-chip" aria-pressed={voice} onClick={() => setVoice((v) => !v)}>
                  {voice ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}Read aloud
                </button>
              )}
            </div>
            <p className="fx-fine">A scripted demonstration with sample data. This page does not analyse your data.</p>
          </div>
          <Conversation key={`${active}-${run}-${seen}`} item={QUESTIONS[active]} instant={reduced} voice={voice && seen} />
        </div>
      </div>
    </section>
  );
}
