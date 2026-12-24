import { Box3, Frustum, InstancedMesh, Matrix4, Sphere, Vector3 } from 'three'
import type {
  BufferGeometry,
  Camera,
  Material,
  MeshStandardMaterial,
  Object3D,
  Scene,
  Texture,
  WebGLRenderer,
} from 'three'
import { detailScale } from './zoom'
import { detailUpload, openingUploads, prepareThumbnail, savedPreview } from './firstUpload'
import {
  foreground,
  openingPhotos,
  photoCrops,
  previewURL,
  replayablePhoto,
  scanWidths,
  textureURL,
} from './textureURL'

// The same texture can be used by hundreds of meshes in several districts.
// Only keep the texture, never a reference to a district or its geometry.
type Detail = {
  map: Texture
  file: string
  preview?: string
  request?: AbortController
  opening?: boolean
  paused?: boolean
  score: number
  wantedSince?: number
  lastWanted?: number
  missing: boolean
  original: boolean
  retryAt: number
}
const pending = new Map<Texture, Detail>()
const reflections = new WeakMap<Material, Texture>()
const dormant = new Map<Texture, number>()

// A shop window can show the opposite elevation even if its own mesh
// is behind the camera. Both views request the same cached photograph.
export function trackReflection(material: Material, map: Texture) {
  if (!pending.has(map)) return
  reflections.set(material, map)
  refreshAt = 0
}

export let progressiveTextures = false
let nextSample = 0
let refreshAt = 0
let lastPreview = 0
let height = 0
const last = new Vector3()

// Only the live walk opts in. Studio, atlas and export can use the same
// material factories without a moving camera or even a renderer.
export function beginTextureDetail() {
  progressiveTextures = true
  nextSample = refreshAt = lastPreview = 0
  return () => {
    progressiveTextures = false
    clearDormantPhotos()
    for (const item of pending.values()) {
      cancel(item)
      item.wantedSince = item.lastWanted = undefined
      item.retryAt = 0
    }
  }
}

function cancel(item: Detail) {
  item.request?.abort()
  item.request = undefined
}

// Use only for a district's final owner or an exclusively owned texture.
// Keep the source and texture identity so returning needs no new image.
export function setPhotoActive(map: Texture, active: boolean) {
  dormant.delete(map)
  if (!active) {
    if (progressiveTextures && map.image) dormant.set(map, performance.now() + 12000)
    else if (!map.userData.shared) map.dispose()
  }
  const item = pending.get(map)
  if (!item) return
  if (active) {
    if (!item.paused) return
    item.paused = false
    nextSample = refreshAt = 0
    return
  }
  cancel(item)
  item.paused = true
  item.score = item.retryAt = 0
  item.wantedSince = item.lastWanted = undefined
}

export function clearDormantPhotos() {
  dropThumbnail()
  // Detached loader textures are outside both the scene and materials.maps.
  // Drop their old GL listeners on context loss or when the walk ends.
  for (const map of dormant.keys()) if (!map.userData.shared) map.dispose()
  dormant.clear()
}

// A quick return can reuse the current upload. After the grace period
// release only its GPU allocation. Three can submit the same decoded
// image again, including after a context restore. Drain a few per frame.
function releaseDormant(now: number) {
  let left = 3
  for (const [map, expires] of dormant) {
    if (now < expires) break
    dormant.delete(map)
    map.dispose()
    if (!--left) break
  }
}

async function load(item: Detail, opening = false) {
  const { map, file, preview } = item
  item.opening = opening
  if (!preview) item.lastWanted = performance.now()
  const url = preview ?? (item.original ? file : textureURL(file))
  const controller = (item.request = new AbortController())
  // A prepared road scan can spend over 20 seconds on a slow link. Don't
  // replace it with an even larger original just because other maps are
  // sharing the connection. Travel and stale requests cancel independently.
  const timeout = preview ? undefined : setTimeout(() => controller.abort(), 60000)
  try {
    await detailUpload(map, url, controller.signal)
    if (item.request !== controller) return
    if (preview) {
      item.preview = undefined
      lastPreview = performance.now()
    } else {
      // Only the prepared photograph and its preview share a crop.
      if (url === file && photoCrops[file]) {
        map.offset.set(0, 0)
        map.repeat.set(1, 1)
        map.userData.prepared = false
      }
      pending.delete(map)
    }
  } catch {
    if (item.request !== controller) return
    if (preview) {
      item.preview = undefined
      item.missing = true
      refreshAt = 0
    } else if (url !== file) item.original = true
    // Retry a transient JPEG failure once while in view. If still down,
    // keep the preview and re-arm only on a later visit.
    else item.retryAt = item.retryAt ? Infinity : performance.now() + 1200
  } finally {
    clearTimeout(timeout)
    if (item.request === controller) item.request = undefined
  }
  return true
}

