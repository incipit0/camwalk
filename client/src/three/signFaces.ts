import { ArrayCamera, Frustum, Matrix4, Mesh, PerspectiveCamera, Vector3, type Camera, type Group } from 'three'

// A turn can expose dozens of small sign canvases together. Count first
// paints in the current frustum only. Painted signs, nearby lettering and
// magnified views are never held back.
export class SignBudget {
  private projection = new Matrix4()
  private frustum = new Frustum()
  private remaining = 0
  reset(camera: Camera) {
    this.frustum.setFromProjectionMatrix(
      this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
    this.remaining = 8
  }
  allow(mesh: Mesh) {
    if (!this.remaining) return false
    mesh.updateWorldMatrix(false, false)
    if (this.frustum.intersectsObject(mesh)) this.remaining--
    return true
  }
}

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
  return (camera: Camera, xr: boolean, budget?: SignBudget) => {
    if (!signs.length || !model.visible) return
    model.worldToLocal(camera.getWorldPosition(eye))
    // The Cam mirror preserves eye X/Z unless the model's up axis tilts.
    // Leave tilted models, the overhead atlas and stereo views to WebGL.
    const m = model.matrixWorld.elements
    const cull =
      !xr && camera instanceof PerspectiveCamera && !(camera instanceof ArrayCamera) && m[4] === 0 && m[6] === 0
    for (const { mesh, x, z } of signs) {
      mesh.visible = !cull || x * (eye.x - mesh.position.x) + z * (eye.z - mesh.position.z) >= -0.01
      if (
        mesh.visible &&
        budget &&
        cull &&
        camera.zoom <= 1 &&
        mesh instanceof Mesh &&
        !mesh.material.map.image &&
        eye.distanceToSquared(mesh.position) > 50 ** 2
      )
        mesh.visible = budget.allow(mesh)
    }
  }
}
