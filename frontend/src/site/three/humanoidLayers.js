import {
  AdditiveBlending, Box3, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial, Vector2, Vector3,
} from 'three';
import { GLOW, REGIONS } from './anatomy.js';

/**
 * Splits a supplied humanoid.glb into the layers the formation uses, and gives each one its material.
 *
 *   Body              the finished human (keeps its own PBR materials; a dissolve is added)
 *   Muscles           one mesh per muscle group (Pectorals, Deltoids, ...); grows in group by group
 *   Wire              optional scan mesh; if missing, one is generated from Body
 *   Brain / Heart / DigestiveSystem     internal meshes, lit one at a time
 *
 * A file without Body and Muscles groups is still shown (as modelled), without the formation.
 */

const MUSCLE_TIMING = [ // [name pattern, start, end] within the muscle stage, core first, extremities last
  [/pector|chest/i, 0, 0.35], [/abdom|abs|core/i, 0.05, 0.4], [/deltoid|shoulder/i, 0.2, 0.5],
  [/lat/i, 0.2, 0.55], [/trapez/i, 0.25, 0.55], [/bicep/i, 0.35, 0.65], [/tricep/i, 0.4, 0.7],
  [/forearm/i, 0.55, 0.8], [/glute/i, 0.5, 0.75], [/quad/i, 0.55, 0.85], [/hamstring/i, 0.6, 0.9], [/calf|calves/i, 0.75, 1],
];
const LEG_MUSCLE = /quad|hamstring|calf|calves/i;

const inGroup = (node, pattern) => {
  for (let n = node; n; n = n.parent) if (pattern.test(n.name)) return true;
  return false;
};

/** Object-space helpers shared by the shaders: a position in the model's own frame, normalised to its height. */
const frameVertex = /* glsl */`
  uniform mat4 uToModel;
  uniform vec2 uFrame; // model min y, model height
  varying vec3 vModel;
`;
const frameSet = /* glsl */`vModel = (uToModel * vec4(position, 1.0)).xyz; vModel.y = (vModel.y - uFrame.x) / uFrame.y;`;
const noise = /* glsl */`float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`;

/** The finished body: its own material plus a dissolve that opens outward from the chest, with a thin rim of light. */
export function dissolve(material, shared, toModel) {
  const m = material.clone();
  m.userData.dissolve = { uSkin: shared.uSkin, uToModel: { value: toModel }, uFrame: shared.uFrame, uGlow: shared.uGlow };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, m.userData.dissolve);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${frameVertex}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${frameSet}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uSkin;\nvarying vec3 vModel;\n${noise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float reveal = uSkin * 1.5 - abs(vModel.y - 0.6) * 1.1 - noise3(vModel * 14.0) * 0.35;
        if (reveal < 0.0) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.35, 0.6, 1.0) * (1.0 - smoothstep(0.0, 0.07, reveal)) * 1.2;`);
  };
  m.needsUpdate = true;
  return m;
}

/** One muscle group: blue-white tissue with fibres that grows in from its own centre. */
function muscleMaterial(shared, toModel, centre) {
  const m = new MeshStandardMaterial({ color: 0x9db8ff, roughness: 0.42, metalness: 0.05, emissive: 0x14308a, emissiveIntensity: 0.6 });
  const own = { uGrow: { value: 0 }, uToModel: { value: toModel }, uCentre: { value: centre }, uFrame: shared.uFrame };
  m.userData.uGrow = own.uGrow;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${frameVertex}\nuniform float uGrow;\nuniform vec3 uCentre;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${frameSet}\ntransformed = mix(uCentre, transformed, 0.9 + 0.1 * uGrow);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uGrow;\nvarying vec3 vModel;\n${noise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fibre = abs(sin((vModel.y * 0.9 + vModel.x * 0.5) * 260.0 + noise3(vModel * 30.0) * 4.0));
        diffuseColor.rgb = mix(vec3(0.18, 0.36, 0.9), vec3(0.85, 0.93, 1.0), pow(fibre, 3.0) * 0.6);
        float edge = uGrow * 1.4 - noise3(vModel * 22.0) * 0.4;
        if (edge < 0.0) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.3, 0.55, 1.0) * (1.0 - smoothstep(0.0, 0.09, edge)) * 1.4;`);
  };
  return m;
}

