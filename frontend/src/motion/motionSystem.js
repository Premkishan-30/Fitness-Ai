import { useSyncExternalStore } from 'react';

export const MOTION = Object.freeze({
  duration: Object.freeze({ micro: 0.18, ui: 0.32, entrance: 0.8, scene: 1.2 }),
  ease: Object.freeze({ out: 'power3.out', inOut: 'power2.inOut' }),
  query: Object.freeze({
    reduced: '(prefers-reduced-motion: reduce)',
    finePointer: '(hover: hover) and (pointer: fine)',
    desktop: '(min-width: 901px)',
  }),
});

const subscribers = new Set();
let cachedOverride;
let media;

function readOverride() {
  if (cachedOverride !== undefined) return cachedOverride;
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('movenetics-motion-preference');
    cachedOverride = stored === 'reduce' ? true : stored === 'full' ? false : null;
  } catch {
    cachedOverride = null;
  }
  return cachedOverride;
}

function systemReduced() {
  return typeof window !== 'undefined' && window.matchMedia(MOTION.query.reduced).matches;
}

export function isMotionReduced() {
  const override = readOverride();
  return override === null ? systemReduced() : override;
}

export function setMotionReduced(value) {
  cachedOverride = Boolean(value);
  try {
    window.localStorage.setItem('movenetics-motion-preference', value ? 'reduce' : 'full');
  } catch {
    // The control remains usable when storage is unavailable for this session.
  }
  subscribers.forEach((listener) => listener());
}

export function subscribeMotionPreference(listener) {
  subscribers.add(listener);
  if (typeof window !== 'undefined' && !media) {
    media = window.matchMedia(MOTION.query.reduced);
    media.addEventListener('change', () => {
      if (readOverride() === null) subscribers.forEach((subscriber) => subscriber());
    });
    window.addEventListener('storage', () => {
      cachedOverride = undefined;
      subscribers.forEach((subscriber) => subscriber());
    });
  }
  return () => subscribers.delete(listener);
}

export function useMotionReduced() {
  return useSyncExternalStore(subscribeMotionPreference, isMotionReduced, () => true);
}

export function getMotionCapability() {
  if (typeof navigator === 'undefined') return { saveData: false, lowPower: false, finePointer: false };
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  return {
    saveData: Boolean(connection?.saveData),
    lowPower: (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4,
    finePointer: window.matchMedia(MOTION.query.finePointer).matches,
  };
}