// The MODO displays and Boots reflection use small crops of these
// sheets. A close arrival should take the direct path to the original.
// Anchors are the midpoints of the shop and bank on Sidney Street.
const displayCrops: Record<string, [number, number]> = {
  '/sidney-south/102.jpg': [224.55, -198.49],
  '/sidney-south/221.jpg': [258.36, -171.36],
}

export function startPreview(map: Texture, file: string, suspend = false) {
  const preview = progressiveTextures && previewURL(file)
  if (!preview) return
  const at = displayCrops[file]
  if (at && Math.hypot(last.x - at[0], last.z - at[1]) < 70) return
  map.name = file
  const item: Detail = { map, file, preview, score: 0, missing: false, original: false, retryAt: 0 }
  pending.set(map, item)
  refreshAt = 0
  return load(item).then((finished) => {
    // Suspended projections won't be submitted without an image. Hand
    // failed ones back to the ordinary elevation loader for its fallback.
    if (suspend && !map.image) pending.delete(map)
    else if (finished && !item.paused && foreground.has(file) && openingUploads()) void load(item, true)
    return finished
  })
}

const sphere = new Sphere()
// Test all boxes against one sphere to avoid computing and boxing a
// distance for every triangle, cluster and instance.
const scanSphere = new Sphere()
const box = new Box3()
const matrix = new Matrix4()
const projection = new Matrix4()
const view = new Matrix4()
const frustum = new Frustum()
const point = new Vector3()

// A material can cover thousands of disconnected street sections. Reject
// groups of nearby triangles before testing their individual bounds. Keep
// these local to the static geometry so streaming a district releases them.
const clusterSize = 3 * 64
const clusters = new WeakMap<BufferGeometry, Float32Array>()
function clusterBounds(geometry: BufferGeometry) {
  const known = clusters.get(geometry)
  if (known) return known
  const index = geometry.index!
  const p = geometry.attributes.position
  const bounds = new Float32Array(Math.ceil(index.count / clusterSize) * 6)
  for (let i = 0, n = 0; i < index.count; i += clusterSize, n += 6) {
    box.makeEmpty()
    const end = Math.min(i + clusterSize, index.count)
    for (let j = i; j < end; j++) box.expandByPoint(point.fromBufferAttribute(p, index.getX(j)))
    box.min.toArray(bounds, n)
    box.max.toArray(bounds, n + 3)
  }
  clusters.set(geometry, bounds)
  return bounds
}

// Street meshes batch a finish over many blocks. Even when the aggregate
// bounds contain the camera, the closest piece of paving can be 100 m away.
// Check individual static boxes or Kit triangles, only
// for batches close enough to resolve the smaller scan.
function nearSurface(object: Object3D, geometry: BufferGeometry, at: Vector3, range: number) {
  scanSphere.set(at, range)
  if (object instanceof InstancedMesh) {
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    for (let i = 0; i < object.count; i++) {
      object.getMatrixAt(i, matrix)
      box.copy(geometry.boundingBox!).applyMatrix4(matrix.premultiply(object.matrixWorld))
      if (box.intersectsSphere(scanSphere) && frustum.intersectsBox(box)) return true
    }
  } else {
    const index = geometry.index,
      p = geometry.attributes.position
    const count = index?.count ?? p.count
    const bounds = index && count > clusterSize ? clusterBounds(geometry) : null
    for (let i = 0; i < count; i += 3) {
      if (bounds && i % clusterSize === 0) {
        const offset = (6 * i) / clusterSize
        box.min.fromArray(bounds, offset)
        box.max.fromArray(bounds, offset + 3)
        box.applyMatrix4(object.matrixWorld)
        if (!box.intersectsSphere(scanSphere) || !frustum.intersectsBox(box)) {
          i += clusterSize - 3
          continue
        }
      }
      box.makeEmpty()
      for (let j = i; j < i + 3; j++)
        box.expandByPoint(
          point.fromBufferAttribute(p, index ? index.getX(j) : j).applyMatrix4(object.matrixWorld)
        )
      if (box.intersectsSphere(scanSphere) && frustum.intersectsBox(box)) return true
    }
  }
  return false
}