/** The scan mesh: a wireframe revealed from the feet upward, with light travelling along it. */
function scanMaterial(shared, toModel) {
  return new ShaderMaterial({
    uniforms: { uToModel: { value: toModel }, uFrame: shared.uFrame, uTime: shared.uTime, uWire: shared.uWire, uSkin: shared.uSkin },
    vertexShader: /* glsl */`${frameVertex}\nvoid main() { ${frameSet}\n gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform float uTime; uniform float uWire; uniform float uSkin; varying vec3 vModel;
      void main() {
        float line = mix(-0.05, 1.05, uWire);
        float shown = 1.0 - smoothstep(line - 0.03, line, vModel.y);
        float flow = pow(0.5 + 0.5 * sin(vModel.y * 18.0 - uTime * 1.3 + vModel.x * 3.0), 3.0);
        float edge = smoothstep(line - 0.06, line - 0.01, vModel.y) * (1.0 - smoothstep(line - 0.01, line, vModel.y));
        float a = shown * (0.2 + 0.5 * flow + edge * 0.8) * (1.0 - uSkin);
        gl_FragColor = vec4(mix(vec3(0.3, 0.62, 1.0), vec3(0.92, 0.97, 1.0), flow + edge), a);
        #include <colorspace_fragment>
      }`,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

/**
 * A file with a single body mesh and no real muscle meshes gets a procedural muscle layer instead. It is the
 * body's own surface, set just under the skin (so it never floats outside or cuts through it), shaded as
 * blue-white fibrous tissue, with the main muscle groups lifted in brightness. It grows in from the core outward.
 * It is NOT an anatomical muscle model, only a stand-in for the formation effect.
 */
const groups = /* glsl */`
  float swell(vec3 p, vec3 c, vec3 r) { vec3 d = (p - c) / r; return exp(-dot(d, d) * 1.6); }
  // p is the model normalised so that height runs -1..1 and x, z use the same scale.
  float groupsAt(vec3 q) {
    vec3 p = vec3(abs(q.x), q.y, q.z);
    float b = 0.0;
    b += swell(p, vec3(0.11, 0.5, 0.13), vec3(0.11, 0.07, 0.07));   // pectorals
    b += swell(p, vec3(0.27, 0.58, 0.0), vec3(0.08, 0.08, 0.09));   // deltoids
    b += swell(p, vec3(0.32, 0.38, 0.0), vec3(0.07, 0.11, 0.07));   // upper arm
    b += swell(p, vec3(0.39, 0.1, 0.04), vec3(0.06, 0.12, 0.06));   // forearm
    b += swell(p, vec3(0.0, 0.26, 0.13), vec3(0.08, 0.2, 0.06));    // abdominals
    b += swell(p, vec3(0.12, 0.5, -0.11), vec3(0.16, 0.13, 0.06));  // lats and back
    b += swell(p, vec3(0.08, 0.7, -0.05), vec3(0.08, 0.05, 0.07));  // trapezius
    b += swell(p, vec3(0.09, -0.12, -0.1), vec3(0.09, 0.09, 0.07)); // glutes
    b += swell(p, vec3(0.1, -0.42, 0.07), vec3(0.08, 0.23, 0.08));  // quadriceps
    b += swell(p, vec3(0.1, -0.4, -0.07), vec3(0.075, 0.2, 0.06));  // hamstrings
    b += swell(p, vec3(0.1, -0.76, -0.05), vec3(0.06, 0.14, 0.06)); // calves
    return clamp(b, 0.0, 1.0);
  }
`;

function proceduralMuscle(shared, toModel) {
  const m = new MeshStandardMaterial({ color: 0x9db8ff, roughness: 0.4, metalness: 0.05, emissive: 0x14308a, emissiveIntensity: 0.6 });
  const own = { uToModel: { value: toModel }, uFrame: shared.uFrame, uMuscle: shared.uMuscle };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${frameVertex}\nuniform float uMuscle;\nvarying float vGrow;\nvarying float vGroup;\n${noise}\n${groups}
        vec3 norm3(vec3 v) { return vec3(v.x / (uFrame.y * 0.5), v.y * 2.0 - 1.0, v.z / (uFrame.y * 0.5)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${frameSet}
        vec3 np = norm3(vModel);
        float n = noise3(np * 5.0);
        float d = length(vec2(np.x * 0.9, (np.y - 0.25) * 0.55)) + n * 0.22;
        vGrow = clamp((uMuscle * 2.2 - d * 1.6) / 0.4, 0.0, 1.0);
        vGroup = groupsAt(np);
        transformed -= normal * uFrame.y * 0.0035; // just under the skin`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vModel;\nvarying float vGrow;\nvarying float vGroup;\n${noise}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vGrow < 0.02) discard;
        float fibre = abs(sin((vModel.y * 0.9 + vModel.x * 0.5) * 300.0 + noise3(vModel * 40.0) * 4.0));
        diffuseColor.rgb = mix(vec3(0.16, 0.32, 0.85), vec3(0.85, 0.93, 1.0), clamp(pow(fibre, 3.0) * 0.5 + vGroup * 0.45, 0.0, 1.0));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(0.3, 0.58, 1.0) * smoothstep(0.0, 0.08, vGrow) * (1.0 - smoothstep(0.08, 0.4, vGrow)) * 1.3 + vec3(0.1, 0.25, 0.7) * 0.25;`);
  };
  return m;
}
const light = (color) => new MeshBasicMaterial({ color, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: AdditiveBlending });

/** Builds everything once per loaded file. Returns the scene, the per-frame `update`, and a `dispose`. */
export function buildLayers(source) {
  const scene = source.clone(true);
  scene.updateMatrixWorld(true);
  const box = new Box3().setFromObject(scene);
  const size = box.getSize(new Vector3());
  const centre = box.getCenter(new Vector3());

  const shared = {
    uSkin: { value: 0 }, uWire: { value: 0 }, uTime: { value: 0 }, uMuscle: { value: 0 },
    uFrame: { value: new Vector2(box.min.y, size.y || 1) },
  };

  const layers = { body: [], muscles: [], wire: [], parts: { brain: [], heart: [], digestive: [], activity: [] } };
  const created = [];
  const meshes = [];
  scene.traverse((n) => { if (n.isMesh) meshes.push(n); });

  meshes.forEach((node) => {
    const toModel = node.matrixWorld.clone();
    const organ = /^(brain|heart|digestive)/i.test(node.name) ? node.name.toLowerCase().replace(/^(brain|heart|digestive).*/, '$1') : null;
    if (organ) {
      node.material = light(REGIONS[organ].color);
      created.push(node.material);
      node.renderOrder = 6;
      layers.parts[organ].push(node);
    } else if (inGroup(node, /^muscles?$/i)) {
      node.geometry.computeBoundingBox();
      node.material = muscleMaterial(shared, toModel, node.geometry.boundingBox.getCenter(new Vector3()));
      created.push(node.material);
      const timing = MUSCLE_TIMING.find(([pattern]) => pattern.test(node.name));
      node.userData.timing = timing ? [timing[1], timing[2]] : [0.3, 0.9];
      layers.muscles.push(node);
      if (LEG_MUSCLE.test(node.name)) { // the same muscle, lit as a soft light for the activity scene
        const glow = new Mesh(node.geometry, light(REGIONS.activity.color));
        created.push(glow.material);
        glow.renderOrder = 6;
        glow.position.copy(node.position); glow.quaternion.copy(node.quaternion); glow.scale.copy(node.scale);
        node.parent.add(glow);
        layers.parts.activity.push(glow);
      }
    } else if (inGroup(node, /^wire$/i)) {
      node.material = scanMaterial(shared, toModel);
      created.push(node.material);
      layers.wire.push(node);
    } else {
      node.material = dissolve(node.material, shared, toModel);
      created.push(node.material);
      layers.body.push(node);
    }
  });

  // A single-mesh body with no muscle meshes: add the procedural muscle layer over a copy of the body surface.
  let procedural = false;
  if (layers.body.length > 0 && layers.muscles.length === 0) {
    procedural = true;
    layers.body.forEach((node) => {
      const layer = new Mesh(node.geometry, proceduralMuscle(shared, node.matrixWorld.clone()));
      created.push(layer.material);
      layer.position.copy(node.position); layer.quaternion.copy(node.quaternion); layer.scale.copy(node.scale);
      node.parent.add(layer);
      layers.muscles.push(layer);
    });
  }
  const layered = layers.body.length > 0 && layers.muscles.length > 0;
  if (layered && layers.wire.length === 0) { // generate the scan layer from the body
    layers.body.forEach((node) => {
      const wire = new Mesh(node.geometry, scanMaterial(shared, node.matrixWorld.clone()));
      created.push(wire.material);
      wire.position.copy(node.position); wire.quaternion.copy(node.quaternion); wire.scale.copy(node.scale);
      node.parent.add(wire);
      layers.wire.push(wire);
    });
  }

  const update = (time, { wire, muscle, skin, levels }) => {
    shared.uTime.value = time;
    shared.uWire.value = wire;
    shared.uSkin.value = skin;
    shared.uMuscle.value = muscle;
    if (layered) {
      const formed = skin > 0.995;
      layers.body.forEach((n) => { n.visible = skin > 0.005; });
      layers.wire.forEach((n) => { n.visible = wire > 0.002 && !formed; });
      layers.muscles.forEach((n) => {
        if (procedural) { n.visible = muscle > 0.001 && !formed; return; }
        const [a, b] = n.userData.timing;
        const g = Math.min(1, Math.max(0, (muscle - a) / (b - a)));
        n.material.userData.uGrow.value = g * g * (3 - 2 * g);
        n.visible = g > 0.001 && !formed;
      });
    }
    GLOW.forEach((key, i) => layers.parts[key].forEach((node) => {
      node.material.opacity = levels[i] * 0.5;
      node.visible = levels[i] > 0.01;
    }));
  };

  const dispose = () => created.forEach((m) => m.dispose());
  return { scene, layered, procedural, layers, update, dispose, box, centre, size };
}
