/* eslint-disable react-hooks/immutability -- shader uniforms are animated in place */
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, Color, MeshStandardMaterial, ShaderMaterial, Vector4 } from 'three';
import { makeGeometry, useModel } from './models.js';
import RegionGlows from './RegionGlows.jsx';

const SKIN = new Color('#c98f6f');
const SKIN_SHADE = new Color('#b97c5e');
const HAIR = new Color('#2a1a11');
const LIPS = new Color('#a5584f');
const BROW = new Color('#2f1e14');
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };

/** Where the hair grows: above a hairline that sits high at the brow and low at the nape. */
const hairline = (x, z) => 0.935 - 0.14 * smooth(0.12, -0.02, z) - 0.03 * smooth(0.06, 0.1, Math.abs(x)) * smooth(0.0, 0.1, z);
const inHair = (x, y, z) => y > hairline(x, z) && !(Math.abs(x) > 0.075 && y < 0.9) && y < 1.01 && Math.abs(x) < 0.14 && z > -0.14 && z < 0.2;

/** Skin, shorts, lips and brows as vertex colours on the one body mesh. */
function paint(position) {
  const colors = new Float32Array(position.length);
  for (let i = 0; i < position.length; i += 3) {
    const x = position[i];
    const y = position[i + 1];
    const z = position[i + 2];
    const c = SKIN.clone().lerp(SKIN_SHADE, hash(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)) * 0.5);
    // Shorts: hips to mid thigh, never on the arms.
    if (y > 0.775 && y < 0.8 && z > 0.15 && Math.abs(x) < 0.04) c.lerp(LIPS, 0.45);
    if (y > 0.885 && y < 0.905 && z > 0.14 && Math.abs(x) > 0.015 && Math.abs(x) < 0.065) c.lerp(BROW, 0.55);
    if (inHair(x, y, z)) c.copy(HAIR);
    colors[i] = c.r; colors[i + 1] = c.g; colors[i + 2] = c.b;
  }
  return colors;
}

/** A shell over the scalp, pushed a little off the skin so it reads as hair rather than paint. */
function makeHair(position, index, normals) {
  const kept = [];
  for (let t = 0; t < index.length; t += 3) {
    const ok = [0, 1, 2].every((k) => {
      const v = index[t + k] * 3;
      return inHair(position[v], position[v + 1], position[v + 2]);
    });
    if (ok) kept.push(index[t], index[t + 1], index[t + 2]);
  }
  const out = new Float32Array(position.length);
  const colors = new Float32Array(position.length);
  for (let i = 0; i < position.length; i += 3) {
    const lift = 0.012 + smooth(0.95, 1.0, position[i + 1]) * 0.016 + hash(Math.round(position[i] * 60), Math.round(position[i + 1] * 60), 1) * 0.004;
    out[i] = position[i] + normals[i] * lift;
    out[i + 1] = position[i + 1] + normals[i + 1] * lift;
    out[i + 2] = position[i + 2] + normals[i + 2] * lift;
    const shade = 0.7 + hash(Math.round(position[i] * 140), Math.round(position[i + 1] * 140), 3) * 0.6;
    colors[i] = HAIR.r * shade; colors[i + 1] = HAIR.g * shade; colors[i + 2] = HAIR.b * shade;
  }
  const geometry = makeGeometry(out, new Uint16Array(kept));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return geometry;
}

/**
 * Shared GLSL for both body layers. `bulge` is the athletic physique (pecs, shoulders, arms, abs, back, glutes,
 * quads, calves) as smooth swellings along the surface normal; `growth` is how far the muscle layer has
 * spread over this point (it starts at the core and travels outward, broken up by noise so the front is organic).
 */