function surfaceScore(
  object: Object3D,
  geometry: BufferGeometry,
  at: Vector3,
  distance: number,
  range: number
) {
  // A batch can surround the camera. Cap its priority so it cannot
  // starve a large shop sign when zooming past nearby roofs.
  if (distance > range || !nearSurface(object, geometry, at, range)) return 0
  return Math.min(1.5, range / distance)
}

function consider(item: Detail | null | undefined, score: number) {
  if (item) item.score = Math.max(item.score, score, item.missing ? 1 : 0)
}

// A sphere around a long shop elevation can fill the view even when
// almost all the windows are off-screen. Clip the projected box to the
// viewport. Always resolve nearby signs, even for a small crop.
function photoScore(object: Object3D, geometry: BufferGeometry, camera: Camera, canvas: HTMLCanvasElement) {
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  box.copy(geometry.boundingBox!).applyMatrix4(object.matrixWorld)
  return projectedScore(box, camera, canvas)
}

function projectedScore(bounds: Box3, camera: Camera, canvas: HTMLCanvasElement) {
  if (!frustum.intersectsBox(bounds)) return 0
  const distance = bounds.distanceToPoint(camera.position)
  bounds.applyMatrix4(projection)
  const { min, max } = bounds
  const width = (Math.min(1, max.x) - Math.max(-1, min.x)) * canvas.width * 0.5
  const height = (Math.min(1, max.y) - Math.max(-1, min.y)) * canvas.height * 0.5
  return Math.max(15 / Math.max(distance, 0.1), Math.max(width, height) / 224)
}

type Projection = { bounds: Box3; distantSince?: number }
type Destination = { x: number; z: number }
const projections = new Map<Texture, Projection>()

type Thumbnail = { map: Texture; ready: boolean; bitmap?: ImageBitmap }
let thumbnail: Thumbnail | undefined

function dropThumbnail() {
  thumbnail?.bitmap?.close()
  thumbnail = undefined
}

// Keep the full photograph until the next sample confirms the same
// choice. A turn or a second jump can change it while the worker runs.
function prepareRelease(map: Texture, image: HTMLImageElement) {
  if (thumbnail?.map !== map) {
    dropThumbnail()
    const request = prepareThumbnail(image)
    if (!request) return
    const choice: Thumbnail = { map, ready: false }
    thumbnail = choice
    void request.then((bitmap) => {
      if (thumbnail !== choice) return bitmap?.close()
      choice.bitmap = bitmap
      choice.ready = true
    })
  }
  return thumbnail
}

// The Chapel, Parade and market stay mounted for the whole walk. Only copy
// their bounds, never keep the source geometry alive here.
export function trackProjection(map: Texture, geometry: BufferGeometry, level = 0) {
  if (!replayablePhoto(map.name)) return
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  const bounds = geometry.boundingBox!.clone()
  bounds.min.y += level
  bounds.max.y += level
  projections.set(map, { bounds })
  return () => {
    if (thumbnail?.map === map) dropThumbnail()
    projections.delete(map)
  }
}

export const landingRange = 85

// Start the next cached pair as soon as a slot frees up during a lift.
// The normal 120 ms cadence can miss a third pair on a busy frame.
function returning(target: Destination) {
  point.set(target.x, 0, target.z)
  for (const [map, { bounds }] of projections) {
    const item = pending.get(map)
    if (item && !item.request && savedPreview(map) && bounds.distanceToPoint(point) < landingRange) return true
  }
  return false
}

