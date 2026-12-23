/* eslint-disable react-hooks/immutability -- three.js objects are animated in place */
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { AdditiveBlending, CanvasTexture, CatmullRomCurve3, MathUtils, SRGBColorSpace, Vector3 } from 'three';
import { Phone, SmartRing, StrapBand, Watch } from './Gadgets.jsx';
import { screenTexture, syncScreen } from './screens.js';
import { DEVICES } from '../content.js';
import { DEVICE_HEIGHT, useDeviceImages } from './deviceImages.js';

const { clamp, smoothstep } = MathUtils;
const SYNC_SECONDS = 2.6;
const COLORS = { apple: '#8fa6ff', oura: '#6fe0ff', whoop: '#b9c8ff', garmin: '#4da3ff' };
const CORNERS = [[-1.55, 0.95], [1.55, 0.95], [-1.55, -0.95], [1.55, -0.95]];
const ORIGIN = [0, 0, 0];

let shadowTexture;
function softShadow() {
  if (shadowTexture) return shadowTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  const g = canvas.getContext('2d');
  const grad = g.createRadialGradient(64, 16, 0, 64, 16, 64);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.setTransform(1, 0, 0, 0.5, 0, 8);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 64);
  shadowTexture = new CanvasTexture(canvas);
  shadowTexture.colorSpace = SRGBColorSpace;
  return shadowTexture;
}

