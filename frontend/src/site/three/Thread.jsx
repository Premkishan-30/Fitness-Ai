import { forwardRef, useEffect, useMemo } from 'react';
import { BufferAttribute, BufferGeometry, Color, DoubleSide, ShaderMaterial, Vector3 } from 'three';

const SEGMENTS = 40;

/** A flat ribbon of 82 vertices. The curve itself is evaluated on the GPU from three points. */
function ribbon() {
  const g = new BufferGeometry();
  const count = (SEGMENTS + 1) * 2;
  const along = new Float32Array(count);
  const side = new Float32Array(count);
  const index = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    along[i * 2] = along[i * 2 + 1] = i / SEGMENTS;
    side[i * 2] = -1;
    side[i * 2 + 1] = 1;
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aT', new BufferAttribute(along, 1));
  g.setAttribute('aSide', new BufferAttribute(side, 1));
  g.setIndex(index);
  return g;
}

const vertex = /* glsl */`
  uniform vec3 uFrom;
  uniform vec3 uCtrl;
  uniform vec3 uTo;
  uniform float uWidth;
  attribute float aT;
  attribute float aSide;
  varying float vT;
  varying float vSide;
  void main() {
    float t = aT;
    float u = 1.0 - t;
    vec3 p = u * u * uFrom + 2.0 * u * t * uCtrl + t * t * uTo;
    vec3 d = 2.0 * u * (uCtrl - uFrom) + 2.0 * t * (uTo - uCtrl);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 dv = mat3(modelViewMatrix) * d;
    vec2 n = normalize(vec2(-dv.y, dv.x) + 1e-5);
    mv.xy += n * aSide * uWidth * length(modelViewMatrix[0].xyz);
    vT = t;
    vSide = aSide;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */`
  uniform float uTime;
  uniform float uOpacity;
  uniform float uDraw;
  uniform vec3 uColor;
  varying float vT;
  varying float vSide;
  void main() {
    if (vT > uDraw) discard;
    float edge = 1.0 - smoothstep(0.4, 1.0, abs(vSide));
    float pulse = pow(0.5 + 0.5 * cos((vT * 2.0 - uTime * 0.5) * 6.2831), 8.0);
    vec3 colour = mix(uColor, vec3(1.0), pulse * 0.6 + (1.0 - abs(vSide)) * 0.2);
    // Solid from end to end: no fade where it meets the phone or the signal.
    gl_FragColor = vec4(colour, edge * uOpacity * (0.82 + pulse * 0.18));
    #include <colorspace_fragment>
  }
`;

/**
 * One connector curve: a quadratic from `uFrom` through `uCtrl` to `uTo`, in the parent's space.
 * Drive it with setThread(). It is a single small draw call with no per-frame geometry work.
 */
const Thread = forwardRef(function Thread({ color = '#8fa6ff', width = 0.012, depthTest = true, renderOrder = 4 }, ref) {
  const geometry = useMemo(ribbon, []);
  const material = useMemo(() => new ShaderMaterial({
    uniforms: {
      uFrom: { value: new Vector3() },
      uCtrl: { value: new Vector3() },
      uTo: { value: new Vector3() },
      uWidth: { value: width },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uDraw: { value: 0 },
      uColor: { value: new Color(color) },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    depthTest,
    side: DoubleSide,
  }), [color, width, depthTest]);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  return <mesh ref={ref} geometry={geometry} material={material} frustumCulled={false} renderOrder={renderOrder} visible={false} />;
});

export default Thread;
