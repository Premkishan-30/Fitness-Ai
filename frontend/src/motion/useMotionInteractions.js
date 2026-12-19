import { useEffect } from 'react';
import gsap from 'gsap';
import { MOTION, useMotionReduced } from './motionSystem.js';

export function useMotionInteractions(rootRef) {
  const reducedMotion = useMotionReduced();
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return undefined;
    const context = gsap.context(() => {
      const media = gsap.matchMedia();
      media.add(MOTION.query.finePointer, () => {
        const cleanups = [];
        root.querySelectorAll('[data-magnetic]').forEach((element) => {
          const xTo = gsap.quickTo(element, 'x', { duration: 0.24, ease: MOTION.ease.out });
          const yTo = gsap.quickTo(element, 'y', { duration: 0.24, ease: MOTION.ease.out });
          const move = (event) => {
            const bounds = element.getBoundingClientRect();
            xTo(((event.clientX - bounds.left) / bounds.width - 0.5) * 11);
            yTo(((event.clientY - bounds.top) / bounds.height - 0.5) * 8);
          };
          const reset = () => { xTo(0); yTo(0); };
          element.addEventListener('pointermove', move, { passive: true });
          element.addEventListener('pointerleave', reset, { passive: true });
          cleanups.push(() => {
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', reset);
          });
        });
        root.querySelectorAll('[data-tilt]').forEach((element) => {
          const rotateX = gsap.quickTo(element, '--tilt-y', { duration: 0.32, ease: MOTION.ease.out });
          const rotateY = gsap.quickTo(element, '--tilt-x', { duration: 0.32, ease: MOTION.ease.out });
          const glareX = gsap.quickTo(element, '--glare-x', { duration: 0.22, ease: MOTION.ease.out });
          const glareY = gsap.quickTo(element, '--glare-y', { duration: 0.22, ease: MOTION.ease.out });
          const move = (event) => {
            const bounds = element.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            const y = (event.clientY - bounds.top) / bounds.height;
            rotateX((0.5 - y) * 5);
            rotateY((x - 0.5) * 6);
            glareX(`${x * 100}%`);
            glareY(`${y * 100}%`);
          };
          const reset = () => { rotateX(0); rotateY(0); };
          element.addEventListener('pointermove', move, { passive: true });
          element.addEventListener('pointerleave', reset, { passive: true });
          cleanups.push(() => {
            element.removeEventListener('pointermove', move);
            element.removeEventListener('pointerleave', reset);
          });
        });
        return () => cleanups.forEach((cleanup) => cleanup());
      });
      return () => media.revert();
    }, root);
    return () => context.revert();
  }, [rootRef, reducedMotion]);
}
