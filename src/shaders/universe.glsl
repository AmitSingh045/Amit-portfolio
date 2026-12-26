// What the four universes share. Each prints the same moving picture of the
// city, uScene, in its own way: vec3 universe(vec2 p), p in CSS pixels from the
// top left.
uniform sampler2D uScene;
uniform vec2 uView;
uniform float uTime;
uniform vec4 uBoard; // middle and size of the billboard
uniform float uTear; // 0 closed, 1 all of the screen
uniform float uCorners; // 1 when threads pull the paper open
uniform vec3 uSignal; // from the demo
uniform vec3 uPointer; // place, and its strength
uniform vec3 uRing; // place of the last click or finished step, and its age
uniform float uScroll;
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uMist;
uniform vec3 uBlood;
uniform vec3 uFlare;
uniform vec3 uVolt;

varying vec2 vScreen;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Soft noise from -1 to 1. Short on purpose: long shaders are slow to build.
float blur(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 n = vec2(0.0, 1.0);
  float low = mix(hash(i), hash(i + n.yx), f.x);
  float high = mix(hash(i + n.xy), hash(i + n.yy), f.x);
  return mix(low, high, f.y) * 2.0 - 1.0;
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

float tone(vec2 p) {
  vec2 uv = vec2(p.x / uView.x, 1.0 - p.y / uView.y);
  return luma(texture2D(uScene, clamp(uv, 0.002, 0.998)).rgb);
}

// The same, out of focus over r pixels.
float softTone(vec2 p, float r) {
  float sum = tone(p) * 2.0;
  sum += tone(p + vec2(r, r * 0.4)) + tone(p + vec2(-r * 0.4, r));
  sum += tone(p - vec2(r, r * 0.4)) + tone(p - vec2(-r * 0.4, r));
  return sum / 6.0;
}

float stroke(float distance, float width) {
  float soft = max(fwidth(distance), 0.001) * 0.8;
  return 1.0 - smoothstep(width * 0.5 - soft, width * 0.5 + soft, abs(distance));
}

// A ring that runs out from the last click.
float ripple(vec2 p) {
  float gap = uRing.z * 900.0 - distance(p, uRing.xy);
  return exp(-gap * gap * 0.0004) * exp(-uRing.z * 2.0) * step(0.0, uRing.z);
}
