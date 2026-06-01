// ─── Star / Starfield ─────────────────────────────────────────────────────────
export const starVert = /* glsl */`
  attribute float aSize;
  attribute float aBright;
  attribute vec3  aColor;
  uniform   float uTime;
  uniform   float uPR;
  varying   float vBright;
  varying   vec3  vColor;

  void main() {
    vBright = aBright;
    vColor  = aColor;
    float twinkle = sin(uTime * 2.8 + position.x * 91.7 + position.y * 47.3) * 0.25 + 0.75;
    vec4 mvp = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPR * twinkle * (280.0 / -mvp.z), 0.3, 7.0);
    gl_Position  = projectionMatrix * mvp;
  }
`
export const starFrag = /* glsl */`
  varying float vBright;
  varying vec3  vColor;

  void main() {
    vec2  uv = gl_PointCoord - 0.5;
    float d  = length(uv);
    if (d > 0.5) discard;
    float a  = pow(1.0 - d * 2.0, 1.8) * vBright;
    // Corona glow
    float glow = exp(-d * 8.0) * 0.4;
    gl_FragColor = vec4(vColor * (vBright + glow), a);
  }
`

// ─── Nebula Cloud ─────────────────────────────────────────────────────────────
export const nebulaVert = /* glsl */`
  attribute float aSize;
  attribute vec3  aColor;
  attribute float aAlpha;
  attribute float aPhase;
  uniform   float uTime;
  varying   vec3  vColor;
  varying   float vAlpha;

  // Simplex-ish noise for drift
  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    vec3 pos = position;
    float wave = sin(uTime * 0.4 + aPhase) * 2.5
               + cos(uTime * 0.25 + position.x * 0.04) * 1.5;
    pos.y += wave;
    pos.x += sin(uTime * 0.3 + aPhase * 0.7) * 1.2;
    vec4 mvp = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * (380.0 / -mvp.z), 0.5, 80.0);
    gl_Position  = projectionMatrix * mvp;
  }
`
export const nebulaFrag = /* glsl */`
  varying vec3  vColor;
  varying float vAlpha;

  void main() {
    vec2  uv = gl_PointCoord - 0.5;
    float d  = length(uv);
    if (d > 0.5) discard;
    float a  = pow(1.0 - d * 2.0, 0.7) * vAlpha;
    gl_FragColor = vec4(vColor, a);
  }
`

// ─── Floating Dust ────────────────────────────────────────────────────────────
export const dustVert = /* glsl */`
  attribute float aSize;
  attribute float aSpeed;
  attribute vec3  aColor;
  attribute float aPhase;
  uniform   float uTime;
  varying   vec3  vColor;
  varying   float vOpacity;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    float t  = uTime * aSpeed + aPhase;
    pos.x += sin(t * 0.9 + position.z * 0.05) * 3.5;
    pos.y += cos(t * 0.7 + position.x * 0.04) * 2.5;
    pos.z += sin(t * 0.5 + position.y * 0.03) * 2.0;
    vOpacity = sin(t * 1.8) * 0.35 + 0.65;
    vec4 mvp = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aSize * (180.0 / -mvp.z), 0.3, 9.0);
    gl_Position  = projectionMatrix * mvp;
  }
`
export const dustFrag = /* glsl */`
  varying vec3  vColor;
  varying float vOpacity;

  void main() {
    vec2  uv = gl_PointCoord - 0.5;
    float d  = length(uv);
    if (d > 0.5) discard;
    float a  = (1.0 - d * 2.0) * vOpacity * 0.55;
    gl_FragColor = vec4(vColor, a);
  }
`

// ─── Portal Warp ──────────────────────────────────────────────────────────────
export const portalVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const portalFrag = /* glsl */`
  uniform float uTime;
  uniform float uProgress;
  uniform vec3  uColor;
  varying vec2  vUv;

  float circle(vec2 uv, float r, float soft) {
    return smoothstep(r + soft, r - soft, length(uv - 0.5));
  }

  void main() {
    float t  = uProgress;
    float r  = t * 1.4;
    float ring = circle(vUv, r, 0.02) - circle(vUv, r - 0.06, 0.02);
    float core = circle(vUv, r * 0.5, 0.1) * (1.0 - t);
    float swirl = sin(atan(vUv.y - 0.5, vUv.x - 0.5) * 8.0 + uTime * 12.0) * 0.5 + 0.5;
    float alpha = (ring * swirl + core) * (1.0 - t * 0.7);
    gl_FragColor = vec4(uColor * (1.5 + swirl * 0.5), alpha * 0.9);
  }
`

