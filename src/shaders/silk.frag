#define PACKETS 6

uniform float uTime;
uniform float uFade;
uniform vec3 uSilk;
uniform vec3 uMist;
uniform vec3 uFlare;
uniform vec3 uVolt;
uniform vec4 uPackets[PACKETS]; // place, strength
uniform vec4 uSpider; // place in view space, strength
uniform vec4 uPulse; // origin and radius in CSS pixels from the bottom left, strength
uniform float uPixel;

varying float vSide;
varying float vHalf;
varying float vAlpha;
varying float vStrain;
varying float vSeed;
varying float vAlong;
varying vec3 vLocal;
varying vec3 vView;
varying vec3 vTangent;

// Light on a fibre: bright where the thread lies across the light, dark
// where it points at it. The highlight slides as the thread moves.
float fibre(vec3 light, float tightness) {
  vec3 halfway = normalize(normalize(light) - normalize(vView));
  float along = dot(normalize(vTangent), halfway);
  return pow(max(0.0, 1.0 - along * along), tightness);
}

void main() {
  float edge = clamp(vHalf + 0.5 - abs(vSide), 0.0, 1.0);
  float core = 1.0 - smoothstep(0.0, vHalf + 0.5, abs(vSide));

  float wander = sin(vSeed * 80.0 + uTime * 0.35) * 0.25;
  float glint = fibre(vec3(0.5 + wander, 0.9, 0.35), 90.0) * 1.5;
  float sheen = fibre(vec3(-0.6, 0.25 + wander, 0.7), 9.0);
  float shimmer = 0.88 + 0.12 * sin(vAlong * 9.0 + vSeed * 40.0 + uTime * 1.3);

  float light = (0.34 + 0.5 * sheen) * (0.65 + 0.5 * vSeed) * shimmer;
  vec3 color = mix(uMist, uSilk, clamp(sheen + core * 0.4, 0.0, 1.0));
  float alpha = vAlpha * (light + glint * core);

  float tension = smoothstep(0.05, 0.34, vStrain);
  color = mix(color, uFlare, tension);
  alpha = mix(alpha, max(alpha, 0.95), tension);

  // A thread lights up around the message that runs along it.
  float message = 0.0;
  for (int i = 0; i < PACKETS; i++) {
    vec3 gap = vLocal - uPackets[i].xyz;
    message += uPackets[i].w * exp(-dot(gap, gap) * 5.0);
  }
  // The spider's own light, and the ring of its sense passing by.
  vec3 near = vView - uSpider.xyz;
  message += uSpider.w * exp(-dot(near, near) * 1.5) * 0.75;
  float ring = distance(gl_FragCoord.xy / uPixel, uPulse.xy) - uPulse.z;
  message += uPulse.w * exp(-ring * ring * 0.0006);
  message = min(message, 1.0);
  color = mix(color, uVolt * 1.25, message * (1.0 - tension * 0.5));
  alpha = max(alpha, message * 0.95);

  // Far threads sink into the night.
  alpha *= exp(-max(0.0, -vView.z - 12.0) * 0.075);

  gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0) * edge * uFade);
}
