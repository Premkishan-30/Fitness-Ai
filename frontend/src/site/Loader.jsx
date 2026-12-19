import { useEffect, useState } from 'react';
import { preloadModel } from './three/models.js';
import { intro } from './intro.js';

// Everything that would otherwise pop in while the reader scrolls.
const TASKS = [
  () => import('./three/CanvasView.jsx'),
  () => import('./three/StoryScene.jsx'),
  () => import('./three/ConnectScene.jsx'),
  () => preloadModel('human'),
  () => Promise.all([
    document.fonts.load('750 60px "Bricolage Grotesque"'),
    document.fonts.load('500 30px "Instrument Sans"'),
    document.fonts.load('700 30px "Instrument Sans"'),
  ]),
];
const SHORTEST = 1500;
const LONGEST = 9000;

/** Opening screen. Calls `onDone` as it starts to lift away. */
export default function Loader({ onDone }) {
  const [loaded, setLoaded] = useState(0);
  const [leaving, setLeaving] = useState(false);
  // Already seen this visit: stay out of the way if the motion setting is switched back.
  const [gone, setGone] = useState(() => intro.done);

  useEffect(() => {
    if (intro.done) return undefined;
    let live = true;
    let timer = 0;
    const start = performance.now();
    const all = Promise.allSettled(TASKS.map((task) => task().finally(() => live && setLoaded((n) => n + 1))));
    // A slow or failed download must never keep the page shut.
    const limit = new Promise((resolve) => { timer = setTimeout(resolve, LONGEST); });
    Promise.race([all, limit]).then(() => {
      clearTimeout(timer);
      if (!live) return;
      timer = setTimeout(() => {
        intro.done = true;
        setLeaving(true);
        onDone();
      }, Math.max(0, SHORTEST - (performance.now() - start)));
    });
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [onDone]);

  if (gone) return null;
  const percent = Math.round((loaded / TASKS.length) * 100);
  return (
    <div className={`fx-loader ${leaving ? 'is-leaving' : ''}`} onTransitionEnd={(event) => { if (event.propertyName === 'clip-path') setGone(true); }} role="region" aria-label="Loading FitnessAI">
      <svg viewBox="0 0 240 80" aria-hidden="true"><path pathLength="1" d="M4 44h60l10-18 14 42 18-60 16 50 12-14h102" /></svg>
      <p>FitnessAI</p>
      <div className="fx-loader-bar" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <i style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
    </div>
  );
}
