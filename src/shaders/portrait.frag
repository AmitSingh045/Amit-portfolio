uniform sampler2D uImage;
uniform vec2 uSize;
uniform vec2 uCover; // crops the picture to the plate without stretching it
uniform vec2 uDent;
uniform float uCell; // distance between dots
uniform float uTouch;
uniform float uArrive; // 0 in the dark, 1 printed
uniform float uPhoto; // 1 for a photo, 0 for the drawn plate
uniform vec3 uNight;
uniform vec3 uSteel;
uniform vec3 uSilk;
uniform vec3 uFlare;
uniform vec3 uVolt;

varying vec2 vUv;
varying vec3 vFace;
varying vec3 vNormal;

float shade(vec2 uv) {
  return dot(texture2D(uImage, uv).rgb, vec3(0.299, 0.587, 0.114));
}

void main() {
  if (vFace.z < 0.5) {
    // The cut edge of the plate, and its plain back.
    float light = 0.35 + 0.65 * max(0.0, normalize(vNormal).y);
    gl_FragColor = vec4(mix(uSteel, uSilk, vFace.z < -0.5 ? 0.04 : light * 0.6), uArrive);
    return;
  }

  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  vec2 place = vUv * uSize;

  // Ink dots on a slanted screen, as large as the picture is bright.
  mat2 slant = mat2(0.9063, 0.4226, -0.4226, 0.9063);
  vec2 grid = slant * place / uCell;
  vec2 middle = (floor(grid) + 0.5) * uCell * slant;
  float tone = shade((middle / uSize - 0.5) * uCover + 0.5);
  tone = smoothstep(0.03, 1.0, tone) * 0.86;
  float r = length(fract(grid) - 0.5);
  float size = sqrt(tone) * 0.68 * uArrive;
  float soft = fwidth(grid.x) * 0.9;
  float ink = 1.0 - smoothstep(size - soft, size + soft, r);
  vec3 print = mix(uSteel * 0.7, uSilk, ink);
  // A face needs its half tones: under the dots of a photo lies the photo.
  float still = smoothstep(0.02, 0.95, shade(uv)) * uArrive;
  print = mix(print, mix(uNight, uSilk, still), 0.62 * uPhoto);

  // A thin red light along the edges that turn away from the lamp.
  float gap = 0.003;
  float slope = shade(uv - vec2(gap, 0.0)) - shade(uv + vec2(gap, 0.0));
  print = mix(print, uFlare, smoothstep(0.42, 0.6, slope) * 0.85);

  // Close to the cursor the ink gives way to the picture itself.
  float circle = smoothstep(112.0, 62.0, distance(place, uDent * uSize)) * uTouch;
  vec3 plain = mix(mix(uNight, uVolt, shade(uv)), texture2D(uImage, uv).rgb, uPhoto);
  vec3 color = mix(print, plain, circle);

  float gleam = pow(max(0.0, dot(normalize(vNormal), normalize(vec3(-0.35, 0.45, 0.8)))), 24.0);
  color += uSilk * gleam * 0.07;
  gl_FragColor = vec4(color, uArrive);
}
