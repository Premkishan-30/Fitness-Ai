/* eslint-disable react-hooks/immutability -- three.js uniforms are animated in place */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending, CatmullRomCurve3, Color, LessEqualDepth, ShaderMaterial, TubeGeometry, Vector3, Vector4,
} from 'three';
import { makeGeometry, useModel } from './models.js';
import { MARKERS, SIGNAL_COLORS } from './signals.js';

const vertex = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vObject;
  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vObject = position;
    vView = view.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * view;
  }
`;

const fragment = /* glsl */`
  uniform float uTime;
  uniform float uPresence;
  uniform vec4 uSignals; // sleep, recovery, nutrition, activity
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vObject;

  float region(vec3 center, vec3 radius) {
    vec3 d = (vObject - center) / radius;
    return 1.0 - smoothstep(0.35, 1.0, length(d));
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(-vView);
    float facing = max(dot(n, v), 0.0);
    float rim = pow(1.0 - facing, 2.0);
    vec3 key = normalize(vec3(0.5, 0.6, 0.7));
    float diffuse = max(dot(n, key), 0.0);
    float spec = pow(max(dot(reflect(-key, n), v), 0.0), 30.0);

    vec3 color = vec3(0.025, 0.075, 0.27) + vec3(0.08, 0.22, 0.55) * diffuse;
    color += vec3(0.32, 0.74, 1.0) * rim;
    color += vec3(0.9, 0.97, 1.0) * spec * 0.55;

    float sleep = region(vec3(0.0, 0.84, 0.02), vec3(0.2, 0.24, 0.24)) + 0.35 * region(vec3(0.0, 0.6, 0.0), vec3(0.3, 0.2, 0.3));
    float heart = region(vec3(0.03, 0.45, 0.08), vec3(0.24, 0.2, 0.26));
    float muscle = region(vec3(0.0, -0.2, 0.02), vec3(0.4, 0.3, 0.3)) + region(vec3(0.24, 0.52, 0.0), vec3(0.18, 0.14, 0.2)) + region(vec3(-0.24, 0.52, 0.0), vec3(0.18, 0.14, 0.2));
    float gut = region(vec3(0.0, 0.18, 0.08), vec3(0.22, 0.2, 0.26));
    float limbs = (1.0 - smoothstep(-0.2, 0.12, vObject.y)) + smoothstep(0.22, 0.4, abs(vObject.x));

    float breathe = 0.82 + 0.18 * sin(uTime * 1.6);
    color += vec3(0.35, 0.45, 1.0) * sleep * uSignals.x * breathe;
    color += vec3(0.1, 0.95, 0.85) * clamp(heart + muscle * 0.6, 0.0, 1.0) * uSignals.y * 0.75;
    color += vec3(1.0, 0.68, 0.3) * gut * uSignals.z * breathe * 0.75;
    float sweep = 0.5 + 0.5 * sin((vObject.y * 9.0) - uTime * 3.2);
    color += vec3(0.25, 0.75, 1.0) * clamp(limbs, 0.0, 1.0) * uSignals.w * (0.18 + 0.4 * pow(sweep, 6.0));

    // Fine scan contour, barely there.
    color += vec3(0.3, 0.7, 1.0) * pow(0.5 + 0.5 * sin(vObject.y * 190.0), 12.0) * 0.07;

    float alpha = 0.34 + rim * 0.6 + spec * 0.3 + diffuse * 0.12;
    // Materialise from the feet upward.
    float line = mix(-1.08, 1.08, uPresence);
    float shown = 1.0 - smoothstep(line - 0.08, line, vObject.y);
    color += vec3(0.6, 0.95, 1.0) * (1.0 - smoothstep(0.0, 0.05, abs(vObject.y - line))) * step(uPresence, 0.98);
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.95) * shown * smoothstep(0.0, 0.15, uPresence));
    #include <colorspace_fragment>
  }
