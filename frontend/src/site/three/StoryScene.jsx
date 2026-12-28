/* eslint-disable react-hooks/immutability -- three.js objects are animated in place */
import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MathUtils, Vector3 } from 'three';
import HeroRig from './HeroRig.jsx';
import Humanoid from './Humanoid.jsx';
import Thread from './Thread.jsx';
import { setThread } from './setThread.js';
import { GLOW, REGIONS, SCENE_REGION, SPOTS, stepLevels } from './anatomy.js';

const { smoothstep } = MathUtils;
const BODY_UNIT = 1.08; // SPOTS are in a 2-tall space; the body is drawn 2.16 tall
const PORT_X = 0.87; // the phone's near edge, in the phone's own units
const tmp = { a: new Vector3(), start: new Vector3(), end: new Vector3(), bow: new Vector3() };

/** Positions for both acts, derived from the visible width so nothing covers the copy. */
function useLayout() {
  const { width, height } = useThree((s) => s.viewport);
  const pixels = useThree((s) => s.size.height);
  return useMemo(() => {
    const narrow = width / height < 1;
    if (narrow) {
      const fit = Math.min(1, width / 2.5);
      // The hero copy is about 540px tall with the header. On short phones, shrink the
      // devices to the room left above it (the rig is about 3.35 units tall).
      const unit = height / pixels;
      const full = Math.min(width / 4.6, height / 9.2);
      const scale = Math.min(full, (Math.max(150, pixels - 540) * unit) / 3.35);
      const y = scale < full ? height / 2 - 74 * unit - 1.675 * scale : height * 0.24;
      return {
        portrait: true,
        hero: { position: [0, y, 0], scale },
        labels: true,
        small: true,
        side: { position: [width * 0.28, height * 0.265, 0], scale: 0.3 * fit },
        twin: [-width * 0.16, height * 0.17, 0],
        twinScale: height * 0.255,
      };
    }
    const fit = Math.min(1, width / 7.4);
    return {
      hero: { position: [width * 0.22, -0.02, 0], scale: Math.min(0.92, width / 8.1) },
      labels: true,
      small: width < 6.2,
      side: { position: [width * 0.385, 0.32, 0], scale: 0.6 * fit },
      twin: [width * 0.13, 0, 0],
      twinScale: 1.68,
    };
  }, [width, height, pixels]);
}

/**
 * `progress` is a ref: { enter: hero to signals 0..1, step: scene 0..5, exit: 0..1 }.
 * Scenes: 0 overview, 1 sleep, 2 recovery, 3 nutrition, 4 activity, 5 together. The scene alone decides
 * the active region, so scrolling in either direction (or jumping) lands in the same state.
 */
