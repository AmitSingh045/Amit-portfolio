varying vec3 vShape;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  vShape = normalize(position);
  vNormal = normalize(mat3(modelViewMatrix) * normal);
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  vView = view.xyz;
  gl_Position = projectionMatrix * view;
}
