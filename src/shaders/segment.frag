uniform float uPixel;
uniform vec3 uSilk;
uniform vec3 uVolt;

varying float vSide;
varying float vHalf;
varying vec2 vLook;

void main() {
  float ink = clamp((vHalf - abs(vSide)) * uPixel + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(mix(uSilk, uVolt, vLook.y), ink * vLook.x);
}
