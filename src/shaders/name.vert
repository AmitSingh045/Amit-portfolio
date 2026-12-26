uniform vec2 uResolution; // CSS pixels
uniform vec2 uScroll;
uniform vec2 uHub;
uniform float uTime;
uniform float uWeave;
uniform float uLoose; // how far a loose thread strays, in pixels

attribute vec4 aSegment; // from x, y, to x, y
attribute vec3 aPlace;   // how far along the loop each end is, and its delay

varying float vSide;
varying float vHead;
varying float vPull;
varying float vAlpha;

const float SPAN = 0.62;

float clock(float delay) {
  return clamp((uWeave - delay * (1.0 - SPAN)) / SPAN, 0.0, 1.0);
}

// A thread starts loose, out towards the web, and is pulled onto its letter.
vec2 settle(vec2 home, float along, float time) {
  float pull = smoothstep(0.12, 0.72, time);
  pull = 1.0 - pow(1.0 - pull, 2.4);
  float angle = along * 6.2831853;
  vec2 wave = vec2(
    sin(angle + aPlace.z * 21.0) + 0.6 * sin(angle * 3.0 + aPlace.z * 47.0 + uTime * 1.4),
    cos(angle * 2.0 + aPlace.z * 33.0) + 0.6 * sin(angle * 2.0 + aPlace.z * 13.0 - uTime * 1.1)
  );
  vec2 loose = home + wave * uLoose + (uHub - home) * 0.2;
  // It rings once when it comes tight.
  float ring = sin(time * 44.0 + angle * 5.0) * exp(-max(0.0, time - 0.6) * 15.0) * smoothstep(0.5, 0.66, time);
  return mix(loose, home, pull) + ring * 2.2;
}

void main() {
  float time = clock(aPlace.z);
  vec2 from = settle(aSegment.xy, aPlace.x, time);
  vec2 to = settle(aSegment.zw, aPlace.y, time);
  vec2 along = normalize(to - from + vec2(1e-5));
  vec2 at = mix(from, to, position.x);
  at += along * (position.x - 0.5) * 0.6;
  at += vec2(-along.y, along.x) * position.y * 2.0;

  float place = mix(aPlace.x, aPlace.y, position.x);
  float spun = smoothstep(0.0, 0.5, time) * 1.04;
  vHead = spun - place;
  vSide = position.y * 2.0;
  vPull = smoothstep(0.3, 0.62, time) * (1.0 - smoothstep(0.7, 0.95, time));
  vAlpha = 1.0 - smoothstep(0.93, 1.0, uWeave);

  vec2 clip = (at - uScroll) / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}
