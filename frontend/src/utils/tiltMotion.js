import gsap from 'gsap';

const tiltContexts = new WeakMap();

function getSetters(element) {
  let state = tiltContexts.get(element);
  if (!state) {
    state = { cleanupTimer: undefined, setters: undefined };
    state.context = gsap.context(() => {
      const options = { duration: 0.36, ease: 'power3.out', overwrite: 'auto' };
      state.setters = {
        rotateX: gsap.quickTo(element, 'rotationX', options),
        rotateY: gsap.quickTo(element, 'rotationY', options),
        z: gsap.quickTo(element, 'z', { ...options, duration: 0.42 }),
      };
    }, element);
    tiltContexts.set(element, state);
  }
  window.clearTimeout(state.cleanupTimer);
  return state;
}

export function tiltOnPointerMove(event) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (event.pointerType === 'touch') return;

  const element = event.currentTarget;
  const bounds = element.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  const state = getSetters(element);
  state.setters.rotateX(-y * 5.5);
  state.setters.rotateY(x * 6.5);
  state.setters.z(5);
}

export function resetPointerTilt(event) {
  const element = event.currentTarget;
  const state = tiltContexts.get(element);
  if (!state) return;
  state.setters.rotateX(0);
  state.setters.rotateY(0);
  state.setters.z(0);
  state.cleanupTimer = window.setTimeout(() => {
    state.context.revert();
    tiltContexts.delete(element);
  }, 500);
}
