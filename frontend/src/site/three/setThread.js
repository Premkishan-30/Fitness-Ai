import { Vector3 } from 'three';

const mid = new Vector3();
/** Place a thread: `bow` pushes the middle of the curve sideways, `draw` (0..1) grows it from the start. */
export function setThread(mesh, from, to, bow, { draw = 1, opacity = 1, time = 0, color } = {}) {
  if (!mesh) return;
  const u = mesh.material.uniforms;
  mid.copy(from).lerp(to, 0.5).add(bow);
  u.uFrom.value.copy(from);
  u.uCtrl.value.copy(mid);
  u.uTo.value.copy(to);
  u.uDraw.value = draw;
  u.uOpacity.value = opacity;
  u.uTime.value = time;
  if (color) u.uColor.value.set(color);
  mesh.visible = opacity > 0.01 && draw > 0.001;
}
