import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { getMotionCapability, useMotionReduced } from './motionSystem.js';
import { markHeroVisualReady } from './heroReady.js';

const VERTEX = `attribute vec2 a_position; void main(){ gl_Position=vec4(a_position,0.0,1.0); }`;
const FRAGMENT = `
precision mediump float;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_flow;
uniform float u_orb;
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;
  vec2 p=uv-0.5; p.x*=u_resolution.x/u_resolution.y;
  float t=u_time*0.22*(0.7+u_flow*0.8);
  float wave=sin(p.x*5.0+t)+cos(p.y*6.0-t*0.8)+sin((p.x+p.y)*4.0-t*0.5);
  float pointerGlow=exp(-distance(uv,u_pointer)*6.0);
  float fluid=smoothstep(-1.7,1.6,wave+pointerGlow*0.7);
  float rim=smoothstep(0.4,0.02,length(p)-0.05*sin(t*1.8+wave*0.25));
  vec3 deep=vec3(12.0,23.0,87.0)/255.0;
  vec3 blue=vec3(20.0,36.0,138.0)/255.0;
  vec3 signal=vec3(27.0,152.0,224.0)/255.0;
  vec3 color=mix(deep,blue,fluid);
  color=mix(color,signal,smoothstep(0.55,0.98,fluid+pointerGlow*0.14)*0.52);
  float alpha=mix(0.7,0.96,fluid);
  if(u_orb>0.5){ alpha*=rim; color=mix(color,vec3(232.0,241.0,242.0)/255.0,0.08); }
  gl_FragColor=vec4(color,alpha);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'Unable to compile the signal fluid shader.');
  }
  return shader;
}

export default function SignalFluidCanvas({ orb = false, flow = 0.5, className = '' }) {
  const canvasRef = useRef(null);
  const flowRef = useRef(flow);
  const reducedMotion = useMotionReduced();
  useEffect(() => { flowRef.current = flow; }, [flow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const capability = getMotionCapability();
    if (reducedMotion || capability.saveData || capability.lowPower) {
      canvas.classList.add('is-static');
      if (orb) markHeroVisualReady('static');
      return undefined;
    }

    let gl;
    let program;
    let buffer;
    let uResolution;
    let uPointer;
    let uTime;
    let uFlow;
    let uOrb;
    let observer;
    let visible = false;
    let lost = false;
    let resolutionScale = 1;
    let frameSamples = 0;
    let averageFrame = 16.7;
    let lastSize = '';
    const pointer = { x: 0.5, y: 0.5 };

    const resize = () => {
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * resolutionScale;
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      const key = `${width}x${height}`;
      if (key === lastSize) return;
      lastSize = key;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
    };

    const initialize = () => {
      try {
        gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
        if (!gl) throw new Error('WebGL unavailable');
        const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
        const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
        program = gl.createProgram();
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Unable to link shader');
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
        gl.useProgram(program);
        const location = gl.getAttribLocation(program, 'a_position');
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
        uResolution = gl.getUniformLocation(program, 'u_resolution');
        uPointer = gl.getUniformLocation(program, 'u_pointer');
        uTime = gl.getUniformLocation(program, 'u_time');
        uFlow = gl.getUniformLocation(program, 'u_flow');
        uOrb = gl.getUniformLocation(program, 'u_orb');
        gl.uniform1f(uOrb, orb ? 1 : 0);
        resize();
        canvas.classList.remove('is-static', 'is-lost');
      } catch {
        canvas.classList.add('is-static');
        if (orb) markHeroVisualReady('static');
      }
    };

    const render = (time, delta) => {
      if (!gl || lost || !visible || document.hidden) return;
      frameSamples += 1;
      averageFrame += ((delta || 16.7) - averageFrame) / Math.min(frameSamples, 30);
      if (frameSamples === 30 && averageFrame > 20 && resolutionScale === 1) {
        resolutionScale = 0.75;
        lastSize = '';
        resize();
      }
      resize();
      gl.uniform1f(uTime, time);
      gl.uniform1f(uFlow, flowRef.current);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (orb) markHeroVisualReady('webgl');
    };
    const updatePointer = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) / Math.max(1, bounds.width);
      pointer.y = 1 - ((event.clientY - bounds.top) / Math.max(1, bounds.height));
    };
    const onVisibility = () => { if (!document.hidden) resize(); };
    const onLost = (event) => { event.preventDefault(); lost = true; canvas.classList.add('is-lost'); };
    const onRestored = () => { lost = false; initialize(); };
    const context = gsap.context(() => {
      initialize();
      observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      observer.observe(canvas);
      gsap.ticker.add(render);
      window.addEventListener('resize', resize, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      canvas.addEventListener('pointermove', updatePointer, { passive: true });
      canvas.addEventListener('webglcontextlost', onLost);
      canvas.addEventListener('webglcontextrestored', onRestored);
    });

    return () => {
      gsap.ticker.remove(render);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointermove', updatePointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (gl) {
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
      context.revert();
    };
  }, [orb, reducedMotion]);

  return <canvas ref={canvasRef} className={`signal-fluid-canvas ${className}`} aria-hidden="true" />;
}