export default function StoryScene({ progress, reduced }) {
  const layout = useLayout();
  const twinGroup = useRef(null);
  const twinSpin = useRef(null);
  const link = useRef(null); // the phone's group, filled in by HeroRig
  const thread = useRef(null);
  const dots = useRef([]);
  const warm = useRef(3);
  const twinState = useRef({ presence: 0, wire: 0, muscle: 0, skin: 0, levels: [0, 0, 0, 0] });
  const camera = useRef({ focus: new Vector3(), zoom: 1, ready: false });
  const [live] = useState(() => ({ level: 0, color: '#8fa6ff' }));

  useFrame(({ clock }, delta) => {
    const { enter, step, exit } = progress.current;
    const dt = Math.min(delta, 0.05);
    const ease = reduced ? 1 : 1 - Math.exp(-dt * 3.4); // the camera's pace: deliberate, never abrupt

    // Formation follows the scroll out of the hero: scan mesh, then muscle growth, then the finished body.
    // Stateless (derived from scroll every frame), so reverse scrolling and fast jumps land in the same state.
    const form = reduced ? 1 : Math.min(1, Math.max(0, (enter - (layout.portrait ? 0.4 : 0.04)) / (layout.portrait ? 0.58 : 0.9)));
    const presence = (form > 0.001 ? 1 : 0) * (1 - smoothstep(exit, 0, 0.75));
    const skin = smoothstep(form, 0.68, 0.98);
    const active = presence > 0.95 && skin > 0.98 ? SCENE_REGION[Math.min(SCENE_REGION.length - 1, step)] : 'baseline';
    const { levels } = twinState.current;
    stepLevels(levels, active, dt, reduced);
    Object.assign(twinState.current, { presence, wire: smoothstep(form, 0, 0.4), muscle: smoothstep(form, 0.28, 0.78), skin });

    // Camera move: frame the active region by scaling and shifting the body.
    const region = REGIONS[active];
    const cam = camera.current;
    if (!cam.ready) { cam.focus.set(...region.focus); cam.zoom = region.zoom; cam.ready = true; }
    cam.focus.x += (region.focus[0] - cam.focus.x) * ease;
    cam.focus.y += (region.focus[1] - cam.focus.y) * ease;
    cam.focus.z += (region.focus[2] - cam.focus.z) * ease;
    cam.zoom += (region.zoom - cam.zoom) * ease;
    const scale = layout.twinScale * cam.zoom;

    // A slow float: vertical drift and a little turn. It does not follow the pointer.
    const t = reduced ? 0 : clock.elapsedTime;
    const bob = Math.sin(t * 0.7) * 0.022 * layout.twinScale;
    const turn = Math.sin(t * 0.3) * 0.16 / Math.max(1, cam.zoom * 0.9);
    const group = twinGroup.current;
    group.visible = presence > 0.01 || warm.current > 0;
    warm.current -= 1;
    group.scale.setScalar(scale);
    group.position.set(
      layout.twin[0] - cam.focus.x * scale,
      layout.twin[1] - cam.focus.y * scale + bob,
      0,
    );
    twinSpin.current.rotation.y += (turn - twinSpin.current.rotation.y) * (reduced ? 1 : 1 - Math.exp(-dt * 2));

    live.level = Math.max(...levels) * presence;
    const lead = GLOW[levels.indexOf(Math.max(...levels))];
    live.color = REGIONS[lead || 'baseline'].color;

    // One thread from the lit region to the phone's edge. Both ends are read from the scene every frame, so it
    // always starts on the glow (whatever the camera is doing) and lands exactly on the phone's edge.
    const phone = link.current;
    const open = Boolean(phone) && Boolean(lead) && live.level > 0.01;
    if (open) {
      group.updateMatrixWorld(true);
      phone.updateWorldMatrix(true, false);
      let found = false;
      SPOTS[lead].forEach(([x, y, z]) => {
        tmp.a.set(x, y, z).multiplyScalar(BODY_UNIT);
        twinSpin.current.localToWorld(tmp.a);
        if (!found || tmp.a.x > tmp.start.x) { tmp.start.copy(tmp.a); found = true; }
      });
      tmp.end.set(-PORT_X, 0, 0);
      phone.localToWorld(tmp.end);
      tmp.bow.set(0, tmp.start.distanceTo(tmp.end) * 0.16, 0);
      setThread(thread.current, tmp.start, tmp.end, tmp.bow, { draw: smoothstep(live.level, 0, 0.75), opacity: Math.min(1, live.level * 1.5), time: t, color: live.color });
    } else if (thread.current) thread.current.visible = false;
    dots.current.forEach((dot, i) => {
      if (!dot) return;
      dot.visible = open;
      if (open) {
        dot.position.copy(i === 0 ? tmp.start : tmp.end);
        dot.scale.setScalar(Math.max(0.001, live.level) * (layout.portrait ? 0.7 : 1));
      }
    });
  });

  return (
    <>
      <HeroRig layout={layout} progress={progress} reduced={reduced} link={link} />
      <group ref={twinGroup} position={layout.twin} scale={layout.twinScale} visible={false}>
        <group ref={twinSpin}>
          <Humanoid state={twinState} />
        </group>
      </group>
      <Thread ref={thread} width={0.0085} depthTest={false} renderOrder={7} />
      {[0, 1].map((i) => (
        <mesh key={i} ref={(node) => { dots.current[i] = node; }} renderOrder={8} visible={false}>
          <circleGeometry args={[0.03, 20]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.95} depthTest={false} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}
