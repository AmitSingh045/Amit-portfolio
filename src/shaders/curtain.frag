// Night in front of the hero: closed before the opening, and falling again
// where the next chapter begins.
uniform vec2 uView; // CSS pixels
uniform float uFloor; // where the hero ends, from the top of the screen
uniform float uRem;
uniform float uClosed; // 1 while nothing has been lit
uniform float uLit; // how much the ring leaves behind it
uniform vec4 uPulse;
uniform vec3 uNight;
uniform vec3 uVolt;

varying vec2 vScreen;

void main() {
  vec2 at = (vScreen * 0.5 + 0.5) * uView;
  float fromTop = uView.y - at.y;
  float dusk = smoothstep(uFloor - 13.0 * uRem, uFloor + 9.0 * uRem, fromTop);

  float gap = uPulse.z - distance(at, uPulse.xy);
  float inside = smoothstep(0.0, 130.0, gap);
  float band = exp(-gap * gap * 0.00035) * uPulse.w;
  float closed = uClosed * (1.0 - inside * uLit) * (1.0 - band * 0.45);

  float alpha = max(dusk, closed);
  float ring = exp(-gap * gap * 0.012) * uPulse.w * 0.5 * uClosed;
  gl_FragColor = vec4(mix(uNight, uVolt, ring), max(alpha, ring));
}
