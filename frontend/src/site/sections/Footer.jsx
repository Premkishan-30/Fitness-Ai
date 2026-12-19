import { useEffect, useRef, useState } from 'react';

// One wave period is 720 units; each path repeats it so a half-width slide loops seamlessly.
const WAVES = [
  { d: 'M0 90 q180 -56 360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 V220 H0 Z', fill: '#2a44d6', opacity: 0.45, seconds: 19 },
  { d: 'M0 115 q180 44 360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 V220 H0 Z', fill: '#4da3ff', opacity: 0.3, seconds: 13 },
  { d: 'M0 140 q180 -36 360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 t360 0 V220 H0 Z', fill: '#8fa6ff', opacity: 0.28, seconds: 9 },
];

/** Glass panel floating on moving water. The water only animates while it is on screen. */
export default function Footer({ children }) {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    watch.observe(root.current);
    return () => watch.disconnect();
  }, []);

  return (
    <footer className={`fx-footer ${visible ? 'is-flowing' : ''}`} ref={root}>
      <div className="fx-water-bed" aria-hidden="true">
        {WAVES.map((wave) => (
          <svg key={wave.seconds} viewBox="0 0 2880 220" preserveAspectRatio="none" style={{ animationDuration: `${wave.seconds}s` }}>
            <path d={wave.d} fill={wave.fill} fillOpacity={wave.opacity} />
          </svg>
        ))}
      </div>
      <div className="fx-wrap">
        <div className="fx-glass">{children}</div>
      </div>
    </footer>
  );
}