function updateProjections(gl: WebGLRenderer, camera: Camera, now: number, target?: Destination) {
  let released = false
  if (target) point.set(target.x, 0, target.z)
  for (const [map, entry] of projections) {
    const preview = savedPreview(map)
    if (!preview || (photoCrops[map.name] && map.userData.prepared === false)) continue
    const distance = entry.bounds.distanceToPoint(camera.position)
    // Include the entire facing elevation on a jump. On foot we have
    // time to approach and use a wider margin before demoting it again.
    const near = distance < 65 || (target && entry.bounds.distanceToPoint(point) < landingRange)
    const item = pending.get(map)
    if (item) {
      // Reuse the normal detail slots, including on a return during a lift.
      if (near && map.image === preview) consider(item, openingPhotos.has(map.name) ? 2 : 1.5)
      continue
    }
    if (near || distance < 90 || projectedScore(box.copy(entry.bounds), camera, gl.domElement) > 0.65) {
      entry.distantSince = undefined
      continue
    }
    entry.distantSince ??= now
    if (released || now - entry.distantSince < 6000) continue
    released = true
    const chosen = prepareRelease(map, preview)
    if (chosen && !chosen.ready) continue
    entry.distantSince = undefined
    // Both images cover exactly the same crop. Keep all material and
    // texture identities, and never expose a pending or blank surface.
    map.dispose()
    map.image = chosen?.bitmap ?? preview
    map.needsUpdate = true
    // Keep the ordinary HTML image for recovery on context restore.
    try {
      if (!gl.getContext().isContextLost()) gl.initTexture(map)
    } finally {
      map.image = preview
      dropThumbnail()
    }
    pending.set(map, { map, file: map.name, score: 0, missing: false, original: false, retryAt: 0 })
    refreshAt = 0
  }
  if (!released && thumbnail) dropThumbnail()
}

// Sample the main camera's actual submissions after Optics. Shadow, river
// reflection and compile passes should never trigger high-resolution loads.
function coverage(gl: WebGLRenderer, scene: Scene, camera: Camera, now: number) {
  const scale = detailScale(camera)
  view.copy(camera.projectionMatrix)
  view.elements[0] *= scale
  view.elements[5] *= scale
  view.multiply(camera.matrixWorldInverse)
  // While stationary only recheck occasionally for newly mounted meshes.
  if (now < refreshAt && height === gl.domElement.height && projection.equals(view)) return
  // Zooming out exposes more of the real render list on each draw.
  refreshAt = scale === 1 ? now + 600 : now
  height = gl.domElement.height
  frustum.setFromProjectionMatrix(projection.copy(view))
  if (!pending.size) return
  for (const item of pending.values()) item.score = 0
  // Projection includes wheel zoom and the drawing buffer includes device
  // scale. Leave headroom for anisotropic filtering and the approaching walk.
  const focal = (height * scale * camera.projectionMatrix.elements[5]) / 2
  const { opaque, transparent } = gl.renderLists.get(scene, 0)
  for (const { object, material, geometry } of transparent ?? []) {
    const map = reflections.get(material)
    const item = map && pending.get(map)
    if (geometry && item) consider(item, photoScore(object, geometry, camera, gl.domElement))
  }
  for (const { object, material, geometry } of opaque) {
    const { map, normalMap, roughnessMap } = material as MeshStandardMaterial
    const colour = map && pending.get(map)
    const normal = normalMap && pending.get(normalMap)
    const rough = roughnessMap && pending.get(roughnessMap)
    if (!geometry || !(colour || normal || rough)) continue
    if (normalMap || object instanceof InstancedMesh) {
      // A fitted shopfront can disappear as soon as its district arrives.
      // Keep the small panorama on that tile until the replacement is drawn.
      // If the pack stalls, let the fitted windows resolve normally too.
      if (!normalMap && !colour?.missing) {
        const fittedAt = object.parent?.userData.fittedAt
        if (fittedAt !== undefined && now - fittedAt < 1500) continue
      }
      const bounds = object instanceof InstancedMesh ? object.boundingSphere : geometry.boundingSphere
      if (!bounds) continue
      sphere.copy(bounds).applyMatrix4(object.matrixWorld)
      const distance = Math.max(0.1, sphere.distanceToPoint(camera.position))
      // Upgrade when one repeat covers 5/8 of the preview width, leaving
      // room for filtering and forward motion. An instanced pane samples a
      // panorama 2.75 m behind the glass at about 44 pixels per metre.
      const density = normalMap ? (5 / 8) * scanWidths.data * normalMap.repeat.x : 26
      const range = focal / density
      if (normal || rough) {
        const score = surfaceScore(object, geometry, camera.position, distance, range)
        consider(normal, score)
        consider(rough, score)
        // Colour has the same or a shorter reach on the same triangles.
        if (!score) {
          consider(colour, 0)
          continue
        }
      }
      if (colour && colour.score < 1.5) {
        // The opening road colours keep their original priority on jumps.
        const scan = normalMap && colour.file.endsWith('-diff.jpg') && !foreground.has(colour.file)
        const reach = scan ? (range * scanWidths.data) / scanWidths.colour : range
        consider(colour, surfaceScore(object, geometry, camera.position, distance, reach))
      }
    } else if (colour) {
      consider(colour, photoScore(object, geometry, camera, gl.domElement))
    }
  }
}

