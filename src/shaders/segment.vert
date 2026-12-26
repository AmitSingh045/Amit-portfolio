uniform vec2 uSize; // CSS pixels
uniform float uPixel;

attribute vec4 aEnds; // parts of the box, y down
attribute vec2 aLook; // opacity, how blue

varying float vSide;
varying float vHalf;
varying vec2 vLook;

void main() {
  vec2 a = aEnds.xy * uSize * vec2(1.0, -1.0);
  vec2 b = aEnds.zw * uSize * vec2(1.0, -1.0);
  vec2 along = normalize(b - a + vec2(0.0001, 0.0));
  // Half the thickness, and a pixel for the soft edge.
  vHalf = mix(0.5, 1.0, aLook.y);
  float reach = vHalf + 1.0 / uPixel;
  vSide = position.x * 2.0 * reach;
  vLook = aLook;
  vec2 at = mix(a, b, position.y) + vec2(-along.y, along.x) * vSide;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 0.0, 1.0);
}