const shared = /* glsl */`
  uniform float uMuscle;
  uniform float uBreath;
  float swell(vec3 p, vec3 c, vec3 r, float s) { vec3 d = (p - c) / r; return s * exp(-dot(d, d) * 1.6); }
  float bulge(vec3 q) {
    vec3 p = vec3(abs(q.x), q.y, q.z);
    float b = 0.0;
    b += swell(p, vec3(0.085, 0.5, 0.1), vec3(0.1, 0.065, 0.06), 0.034);   // pectorals
    b += swell(p, vec3(0.22, 0.57, 0.0), vec3(0.075, 0.08, 0.09), 0.03);    // deltoids
    b += swell(p, vec3(0.3, 0.45, 0.05), vec3(0.09, 0.07, 0.09), 0.026);   // upper arm
    b += swell(p, vec3(0.46, 0.27, 0.2), vec3(0.08, 0.07, 0.08), 0.018);   // forearm
    b += swell(p, vec3(0.0, 0.3, 0.105), vec3(0.075, 0.2, 0.05), 0.02) * (0.82 + 0.18 * cos(q.y * 46.0)); // abdominals
    b += swell(p, vec3(0.1, 0.52, -0.09), vec3(0.17, 0.13, 0.06), 0.024);  // lats and back
    b += swell(p, vec3(0.07, 0.69, -0.03), vec3(0.08, 0.04, 0.06), 0.02);  // trapezius
    b += swell(p, vec3(0.075, -0.1, -0.075), vec3(0.085, 0.085, 0.07), 0.03); // glutes
    b += swell(p, vec3(0.105, -0.4, 0.06), vec3(0.075, 0.22, 0.075), 0.03);  // quadriceps
    b += swell(p, vec3(0.1, -0.4, -0.05), vec3(0.07, 0.2, 0.06), 0.02);     // hamstrings
    b += swell(p, vec3(0.1, -0.78, -0.035), vec3(0.055, 0.14, 0.055), 0.024); // calves
    return b;
  }
  float growth(vec3 p) {
    float n = sin(p.x * 17.0 + p.y * 13.0) * sin(p.y * 19.0 + p.z * 11.0) * 0.5 + 0.5;
    float d = length(vec2(p.x * 0.9, (p.y - 0.25) * 0.55)) + n * 0.22;
    return clamp((uMuscle * 2.2 - d * 1.6) / 0.4, 0.0, 1.0);
  }
  float surface(vec3 p) {
    float chest = smoothstep(0.1, 0.35, p.y) * (1.0 - smoothstep(0.5, 0.62, p.y)) * step(0.0, p.z);
    return bulge(p) * 1.3 * growth(p) + uBreath * 0.006 * chest;
  }
`;

/** The body: skin with a muscle layer underneath it that grows in, and an extra term for the active region's light. */
function makeSkin(glow, uniforms) {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0, envMapIntensity: 0.9, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uGlow: { value: glow } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
varying vec3 vObj;
varying float vGrow;
varying float vBulge;
${shared}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vObj = position;
        vGrow = growth(position);
        vBulge = bulge(position);
        transformed += normal * surface(position);`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uGlow;
        uniform float uSkin;
        varying vec3 vObj;
        varying float vGrow;
        varying float vBulge;
        float region(vec3 c, vec3 r) { return 1.0 - smoothstep(0.3, 1.0, length((vObj - c) / r)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vGrow < 0.02) discard;
        // Muscle layer: cool blue-white tissue with fibres running along the limbs and torso, never flesh-coloured.
        float fibre = abs(sin((vObj.y * 0.9 + vObj.x * 0.55) * 170.0 + sin(vObj.z * 45.0 + vObj.x * 20.0) * 3.0));
        vec3 muscle = mix(vec3(0.2, 0.4, 0.92), vec3(0.8, 0.9, 1.0), clamp(pow(fibre, 3.0) * 0.6 + vBulge * 10.0, 0.0, 1.0));
        float pore = fract(sin(dot(floor(vObj * 420.0), vec3(12.9, 78.2, 37.7))) * 43758.5);
        float trunks = smoothstep(-0.405, -0.399, vObj.y) * (1.0 - smoothstep(0.034, 0.04, vObj.y)) * (1.0 - smoothstep(0.28, 0.3, abs(vObj.x)));
        vec3 skinTone = diffuseColor.rgb * (0.92 + vBulge * 2.2) * (0.96 + 0.08 * pore);
        skinTone = mix(skinTone, vec3(0.02, 0.035, 0.11) * (0.9 + 0.2 * pore), trunks);
        diffuseColor.rgb = mix(muscle, skinTone, uSkin);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.9, smoothstep(-0.405, -0.399, vObj.y) * (1.0 - smoothstep(0.034, 0.04, vObj.y)) * (1.0 - smoothstep(0.28, 0.3, abs(vObj.x))));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float graze = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
        totalEmissiveRadiance += vec3(0.42, 0.1, 0.06) * graze * 0.35 * uSkin; // warm light scattering at the edges
        float front = smoothstep(0.0, 0.08, vGrow) * (1.0 - smoothstep(0.08, 0.4, vGrow));
        totalEmissiveRadiance += (vec3(0.3, 0.58, 1.0) * front * 1.3 + vec3(0.12, 0.3, 0.85) * 0.5) * (1.0 - uSkin);
        float rb = region(vec3(0.0, 0.92, -0.02), vec3(0.14, 0.11, 0.14));
        float rh = region(vec3(0.04, 0.47, 0.08), vec3(0.2, 0.16, 0.2));
        float rg = region(vec3(0.0, 0.2, 0.08), vec3(0.22, 0.17, 0.22));
        float rl = 1.0 - smoothstep(-0.12, 0.05, vObj.y);
        totalEmissiveRadiance += vec3(0.38, 0.5, 1.0) * rb * uGlow.x * 0.55
          + vec3(0.3, 0.6, 1.0) * rh * uGlow.y * 0.5
          + vec3(0.36, 0.55, 1.0) * rg * uGlow.z * 0.5
          + vec3(0.4, 0.7, 1.0) * rl * uGlow.w * 0.4;`);
  };
  return material;
}

