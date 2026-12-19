/* Generic drawings of a phone and wearables, not any manufacturer's design. */
import { useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import { Shape } from 'three';
import { screenTexture, watchScreen } from './screens.js';

function rounded(width, height, radius) {
  const s = new Shape();
  const x = -width / 2;
  const y = -height / 2;
  s.moveTo(x + radius, y);
  s.lineTo(x + width - radius, y);
  s.quadraticCurveTo(x + width, y, x + width, y + radius);
  s.lineTo(x + width, y + height - radius);
  s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  s.lineTo(x + radius, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - radius);
  s.lineTo(x, y + radius);
  s.quadraticCurveTo(x, y, x + radius, y);
  return s;
}

/** `screen` is a canvas texture; `screenRef` lets a scene swap it without a re-render. */
export function Phone({ screen, screenRef }) {
  const body = useMemo(() => rounded(1.62, 3.34, 0.24), []);
  const face = useMemo(() => rounded(1.59, 3.31, 0.23), []);
  return (
    <group>
      <mesh position={[0, 0, -0.09]}>
        <extrudeGeometry args={[body, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 5, curveSegments: 24 }]} />
        <meshStandardMaterial color="#aab6df" metalness={0.95} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.0765]}>
        <shapeGeometry args={[face, 24]} />
        <meshBasicMaterial color="#05070f" />
      </mesh>
      <mesh position={[0, 0, 0.078]}>
        <planeGeometry args={[1.52, 3.196]} />
        <meshBasicMaterial ref={screenRef} map={screen} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Watch({ round = false }) {
  const screen = useMemo(() => screenTexture(320, round ? 320 : 380, (g) => watchScreen(g, round)), [round]);
  useEffect(() => () => screen.dispose(), [screen]);
  return (
    <group>
      <mesh position={[0, 0, -0.3]} rotation={[0, 0, Math.PI / 2]} scale={[1.45, 0.62, 1]}>
        <cylinderGeometry args={[0.36, 0.36, 0.4, 64, 1, true]} />
        <meshStandardMaterial color={round ? '#1a2036' : '#2a44d6'} roughness={0.55} side={2} />
      </mesh>
      {round ? (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.4, 0.2, 64]} />
            <meshStandardMaterial color="#3a4256" metalness={1} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0.1]}>
            <torusGeometry args={[0.37, 0.035, 16, 96]} />
            <meshStandardMaterial color="#aab4c8" metalness={1} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.104]}>
            <circleGeometry args={[0.345, 64]} />
            <meshBasicMaterial map={screen} toneMapped={false} />
          </mesh>
        </>
      ) : (
        <>
          <RoundedBox args={[0.66, 0.78, 0.2]} radius={0.09} smoothness={6}>
            <meshStandardMaterial color="#c9d2e4" metalness={1} roughness={0.22} />
          </RoundedBox>
          <mesh position={[0, 0, 0.102]}>
            <planeGeometry args={[0.55, 0.653]} />
            <meshBasicMaterial map={screen} transparent toneMapped={false} />
          </mesh>
        </>
      )}
      <mesh position={[round ? 0.43 : 0.36, 0.14, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.13, 32]} />
        <meshStandardMaterial color="#e6ecf8" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function SmartRing() {
  return (
    <group>
      <mesh>
        <torusGeometry args={[0.34, 0.085, 32, 128]} />
        <meshStandardMaterial color="#eef2fa" metalness={0.75} roughness={0.28} emissive="#59668c" />
      </mesh>
      <mesh>
        <torusGeometry args={[0.262, 0.008, 12, 128]} />
        <meshBasicMaterial color="#7fe3ff" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A screen-free strap with a slim sensor module. */
export function StrapBand() {
  return (
    <group rotation={[0.25, 0, 0]}>
      <mesh position={[0, 0, -0.3]} rotation={[0, 0, Math.PI / 2]} scale={[1.2, 0.8, 1]}>
        <cylinderGeometry args={[0.38, 0.38, 0.46, 64, 1, true]} />
        <meshStandardMaterial color="#2b3352" roughness={0.9} side={2} />
      </mesh>
      <RoundedBox args={[0.52, 0.62, 0.14]} radius={0.06} smoothness={5} position={[0, 0, 0.02]}>
        <meshStandardMaterial color="#6b7590" metalness={1} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0, 0.092]}>
        <planeGeometry args={[0.24, 0.028]} />
        <meshBasicMaterial color="#7fe3ff" toneMapped={false} />
      </mesh>
    </group>
  );
}