// ─── Hex Grid (PLC/Cyber) ─────────────────────────────────────────────────────
export const hexVert = /* glsl */`
  attribute float aPhase;
  uniform   float uTime;
  varying   float vPulse;
  varying   vec2  vUv;

  void main() {
    vUv = uv;
    float pulse = sin(uTime * 1.2 + aPhase) * 0.5 + 0.5;
    vPulse = pulse;
    vec3 pos = position;
    pos.z += sin(uTime * 0.6 + aPhase) * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`
export const hexFrag = /* glsl */`
  uniform vec3  uColor;
  varying float vPulse;
  varying vec2  vUv;

  void main() {
    // Hex outline from UV
    vec2  uv = vUv - 0.5;
    float edge = max(abs(uv.x) * 1.15 + abs(uv.y), abs(uv.y) * 1.5) - 0.42;
    float alpha = (1.0 - smoothstep(0.0, 0.04, abs(edge))) * vPulse * 0.6;
    gl_FragColor = vec4(uColor, alpha);
  }
`

// ─── Energy Vortex (VFD) ──────────────────────────────────────────────────────
export const vortexVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const vortexFrag = /* glsl */`
  uniform float uTime;
  uniform vec3  uColor;
  uniform vec3  uColor2;
  varying vec2  vUv;

  float noise(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2  uv  = vUv - 0.5;
    float ang = atan(uv.y, uv.x);
    float r   = length(uv);
    float swirl = sin(ang * 5.0 - uTime * 3.0 + r * 8.0) * 0.5 + 0.5;
    float ring  = smoothstep(0.45, 0.4, r) * smoothstep(0.0, 0.05, r);
    float a     = swirl * ring * (0.6 + sin(uTime * 2.0 + ang * 3.0) * 0.3);
    vec3  col   = mix(uColor2, uColor, swirl);
    gl_FragColor = vec4(col * 1.4, a * 0.8);
  }
`

// ─── Radar Pulse (Sensors) ────────────────────────────────────────────────────
export const radarVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const radarFrag = /* glsl */`
  uniform float uTime;
  uniform float uPhase;
  uniform vec3  uColor;
  varying vec2  vUv;

  void main() {
    vec2  uv = vUv - 0.5;
    float r  = length(uv);
    float t  = fract(uTime * 0.25 + uPhase);
    float wave = smoothstep(t, t - 0.03, r) * smoothstep(t - 0.06, t, r);
    float sweep = max(0.0, sin(atan(uv.y, uv.x) - uTime * 1.8) * 0.5 + 0.3);
    float a = (wave * 0.7 + sweep * 0.15) * smoothstep(0.5, 0.45, r);
    gl_FragColor = vec4(uColor, a);
  }
`

// ─── Scan Line (Diagnostic) ───────────────────────────────────────────────────
export const scanVert = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
export const scanFrag = /* glsl */`
  uniform float uTime;
  uniform vec3  uColor;
  varying vec2  vUv;

  void main() {
    float scanY = fract(uTime * 0.18);
    float line  = smoothstep(0.015, 0.0, abs(vUv.y - scanY));
    float grid  = step(0.98, sin(vUv.x * 40.0)) * 0.15
                + step(0.98, sin(vUv.y * 40.0)) * 0.15;
    float pulse = sin(vUv.x * 80.0 + uTime * 6.0) * 0.5 + 0.5;
    float a     = line * (0.6 + pulse * 0.3) + grid * 0.3;
    gl_FragColor = vec4(uColor, a * 0.85);
  }
`

// ─── Knowledge Constellation ──────────────────────────────────────────────────
export const constellationFrag = /* glsl */`
  uniform float uTime;
  uniform vec3  uColor;
  varying vec2  vUv;

  void main() {
    float glow = sin(uTime * 1.5 + vUv.x * 6.28) * 0.3 + 0.7;
    gl_FragColor = vec4(uColor * glow, glow * 0.9);
  }
`
