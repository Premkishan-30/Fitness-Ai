import { useEffect, useState } from 'react';
import { CanvasTexture, SRGBColorSpace, TextureLoader } from 'three';

let halo;
function softHalo() {
  if (halo) return halo;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(143,166,255,0.32)');
  grad.addColorStop(1, 'rgba(143,166,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  halo = new CanvasTexture(canvas);
  halo.colorSpace = SRGBColorSpace;
  return halo;
}

/** Loads one image without suspending, so the scene around it never waits for it. */
function useImage(url) {
  const [map, setMap] = useState(null);
  useEffect(() => {
    let live = true;
    let loaded;
    new TextureLoader().load(url, (texture) => {
      if (!live) { texture.dispose(); return; }
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      loaded = texture;
      setMap(texture);
    });
    return () => { live = false; loaded?.dispose(); };
  }, [url]);
  return map;
}

/** A product photograph, kept at its own proportions and facing the viewer, with a faint halo behind it. */
export default function DevicePhoto({ url, height }) {
  const map = useImage(url);
  if (!map) return null;
  const width = height * (map.image.width / map.image.height);
  return (
    <group>
      <mesh position={[0, 0, -0.04]} scale={[width * 1.6, height * 1.5, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={softHalo()} transparent depthWrite={false} />
      </mesh>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={map} transparent alphaTest={0.02} toneMapped={false} />
      </mesh>
    </group>
  );
}
