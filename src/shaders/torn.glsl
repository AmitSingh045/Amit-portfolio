// The paper around a universe: it rips open on the billboard, and the hole
// grows until nothing of the city is left.
void main() {
  vec2 p = vec2(vScreen.x * 0.5 + 0.5, 0.5 - vScreen.y * 0.5) * uView;
  // Once, outside any branch: it is long, and drivers copy what is called twice.
  vec3 print = universe(p);
  if (uTear >= 1.0) {
    gl_FragColor = vec4(print, 1.0);
    return;
  }

  float rip = smoothstep(0.0, 0.3, uTear);
  float grow = pow(smoothstep(0.2, 1.0, uTear), 1.7) * length(uView) * 0.8;
  vec2 size = vec2(uBoard.z * 0.5 * rip, uBoard.w * 0.5 * (0.4 + 0.6 * rip)) + grow;
  vec2 q = abs(p - uBoard.xy) - size;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  float rough = blur(p / 66.0 + 17.0) * 26.0 + blur(p / 16.2 + 34.0) * 9.0 + blur(p / 3.6 + 51.0) * 2.5;
  edge += rough * smoothstep(0.0, 0.2, uTear);

  // Torn fibre, thicker in some places than in others.
  float fibre = 9.0 + 7.0 * blur(p / 36.0 + 85.0) + 2.0 * blur(p / 2.4 + 102.0);
  float inside = 1.0 - smoothstep(-0.8, 0.8, edge);
  float paper = (1.0 - smoothstep(fibre - 0.8, fibre + 0.8, edge)) * smoothstep(0.0, 0.04, uTear);
  float shade = exp(-max(edge - fibre, 0.0) / 34.0) * 0.6 * smoothstep(0.0, 0.1, uTear);

  // Threads shoot in from the corners, pull tight, and snap away.
  float thread = 0.0;
  if (uCorners > 0.5) {
    for (int i = 0; i < 4; i++) {
      vec2 corner = vec2(float(i % 2), float(i / 2)) * uView;
      vec2 way = uBoard.xy - corner;
      float far = length(way);
      way /= far;
      vec2 from = p - corner;
      float along = dot(from, way);
      float bend = sin(along / far * 3.14159) * 26.0 * (1.0 - smoothstep(0.0, 0.3, uTear));
      float side = dot(from, vec2(-way.y, way.x)) + bend;
      thread = max(thread, stroke(side, 1.8) * step(along, far * smoothstep(0.0, 0.18, uTear)));
    }
    thread *= 1.0 - smoothstep(0.4, 0.6, uTear);
  }

  vec3 color = mix(uNight, uSilk * (0.86 + 0.1 * blur(p / 1.8 + 119.0)), paper);
  color = mix(color, print * (1.0 - 0.6 * exp(min(edge, 0.0) / 22.0)), inside);
  float alpha = max(max(paper, inside), shade);
  color = mix(color, uSilk, thread * (1.0 - inside * 0.4));
  gl_FragColor = vec4(color, max(alpha, thread));
}
