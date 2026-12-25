precision highp float;

uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform float uScrollProgress;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;

varying vec2 vUv;
varying float vElevation;
varying float vCursorInfluence;

// ---------------------------------------------------------------------------
// 3D Simplex Noise (Ashima / Stefan Gustavson)
// ---------------------------------------------------------------------------
vec4 permute(vec4 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

vec4 taylorInvSqrt(vec4 r) {
  return 1.79284291400159 - 0.85373472095314 * r;
}

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod(i, 289.0);
  vec4 p = permute(
    permute(
      permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// 3-Octave Fractal Brownian Motion for domain warping
float fbm(vec3 p) {
  float value = 0.0;
  float amplitude = 0.52;
  float frequency = 1.0;
  for (int i = 0; i < 3; i++) {
    value += amplitude * snoise(p * frequency);
    frequency *= 2.02;
    amplitude *= 0.48;
  }
  return value;
}

// Subtle screen-space dither to prevent 8-bit dark gradient banding
float interleavedGradientNoise(vec2 fragCoord) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy)));
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 st = vUv;
  vec2 centered = (st - 0.5) * vec2(aspect, 1.0);
  vec2 mouseCentered = (uMouse - 0.5) * vec2(aspect, 1.0);

  // Real-time cursor distortion vector field
  vec2 toMouse = centered - mouseCentered;
  float mouseDist = length(toMouse);
  float mousePull = exp(-mouseDist * 2.6);
  vec2 warpedPos = centered - normalize(toMouse + vec2(0.0001)) * mousePull * 0.22;

  // Scroll-coupled drift & slow fluid time evolution
  float t = uTime * 0.14;
  float scrollPhase = uScrollProgress * 1.85;

  // Domain-warped 3D simplex fields
  vec3 q = vec3(warpedPos * 1.15, t + scrollPhase * 0.45);
  float warpA = fbm(q);
  float warpB = fbm(vec3(warpedPos * 1.45 + vec2(warpA * 0.72, -warpA * 0.54), t * 1.2 + 3.1));
  float ridge = fbm(vec3(warpedPos * 1.8 + vec2(warpB * 0.65), t * 0.85 - scrollPhase * 0.35));

  // Normalize blend weights cleanly
  float n1 = smoothstep(-0.55, 0.68, warpA);
  float n2 = smoothstep(-0.42, 0.74, warpB);
  float n3 = smoothstep(0.15, 0.88, ridge + mousePull * 0.35);

  // Base Deep Obsidian (#050507)
  vec3 obsidian = vec3(0.0196, 0.0196, 0.0275);

  // Layered fluid mesh gradient synthesis
  vec3 mesh = obsidian;
  mesh = mix(mesh, uColor1 * 0.75, n1 * 0.52);
  mesh = mix(mesh, uColor2 * 0.85, n2 * 0.42);
  mesh += uColor3 * pow(n3, 2.2) * 0.42;

  // Interactive cursor luminous caustic bloom + subtle chromatic rim
  float cursorGlow = exp(-mouseDist * 3.8);
  mesh += uColor2 * cursorGlow * 0.22;
  mesh += uColor3 * exp(-abs(mouseDist - 0.16) * 18.0) * 0.09;

  // Subtle ribbon contour lines inspired by NodeToy shader graphs
  float contour = abs(fract((warpB + vElevation * 1.4) * 5.0) - 0.5);
  float contourLine = 1.0 - smoothstep(0.0, 0.045, contour);
  mesh += mix(uColor2, uColor3, 0.5) * contourLine * (0.045 + vCursorInfluence * 0.08);

  // Edge vignette to keep peripheral chrome grounded in obsidian
  float vignette = smoothstep(1.38, 0.24, length(centered * vec2(0.75, 0.92)));
  vec3 finalColor = mix(obsidian, mesh, vignette * 0.88 + 0.12);

  // Subtle luminance compression & dithering
  finalColor = clamp(finalColor, 0.0, 0.88);
  finalColor += (interleavedGradientNoise(gl_FragCoord.xy) - 0.5) / 255.0;

  gl_FragColor = vec4(finalColor, 1.0);
}
