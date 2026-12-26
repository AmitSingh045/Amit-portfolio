// A thread is one curve through three points of the solver. This is the only
// place that turns those points into a position, for ribbons and dew alike.
uniform highp sampler2D uPoints;

vec4 point(float index) {
  int i = int(index + 0.5);
  int width = textureSize(uPoints, 0).x;
  return texelFetch(uPoints, ivec2(i % width, i / width), 0);
}

void curve(vec3 ids, float slack, float t, out vec3 at, out vec3 along, out float strain) {
  vec4 a = point(ids.x);
  vec4 m = point(ids.y);
  vec4 b = point(ids.z);
  // Taut threads pass through their middle point. Slack ones are smoothed.
  vec3 from = mix(a.xyz, (a.xyz + m.xyz) * 0.5, slack);
  vec3 to = mix(b.xyz, (m.xyz + b.xyz) * 0.5, slack);
  vec3 pull = mix(2.0 * m.xyz - (a.xyz + b.xyz) * 0.5, m.xyz, slack);
  float s = 1.0 - t;
  at = s * s * from + 2.0 * s * t * pull + t * t * to;
  along = 2.0 * s * (pull - from) + 2.0 * t * (to - pull);
  strain = s * s * a.w + 2.0 * s * t * m.w + t * t * b.w;
}
