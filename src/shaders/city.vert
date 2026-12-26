attribute vec2 aSeed;

varying vec3 vWorld;
varying vec3 vFace;
varying vec3 vBox;
varying vec3 vSize;
varying vec2 vSeed;
varying float vDepth;

void main() {
  vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
  vBox = position * vSize;
  vFace = normal;
  vSeed = aSeed;
  vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vec4 view = viewMatrix * world;
  vDepth = -view.z;
  gl_Position = projectionMatrix * view;
}
