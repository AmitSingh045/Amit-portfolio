precision highp float;

#define COUNT 6

uniform float uTime;
uniform vec2 uPointer;      // -1 to 1 from the centre of the window
uniform float uProgress;    // 0 to 1 across the page
uniform vec2 uPoints[COUNT];
uniform vec2 uWarpPoints[COUNT];
uniform vec3 uColors[COUNT]; // the last one is the accent
uniform vec3 uResponse;
uniform float uWarp;
uniform float uAccent;
uniform float uGrain;
uniform float uPhase;       // 0 request, 1 response
uniform float uAspect;

#ifdef SLAB
uniform vec4 uRim;          // line colour, corner radius
uniform vec3 uInk;
uniform float uLight;       // how close the request is to this face
uniform float uDim;
#endif

varying vec2 vUv;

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

// Screen-space dither, stops dark tones from banding
float interleavedGradientNoise(vec2 fragCoord) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(fragCoord, magic.xy)));
}

vec2 drift(vec2 point, float i) {
  float t = uTime * 0.18 + i * 1.7;
  return point + 0.07 * vec2(sin(t), cos(t * 0.8 + uProgress * 3.0));
}

// Inverse-distance weight. High near the point, falls away smoothly.
float weight(vec2 p, vec2 point) {
  vec2 d = p - point;
  return 1.0 / (pow(dot(d, d), 1.4) + 0.004);
}

// Each colour point has a partner. Space is pulled from one to the other.
vec2 warp(vec2 p) {
  vec2 offset = vec2(0.0);
  float total = 0.0;
  for (int i = 0; i < COUNT; i++) {
    vec2 from = drift(uPoints[i], float(i));
    float w = weight(p, from);
    offset += w * (uWarpPoints[i] - from);
    total += w;
  }
  return p + offset / total * uWarp;
}

vec3 blend(vec2 p, vec3 accent) {
  vec3 color = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < COUNT; i++) {
    bool last = i == COUNT - 1;
    float w = weight(p, drift(uPoints[i], float(i))) * (last ? uAccent : 1.0);
    color += w * (last ? accent : uColors[i]);
    total += w;
  }
  return color / total;
}

#ifdef SLAB
float roundedBox(vec2 p, float radius) {
  vec2 q = abs(p) - 0.5 + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}
#endif

void main() {
  vec2 p = vUv;
  float n = snoise(vec3(vUv * vec2(uAspect, 1.0) * 1.3, uTime * 0.06 + uProgress));
  p += 0.09 * vec2(n, -n) + uPointer * vec2(0.06, -0.06);
  p = warp(p);

  vec3 accent = mix(uColors[COUNT - 1], uResponse, uPhase);
  vec3 color = blend(p, accent);

  #ifdef SLAB
    // The request lights the face it is passing.
    float d = length(vUv - 0.5);
    color += accent * uLight * (0.55 * exp(-d * d * 60.0) + 0.16 * exp(-d * d * 9.0));

    float edge = roundedBox(vUv - 0.5, uRim.w);
    float px = fwidth(edge);
    float line = smoothstep(-2.2 * px, -1.2 * px, edge);
    color = mix(color, uRim.rgb, line * 0.9);
    color = mix(uInk, color, uDim);
  #endif

  color += (interleavedGradientNoise(gl_FragCoord.xy) - 0.5) * uGrain / 255.0;
  gl_FragColor = vec4(color, 1.0);
}
