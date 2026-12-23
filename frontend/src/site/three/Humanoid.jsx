/* eslint-disable react-hooks/immutability -- three.js objects are animated in place */
import { Component, Suspense, useEffect, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Vector3 } from 'three';
import Twin from './Twin.jsx';
import { GLOW, SPOTS } from './anatomy.js';
import RegionGlows from './RegionGlows.jsx';
import { buildLayers } from './humanoidLayers.js';

/**
 * The body used by the health story. It is the supplied humanoid when public/models/humanoid.glb exists
 * (see public/models/README-humanoid.md for its layers); until then the CC0 stand-in mesh (Twin) is shown,
 * and it is also the fallback if the file fails to load. Both follow the same scroll-driven `state`:
 * { presence, wire, muscle, skin, levels }, so swapping the asset changes nothing else.
 */
const URL = `${import.meta.env.BASE_URL}models/humanoid.glb`;
const HEIGHT = 2.16; // the scene's body height; the asset is scaled to match

let probe;
/** A dev server answers unknown paths with index.html, so check the type as well as the status. */
function hasAsset() {
  probe ||= fetch(URL, { method: 'HEAD' })
    .then((r) => r.ok && /gltf|octet-stream/.test(r.headers.get('content-type') || ''))
    .catch(() => false);
  return probe;
}

class AssetBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

function HumanoidAsset({ state }) {
  const gltf = useGLTF(URL);
  const built = useMemo(() => buildLayers(gltf.scene), [gltf]);
  const { scene, layered, layers, update, centre, size } = built;
  useEffect(() => () => built.dispose(), [built]);

  const { scale, offset, anchors } = useMemo(() => {
    const s = HEIGHT / (size.y || 1);
    const found = {};
    GLOW.forEach((key) => {
      const node = scene.getObjectByName(`anchor_${key}`);
      if (node) found[key] = SPOTS[key].map(() => node.getWorldPosition(new Vector3()).sub(centre).multiplyScalar(s).multiplyScalar(2 / HEIGHT).toArray());
    });
    return { scale: s, offset: centre.clone().multiplyScalar(-s), anchors: found };
  }, [scene, centre, size]);

  useFrame(({ clock }) => {
    const current = state.current;
    scene.visible = current.presence > 0.01;
    // Without the layers the file is simply shown whole, once the formation has run its course.
    update(clock.elapsedTime, layered ? current : { ...current, wire: 0, muscle: 0, skin: 1 });
  });

  return (
    <group>
      <group position={offset} scale={scale}><primitive object={scene} /></group>
      <group scale={HEIGHT / 2}><RegionGlows state={state} anchors={anchors} skip={GLOW.filter((key) => layers.parts[key].length > 0)} /></group>
    </group>
  );
}

export default function Humanoid({ state }) {
  const [asset, setAsset] = useState(false);
  useEffect(() => { hasAsset().then(setAsset); }, []);
  const stand = <Twin state={state} />;
  if (!asset) return stand;
  return (
    <AssetBoundary fallback={stand}>
      <Suspense fallback={stand}>
        <HumanoidAsset state={state} />
      </Suspense>
    </AssetBoundary>
  );
}