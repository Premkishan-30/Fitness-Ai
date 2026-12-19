import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { AdditiveBlending, CatmullRomCurve3, MathUtils, Vector3 } from 'three';
import { Phone, SmartRing, Watch } from './Gadgets.jsx';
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
export default function HeroRig({ layout, progress, reduced }) {
  const { labels, small, hero, side } = layout;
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
  const beads = useRef([]);
  const tags = useRef([]);
  const age = useRef(0);

  const curves = useMemo(() => SIGNALS.map(([, , from, to]) => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const mid = a.clone().lerp(b, 0.5).add(new Vector3(0, a.y > 0.5 ? 0.28 : -0.28, -0.25));
    return new CatmullRomCurve3([a, mid, b]);
  }), []);

  useFrame(({ clock, pointer }, delta) => {
    if (intro.done || reduced) age.current += Math.min(delta, 0.05);
    const t = reduced ? 10 : age.current;
    const at = (start, length) => clamp((t - start) / length, 0, 1);
    const time = reduced ? 0 : clock.elapsedTime;
    const { enter, step } = progress.current;
    const move = smoothstep(enter, 0.05, 0.95);
    const shown = 1 - smoothstep(enter, 0.02, 0.5);
    const px = reduced ? 0 : pointer.x;
    const py = reduced ? 0 : pointer.y;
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
    watch.current.scale.setScalar(Math.max(0.001, w) * 1.05);
    watch.current.position.set(-1.12 - (1 - w) * 1.6, -1.12 + Math.sin(time * 1.1 + 1) * 0.06, 0.55);
    watch.current.rotation.set(-0.12 - py * 0.14, 0.42 + px * 0.3 + Math.sin(time * 0.6) * 0.12, 0.12);

    const r = back(at(0.95, 0.9));
    ring.current.scale.setScalar(Math.max(0.001, r));
    ring.current.position.set(1.18 + (1 - r) * 1.6, -1.2 + Math.sin(time * 1.2 + 3) * 0.07, 0.55);
    ring.current.rotation.set(0.95 - py * 0.2, -0.35 + Math.sin(time * 0.5) * 0.45 + px * 0.3, -0.2 + time * 0.12);

    SIGNALS.forEach(([, , from], i) => {
      const draw = smoothstep(at(1.4 + i * 0.18, 0.7), 0, 1);
      const orb = orbs.current[i];
      if (orb) {
        orb.scale.setScalar(Math.max(0.001, back(at(1.2 + i * 0.18, 0.6))));
        orb.position.y = from[1] + Math.sin(time * 0.8 + i * 1.7) * 0.03;
      }
      const line = lines.current[i];
      // The thread grows from the signal toward the phone.
      if (line) line.geometry.setDrawRange(0, Math.floor((line.geometry.index.count * draw) / 48) * 48);
      for (let k = 0; k < 3; k += 1) {
        const bead = beads.current[i * 3 + k];
        if (!bead) continue;
        const along = (time * 0.34 + k / 3 + i * 0.13) % 1;
        curves[i].getPoint(along, bead.position);
        bead.scale.setScalar(draw >= 1 ? 0.6 + Math.sin(along * Math.PI) : 0.001);
      }
      const tag = tags.current[i];
      if (tag) tag.style.opacity = draw > 0.6 && shown > 0.75 ? '1' : '0';
    });

    face.current.map = screens[move < 0.5 ? 0 : step + 1];
  });

  return (
    <>
    <group ref={carrier}>
      <group ref={phone}><Phone screen={screens[0]} screenRef={face} /></group>
    </group>
    <group ref={root} position={hero.position}>
      <group ref={watch}><Watch /></group>
      <group ref={ring}><SmartRing /></group>
      {SIGNALS.map(([name, value, from, , color], i) => (
        <group key={name}>
          <mesh ref={(node) => { lines.current[i] = node; }}>
            <tubeGeometry args={[curves[i], 80, 0.009, 8]} />
            <meshBasicMaterial color={color} transparent opacity={0.6} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <mesh key={k} ref={(node) => { beads.current[i * 3 + k] = node; }}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
          <group position={from} ref={(node) => { orbs.current[i] = node; }}>
            <mesh>
              <sphereGeometry args={[0.11, 24, 24]} />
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