export function updateTextureDetail(
  {
    gl,
    scene,
    camera,
  }: {
    gl: WebGLRenderer
    scene: Scene
    camera: Camera
  },
  target?: Destination
) {
  if (!progressiveTextures) return
  if (dormant.size) releaseDormant(performance.now())
  if (!pending.size && !projections.size) {
    last.copy(camera.position)
    return
  }
  const now = performance.now()
  const travel = last.distanceToSquared(camera.position) > 45 ** 2
  if (!travel && now < nextSample && !(target && returning(target))) return
  nextSample = now + 120
  last.copy(camera.position)
  coverage(gl, scene, camera, now)
  if (projections.size) updateProjections(gl, camera, now, target)
  if (!pending.size) return

  // Two slots follow the camera, independently of the fixed opening set.
  let slots = 2
  const queue: Detail[] = []
  const stale: Detail[] = []
  for (const item of pending.values()) {
    if (item.paused) continue
    if (item.score < 1) {
      item.wantedSince = undefined
      if (item.retryAt === Infinity) item.retryAt = 0
      if (item.request && !item.preview) {
        if (travel) cancel(item)
        else if (!item.opening && item.lastWanted && now - item.lastWanted > 1500) stale.push(item)
      }
    } else {
      item.wantedSince ??= now
      item.lastWanted = now
      // On a busy link even a tiny thumbnail can spend several seconds
      // in the browser queue. Give other previews time to arrive before
      // treating a close surface as stalled. Bound this grace period too.
      const stalled =
        item.preview &&
        item.request &&
        (now - Math.max(item.wantedSince, lastPreview) > 3000 || now - item.wantedSince > 15000)
      // Ignore a single marginal sample while sweeping past a shop.
      const confirmed =
        !item.preview &&
        !item.request &&
        now >= item.retryAt &&
        (item.missing || item.score >= 1.5 || item.wantedSince < now)
      if (stalled || confirmed) queue.push(item)
    }
    if (item.preview && !item.request) void load(item)
    // Asphalt can remain in view all the way through a jump. Keep its
    // request, but count it in the new street's normal detail budget.
    if (item.request && !item.preview) {
      if (travel) item.opening = false
      if (!item.opening) slots--
    }
  }
  // Give a quick look back a chance to reuse the in-flight download.
  // Only preempt it if another surface now needs the slot.
  while (stale.length && queue.length && queue.length > slots) {
    cancel(stale.pop()!)
    slots++
  }
  queue.sort((a, b) => b.score - a.score)
  for (let i = 0; i < slots && i < queue.length; i++) {
    const item = queue[i]
    // A delayed preview can still finish while both slots are busy.
    // Only abandon it when we can start its replacement in this frame.
    if (item.preview) {
      cancel(item)
      item.preview = undefined
      item.missing = true
    }
    void load(item)
  }
}
