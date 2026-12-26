varying vec2 vUv;

// Slabs are 1 x 1 in x and z, the footer plane is 1 x 1 in x and y.
void main() {
  #ifdef SLAB
    vUv = position.xz + 0.5;
  #else
    vUv = uv;
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
