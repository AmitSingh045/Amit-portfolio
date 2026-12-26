// Django Blog: wet ink on dark paper. The city runs like ink in water, and
// comes to rest in lines when a post is published (uSignal.x).
vec3 universe(vec2 p) {
  float wave = ripple(p);
  float calm = uSignal.x;
  float t = uTime * 0.05;
  vec2 q = p / 420.0;

  // The visitor's hand stirs it.
  vec2 stir = (p - uPointer.xy) / 190.0;
  float near = exp(-dot(stir, stir)) * uPointer.z;
  vec2 swirl = vec2(-stir.y, stir.x) * near * 60.0;

  vec2 flow = vec2(blur(q * 1.7 + vec2(t, 3.0 - t)), blur(q * 1.7 + vec2(47.3 - t, t))) * 0.9;
  vec2 fine = vec2(blur(q * 4.4 + flow * 1.6 + t * 2.0), blur(q * 4.4 - flow * 1.6 + vec2(91.0, 0.0) - t * 2.0)) * 0.9;
  vec2 bend = (flow * 120.0 + fine * 42.0) * (1.0 - calm * 0.75) + swirl;

  float light = softTone(p + bend, 5.0);
  float wash = smoothstep(0.08, 0.5, light);
  // Long threads of ink along the current.
  float height = flow.x * 2.2 + fine.y * 0.7 + p.y / 210.0 + light * 0.8;
  float rows = p.y / 38.0;
  float strand = mix(height * 4.0, rows, calm * 0.85);
  float part = abs(fract(strand) - 0.5) / max(fwidth(strand), 0.0001);
  float line = 1.0 - smoothstep(0.4 + light * 2.0, 1.4 + light * 2.4, part);

  float grain = hash(floor(p)) * 0.03 + 0.5 + 0.5 * blur(p / vec2(130.0, 4.0));
  vec3 paper = mix(uNight, uSteel, 0.35 + 0.4 * grain);
  vec3 color = mix(paper, uSilk, wash * 0.34);
  color = mix(color, uSilk, line * (0.13 + 0.3 * wash + 0.35 * near + 0.1 * calm));

  // One drop of red, already pulled thin: it only colours the threads it meets.
  vec2 drop = (p - uView * vec2(0.86, 0.8) + vec2(0.0, uScroll * 0.15) - flow * 60.0) / vec2(300.0, 120.0);
  float red = exp(-dot(drop, drop)) * (0.75 + 0.25 * fine.x);
  color = mix(color, uFlare, red * (line * 0.9 + wash * 0.25 + 0.05));
  return mix(color, uVolt, wave * (0.12 + line * 0.6));
}
