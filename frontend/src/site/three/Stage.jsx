import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';

const CanvasView = lazy(() => import('./CanvasView.jsx'));

let webglSupport;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2');
      webglSupport = Boolean(gl);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Fallback({ label }) {
  return (
    <div className="fx-fallback" role="img" aria-label={label}>
      <svg viewBox="0 0 200 160" aria-hidden="true">
        <rect x="70" y="12" width="60" height="122" rx="12" />
        <path d="M82 78h10l5-14 8 28 6-18 3 4h6" />
        <text x="100" y="150" textAnchor="middle">FITNESS AI</text>
      </svg>
      <p>{label}</p>
    </div>
  );
}

/**
 * A canvas that only exists near the viewport (so the page never holds more than
 * two WebGL contexts) and only renders while it is actually visible.
 */
export default function Stage({ children, label, className = '', camera, still = false }) {
  const host = useRef(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = host.current;
    const nearObserver = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '60% 0px' });
    const visibleObserver = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    nearObserver.observe(element);
    visibleObserver.observe(element);
    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, []);

  const fallback = <Fallback label={label} />;
  return (
    <div ref={host} className={`fx-stage ${className}`} role="img" aria-label={label}>
      {!hasWebGL() ? fallback : near && (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <CanvasView camera={camera} frameloop={!visible ? 'never' : still ? 'demand' : 'always'}>{children}</CanvasView>
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
