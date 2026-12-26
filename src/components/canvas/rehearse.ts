import { WebGLRenderTarget, type Camera, type Object3D, type WebGLRenderer } from "three";

/** Draws everything once, hidden chapters too, onto a picture nobody sees. */
export function rehearse(gl: WebGLRenderer, scene: Object3D, camera: Camera) {
  const hidden: Object3D[] = [];
  scene.traverse((object) => {
    if (!object.visible) hidden.push(object);
  });
  const unseen = new WebGLRenderTarget(4, 4);
  hidden.forEach((object) => (object.visible = true));
  gl.setRenderTarget(unseen);
  gl.render(scene, camera);
  gl.setRenderTarget(null);
  hidden.forEach((object) => (object.visible = false));
  unseen.dispose();
}
