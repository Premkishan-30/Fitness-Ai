let resolveHeroReady;
let hasResolved = false;

export const heroVisualReady = new Promise((resolve) => {
  resolveHeroReady = resolve;
});

export function markHeroVisualReady(mode = 'static') {
  if (hasResolved) return;
  hasResolved = true;
  resolveHeroReady(mode);
}
