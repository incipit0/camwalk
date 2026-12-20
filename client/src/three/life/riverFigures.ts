import * as T from 'three'

// Keep the guides and both banks in view across Mill Pond. The opposite
// quay is 56 m from the hatch and the southwest bend is farther out.
export const riverViewDistance = 95

// A single instanced draw for the figures at each river stop. Bake the
// static parts first, then overwrite just the moving limbs and faces.
export function riverFigures(capacity: number) {
  const mesh = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshStandardMaterial({ roughness: 0.88 }),
    capacity
  )
  mesh.count = 0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const piece = new T.Object3D(),
    colour = new T.Color()
  const range = { start: 0, count: 0 }
  function oval(
    rgb: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tilt = 0,
    roll = 0,
    parent?: T.Object3D
  ) {
    piece.position.set(x, y, z)
    piece.scale.set(w, h, d)
    piece.rotation.set(tilt, 0, roll)
    piece.updateMatrix()
    if (parent) piece.matrix.premultiply(parent.matrix)
    mesh.setColorAt(mesh.count, colour.setHex(rgb))
    mesh.setMatrixAt(mesh.count++, piece.matrix)
  }
  return {
    mesh,
    oval,
    moved(first: number) {
      range.start = first * 16
      range.count = (mesh.count - first) * 16
      mesh.instanceMatrix.updateRanges[0] = range
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.material.dispose()
      mesh.dispose()
    },
  }
}
