import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { getMotionCapability, MOTION, useMotionReduced } from './motionSystem.js';

export default function SignalCursor() {
  const root = useRef(null);
  const reducedMotion = useMotionReduced();

  useEffect(() => {
    const node = root.current;
    const capability = getMotionCapability();
    if (!node || reducedMotion || !capability.finePointer || capability.lowPower || capability.saveData) return undefined;
    let previous = { x: 0, y: 0, time: performance.now() };
    let moveX;
    let moveY;
    let dropMoves = [];
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add(MOTION.query.finePointer, () => {
        const drops = [...node.querySelectorAll('.signal-cursor__drop')];
        moveX = gsap.quickTo(node, 'x', { duration: 0.28, ease: MOTION.ease.out });
        moveY = gsap.quickTo(node, 'y', { duration: 0.28, ease: MOTION.ease.out });
        dropMoves = drops.map((drop, index) => ({
          x: gsap.quickTo(drop, 'x', { duration: 0.28 + index * 0.07, ease: MOTION.ease.out }),
          y: gsap.quickTo(drop, 'y', { duration: 0.28 + index * 0.07, ease: MOTION.ease.out }),
        }));
        const onPointerMove = (event) => {
          const now = performance.now();
          const dx = event.clientX - previous.x;
          const dy = event.clientY - previous.y;
          const elapsed = Math.max(8, now - previous.time);
          const vx = dx / elapsed;
          const vy = dy / elapsed;
          previous = { x: event.clientX, y: event.clientY, time: now };
          moveX(event.clientX);
          moveY(event.clientY);
          gsap.to(node, { autoAlpha: 1, duration: 0.12, overwrite: true });
          dropMoves.forEach((drop, index) => {
            const lag = (index + 1) * 11;
            drop.x(event.clientX - vx * lag);
            drop.y(event.clientY - vy * lag);
          });
          const stretch = Math.min(0.42, Math.hypot(vx, vy) * 0.09);
          gsap.to(node, { scaleX: 1 + stretch, scaleY: 1 - stretch * 0.45, duration: MOTION.duration.micro, overwrite: true });
        };
        const setContext = (target) => {
          const cursorMode = target?.closest?.('[data-cursor]')?.dataset.cursor || '';
          const label = target?.closest?.('[data-cursor-label]')?.dataset.cursorLabel || '';
          const textTarget = target?.closest?.('[data-cursor-text]');
          node.dataset.mode = textTarget ? 'text' : cursorMode;
          node.querySelector('.signal-cursor__label').textContent = label;
          node.classList.toggle('has-label', Boolean(label));
        };
        const onPointerOver = (event) => setContext(event.target);
        const onFocusIn = (event) => setContext(event.target);
        const onFocusOut = (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setContext(null); };
        const onPointerDown = () => gsap.to(node, { scale: 1.45, duration: MOTION.duration.micro, overwrite: true });
        const onPointerUp = () => gsap.to(node, { scale: 1, duration: MOTION.duration.ui, ease: MOTION.ease.out, overwrite: true });
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerover', onPointerOver, { passive: true });
        document.addEventListener('focusin', onFocusIn);
        document.addEventListener('focusout', onFocusOut);
        window.addEventListener('pointerdown', onPointerDown, { passive: true });
        window.addEventListener('pointerup', onPointerUp, { passive: true });
        return () => {
          window.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerover', onPointerOver);
          document.removeEventListener('focusin', onFocusIn);
          document.removeEventListener('focusout', onFocusOut);
          window.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointerup', onPointerUp);
        };
      });
      return () => media.revert();
    });
    return () => context.revert();
  }, [reducedMotion]);

  return (
    <div className="signal-cursor" ref={root} aria-hidden="true" data-mode="">
      <i className="signal-cursor__drop signal-cursor__drop--one" />
      <i className="signal-cursor__drop signal-cursor__drop--two" />
      <i className="signal-cursor__drop signal-cursor__drop--three" />
      <span className="signal-cursor__blob" />
      <span className="signal-cursor__label" />
    </div>
  );
}
