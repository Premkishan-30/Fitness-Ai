/* eslint-disable react-hooks/immutability -- three.js objects are animated in place */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Matrix4, MathUtils, Vector3 } from 'three';
import { Phone, SmartRing, Watch } from './Gadgets.jsx';
import Thread from './Thread.jsx';
import { setThread } from './setThread.js';
import DevicePhoto from './DevicePhoto.jsx';
import { useDeviceImages } from './deviceImages.js';
import { screenTexture, signalScreen, todayScreen } from './screens.js';
import { STEPS } from '../content.js';
import { intro } from '../intro.js';

const { clamp, smoothstep } = MathUtils;
const back = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; // overshoots, then settles

const SIGNALS = [
  ['Sleep', '7h 42m', [-1.55, 1.3, 0], [-0.72, 0.78, 0], '#8fa6ff'],
  ['Recovery', '78%', [1.55, 1.3, 0], [0.72, 0.78, 0], '#6fe0ff'],
  ['Nutrition', '1,640 kcal', [-1.6, 0.05, 0], [-0.78, -0.02, 0], '#b9c8ff'],
  ['Activity', '8,240 steps', [1.6, 0.05, 0], [0.78, -0.02, 0], '#4da3ff'],
];

/**
 * The hero: phone, watch and ring, with four signals flowing into the phone.
 * As the reader scrolls on, the accessories leave and the phone moves beside
 * the digital twin, showing whichever signal is being read.
 */
const PORT_X = 0.87; // the phone's side edge, in the phone's own units
const tmp = { end: new Vector3(), start: new Vector3(), bow: new Vector3(), inverse: new Matrix4() };

