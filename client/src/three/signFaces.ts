import { ArrayCamera, PerspectiveCamera, Vector3, type Camera, type Group } from 'three'

// Kit signs are static upright planes with their front on local +Z. They
// receive shadows but never cast them, so a back face needs no draw at all.
export function signVisibility(model: Group) {
  const signs = model.children
    .filter((mesh) => mesh.userData.sign)
    .map((mesh) => {
      const { x, z } = new Vector3(0, 0, 1).applyQuaternion(mesh.quaternion)
      return { mesh, x, z }
    })
  const eye = new Vector3()
  return (camera: Camera, xr: boolean) => {
    if (!signs.length || !model.visible) return
    model.worldToLocal(camera.getWorldPosition(eye))
    // The Cam mirror preserves eye X/Z unless the model's up axis tilts.
    // Leave tilted models, the overhead atlas and stereo views to WebGL.
    const m = model.matrixWorld.elements
    const cull =
      !xr && camera instanceof PerspectiveCamera && !(camera instanceof ArrayCamera) && m[4] === 0 && m[6] === 0
    for (const { mesh, x, z } of signs)
      mesh.visible = !cull || x * (eye.x - mesh.position.x) + z * (eye.z - mesh.position.z) >= -0.01
  }
}