/** The first stage: the same body as a scanned wireframe with a pulse of light travelling along it. */
function makeWire(uniforms) {
  return new ShaderMaterial({
    uniforms: { ...uniforms, uTime: { value: 0 }, uWire: { value: 0 } },
    vertexShader: /* glsl */`
      varying vec3 vObj;
      varying float vGrow;
      ${shared}
      void main() {
        vObj = position;
        vGrow = growth(position);
        vec3 p = position + normal * (surface(position) + 0.002);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform float uTime;
      uniform float uWire;
      uniform float uSkin;
      varying vec3 vObj;
      varying float vGrow;
      void main() {
        float line = mix(-1.1, 1.1, uWire);
        float shown = 1.0 - smoothstep(line - 0.07, line, vObj.y); // drawn upward from the feet
        float flow = pow(0.5 + 0.5 * sin(vObj.y * 7.0 - uTime * 1.3 + vObj.x * 3.0), 3.0);
        float edge = smoothstep(line - 0.12, line - 0.02, vObj.y) * (1.0 - smoothstep(line - 0.02, line, vObj.y));
        float a = shown * (0.2 + 0.5 * flow + edge * 0.8) * (1.0 - uSkin) * (1.0 - 0.8 * vGrow);
        gl_FragColor = vec4(mix(vec3(0.3, 0.62, 1.0), vec3(0.92, 0.97, 1.0), flow + edge), a);
        #include <colorspace_fragment>
      }
    `,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

/** Eyes: a white ball with a dark iris, set into the sockets. */
function Eyes() {
  return [-1, 1].map((side) => (
    <group key={side} position={[side * 0.036, 0.884, 0.14]}>
      <mesh scale={[1, 0.82, 1]}><sphereGeometry args={[0.0125, 24, 16]} /><meshStandardMaterial color="#f4f1ee" roughness={0.25} /></mesh>
      <mesh position={[0, 0, 0.0095]}><sphereGeometry args={[0.0068, 20, 14]} /><meshStandardMaterial color="#3a2a1c" roughness={0.15} /></mesh>
      <mesh position={[0, 0, 0.0128]}><sphereGeometry args={[0.0032, 12, 10]} /><meshBasicMaterial color="#05060a" /></mesh>
    </group>
  ));
}

/**
 * The stand-in body (CC0 MakeHuman mesh) in three stages driven by scroll through `state`:
 * { presence 0..1, wire, muscle, skin: each 0..1, levels: [brain, heart, digestive, activity] }.
 * wire: a scan mesh draws up the body; muscle: the muscle layer grows over it from the core outward;
 * skin: the finished body (skin, hair, shorts) takes over. Reverse scrolling plays it backwards.
 * Replaced by a supplied layered humanoid when public/models/humanoid.glb exists (see Humanoid.jsx).
 */
export default function Twin({ state }) {
  const model = useModel('human');
  const { body, hair } = useMemo(() => {
    const geometry = makeGeometry(model.parts.position, model.parts.index);
    geometry.setAttribute('color', new BufferAttribute(paint(model.parts.position), 3));
    return { body: geometry, hair: makeHair(model.parts.position, model.parts.index, geometry.attributes.normal.array) };
  }, [model]);

  const glow = useMemo(() => new Vector4(), []);
  const uniforms = useMemo(() => ({ uMuscle: { value: 0 }, uSkin: { value: 0 }, uBreath: { value: 0 } }), []);
  const skin = useMemo(() => makeSkin(glow, uniforms), [glow, uniforms]);
  const wire = useMemo(() => makeWire(uniforms), [uniforms]);
  const hairMaterial = useMemo(() => new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, transparent: false }), []);

  useEffect(() => () => { body.dispose(); hair.dispose(); skin.dispose(); wire.dispose(); hairMaterial.dispose(); }, [body, hair, skin, wire, hairMaterial]);

  useFrame(({ clock }) => {
    const { presence, levels, wire: w, muscle, skin: s } = state.current;
    glow.set(levels[0], levels[1], levels[2], levels[3]);
    uniforms.uMuscle.value = muscle;
    uniforms.uSkin.value = s;
    uniforms.uBreath.value = Math.sin(clock.elapsedTime * 1.3);
    wire.uniforms.uTime.value = clock.elapsedTime;
    wire.uniforms.uWire.value = w;
    const fade = presence < 0.999;
    [[skin, fade], [hairMaterial, fade || s < 0.999]].forEach(([m, on]) => { if (m.transparent !== on) { m.transparent = on; m.needsUpdate = true; } });
    skin.opacity = presence;
    hairMaterial.opacity = s * presence;
    hairMaterial.visible = s > 0.01;
  });

  return (
    <group>
      <mesh geometry={body} material={skin} />
      <mesh geometry={body} material={wire} renderOrder={3} />
      <mesh geometry={hair} material={hairMaterial} renderOrder={2} />
      <Eyes />
      <RegionGlows state={state} />
    </group>
  );
}