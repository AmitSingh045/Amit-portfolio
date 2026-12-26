// Task Manager: printed comic. Dots as large as the light, thick outlines,
// and panels with white gutters. uSignal.x is the share of finished tasks.
float dots(vec2 p, float cell, float angle, float push) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 turn = mat2(c, s, -s, c);
  vec2 grid = turn * p / cell;
  vec2 middle = (floor(grid) + 0.5) * cell * turn;
  float size = sqrt(clamp(softTone(middle, 3.0) * 1.9 + push, 0.0, 1.0)) * 0.72;
  float r = length(fract(grid) - 0.5);
  float soft = fwidth(grid.x) * 0.9;
  return 1.0 - smoothstep(size - soft, size + soft, r);
}

vec3 universe(vec2 p) {
  float wave = ripple(p);

  // Slanted panels. The picture in each is taken from a different place.
  float a = p.y - uView.y * 0.36 + (p.x - uView.x * 0.5) * 0.13 + uScroll * 0.1;
  float b = p.x - uView.x * (a < 0.0 ? 0.68 : 0.3) + p.y * 0.16;
  vec2 id = vec2(step(0.0, a), step(0.0, b));
  vec2 from = p + (id - 0.5) * vec2(120.0, 60.0);

  float shade = smoothstep(0.0, 1.0, distance(p, uView * vec2(0.85, 0.1)) / length(uView));
  float cell = 9.0;
  float red = dots(from, cell, 0.7854, 0.1 * (1.0 - shade) - 0.06 + wave * 0.6);
  vec3 color = mix(uNight, uBlood, red * 0.8);

  // Only the brightest windows are printed in white.
  float bright = smoothstep(0.34, 0.46, tone(from));
  color = mix(color, uSilk, bright);

  // Ink follows every edge.
  vec2 e = vec2(1.8, 0.0);
  float gx = tone(from + e.xy) - tone(from - e.xy);
  float gy = tone(from + e.yx) - tone(from - e.yx);
  float ink = smoothstep(0.05, 0.13, length(vec2(gx, gy)));
  color = mix(color, uNight, ink * (1.0 - bright) * 0.9);

  // Finished tasks turn the print blue from the bottom up.
  float level = 1.0 - (p.y + 18.0 * sin(p.x / 60.0 + uTime)) / uView.y;
  float done = smoothstep(0.0, 0.03, uSignal.x - level) * step(0.001, uSignal.x);
  color = mix(color, mix(uNight, uVolt, red) + uSilk * bright * 0.6, done * 0.75);

  float gutter = min(abs(a), abs(b));
  color = mix(color, uNight, 1.0 - smoothstep(8.0, 9.5, gutter));
  color = mix(color, uSilk, 1.0 - smoothstep(4.0, 5.5, gutter));
  return color;
}
