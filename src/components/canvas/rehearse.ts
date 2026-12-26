import { Mesh, WebGLRenderTarget, type Camera, type Object3D, type ShaderMaterial, type WebGLRenderer } from "three";

const breath = () => new Promise((done) => setTimeout(done));

/**
 * Draws one object of every kind onto a picture nobody sees, hidden chapters
 * too. Drivers put the last touches to a shader when it is first drawn, which
 * takes a while, so the page gets its turn after each one.
 */
export async function rehearse(gl: WebGLRenderer, root: Object3D, camera: Camera, live: () => boolean) {
  const seen = new Set<string>();
  const kinds: Mesh[] = [];
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const { vertexShader = "", fragmentShader = "" } = object.material as ShaderMaterial;
    const kind = vertexShader + fragmentShader;
    if (seen.has(kind)) return;
    seen.add(kind);
    kinds.push(object);
  });
  const unseen = new WebGLRenderTarget(4, 4);
  for (const mesh of kinds) {
    if (!live()) break;
    const { visible } = mesh;
    mesh.visible = true;
    gl.setRenderTarget(unseen);
    gl.render(mesh, camera);
    gl.setRenderTarget(null);
    mesh.visible = visible;
    await breath();
  }
  unseen.dispose();
}
