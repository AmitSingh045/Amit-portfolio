uniform float uTime;
uniform float uDrop;

attribute vec4 aStart; // x, y, z, speed

varying float vAlong;
varying float vShow;

const float HEIGHT = 30.0;

void main() {
  vec3 at = aStart.xyz;
  // The rain stands still in the world while the camera falls through it.
  at.y = mod(at.y - uTime * aStart.w - uDrop, HEIGHT) - HEIGHT * 0.5;
  at.x += at.y * 0.07;
  vec4 view = viewMatrix * vec4(cameraPosition + at, 1.0);
  vec3 fall = (viewMatrix * vec4(-0.07, -1.0, 0.0, 0.0)).xyz;
  view.xyz += fall * position.y * aStart.w * 0.034;
  view.x += position.x * 0.0011 * -view.z;
  vAlong = position.y;
  vShow = smoothstep(2.0, 6.0, -view.z) * (1.0 - smoothstep(18.0, 40.0, -view.z) * 0.6);
  gl_Position = projectionMatrix * view;
}
