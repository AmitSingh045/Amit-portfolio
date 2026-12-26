uniform float uLit;
uniform float uGrip; // ridges around the lens barrel
uniform float uUnit; // size of a CSS pixel in the scene
uniform vec3 uNight;
uniform vec3 uLine;
uniform vec3 uSilk;
uniform vec3 uMist;
uniform vec3 uVolt;
uniform vec4 uSpider;

varying vec3 vNormal;
varying vec3 vView;
varying vec3 vShape;

void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = -normalize(vView);

  float ridges = mix(1.0, 0.72 + 0.28 * step(0.0, sin(atan(vShape.z, vShape.x) * 36.0)), uGrip);

  vec3 key = normalize(vec3(-0.45, 0.8, 0.55));
  vec3 halfway = normalize(key + eye);
  float light = max(0.0, dot(n, key));
  // On a leg a few pixels wide a sharp highlight would break into dots, so it
  // spreads out as the surface turns faster from pixel to pixel.
  vec3 turnX = dFdx(n);
  vec3 turnY = dFdy(n);
  float gloss = 1.0 / (1.0 + 26.0 * min(1.5, dot(turnX, turnX) + dot(turnY, turnY)));
  float shine = pow(max(0.0, dot(n, halfway)), mix(3.0, 42.0, gloss)) * mix(0.28, 1.0, gloss);
  float streak = pow(max(0.0, dot(n, normalize(vec3(0.7, 0.1, 0.6)))), 12.0);
  float rim = pow(1.0 - max(0.0, dot(n, eye)), 2.6);

  vec3 color = mix(uNight, uLine, 0.45 + light * 0.75) * ridges;
  color += uSilk * shine * 0.8;
  color += uMist * streak * 0.14;
  color += uSilk * rim * (0.2 + 0.4 * max(0.0, n.y));
  color *= uLit;

  // Its own light falls on its legs.
  vec3 lamp = uSpider.xyz - vView;
  float far = length(lamp) / uUnit;
  color += uVolt * exp(-far * 0.032) * (0.25 + 0.75 * max(0.0, dot(n, normalize(lamp)))) * 0.75 * uSpider.w;

  gl_FragColor = vec4(color, 1.0);
}
