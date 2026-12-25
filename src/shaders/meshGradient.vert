uniform float uTime;
uniform vec2 uMouse;
uniform float uScrollProgress;

varying vec2 vUv;
varying float vElevation;
varying float vCursorInfluence;

// 2D hash & smooth noise for subtle organic vertex surface ripple
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
  vUv = uv;
  vec3 pos = position;

  // Ambient fluid displacement driven by time & scroll phase
  float waveA = sin(pos.x * 1.35 + uTime * 0.42 + uScrollProgress * 2.6);
  float waveB = cos(pos.y * 1.65 - uTime * 0.34 + uScrollProgress * 1.9);
  float organic = valueNoise(uv * 3.5 + vec2(uTime * 0.12, uScrollProgress * 0.8));

  // Cursor radial field in normalized [0..1] UV space
  float distToMouse = distance(uv, uMouse);
  float cursorField = exp(-distToMouse * 4.5);

  float elevation = (waveA * 0.06 + waveB * 0.06 + (organic - 0.5) * 0.14) + cursorField * 0.24;
  pos.z += elevation;

  vElevation = elevation;
  vCursorInfluence = cursorField;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