`;

const pathVertex = /* glsl */`
  varying float vAlong;
  void main() {
    vAlong = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const pathFragment = /* glsl */`
  uniform float uTime;
  uniform float uLevel;
  uniform float uPresence;
  uniform vec3 uColor;
  varying float vAlong;
  void main() {
    float pulse = pow(0.5 + 0.5 * cos((vAlong - uTime * 0.45) * 12.566), 14.0);
    gl_FragColor = vec4(mix(uColor, vec3(1.0), pulse * 0.6), (0.12 + uLevel * 0.25 + pulse * (0.2 + uLevel * 0.6)) * smoothstep(0.7, 1.0, uPresence));
    #include <colorspace_fragment>
  }
`;

/** Centre of one leg in a horizontal slice of the mesh, so pathways stay inside it. */
function legCentre(position, y) {
  let x = 0;
  let z = 0;
  let n = 0;
  for (let i = 0; i < position.length; i += 3) {
    if (Math.abs(position[i + 1] - y) < 0.025 && position[i] > 0.005 && position[i] < 0.34) {
      x += position[i];
      z += position[i + 2];
      n += 1;
    }
  }
  return n ? new Vector3(x / n, y, z / n) : new Vector3(0.1, y, 0);
}

function buildPaths({ parts, joints }) {
  const v = (p) => new Vector3(...p);
  const legs = [-0.06, -0.3, -0.48, -0.66, -0.9].map((y) => legCentre(parts.position, y));
  const arm = [new Vector3(0.03, 0.5, 0.02), v(joints.shoulder), v(joints.elbow), v(joints.wrist)];
  const leg = [new Vector3(0, 0.12, 0.01), ...legs];
  const mirror = (points) => points.map((p) => new Vector3(-p.x, p.y, p.z));
  const spine = [[0, 0.82, 0.02], [0, 0.66, -0.01], [0, 0.45, 0], [0, 0.22, 0.01], [0, 0.08, 0.01]].map(v);
  return [
    { points: spine, signal: 'spine' },
    { points: arm, signal: 'activity' }, { points: mirror(arm), signal: 'activity' },
    { points: leg, signal: 'activity' }, { points: mirror(leg), signal: 'activity' },
  ].map(({ points, signal }) => ({
    signal,
    geometry: new TubeGeometry(new CatmullRomCurve3(points), 80, 0.0055, 6, false),
  }));
}

/** `state` is a ref: { presence 0..1, signals: [sleep, recovery, nutrition, activity] }. */
export default function Twin({ state }) {
  const model = useModel('human');
  const geometry = useMemo(() => makeGeometry(model.parts.position, model.parts.index), [model]);
  const paths = useMemo(() => buildPaths(model), [model]);
  const markers = useRef([]);

  const materials = useMemo(() => {
    const uniforms = { uTime: { value: 0 }, uPresence: { value: 0 }, uSignals: { value: new Vector4() } };
    const skin = new ShaderMaterial({
      uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthFunc: LessEqualDepth,
    });
    const path = () => new ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime, uPresence: uniforms.uPresence, uLevel: { value: 0 }, uColor: { value: new Color('#3aa8f0') },
      },
      vertexShader: pathVertex,
      fragmentShader: pathFragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: AdditiveBlending,
    });
    return { uniforms, skin, spine: path(), activity: path() };
  }, []);

  useEffect(() => () => {
    geometry.dispose();
    paths.forEach((p) => p.geometry.dispose());
  }, [geometry, paths]);

  useFrame(({ clock }, delta) => {
    const { uniforms } = materials;
    const { presence, signals } = state.current;
    const ease = 1 - Math.exp(-delta * 4);
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uPresence.value = presence;
    const s = uniforms.uSignals.value;
    s.set(
      s.x + (signals[0] - s.x) * ease,
      s.y + (signals[1] - s.y) * ease,
      s.z + (signals[2] - s.z) * ease,
      s.w + (signals[3] - s.w) * ease,
    );
    materials.activity.uniforms.uLevel.value = s.w;
    materials.spine.uniforms.uLevel.value = Math.max(s.x, s.y, s.z);
    markers.current.forEach((marker, i) => {
      if (!marker) return;
      const level = s.getComponent(i);
      const beat = 1 + 0.18 * Math.sin(clock.elapsedTime * 2.4 + i);
      marker.scale.setScalar(Math.max(0.001, presence > 0.9 ? (0.55 + level * 0.85) * beat : 0));
    });
  });

  return (
    <group>
      <mesh geometry={geometry} renderOrder={1}>
        <meshBasicMaterial colorWrite={false} transparent />
      </mesh>
      <mesh geometry={geometry} material={materials.skin} renderOrder={2} />
      {paths.map((p) => <mesh key={p.geometry.uuid} geometry={p.geometry} material={materials[p.signal]} renderOrder={3} />)}
      {Object.values(MARKERS).map((position, i) => (
        <group key={SIGNAL_COLORS[i]} position={position} ref={(node) => { markers.current[i] = node; }} scale={0.001}>
          <mesh renderOrder={6}>
            <sphereGeometry args={[0.018, 16, 16]} />
            <meshBasicMaterial color="#ffffff" transparent depthTest={false} />
          </mesh>
          <mesh renderOrder={6}>
            <ringGeometry args={[0.036, 0.043, 48]} />
            <meshBasicMaterial color={SIGNAL_COLORS[i]} transparent depthTest={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
