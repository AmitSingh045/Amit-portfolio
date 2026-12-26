// Expense Tracker: a banknote. The city is cut in lines that swell with the
// light, and a rosette shows how much of the budget is gone (uSignal.x).
// uSignal.y is 1 once the limit is reached.

// A coin pushes the lines up over its face.
float coin(vec2 p, vec2 middle, float size) {
  float d = distance(p, middle) / size;
  return d < 1.0 ? sqrt(1.0 - d * d) : 0.0;
}

float rosette(vec2 p, float size, float petals, float turn) {
  float r = length(p) / size;
  float a = atan(p.y, p.x);
  float sum = 0.0;
  for (int i = 0; i < 7; i++) {
    float phase = float(i) / 7.0 * 6.2831853;
    float curve = 0.74 + 0.2 * sin(a * petals + phase + turn);
    sum = max(sum, stroke((r - curve) * size, 1.1));
  }
  return sum;
}

vec3 universe(vec2 p) {
  float wave = ripple(p);
  float light = softTone(p, 4.0);
  light = clamp(light * 2.1 - 0.06, 0.0, 1.0);

  vec2 seal = vec2(uView.x * 0.93, uView.y * 0.24 - uScroll * 0.12);
  float size = min(uView.x * 0.34, 330.0);
  float a = coin(p, seal, size * 0.5);
  float b = coin(p, vec2(uView.x * 0.05, uView.y * 0.93 - uScroll * 0.2), size * 0.62);

  float gap = 6.5;
  float bow = 10.0 * sin(p.x / 95.0 + p.y / 210.0 + uTime * 0.12) + 5.0 * sin(p.x / 37.0 - uTime * 0.09);
  float y = p.y + bow + light * 9.0 + (a + b) * 46.0 + wave * 16.0;
  float width = 0.5 + light * 4.6 + (a + b) * 1.1;
  float rule = stroke((fract(y / gap) - 0.5) * gap, width);
  // The brightest places are cut a second time, across.
  float x = p.x * 0.82 + p.y * 0.57 + light * 8.0;
  float cross = stroke((fract(x / gap) - 0.5) * gap, (light - 0.42) * 4.0) * step(0.42, light);

  float cut = max(rule * (0.16 + 0.62 * light + 0.3 * (a + b)), cross * 0.7);
  vec3 color = mix(uNight, uSilk, cut);

  vec2 q = p - seal;
  float turn = uTime * 0.05;
  float lace = max(rosette(q, size * 0.78, 9.0, turn), rosette(q, size, 14.0, -turn));
  float part = fract(atan(q.x, -q.y) / 6.2831853 + 1.0);
  float spent = step(part, clamp(uSignal.x, 0.0, 1.0));
  color = mix(color, mix(uMist * 0.55, uFlare, spent), lace);

  float alarm = uSignal.y * (0.5 + 0.5 * sin(uTime * 2.4 - length(q) * 0.02));
  color = mix(color, uFlare * luma(color) * 1.3, alarm * 0.4);
  return mix(color, uVolt, wave * cut * 0.8);
}
