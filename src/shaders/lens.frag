uniform float uShutter;
uniform float uTime;
uniform float uGlow;
uniform vec3 uNight;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uVolt;

varying vec3 vShape;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  // Distance from the axis the lens looks along.
  float r = vShape.z > 0.0 ? length(vShape.xy) : 1.0;
  float angle = atan(vShape.y, vShape.x);

  // A camera shutter of six blades. It closes when the spider blinks.
  float blade = cos(mod(angle + r * 1.1, 1.0471976) - 0.5235988);
  float open = mix(0.02, 0.44, uShutter);
  float hole = smoothstep(open + 0.035, open - 0.035, r * blade);

  float iris = smoothstep(0.86, 0.78, r);
  float lines = 0.75 + 0.25 * sin(angle * 42.0);
  vec3 color = mix(uNight, uLine * 0.8, smoothstep(0.78, 0.98, r));
  color = mix(color, uVolt * (0.5 + 0.6 * smoothstep(0.86, 0.3, r)) * lines, iris);
  vec3 core = mix(uVolt * 1.1, uSilk, smoothstep(0.42, 0.05, r));
  color = mix(color, core, hole);
  color *= uGlow * (0.94 + 0.06 * sin(uTime * 2.6));

  // Glass over it all: a window of light, and a thin bright edge.
  vec3 n = normalize(vNormal);
  float window = smoothstep(0.86, 0.97, dot(n, normalize(vec3(-0.45, 0.6, 0.7))));
  float edge = pow(1.0 - max(0.0, dot(n, -normalize(vView))), 3.0);
  color += uSilk * (window * 0.55 + edge * 0.3) * uGlow;

  gl_FragColor = vec4(color, 1.0);
}
