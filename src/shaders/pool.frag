uniform float uHeight; // of the body above the ground, 0 to 1
uniform float uGlow;
uniform float uBright;
uniform vec3 uVolt;
uniform vec3 uNight;

varying vec2 vUv;

void main() {
  float r = length(vUv);
  float fall = smoothstep(1.0, 0.0, r);
  float light = fall * fall * fall * 0.34 * uGlow * uBright;
  // The shadow slips away and softens as the body rises.
  vec2 slip = vUv - vec2(0.05, -0.08) * (1.0 + uHeight * 3.0);
  float shadow = smoothstep(0.34 + uHeight * 0.3, 0.05, length(slip)) * 0.6 * (1.0 - uHeight * 0.7);
  float alpha = light + shadow * (1.0 - light);
  gl_FragColor = vec4(mix(uNight, uVolt, light / max(alpha, 0.001)), alpha);
}
