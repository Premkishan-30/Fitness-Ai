import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, SRGBColorSpace } from 'three';
import { GLOW, REGIONS, SPOTS } from './anatomy.js';

let texture;
function softGlow() {
  if (texture) return texture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.4, 'rgba(255,255,255,0.28)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * The soft light for each region. A region's light is only visible while its own level is above zero,
 * and the levels come from the single exclusive state, so only one region is ever lit.
 * `anchors` optionally replaces a region's positions (from a supplied model's anchor nodes).
 */
export default function RegionGlows({ state, anchors, skip = [] }) {
  const nodes = useRef({});
  useFrame(({ clock }) => {
    const { levels, presence } = state.current;
    GLOW.forEach((key, i) => {
      const beat = key === 'heart' ? 0.82 + 0.18 * Math.pow(0.5 + 0.5 * Math.sin(clock.elapsedTime * 4.2), 3) : 0.9 + 0.1 * Math.sin(clock.elapsedTime * 1.4);
      (nodes.current[key] || []).forEach((sprite) => {
        if (!sprite) return;
        sprite.material.opacity = levels[i] * beat * 0.5 * (presence > 0.9 ? 1 : 0);
        sprite.visible = sprite.material.opacity > 0.01;
      });
    });
  });

  return GLOW.filter((key) => !skip.includes(key)).map((key) => (SPOTS[key].map(([x, y, z, size], k) => {
    const at = anchors?.[key]?.[k] || [x, y, z];
    return (
      <sprite
        key={`${key}${k}`}
        ref={(node) => { (nodes.current[key] ||= [])[k] = node; }}
        position={at}
        scale={[size, size, 1]}
        renderOrder={6}
        visible={false}
      >
        <spriteMaterial map={softGlow()} color={REGIONS[key].color} transparent depthTest={false} depthWrite={false} blending={AdditiveBlending} opacity={0} />
      </sprite>
    );
  })));
}
