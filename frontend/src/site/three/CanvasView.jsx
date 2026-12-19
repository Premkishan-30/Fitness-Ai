import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Preload } from '@react-three/drei';

/** The WebGL half of Stage, split out so three.js loads after the page copy. */
export default function CanvasView({ children, camera, frameloop }) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, Math.min(window.devicePixelRatio, window.innerWidth < 800 ? 1.25 : 1.5)]}
      camera={camera || { position: [0, 0, 8], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      frameloop={frameloop}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} color="#e8f4ff" />
      <directionalLight position={[-6, 1, -4]} intensity={2.4} color="#1b98e0" />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={3} position={[0, 4, 3]} scale={[8, 2, 1]} color="#dff1ff" />
        <Lightformer intensity={2} position={[-5, 0, 2]} scale={[2, 6, 1]} color="#1b98e0" />
        <Lightformer intensity={1.5} position={[5, -1, 1]} scale={[2, 4, 1]} color="#7fe3ff" />
        <Lightformer intensity={0.6} position={[0, -4, -3]} scale={[8, 3, 1]} color="#14248a" />
      </Environment>
      <Suspense fallback={null}>
        {children}
        {/* Compiles shaders up front, so nothing stalls when it first appears. */}
        <Preload all />
      </Suspense>
    </Canvas>
  );
}
