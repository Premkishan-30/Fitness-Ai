import { BufferAttribute, BufferGeometry } from 'three';

const TYPES = { Float32Array, Uint16Array, Int32Array };
const cache = new Map();

function parse(buffer) {
  const length = new DataView(buffer).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)));
  const parts = {};
  for (const [key, part] of Object.entries(header.parts)) {
    parts[key] = new TYPES[part.type](buffer, 4 + length + part.offset, part.length);
  }
  return { ...header, parts };
}

/** One fetch and one parse per file, shared by every scene. */
function request(name) {
  let entry = cache.get(name);
  if (!entry) {
    entry = {};
    entry.promise = fetch(`${import.meta.env.BASE_URL}models/${name}.bin`)
      .then((response) => {
        if (!response.ok) throw new Error(`Model ${name} failed to load (${response.status})`);
        return response.arrayBuffer();
      })
      .then((buffer) => { entry.value = parse(buffer); })
      .catch((error) => { entry.error = error; });
    cache.set(name, entry);
  }
  return entry;
}

export const preloadModel = (name) => request(name).promise;

/** Suspense-friendly loader. */
export function useModel(name) {
  const entry = request(name);
  if (entry.error) throw entry.error;
  if (!entry.value) throw entry.promise;
  return entry.value;
}

export function makeGeometry(position, index, extra = {}) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setIndex(new BufferAttribute(index, 1));
  for (const [name, array] of Object.entries(extra)) geometry.setAttribute(name, new BufferAttribute(array, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Deterministic pseudo-random numbers, so scenes look the same on every visit. */
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
