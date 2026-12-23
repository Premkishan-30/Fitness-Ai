/**
 * The body story as one small state machine. Exactly one region is "active" at a time:
 * baseline | brain | heart | digestive | activity. Everything that glows or frames the body
 * reads from here, so two regions can never be lit together.
 *
 * Positions are in the humanoid's own space (about 2.16 tall, centred, y up, +z facing the viewer).
 * When a supplied humanoid asset has nodes named `anchor_brain`, `anchor_heart`, `anchor_digestive`
 * and `anchor_activity`, those override `marker` (see Humanoid.jsx).
 */
export const REGIONS = {
  baseline: { focus: [0, 0, 0], zoom: 1, marker: null, color: '#8fa6ff' },
  brain: { focus: [0, 0.8, 0.04], zoom: 2.1, marker: [0, 0.875, 0.13], color: '#8fa6ff' },
  heart: { focus: [0, 0, 0], zoom: 1, marker: [0.055, 0.47, 0.155], color: '#7fc4ff' },
  digestive: { focus: [0, 0, 0], zoom: 1, marker: [0, 0.2, 0.135], color: '#4da3ff' },
  activity: { focus: [0, 0, 0], zoom: 1, marker: [-0.14, -0.42, 0.09], color: '#8fa6ff' },
};

/** Order of the glow channels in shaders and level arrays. */
export const GLOW = ['brain', 'heart', 'digestive', 'activity'];

/** Story scene (0 = overview ... 5 = together) to active region. */
export const SCENE_REGION = ['baseline', 'brain', 'heart', 'digestive', 'activity', 'baseline'];

/**
 * Advance the glow levels one frame. Inactive regions always fall; the active one rises only once
 * every other region has (almost) gone dark, so a fast scroll can never show two glows at once.
 */
export function stepLevels(levels, active, delta, instant = false) {
  let others = 0;
  GLOW.forEach((key, i) => {
    if (key === active) return;
    levels[i] = instant ? 0 : Math.max(0, levels[i] - delta * 5);
    others = Math.max(others, levels[i]);
  });
  const i = GLOW.indexOf(active);
  if (i >= 0 && (instant || others < 0.04)) levels[i] = Math.min(1, levels[i] + delta * (instant ? 60 : 2.2));
  return levels;
}

/** Where each region's soft light sits, in the body's space: [x, y, z, size]. */
export const SPOTS = {
  brain: [[0, 0.93, -0.03, 0.42]],
  heart: [[0.045, 0.47, 0.08, 0.34]],
  digestive: [[0, 0.2, 0.07, 0.4]],
  activity: [[-0.15, -0.5, 0.03, 0.4], [0.15, -0.5, 0.03, 0.4]],
};
