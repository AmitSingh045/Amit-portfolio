// Decision App: one road that becomes three. Above, the city where it was
// done: near and awake. In the middle, delayed: everything a moment late.
// Below, skipped: falling apart. uSignal lights the road that was chosen.
vec3 universe(vec2 p) {
  float wave = ripple(p);
  float across = p.x / uView.x;
  float middle = uView.y * 0.5 - uScroll * 0.1;
  float open = smoothstep(0.02, 0.62, across);
  float spread = 26.0 + open * uView.y * 0.36;
  float sway = sin(p.x / 170.0 + uTime * 0.25) * 9.0 * open;
  float road = (p.y - middle + sway) / spread;
  float band = clamp(floor(road + 0.5), -1.0, 1.0);

  float light;
  vec3 tint;
  float chosen;
  if (band < -0.5) {
    vec2 near = (p - uView * vec2(0.6, 0.3)) * (0.72 - 0.02 * sin(uTime * 0.6)) + uView * vec2(0.6, 0.3);
    light = tone(near) * 1.3;
    tint = uVolt;
    chosen = uSignal.x;
  } else if (band < 0.5) {
    light = 0.0;
    for (int i = 0; i < 5; i++) {
      float late = float(i);
      light += tone(p + vec2(late * (13.0 + 5.0 * sin(uTime * 0.5)), late * 2.0)) * (0.42 - late * 0.07);
    }
    tint = uSilk;
    chosen = uSignal.y;
  } else {
    float slice = floor(p.y / 13.0);
    float roll = hash(vec2(slice, floor(uTime * 0.7 + hash(vec2(slice, 4.0)) * 5.0)));
    float torn = smoothstep(0.25, 1.0, across);
    light = tone(p + vec2((roll - 0.5) * 150.0 * torn, 0.0)) * step(roll * torn, 0.62);
    tint = uFlare;
    chosen = uSignal.z;
  }

  float any = max(max(uSignal.x, uSignal.y), uSignal.z);
  float power = mix(0.62, 0.18 + chosen * 1.1, any);
  vec3 color = mix(uNight, tint, clamp(light * 1.5 - 0.03, 0.0, 1.0) * power);
  color += tint * (0.018 + 0.05 * chosen);

  // Lanes run along both sides of each road.
  float side = (fract(road + 0.5) - 0.5) * spread;
  float lane = 0.0;
  for (int i = 0; i < 5; i++) {
    float off = spread * 0.5 - 2.0 - float(i) * (1.5 + 5.0 * open);
    lane = max(lane, stroke(abs(side) - off, 1.1) * (1.0 - float(i) * 0.17));
  }
  lane *= step(abs(road), 1.5);
  float run = 0.45 + 0.55 * smoothstep(0.6, 1.0, sin(p.x * 0.02 - uTime * 2.2 * (0.4 + chosen)));
  color = mix(color, tint, lane * (0.25 + 0.6 * chosen) * run);
  return color + tint * wave * 0.25;
}
