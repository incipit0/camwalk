import {
  ArrayCamera,
  Box3,
  Frustum,
  Matrix4,
  OrthographicCamera,
  type Camera,
  CylinderGeometry,
  IcosahedronGeometry,
  PerspectiveCamera,
  Vector3,
  type InstancedMesh,
} from 'three'

// Kit's closed cylinders have two rows of side vertices. Each cap has
// one centre per face followed by its own rim with flat normals and UVs.
// Join every other spoke, preserving the seam and both end positions.
function cylinderIndices(geometry: CylinderGeometry) {
  const n = geometry.parameters.radialSegments
  const row = n + 1
  const top = 2 * row + n
  const bottom = top + 2 * n + 1
  const indices = Array.from(geometry.index!.array)
  for (let i = 0; i < n; i += 2) {
    indices.push(i, row + i, i + 2, row + i, row + i + 2, i + 2)
    indices.push(top + i, top + i + 2, top - n + i)
    indices.push(bottom + i + 2, bottom + i, bottom - n + i)
  }
  return indices
}

// An icosahedron subdivided once has four triangles per original face.
// Reuse its three outer corners and their smooth normals.
function ballIndices() {
  const indices = Array.from({ length: 240 }, (_, i) => i)
  for (let i = 0; i < 240; i += 12) indices.push(i + 6, i + 10, i + 2)
  return indices
}

function radius(batch: InstancedMesh, ball: boolean) {
  const m = batch.instanceMatrix.array
  const scaleSq = (i: number) => m[i] ** 2 + m[i + 1] ** 2 + m[i + 2] ** 2
  let largest = 0
  for (let i = 0; i < m.length; i += 16) {
    // Kit scales both cylinder radii equally. Its length is unchanged.
    largest = Math.max(largest, scaleSq(i))
    if (ball) largest = Math.max(largest, scaleSq(i + 4), scaleSq(i + 8))
  }
  return Math.sqrt(largest)
}

const center = new Vector3()

// Only for opaque, static Kit batches. Keep a single index buffer for all
// spatial batches of this shape, including the full resolution shadow pass.
function fittingShape(batch: InstancedMesh) {
  const { geometry, boundingSphere } = batch
  if (batch.count < 40 || !boundingSphere) return
  let deviation: number
  if (geometry instanceof CylinderGeometry) {
    const { radialSegments: n, radiusTop, radiusBottom } = geometry.parameters
    if (n < 6 || n % 2 || !radiusTop || !radiusBottom || batch.count * 4 * n < 1600) return
    deviation = 1 - Math.cos((2 * Math.PI) / n)
  } else if (geometry instanceof IcosahedronGeometry && geometry.parameters.detail === 1) {
    // The inscribed radius of a unit icosahedron is just over 0.794.
    deviation = 0.21
  } else return

  const error = deviation * radius(batch, geometry instanceof IcosahedronGeometry)
  if (geometry.drawRange.count === Infinity) {
    const full = (geometry.index ?? geometry.attributes.position).count
    geometry.setIndex(geometry instanceof CylinderGeometry ? cylinderIndices(geometry) : ballIndices())
    geometry.setDrawRange(0, full)
  }
  const full = geometry.drawRange.count
  const reduced = geometry.index!.count - full
  return { full, reduced, error }
}

// Each group stores the six coordinates of one local box, in draw order.
export const instancesPerGroup = 32
const clip = new Matrix4(),
  view = new Frustum(),
  box = new Box3()

// WebGL can trim the end of an instanced draw without shuffling transforms,
// uploading another buffer or splitting a batch. Keep everything through
// the last group that can touch the screen.
function visibleCount(batch: InstancedMesh, camera: Camera, groups: Float32Array) {
  view.setFromProjectionMatrix(
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(batch.matrixWorld)
  )
  let count = batch.count
  for (let i = groups.length - 6; i >= 0; i -= 6) {
    box.min.fromArray(groups, i)
    box.max.fromArray(groups, i + 3)
    if (view.intersectsBox(box)) break
    count = (i / 6) * instancesPerGroup
  }
  return count
}

// Each pass has its own frustum. Restore the full batch before the next
// pass, including the river reflection and the street coverage check.
export function prepareFittingDetail(batch: InstancedMesh, groups?: Float32Array) {
  const shape = fittingShape(batch)
  if (!shape && !groups) return
  const { geometry, boundingSphere, count, instanceMatrix } = batch
  const version = instanceMatrix.version
  let distant = false
  let clipped = false
  const crop = (camera: Camera) => {
    if (
      !groups ||
      batch.count !== count ||
      batch.instanceMatrix !== instanceMatrix ||
      instanceMatrix.version !== version
    )
      return
    batch.count = visibleCount(batch, camera, groups)
    clipped = true
  }
  const restore = () => {
    if (clipped) {
      batch.count = count
      clipped = false
    }
  }
  if (groups && batch.castShadow) {
    batch.onBeforeShadow = (renderer, _, _viewer, camera) => {
      if (camera instanceof OrthographicCamera && !renderer.xr.isPresenting) crop(camera)
    }
    batch.onAfterShadow = restore
  }
  batch.onBeforeRender = (renderer, _, camera) => {
    if (!(camera instanceof PerspectiveCamera) || camera instanceof ArrayCamera || renderer.xr.isPresenting)
      return
    const p = camera.projectionMatrix.elements
    if (p[2] || p[6] || p[8] || p[9]) return // Oblique mirror or off-axis view.
    if (groups) crop(camera)
    if (!shape || camera.zoom !== 1 || !boundingSphere) return
    const { full, reduced, error } = shape
    const focal = 0.5 * renderer.domElement.height * p[5]
    // Bound the projected error even at the corners of a wide view.
    // Hysteresis leaves headroom below half a pixel when walking closer.
    const pixels = focal * (1 + 1 / p[0] ** 2 + 1 / p[5] ** 2)
    const scale = batch.matrixWorld.getMaxScaleOnAxis()
    const limit = Math.max(distant ? 62 : 70, (pixels * error * scale) / (distant ? 0.48 : 0.36))
    center.copy(boundingSphere.center).applyMatrix4(batch.matrixWorld)
    const eye = camera.matrixWorld.elements
    distant =
      (eye[12] - center.x) ** 2 + (eye[14] - center.z) ** 2 > (limit + boundingSphere.radius * scale) ** 2
    if (distant) geometry.setDrawRange(full, reduced)
  }
  // Restore immediately for the next batch sharing this geometry, even
  // if that batch is too small to need its own detail callback.
  batch.onAfterRender = () => {
    restore()
    if (shape && geometry.drawRange.start) geometry.setDrawRange(0, shape.full)
  }
}
