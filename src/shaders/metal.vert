varying vec3 vNormal;
varying vec3 vView;
varying vec3 vShape;

void main() {
  vec3 at = position;
  vec3 facing = normal;
  #ifdef USE_INSTANCING
    vec3 size = vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz));
    facing = mat3(instanceMatrix) * (normal / size);
    at = (instanceMatrix * vec4(position, 1.0)).xyz;
  #endif
  vShape = position;
  vNormal = normalize(mat3(modelViewMatrix) * facing);
  vec4 view = modelViewMatrix * vec4(at, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}