export default function HeroRig({ layout, progress, reduced, link }) {
  const { labels, small, hero, side, portrait } = layout;
  const photos = useDeviceImages();
  const carrier = useRef(null);
  const face = useRef(null);
  const gl = useThree((s) => s.gl);
  const canvas = gl.domElement;
  const holder = useMemo(() => ({ current: canvas.parentNode }), [canvas]);
  // Today first, then one screen per signal. Each is drawn and uploaded once, so
  // scrolling only swaps textures.
  const screens = useMemo(() => {
    const draws = [(g) => todayScreen(g), ...STEPS.map((item) => (g) => signalScreen(g, item))];
    return draws.map((draw) => Object.assign(screenTexture(780, 1640, draw), { userData: { draw } }));
  }, []);
  useEffect(() => {
    const upload = () => screens.forEach((texture) => gl.initTexture(texture));
    // Without the loading screen the fonts may still be on their way: draw again once they land.
    const fonts = ['750 60px "Bricolage Grotesque"', '500 30px "Instrument Sans"'];
    let live = true;
    if (!fonts.every((font) => document.fonts.check(font))) {
      Promise.all(fonts.map((font) => document.fonts.load(font))).then(() => {
        if (!live) return;
        screens.forEach((texture) => {
          texture.userData.draw(texture.image.getContext('2d'));
          texture.needsUpdate = true;
        });
        upload();
      });
    }
    upload();
    return () => {
      live = false;
      screens.forEach((texture) => texture.dispose());
    };
  }, [screens, gl]);
  const root = useRef(null);
  const phone = useRef(null);
  const watch = useRef(null);
  const ring = useRef(null);
  const orbs = useRef([]);
  const lines = useRef([]);
  const ports = useRef([]);
  const tags = useRef([]);
  const age = useRef(0);

  useFrame(({ clock }, delta) => {
    if (intro.done || reduced) age.current += Math.min(delta, 0.05);
    const t = reduced ? 10 : age.current;
    const at = (start, length) => clamp((t - start) / length, 0, 1);
    const time = reduced ? 0 : clock.elapsedTime;
    const { enter, step } = progress.current;
    const move = smoothstep(enter, 0.05, 0.95);
    const shown = 1 - smoothstep(enter, 0.02, 0.5);
    // A slow, self-driven sway. Nothing here follows the pointer.
    const px = reduced ? 0 : Math.sin(time * 0.35) * 0.5;
    const py = reduced ? 0 : Math.sin(time * 0.5 + 1) * 0.3;
    root.current.visible = shown > 0.01;
    root.current.scale.setScalar(hero.scale * Math.max(0.001, shown));
    carrier.current.position.set(
      MathUtils.lerp(hero.position[0], side.position[0], move),
      MathUtils.lerp(hero.position[1], side.position[1], move),
      0,
    );
    carrier.current.scale.setScalar(MathUtils.lerp(hero.scale, side.scale, move));

    const rise = smoothstep(at(0, 1.3), 0, 1);
    phone.current.position.y = -3.6 * (1 - rise) + Math.sin(time * 0.9) * 0.035;
    // One full turn as it hands over from hero to signals.
    phone.current.rotation.set(0.04 - py * 0.1, -0.24 + px * 0.28 - (1 - rise) * 2.4 + (reduced ? 0 : move * Math.PI * 2), 0.03);

    const w = back(at(0.7, 0.9));
    // Smaller on wide screens so it fits between the copy and the phone without covering either.
    watch.current.scale.setScalar(Math.max(0.001, w) * (portrait ? 1.05 : 0.8));
    watch.current.position.set((portrait ? -1.58 : -1.34) - (1 - w) * 1.6, (portrait ? -1.3 : -1.2) + Math.sin(time * 1.1 + 1) * 0.06, 0.55);
    // A photograph stays facing the viewer (a gentle lean only); the drawn model can turn freely.
    if (photos) watch.current.rotation.set(-py * 0.05, px * 0.1 + Math.sin(time * 0.6) * 0.04, 0.07 + Math.sin(time * 0.8) * 0.02);
    else watch.current.rotation.set(-0.12 - py * 0.14, 0.42 + px * 0.3 + Math.sin(time * 0.6) * 0.12, 0.12);

    const r = back(at(0.95, 0.9));
    ring.current.scale.setScalar(Math.max(0.001, r));
    ring.current.position.set(1.18 + (1 - r) * 1.6, -1.2 + Math.sin(time * 1.2 + 3) * 0.07, 0.55);
    if (photos) ring.current.rotation.set(-py * 0.05, px * 0.1 + Math.sin(time * 0.5) * 0.04, -0.1 + Math.sin(time * 0.7 + 2) * 0.03);
    else ring.current.rotation.set(0.95 - py * 0.2, -0.35 + Math.sin(time * 0.5) * 0.45 + px * 0.3, -0.2 + time * 0.12);

    // Each thread ends on the phone's own edge (it follows the phone as it sways), expressed in the rig's space.
    const threads = root.current.visible;
    if (threads) {
      root.current.updateWorldMatrix(true, false);
      phone.current.updateWorldMatrix(true, false);
      tmp.inverse.copy(root.current.matrixWorld).invert();
    }

    SIGNALS.forEach(([, , from, to], i) => {
      const draw = smoothstep(at(1.4 + i * 0.18, 0.7), 0, 1);
      const orb = orbs.current[i];
      if (orb) {
        orb.scale.setScalar(Math.max(0.001, back(at(1.2 + i * 0.18, 0.6))));
        orb.position.y = from[1] + Math.sin(time * 0.8 + i * 1.7) * 0.03;
      }
      // The thread grows from the signal and lands on the phone's edge, solid all the way.
      if (threads) {
        tmp.end.set(Math.sign(to[0]) * PORT_X, to[1], 0);
        phone.current.localToWorld(tmp.end).applyMatrix4(tmp.inverse);
        tmp.start.set(from[0], orb ? orb.position.y : from[1], from[2]);
        tmp.bow.set(0, from[1] > 0.5 ? 0.28 : -0.28, -0.25);
        setThread(lines.current[i], tmp.start, tmp.end, tmp.bow, { draw, opacity: 0.92 * shown, time });
      }
      const port = ports.current[i];
      if (port) port.scale.setScalar(Math.max(0.001, smoothstep(draw, 0.85, 1) * shown));
      const tag = tags.current[i];
      if (tag) tag.style.opacity = draw > 0.6 && shown > 0.75 ? '1' : '0';
    });

    face.current.map = screens[move < 0.5 ? 0 : step];
  });

  return (
    <>
    <group ref={carrier}>
      <group ref={(node) => { phone.current = node; if (link) link.current = node; }}>
        <Phone screen={screens[0]} screenRef={face} />
        {SIGNALS.map(([name, , , to, color], i) => (
          <group key={name} position={[Math.sign(to[0]) * PORT_X, to[1], 0]} ref={(node) => { ports.current[i] = node; }} scale={0.001}>
            <mesh>
              <sphereGeometry args={[0.05, 12, 12]} />
              <meshBasicMaterial color={color} transparent opacity={0.4} depthWrite={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.028, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
    <group ref={root} position={hero.position}>
      <group ref={watch}>{photos ? <DevicePhoto url={photos.apple} height={1.3} /> : <Watch />}</group>
      <group ref={ring}>{photos ? <DevicePhoto url={photos.oura} height={1.0} /> : <SmartRing />}</group>
      {SIGNALS.map(([name, value, from, , color], i) => (
        <group key={name}>
          <Thread ref={(node) => { lines.current[i] = node; }} color={color} width={0.011} />
          <group position={from} ref={(node) => { orbs.current[i] = node; }}>
            <mesh>
              <sphereGeometry args={[0.11, 20, 20]} />
              <meshPhysicalMaterial color={color} metalness={0.35} roughness={0.12} clearcoat={1} emissive={color} emissiveIntensity={0.3} />
            </mesh>
            {labels && (
              <Html portal={holder} position={[0, -0.14, 0]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
                <div className={`fx-tag ${small ? 'is-small' : ''}`} ref={(node) => { tags.current[i] = node; }} style={{ opacity: 0 }}>
                  <span>{name}</span>
                  <b>{value}</b>
                </div>
              </Html>
            )}
          </group>
        </group>
      ))}
    </group>
    </>
  );
}
