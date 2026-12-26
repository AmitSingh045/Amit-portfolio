uniform vec2 uResolution;
uniform float uPixel;

attribute vec3 aPoints;
attribute vec4 aLook; // width, alpha, seed, slack

varying float vSide;
varying float vHalf;
varying float vAlpha;
varying float vStrain;
varying float vSeed;
varying float vAlong;
varying vec3 vLocal;
varying vec3 vView;
varying vec3 vTangent;

void main() {
  vec3 at;
  vec3 along;
  curve(aPoints, aLook.w, position.x, at, along, vStrain);

  vec4 view = modelViewMatrix * vec4(at, 1.0);
  vec3 tangent = normalize((modelViewMatrix * vec4(along, 0.0)).xyz + vec3(1e-6));
  // Threads that pass the camera must not fold over behind it.
  view.z = min(view.z, -0.4);

  vec4 clip = projectionMatrix * view;
  vec4 ahead = projectionMatrix * vec4(view.xyz + tangent * 0.02, 1.0);
  vec2 direction = (ahead.xy / ahead.w - clip.xy / clip.w) * uResolution;
  direction = normalize(direction + vec2(1e-6));

  float size = length(modelViewMatrix[0].xyz);
  float natural = aLook.x * size * projectionMatrix[1][1] * uResolution.y * 0.5 / clip.w;
  // Thinner than a pixel means fainter, not thinner. This is what keeps
  // distant threads from breaking up.
  float drawn = clamp(natural, 1.15 * uPixel, 5.0 * uPixel);
  float reach = drawn * 0.5 + 1.0;

  vHalf = drawn * 0.5;
  vSide = position.y * reach;
  vAlpha = aLook.y * clamp(natural / drawn, 0.25, 1.0);
  // Very close threads go out of focus.
  vAlpha *= smoothstep(1.0, 5.0, -view.z);
  vSeed = aLook.z;
  vAlong = position.x + aPoints.x;
  vLocal = at;
  vView = view.xyz;
  vTangent = tangent;

  clip.xy += vec2(-direction.y, direction.x) * position.y * reach / uResolution * 2.0 * clip.w;
  gl_Position = clip;
}