let haloTexture;
function softHalo() {
  if (haloTexture) return haloTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(143,166,255,0.3)');
  grad.addColorStop(1, 'rgba(143,166,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  haloTexture = new CanvasTexture(canvas);
  haloTexture.colorSpace = SRGBColorSpace;
  return haloTexture;
}

/** A real product photograph, kept at its own proportions, with a soft contact shadow. */
function Photo({ id, url }) {
  const map = useTexture(url);
  map.colorSpace = SRGBColorSpace;
  const h = DEVICE_HEIGHT[id];
  const w = h * (map.image.width / map.image.height);
  return (
    <group>
      <mesh position={[0, 0, -0.05]} scale={[w * 1.5, h * 1.4, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={softHalo()} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, -h * 0.62, -0.02]} scale={[w * 0.95, h * 0.22, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={softShadow()} transparent depthWrite={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Model({ id, photo }) {
  if (photo) return <Photo id={id} url={photo} />;
  if (id === 'oura') return <SmartRing />;
  if (id === 'whoop') return <StrapBand />;
  return <Watch round={id === 'garmin'} />;
}

/** One device, its link to the phone and the readings travelling along it. */
function Link({ id, from, to, scale, phase, reduced, photo }) {
  const device = useRef(null);
  const line = useRef(null);
  const packets = useRef([]);
  const rings = useRef([]);
  const age = useRef(reduced ? 10 : 0);
  const since = useRef({ phase, time: 0 });
  const curve = useMemo(() => {
    const a = new Vector3(from[0], from[1], 0.1);
    const b = new Vector3(to[0], to[1], -0.2); // tucks in behind the phone's edge
    const mid = a.clone().lerp(b, 0.5).add(new Vector3(0, from[1] < 0 ? -0.55 : 0.75, 0.35));
    return new CatmullRomCurve3([a, mid, b]);
  }, [from, to]);

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.05);
    age.current += step;
    if (since.current.phase !== phase) since.current = { phase, time: 0 };
    since.current.time += step;
    const time = reduced ? 0 : clock.elapsedTime;

    // The device glides in from outside the frame, turning to face the reader.
    const arrive = smoothstep(clamp(age.current / 0.9, 0, 1), 0, 1);
    const outward = Math.sign(from[0]) || -1;
    device.current.position.set(from[0] + outward * (1 - arrive) * 1.8, from[1] + Math.sin(time * 1.1 + from[0]) * 0.06, 0.25);
    device.current.scale.setScalar(scale * (0.6 + 0.4 * arrive));
    device.current.rotation.set(
      photo ? -0.04 + Math.sin(time * 0.5 + from[0]) * 0.05 : (id === 'oura' ? 0.9 : -0.1) - (reduced ? 0 : Math.sin(time * 0.5 + from[0]) * 0.06),
      photo ? (reduced ? 0 : Math.sin(time * 0.45 + from[1]) * 0.035) : (reduced ? 0.3 : 0.3 + Math.sin(time * 0.7 + from[1]) * 0.35) + (1 - arrive) * 3,
      photo ? (reduced ? 0 : Math.sin(time * 0.4 + from[0]) * 0.025) : id === 'oura' ? time * 0.15 : 0.08,
    );

    const reach = phase === 'search' ? 0 : phase === 'found' ? smoothstep(since.current.time / 0.8, 0, 1) : 1;
    line.current.geometry.setDrawRange(0, Math.floor((line.current.geometry.index.count * reach) / 48) * 48);

    const flow = phase === 'sync' ? 1 : phase === 'done' ? 0.35 : 0;
    packets.current.forEach((packet, i) => {
      if (!packet) return;
      const along = (time * (phase === 'sync' ? 0.75 : 0.28) + i / 7) % 1;
      curve.getPoint(along, packet.position);
      const shown = phase === 'sync' || (phase === 'done' && i % 3 === 0);
      packet.scale.setScalar(shown ? flow * 0.35 + Math.sin(along * Math.PI) * 0.9 : 0.001);
    });

    rings.current.forEach((pulse, i) => {
      if (!pulse) return;
      const t = (time * 0.7 + i / 3) % 1;
      pulse.position.copy(device.current.position);
      pulse.scale.setScalar(scale * (0.45 + t * 0.6));
      pulse.material.opacity = phase === 'done' || reduced ? 0 : (1 - t) * (phase === 'found' ? 0.8 : 0.45);
    });
  });

  return (
    <group>
      <group ref={device}><Suspense fallback={null}><Model id={id} photo={photo} /></Suspense></group>
      <mesh ref={line}>
        <tubeGeometry args={[curve, 80, 0.012, 8]} />
        <meshBasicMaterial color={COLORS[id]} transparent opacity={0.65} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} ref={(node) => { packets.current[i] = node; }}>
          <octahedronGeometry args={[0.045, 0]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(node) => { rings.current[i] = node; }}>
          <torusGeometry args={[1, 0.008, 8, 96]} />
          <meshBasicMaterial color="#7fe3ff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

/** A simulated pairing: discover, connect, sync, done. */
export default function ConnectScene({ device, phase, reduced }) {
  const photos = useDeviceImages();
  const all = device === 'all';
  const width = useThree((s) => s.viewport.width);
  const invalidate = useThree((s) => s.invalidate);
  const fit = Math.min(1, width / 4.7);
  const phone = useRef(null);
  const wave = useRef([]);
  const screen = useMemo(() => screenTexture(780, 1640), []);
  useEffect(() => () => screen.dispose(), [screen]);
  const synced = useRef({ key: '', time: 0 });
  const drawn = useRef('');

  const list = all ? DEVICES : DEVICES.filter((d) => d.id === device);
  const centre = useMemo(() => (all ? ORIGIN : [1.05, 0, 0]), [all]);
  const ports = useMemo(() => (all ? CORNERS.map(([x, y]) => [Math.sign(x) * 0.5, y * 0.5]) : [[0.42, -0.1]]), [all]);
  const anchors = useMemo(() => (all ? CORNERS : [[-1.35, -0.1]]), [all]);
  const rows = all
    ? [['Activity', '8,240 steps'], ['Sleep score', '82'], ['Recovery', '78%'], ['Daily strain', '11.4']]
    : list[0].adds.map((label, i) => [label, list[0].values[i]]);
  const title = all ? 'Four sources, one day' : list[0].name;

  useEffect(() => { invalidate(); }, [device, phase, invalidate]);

  useFrame(({ clock }, delta) => {
    const key = `${device}:${phase}`;
    if (synced.current.key !== key) synced.current = { key, time: 0 };
    synced.current.time += Math.min(delta, 0.05);
    const p = phase === 'done' ? 1 : phase === 'sync' ? Math.round(clamp(synced.current.time / SYNC_SECONDS, 0, 1) * 8) / 8 : 0;
    if (drawn.current !== `${key}:${p}`) {
      drawn.current = `${key}:${p}`;
      syncScreen(screen.image.getContext('2d'), { title, rows, p, phase });
      screen.needsUpdate = true;
    }
    const time = reduced ? 0 : clock.elapsedTime;
    phone.current.position.set(centre[0], centre[1] + Math.sin(time * 0.9) * 0.035, 0);
    phone.current.rotation.set(reduced ? 0 : Math.sin(time * 0.5) * 0.04, (all ? 0 : -0.22) + (reduced ? 0 : Math.sin(time * 0.35) * 0.1), 0.02);
    phone.current.scale.setScalar(all ? 0.8 : 0.9);
    wave.current.forEach((ring, i) => {
      if (!ring) return;
      const t = (time * 0.55 + i / 3) % 1;
      ring.position.set(centre[0], centre[1], -0.4);
      ring.scale.setScalar(0.8 + t * 1.6);
      ring.material.opacity = phase === 'search' && !reduced ? (1 - t) * 0.5 : 0;
    });
  });

  return (
    <group scale={fit}>
      <group ref={phone}><Phone screen={screen} /></group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(node) => { wave.current[i] = node; }}>
          <torusGeometry args={[1, 0.006, 8, 128]} />
          <meshBasicMaterial color="#8fa6ff" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {list.map((d, i) => (
        <Link key={`${device}-${d.id}`} id={d.id} from={anchors[i]} to={ports[i]} scale={all ? 0.8 : d.id === 'oura' ? 1.5 : 1.3} phase={phase} reduced={reduced} photo={photos?.[d.id]} />
      ))}
    </group>
  );
}
