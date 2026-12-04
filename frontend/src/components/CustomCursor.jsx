import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(() => (
    window.matchMedia('(pointer: fine)').matches
  ));
  const [label, setLabel] = useState('');
  const [hasMoved, setHasMoved] = useState(false);
  const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 24 });
  const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 24 });

  useEffect(() => {
    const preference = window.matchMedia('(pointer: fine)');
    const updatePreference = (event) => setEnabled(event.matches);
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    document.body.classList.add('mv-has-cursor');

    const handlePointerMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setHasMoved(true);
    };
    const handlePointerOver = (event) => {
      const target = event.target instanceof Element
        ? event.target.closest('a, button, [role="button"], input, select, textarea')
        : null;
      setLabel(target ? target.dataset.cursorLabel || (target.tagName === 'BUTTON' ? 'play' : 'view') : '');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    return () => {
      document.body.classList.remove('mv-has-cursor');
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerover', handlePointerOver);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      className={`mv-cursor${label ? ' is-active' : ''}`}
      style={{ x, y }}
      animate={{ scale: label ? 1.12 : 0.72, opacity: hasMoved ? 1 : 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      aria-hidden="true"
    >
      {label && <span>{label}</span>}
    </motion.div>
  );
}
