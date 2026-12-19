import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  AdditiveBlending, CatmullRomCurve3, Color, MathUtils, ShaderMaterial, TubeGeometry, Vector3,
} from 'three';
import HeroRig from './HeroRig.jsx';
import Twin from './Twin.jsx';
import { MARKERS, SIGNAL_COLORS } from './signals.js';

const { smoothstep } = MathUtils;

const streamVertex = /* glsl */`
  varying float vAlong;
  void main() {
    vAlong = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const streamFragment = /* glsl */`
  uniform float uTime;
  uniform float uLevel;
  uniform vec3 uColor;
  varying float vAlong;
  void main() {
    float pulse = pow(0.5 + 0.5 * cos((vAlong * 3.0 - uTime * 0.9) * 6.283), 10.0);
    float ends = smoothstep(0.0, 0.1, vAlong) * smoothstep(1.0, 0.85, vAlong);
    gl_FragColor = vec4(mix(uColor, vec3(1.0), pulse * 0.5), uLevel * ends * (0.16 + pulse * 0.8));
    #include <colorspace_fragment>
  }
`;

/** Data travelling from each health marker on the twin into the phone. */
function Streams({ levels, layout }) {
  const materials = useMemo(() => SIGNAL_COLORS.map((color) => new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uLevel: { value: 0 }, uColor: { value: new Color(color) } },
    vertexShader: streamVertex,
    fragmentShader: streamFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
  })), []);

  const geometries = useMemo(() => {
    const { twin, twinScale, side } = layout;
    return Object.values(MARKERS).map((marker, i) => {
      const from = new Vector3(...marker).multiplyScalar(twinScale).add(new Vector3(...twin));
      // Stops at the phone's near edge so it never crosses the screen.
      const to = new Vector3(side.position[0] - 0.85 * side.scale, side.position[1], 0);
      const bend = from.clone().lerp(to, 0.45).add(new Vector3(0.45 + i * 0.16, 0.25 - i * 0.12, 0.3));
      return new TubeGeometry(new CatmullRomCurve3([from, bend, to]), 90, 0.007, 5, false);
    });
  }, [layout]);

  useFrame(({ clock }) => {
    materials.forEach((material, i) => {
      material.uniforms.uTime.value = clock.elapsedTime + i * 0.3;
      material.uniforms.uLevel.value += (levels.current[i] - material.uniforms.uLevel.value) * 0.06;
    });
  });

  return geometries.map((geometry, i) => (
    <mesh key={geometry.uuid} geometry={geometry} material={materials[i]} renderOrder={7} />
  ));
}

/** Positions for both acts, derived from the visible width so nothing covers the copy. */
function useLayout() {
  const { width, height } = useThree((s) => s.viewport);
  return useMemo(() => {
    const narrow = width / height < 1;
    if (narrow) {
      const fit = Math.min(1, width / 2.5);
      return {
        hero: { position: [0, height * 0.24, 0], scale: Math.min(width / 4.6, height / 9.2) },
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
  }, [width, height]);
}

/**
 * `progress` is a ref: { enter: hero→signals 0..1, step: 0..4, exit: 0..1 }.
 */
export default function StoryScene({ progress, reduced }) {
  const layout = useLayout();
  const twinGroup = useRef(null);
  const twinSpin = useRef(null);
  const warm = useRef(3);
  const levels = useRef([0, 0, 0, 0]);
  const twinState = useRef({ presence: 0, signals: [0, 0, 0, 0] });

  useFrame(({ clock, pointer }, delta) => {
    const { enter, step, exit } = progress.current;
    const ease = reduced ? 1 : 1 - Math.exp(-delta * 5);

    const presence = smoothstep(enter, 0.35, 1) * (1 - smoothstep(exit, 0, 0.75));
    const signals = [0, 1, 2, 3].map((i) => (step === 4 ? 0.8 : step === i ? 1 : 0));
    levels.current = signals.map((s) => s * presence * (presence > 0.95 ? 1 : 0));
    twinState.current.presence = presence;
    twinState.current.signals = signals;

    // Drawn (fully transparent) for the first frames so its shaders are ready before it is needed.
    twinGroup.current.visible = presence > 0.01 || warm.current > 0;
    warm.current -= 1;
    twinSpin.current.rotation.y += ((reduced ? 0 : Math.sin(clock.elapsedTime * 0.25) * 0.22 + pointer.x * 0.2) - twinSpin.current.rotation.y) * ease;
  });

  return (
    <>
      <HeroRig layout={layout} progress={progress} reduced={reduced} />
      <group ref={twinGroup} position={layout.twin} scale={layout.twinScale} visible={false}>
        <group ref={twinSpin}>
          <Twin state={twinState} />
        </group>
      </group>
      <Streams levels={levels} layout={layout} />
    </>
  );
}
