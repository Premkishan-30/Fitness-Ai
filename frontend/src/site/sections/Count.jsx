import { useEffect, useRef } from 'react';

/** Counts up to `value` ("82", "1,640", "11.4") each time `run` turns on. */
export default function Count({ value, run }) {
  const node = useRef(null);

  useEffect(() => {
    const element = node.current;
    if (!run || element.closest('.fx-still')) {
      element.textContent = value;
      return undefined;
    }
    const target = Number(value.replace(/,/g, ''));
    const digits = value.split('.')[1]?.length || 0;
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      element.textContent = (target * (1 - (1 - t) ** 3)).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, run]);

  return <span ref={node}>{value}</span>;
}
