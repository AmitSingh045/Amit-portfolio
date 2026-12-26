attribute float aIndex;
uniform vec4 uPackets[6];
varying vec2 vUv;
varying float vShow;

void main() {
  vec4 packet = uPackets[int(aIndex)];
  vUv = position.xy;
  vShow = packet.w;
  vec4 view = modelViewMatrix * vec4(packet.xyz, 1.0);
  view.xy += position.xy * 0.42;
  gl_Position = projectionMatrix * view;
}
