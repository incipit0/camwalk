import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { DrapedSurface } from './drapedSurface'
import { DrySurface } from './drySurface'
import { StaticTiles } from './staticTiles'
import type { GroundPoint } from './terrainDrape'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { surface, instanceDepth } from './materials'
import { profiling } from './startup'
import { progressiveTextures } from './textureDetail'
import { instancesPerGroup, prepareFittingDetail } from './fittingDetail'

type Vec = [number, number, number]
type Instance = { matrix: T.Matrix4; color: T.Color }
type Batch = { geometry: T.BufferGeometry; finish: string; instances: Instance[] }
const up = new T.Vector3(0, 1, 0)
const signBounds = new T.Sphere()
const signEye = new T.Vector3()

// Compile with the map in place, then paint only after frustum culling.
// The first close or sufficiently magnified face upgrades the shared image.
export function paintedSheet(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D, scale: number) => void,
  { anisotropy = 8, metresPerTexel }: { anisotropy?: number; metresPerTexel?: number } = {}
) {
  const map = new T.Texture()
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = anisotropy
  let previewFrame = -1
  let upgrade = false
  const onBeforeRender: T.Material['onBeforeRender'] = function (
    this: T.Material,
    renderer,
    _scene,
    camera,
    geometry,
    object
  ) {
    // A second material may reuse this sheet, as on the Boots emblem.
    if (map.image?.width === width) {
      this.onBeforeRender = T.Material.prototype.onBeforeRender
      return
    }
    // One turn can reveal several streets' worth of signs. Paint distant
    // ones at quarter size if the sheet still spans twice its projected width.
    // The first close view of either face upgrades the shared artwork.
    let preview = false
    if (
      !upgrade &&
      progressiveTextures &&
      camera instanceof T.PerspectiveCamera &&
      !renderer.xr.isPresenting &&
      geometry.boundingSphere
    ) {
      const sphere = signBounds.copy(geometry.boundingSphere).applyMatrix4(object.matrixWorld)
      const distance = sphere.distanceToPoint(signEye.setFromMatrixPosition(camera.matrixWorld))
      const span = metresPerTexel
        ? metresPerTexel * object.matrixWorld.getMaxScaleOnAxis()
        : (2 * sphere.radius) / Math.max(width, height)
      // A cropped river pass narrows its viewport and lens together.
      // Keep the same pixel budget as the uncropped reflection.
      const target = renderer.getRenderTarget()
      const scale = target ? target.viewport.w / target.height : 1
      const focalLength = renderer.domElement.height * scale * camera.projectionMatrix.elements[5] * 0.5
      // A measured atlas can cover a whole row of shops. Its bounding
      // sphere reaches into the street well ahead of the closest panel.
      const near = metresPerTexel ? 20 : 22
      preview = distance > near && (span * focalLength) / distance < 1 / 8
    }
    if (preview) {
      previewFrame = renderer.info.render.frame
      if (map.image) return
    } else if (map.image) {
      // Three can reuse a texture binding for consecutive faces with
      // the same material. Never invalidate it in the middle of a pass.
      if (previewFrame === renderer.info.render.frame) {
        upgrade = true
        return
      }
      map.dispose()
    }
    const image: HTMLCanvasElement = map.image ?? document.createElement('canvas')
    image.width = preview ? Math.ceil(width / 4) : width
    image.height = preview ? Math.ceil(height / 4) : height
    // This canvas is copied into a texture once, never composited on
    // the page. Avoid a separate GPU drawing queue on a busy turn.
    const ctx = image.getContext('2d', { willReadFrequently: true })!
    if (preview) ctx.scale(image.width / width, image.height / height)
    paint(ctx, image.width / width)
    map.image = image
    map.needsUpdate = true
    if (!preview) this.onBeforeRender = T.Material.prototype.onBeforeRender
  }
  return { map, onBeforeRender }
}

// A street can have tens of thousands of triangles in one finish. Grow the
// typed buffers together and trim once, avoiding large generic JS arrays.
// Keep the original coordinates until kerbs have been sampled for shelter.
class Faces {
  count = 0
  positions = new Float64Array(9 * 32)
  colors = new Float32Array(9 * 32)
  uv = new Float32Array(6 * 32)

  grow() {
    const { positions, colors, uv } = this
    this.positions = new Float64Array(positions.length * 2)
    this.colors = new Float32Array(colors.length * 2)
    this.uv = new Float32Array(uv.length * 2)
    this.positions.set(positions)
    this.colors.set(colors)
    this.uv.set(uv)
  }
}

// Slopes and crowned paving still take their UVs from the ground plane.
// A strict equal-height test collapses the long axis of a drained pavement
// into a few centimetres of texture. Explicit surveyed coordinates win.
export function projectsOnGround(a: Vec, b: Vec, c: Vec) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2]
  const u = c[0] - a[0],
    v = c[1] - a[1],
    w = c[2] - a[2]
  const nx = y * w - z * v,
    ny = z * u - x * w,
    nz = x * v - y * u
  return ny * ny > nx * nx + nz * nz
}

// Flat terrain receives the building shadows. Writing the same near-coplanar
// road, markings and lawn layers to the light's depth buffer creates moiré.
const citySurfaces = new Set(['grass', 'pavement', 'stone', 'asphalt', 'marking', 'flags'])
const receiverOnly = new Set([
  'xuMosaic',
  'xuGravel',
  'grass',
  'brindle',
  'york',
  'wornFlags',
  'pavers',
  'flags',
  'grate',
  'setts',
  'greenSetts',
  'graniteFan',
  'herringbone',
  'asphalt',
  'cobble',
  'aggregate',
  'pavement',
  'marking',
  'litter',
  'water',
  'light',
])

function paint(tint: string): [string, T.Color] {
  if (tint.startsWith('!')) return ['light', new T.Color(tint.slice(1))]
  const i = tint.indexOf(':')
  return [i < 0 ? 'matte' : tint.slice(0, i), new T.Color(tint.slice(i + 1))]
}

// A single street-furniture batch can span the whole city. A longer row
// has more to gain from culling, especially for the sun's 72 m shadow map.
// At one shadow span split from 24k triangles, at twice that distance
// from 12k, and so on. Keep the smallest draws intact even on long roads.
const shadowSpan = 72
function* spatialBatches(instances: Instance[], triangles: number): Generator<Instance[]> {
  const total = instances.length * triangles
  if (total >= 3000) {
    let west = Infinity,
      east = -Infinity,
      north = Infinity,
      south = -Infinity
    for (const { matrix } of instances) {
      const x = matrix.elements[12],
        z = matrix.elements[14]
      west = Math.min(west, x)
      east = Math.max(east, x)
      north = Math.min(north, z)
      south = Math.max(south, z)
    }
    const span = Math.max(east - west, south - north)
    if (total * span >= 24000 * shadowSpan) {
      const axis = east - west > south - north ? 12 : 14
      const mid = axis === 12 ? (west + east) / 2 : (north + south) / 2
      const a: Instance[] = [],
        b: Instance[] = []
      for (const item of instances) (item.matrix.elements[axis] < mid ? a : b).push(item)
      yield* spatialBatches(a, triangles)
      yield* spatialBatches(b, triangles)
      return
    }
  }
  yield instances
}

// Three scales each instance's sphere by its longest axis. That makes a
// thin railing as wide as it is long. Enclose the actual transformed boxes
// about the midpoint of this static group, using the same floats as the GPU.
function fitBounds(batch: T.InstancedMesh, live: boolean) {
  const { geometry, instanceMatrix } = batch
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox!
  const half = min.clone().negate().max(max)
  const m = instanceMatrix.array
  const bounds = new T.Box3()
  const point = new T.Vector3()
  for (let i = 0; i < m.length; i += 16) bounds.expandByPoint(point.fromArray(m, i + 12))
  const center = bounds.getCenter(new T.Vector3())
  // Accumulate local bounds for consecutive groups during the same scan.
  // Keep Kit's draw order, including coplanar trim on a shared wall.
  const groups =
    live && batch.count >= 128 ? new Float32Array(6 * Math.ceil(batch.count / instancesPerGroup)) : undefined
  const extent = (i: number) =>
    half.x * Math.abs(m[i]) + half.y * Math.abs(m[i + 4]) + half.z * Math.abs(m[i + 8])
  let radiusSq = 0,
    offset = 0
  bounds.makeEmpty()
  for (let i = 0; i < m.length; i += 16) {
    const x = m[i + 12],
      y = m[i + 13],
      z = m[i + 14]
    const dx = extent(i),
      dy = extent(i + 1),
      dz = extent(i + 2)
    const a = Math.abs(x - center.x) + dx,
      b = Math.abs(y - center.y) + dy,
      c = Math.abs(z - center.z) + dz
    radiusSq = Math.max(radiusSq, a * a + b * b + c * c)
    if (groups) {
      bounds.expandByPoint(point.set(x - dx, y - dy, z - dz))
      bounds.expandByPoint(point.set(x + dx, y + dy, z + dz))
      if ((i + 16) % (instancesPerGroup * 16) === 0 || i + 16 === m.length) {
        // Leave 2 mm for float rounding near a frustum edge.
        bounds.expandByScalar(0.002)
        bounds.min.toArray(groups, offset)
        bounds.max.toArray(groups, offset + 3)
        offset += 6
        bounds.makeEmpty()
      }
    }
  }
  batch.boundingSphere = new T.Sphere(center, Math.sqrt(radiusSq))
  return groups
}

// A district can have dozens of unique cylinder tapers for lamps, bollards
// and ironwork. Bake only a handful of copies per shape to bound vertex
// storage. Textured surfaces need their instance matrices for metre UVs.
function bakeFittings(batches: Batch[], root: T.Group) {
  const baked = new Set<Batch>()
  for (const finish of ['metal', 'matte']) {
    const fittings = batches.filter(
      (b) => b.finish === finish && b.geometry instanceof T.CylinderGeometry && b.instances.length <= 4
    )
    if (fittings.length < 2) continue
    const parts: T.BufferGeometry[] = []
    for (const batch of fittings) {
      for (const { matrix, color } of batch.instances) {
        const part = new T.BufferGeometry().copy(batch.geometry).applyMatrix4(matrix)
        const colors = new Float32Array(part.attributes.position.count * 3)
        for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
        part.setAttribute('color', new T.BufferAttribute(colors, 3))
        parts.push(part)
      }
      batch.geometry.dispose()
      baked.add(batch)
    }
    const material = surface(finish)
    material.vertexColors = true
    const mesh = new T.Mesh(mergeGeometries(parts), material)
    mesh.castShadow = mesh.receiveShadow = true
    root.add(mesh)
    for (const part of parts) part.dispose()
  }
  return baked
}

function faceColours(rgb: Float32Array, compact: boolean) {
  if (!compact) return new T.Float32BufferAttribute(rgb, 3)
  const packed = new Uint16Array(rgb.length)
  for (let i = 0; i < rgb.length; i++) {
    const c = rgb[i]
    if (c < 0 || c > 1) return new T.Float32BufferAttribute(rgb, 3)
    packed[i] = Math.round(c * 65535)
  }
  return new T.BufferAttribute(packed, 3, true)
}

// Kit faces are non-indexed. Three normalizes each of the three copies
// separately. Round the cross product to float first, just as its buffer
// does, and normalize each triangle only once.
function faceNormals(positions: ArrayLike<number>, compact: boolean) {
  const normals = compact ? new Int16Array(positions.length) : new Float32Array(positions.length)
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  for (let i = 0; i < positions.length; i += 9) {
    b.fromArray(positions, i + 3)
    a.fromArray(positions, i).sub(b)
    c.fromArray(positions, i + 6)
      .sub(b)
      .cross(a)
    c.set(Math.fround(c.x), Math.fround(c.y), Math.fround(c.z)).normalize()
    if (compact) c.multiplyScalar(32767).round()
    normals[i] = normals[i + 3] = normals[i + 6] = c.x
    normals[i + 1] = normals[i + 4] = normals[i + 7] = c.y
    normals[i + 2] = normals[i + 5] = normals[i + 8] = c.z
  }
  const attribute = new T.BufferAttribute(normals, 3, compact)
  attribute.needsUpdate = true
  return attribute
}

// A world painter can mix sloping paving, rigid buildings and absolute
// river geometry. Local models (including single-building exports) keep
// their authored origin. Survey collectors may implement just the parts
// of this interface whose geometry they want to capture.
export function absolute(k: Kit, paint: () => void) {
  if (k.absolute) k.absolute(paint)
  else paint()
}
export function terrain(k: Kit, paint: () => void) {
  if (k.place) k.place(true, paint)
  else paint()
}
export function rigid(k: Kit, level: number, paint: () => void) {
  if (k.place) k.place(level, paint)
  else paint()
}

// Thousands of small masonry and woodwork pieces share a few instanced draws.
export class Kit {
  // A few frontage painters also supply adjacent street surfaces. Leave
  // those in the district when baking an individual building for reuse.
  constructor(readonly scope: 'district' | 'building' = 'district') {}

  private root = new T.Group()
  private level: true | number = 0
  place(level: true | number, paint: () => void) {
    const previous = this.level
    this.level = this.scope === 'building' ? 0 : level
    try {
      paint()
    } finally {
      this.level = previous
    }
  }
  absolute(paint: () => void) {
    this.place(0, paint)
  }
  attach(object: T.Object3D) {
    this.root.add(object)
  }
  private batches = new Map<string, Batch>()
  private base = new T.Matrix4()
  private signs = new Map<string, T.MeshStandardMaterial>()
  private faces = new Map<string, Faces>()
  // Regional meshes already live in streamed districts. The always
  // mounted city ground needs its own partition for the largest finishes.
  tileGround = false
  private groundFaces = new Map<string, DrapedSurface>()
  private dry = new DrySurface()
  private groundKerbs: (readonly [number, number, number, number])[] = []
  // Geometry takes copies of these values. Keep parsing and scratch storage
  // local to one build, even when walking through many different districts.
  private palette = new Map<string, [string, T.Color]>()
  private point = new T.Vector3()
  private scale = new T.Vector3()
  private angles = new T.Euler()
  private rotation = new T.Quaternion()
  private turn(rx: number, ry: number, rz: number) {
    if (rx === 0 && ry === 0 && rz === 0) return
    return this.rotation.setFromEuler(this.angles.set(rx, ry, rz))
  }
  private tint(value: string) {
    let entry = this.palette.get(value)
    if (!entry) {
      entry = paint(value)
      this.palette.set(value, entry)
    }
    return entry
  }
  // Transform a planting point or doorpost into the survey coordinates of
  // its parent. The return value is a world datum for rigid placement.
  ground(x: number, z: number) {
    const m = this.base.elements
    return terrainHeight(x * m[0] + z * m[8] + m[12], x * m[2] + z * m[10] + m[14])
  }
  at(x: number, y: number, z: number, yaw: number, paint: () => void) {
    const before = this.base
    this.base = before.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z))
    try {
      paint()
    } finally {
      this.base = before
    }
  }
  private instance(
    key: string,
    make: () => T.BufferGeometry,
    point: Vec,
    size: Vec,
    tint: string,
    rotation?: T.Quaternion
  ) {
    const [finish, color] = this.tint(tint)
    const id = finish + key
    let batch = this.batches.get(id)
    if (!batch) {
      batch = { geometry: make(), finish, instances: [] }
      this.batches.set(id, batch)
    }
    // Most masonry is aligned with its parent façade. Its local matrix
    // only scales the three base axes and moves the origin.
    const position = this.point.fromArray(point)
    const scale = this.scale.fromArray(size)
    const matrix = rotation
      ? new T.Matrix4().compose(position, rotation, scale).premultiply(this.base)
      : this.base.clone().scale(scale).setPosition(position.applyMatrix4(this.base))
    const m = matrix.elements
    if (this.level === true) {
      const x = m[12],
        z = m[14]
      // Follow both ends of a rail or boundary wall. Keep vertical posts
      // upright. A building's rigid paint never enters this branch.
      if (key === 'box' && Math.max(size[0], size[2]) >= 1 && Math.min(size[0], size[2]) < 0.75) {
        const i = size[0] > size[2] ? 0 : 8
        const dx = m[i] * 0.5,
          dz = m[i + 2] * 0.5
        const a = terrainHeight(x - dx, z - dz),
          b = terrainHeight(x + dx, z + dz)
        m[i + 1] += b - a
        m[13] += (a + b) * 0.5
      } else m[13] += terrainHeight(x, z)
    } else m[13] += this.level
    batch.instances.push({ matrix, color })
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, rx = 0, ry = 0, rz = 0) {
    // Project painted dashes and stencils onto the same facets as the
    // carriageway. A chord through a fold can bury half the stripe. Keep
    // vertical kerb ticks and the raised toucan platforms as solid objects.
    if (
      this.level === true &&
      !rx &&
      !rz &&
      h <= 0.01 &&
      color.startsWith('marking:') &&
      y + this.base.elements[13] <= 0.04
    ) {
      const a = w / 2,
        b = d / 2
      return this.at(x, y + h / 2, z, ry, () =>
        this.convexGround(
          [
            [-a, -b],
            [-a, b],
            [a, b],
            [a, -b],
          ],
          0,
          color
        )
      )
    }
    this.instance('box', () => new T.BoxGeometry(), [x, y, z], [w, h, d], color, this.turn(rx, ry, rz))
  }
  cyl(
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    color: string,
    sides = 12,
    rx = 0,
    ry = 0,
    rz = 0
  ) {
    const r = Math.max(top, bottom, 0.0001),
      a = top / r,
      b = bottom / r
    this.instance(
      'c' + sides + '_' + a.toFixed(3) + '_' + b.toFixed(3),
      () => new T.CylinderGeometry(a, b, 1, sides),
      [x, y, z],
      [r, h, r],
      color,
      this.turn(rx, ry, rz)
    )
  }
  rod(x: number, y: number, z: number, X: number, Y: number, Z: number, r: number, color: string, sides = 8) {
    const v = this.point.set(X - x, Y - y, Z - z)
    const length = v.length()
    if (length < 0.00001) return
    this.instance(
      'c' + sides + '_1.000_1.000',
      () => new T.CylinderGeometry(1, 1, 1, sides),
      [(x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5],
      [r, length, r],
      color,
      this.rotation.setFromUnitVectors(up, v.normalize())
    )
  }
  ball(x: number, y: number, z: number, a: number, b: number, d: number, color: string) {
    this.instance('ball', () => new T.IcosahedronGeometry(1, 1), [x, y, z], [a, b, d], color)
  }
  private groundSurface(finish: string) {
    let draped = this.groundFaces.get(finish)
    if (!draped)
      this.groundFaces.set(finish, (draped = new DrapedSurface(this.tileGround && citySurfaces.has(finish))))
    return draped
  }
  // Clip a level, convex outline before triangulating. Long arbitrary
  // diagonals through a meadow would subdivide every cell they cross.
  convexGround(points: [number, number][], y: number, color: string) {
    const ring = points.map(([x, z]): Vec => [x, y, z])
    if (this.level !== true) {
      for (let i = 2; i < ring.length; i++) this.tri(ring[0], ring[i - 1], ring[i], color)
      return
    }
    const [finish, rgb] = this.tint(color)
    for (const p of ring) this.point.fromArray(p).applyMatrix4(this.base).toArray(p)
    for (let i = 2; i < ring.length; i++) this.dry.tri(ring[0], ring[i - 1], ring[i], finish)
    this.groundSurface(finish).addConvex(ring, rgb)
  }
  // The ends AB and CD are vertical. Cut the top and foot together
  // at terrain boundaries. A ramp narrows to one point at road level.
  groundWall(a: Vec, b: Vec, c: Vec, d: Vec, color: string) {
    const left = a[1] !== b[1],
      right = c[1] !== d[1]
    if (!left && !right) return
    const ends = !left ? [a, c, d] : !right ? [a, b, c] : [a, b, c, d]
    if (this.level !== true) {
      for (let i = 2; i < ends.length; i++) this.tri(a, ends[i - 1], ends[i], color)
      return
    }
    const [finish, rgb] = this.tint(color)
    const ring = ends.map((p): GroundPoint => {
      const v = this.point.fromArray(p).applyMatrix4(this.base)
      const q: GroundPoint = [v.x, v.y, v.z]
      q.uv = [p[0], p[1]]
      return q
    })
    this.groundSurface(finish).addConvex(ring, rgb)
  }
  // Optional factors shade individual corners of a rigid face in linear light.
  tri(a: Vec, b: Vec, c: Vec, color: string, coords?: [number, number][], shade?: Vec) {
    const [finish, rgb] = this.tint(color)
    const flat = !coords && projectsOnGround(a, b, c)
    if (this.level === true) {
      if (shade) throw new Error('Terrain clipping requires a uniform triangle tint')
      const project = (p: Vec, i: number) => {
        const v = this.point.fromArray(p).applyMatrix4(this.base)
        const q: GroundPoint = [v.x, v.y, v.z]
        if (!flat) q.uv = coords ? coords[i] : [p[0], p[1]]
        return q
      }
      const p = project(a, 0),
        q = project(b, 1),
        r = project(c, 2)
      // The shelter atlas needs the original kerb line. Clipping would
      // break it into many short lines at unrelated survey boundaries.
      if ((finish === 'grate' || finish === 'stone' || finish === 'metal') && p[1] >= -0.1 && p[1] <= 0.13) {
        const d = Math.hypot(r[0] - p[0], r[2] - p[2])
        if (d >= 0.21 && Math.abs((q[0] - p[0]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[0] - p[0])) <= 0.35 * d)
          this.groundKerbs.push([p[0], p[2], r[0], r[2]])
      }
      this.dry.tri(p, q, r, finish)
      this.groundSurface(finish).add(p, q, r, rgb)
      return
    }
    let face = this.faces.get(finish)
    if (!face) {
      face = new Faces()
      this.faces.set(finish, face)
    }
    let i = face.count * 9
    let j = face.count * 6
    if (i === face.positions.length) face.grow()
    face.count++
    const { positions, colors, uv } = face
    for (let n = 0; n < 3; n++) {
      const p = n === 0 ? a : n === 1 ? b : c
      const v = this.point.fromArray(p).applyMatrix4(this.base)
      positions[i] = v.x
      positions[i + 1] = v.y + this.level
      positions[i + 2] = v.z
      const light = shade?.[n] ?? 1
      colors[i] = rgb.r * light
      colors[i + 1] = rgb.g * light
      colors[i + 2] = rgb.b * light
      i += 3
      uv[j++] = coords ? coords[n][0] : flat ? v.x : p[0]
      uv[j++] = coords ? coords[n][1] : flat ? -v.z : p[1]
    }
  }
  sign(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    text: string,
    background: string,
    foreground: string,
    yaw = 0,
    style?: {
      font?: string
      weight?: number
      height?: number
      border?: boolean
      tracking?: number
      pixelsPerMetre?: number
      raised?: boolean
      smallCaps?: boolean
      vertical?: boolean
    }
  ) {
    const width = Math.max(
      128,
      Math.min(style?.pixelsPerMetre ? 2048 : 1024, Math.round((style?.pixelsPerMetre ?? 265) * w))
    )
    const height = Math.max(48, Math.min(1024, Math.round((width * h) / w)))
    // Opposite faces of hanging signs often use the same artwork. Keep it
    // within this Kit so disposeGroup releases it with the rest of the tile.
    const key = JSON.stringify([width, height, text, background, foreground, style])
    let material = this.signs.get(key)
    if (!material) {
      const options = style && { ...style }
      const { map, onBeforeRender } = paintedSheet(
        width,
        height,
        (ctx) => {
          ctx.fillStyle = background
          ctx.fillRect(0, 0, width, height)
          ctx.fillStyle = ctx.strokeStyle = foreground
          const line = Math.max(1.2, Math.min(height, width) * 0.027)
          ctx.lineWidth = line
          if (options?.border ?? !options)
            ctx.strokeRect(line * 2, line * 2, width - line * 4, height - line * 4)
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          const size = height * (options?.height ?? 0.68)
          ctx.font =
            (options?.smallCaps ? 'small-caps ' : '') +
            (options?.weight ?? 700) +
            ' ' +
            size +
            'px ' +
            (options?.font ?? 'Georgia,serif')
          if (options?.tracking) ctx.letterSpacing = options.tracking * size + 'px'
          const metrics = ctx.measureText(text)
          const baseline = (height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2
          const maxWidth = width * (options?.border === false ? 0.969 : 0.906)
          if (options?.raised) {
            ctx.fillStyle = 'rgba(9,8,7,.5)'
            ctx.fillText(text, width * 0.5 + size * 0.016, baseline + size * 0.038, maxWidth)
            ctx.fillStyle = foreground
          }
          ctx.fillText(text, width / 2, baseline, maxWidth)
        },
        { anisotropy: options?.pixelsPerMetre ? 12 : 4 }
      )
      material = new T.MeshStandardMaterial({
        map,
        roughness: 0.53,
        emissiveMap: map,
        emissive: 0x534c42,
        alphaTest: background === 'transparent' ? 0.42 : 0,
      })
      material.onBeforeRender = onBeforeRender
      this.signs.set(key, material)
    }
    const mesh = new T.Mesh(new T.PlaneGeometry(w, h), material)
    mesh.rotation.y = yaw
    if (style?.vertical) mesh.rotateZ(-Math.PI / 2)
    mesh.position.set(x, y, z)
    this.mountSign(mesh)
  }
  // A wall can also share one print sheet across several panels.
  // Keep the same local +Z front, culling and export path as a sign.
  mountSign(mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>) {
    mesh.userData.sign = true
    mesh.receiveShadow = true
    mesh.applyMatrix4(this.base)
    mesh.position.y += this.level === true ? terrainHeight(mesh.position.x, mesh.position.z) : this.level
    this.root.add(mesh)
  }
  // Only the street builder needs to weather the edges of its kerbs.
  *kerbs() {
    yield* this.groundKerbs
    for (const finish of ['grate', 'stone', 'metal']) {
      const face = this.faces.get(finish)
      if (!face) continue
      const p = face.positions
      for (let j = 0; j < face.count * 9; j += 9) {
        const x = p[j],
          z = p[j + 2]
        const y = p[j + 1] - (this.level === true ? terrainHeight(x, z) : this.level)
        if (y > 0.13 || y < -0.1) continue
        const u = p[j + 3],
          v = p[j + 5],
          a = p[j + 6],
          b = p[j + 8]
        // A long edge with a transverse extent below 35 cm. Reject walls
        // and broad stone aprons so they do not stain the empty square.
        const d = Math.hypot(a - x, b - z)
        if (d < 0.21 || Math.abs((u - x) * (b - z) - (v - z) * (a - x)) > 0.35 * d) continue
        yield [x, z, a, b] as const
      }
    }
  }
  finish() {
    const materials = new Map<string, T.Material>()
    const batches = Array.from(this.batches.values())
    const baked = bakeFittings(batches, this.root)
    for (const item of batches) {
      if (baked.has(item)) continue
      const { geometry, finish, instances } = item
      let material = materials.get(finish)
      if (!material) {
        material = surface(finish, true)
        if (this.scope === 'building') material.name = finish
        materials.set(finish, material)
      }
      // Keep the existing draw order for transparent panes. Opaque parts
      // share the same geometry and each instance still has one transform.
      const triangles = (geometry.index ?? geometry.attributes.position).count / 3
      const groups = material.transparent ? [instances] : spatialBatches(instances, triangles)
      for (const group of groups) {
        const batch = new T.InstancedMesh(geometry, material, group.length)
        group.forEach(({ matrix, color }, i) => {
          batch.setMatrixAt(i, matrix)
          batch.setColorAt(i, color)
        })
        batch.castShadow = !['light', 'glass', 'leaded', 'plateGlass'].includes(finish)
        batch.receiveShadow = finish !== 'light'
        // Cutouts still need the depth variant for their own alpha test.
        if (batch.castShadow && !material.transparent && !material.alphaTest)
          batch.customDepthMaterial = instanceDepth
        if (material.transparent) batch.computeBoundingSphere()
        else {
          const live = progressiveTextures && this.scope === 'district'
          const ranges = fitBounds(batch, live)
          if (live) prepareFittingDetail(batch, ranges)
        }
        this.root.add(batch)
      }
    }
    const add = (
      geometry: T.BufferGeometry,
      finish: string,
      mat = surface(finish),
      parent: T.Object3D = this.root
    ) => {
      if (this.scope === 'building') mat.name = finish
      mat.vertexColors = true
      mat.side = T.DoubleSide
      const mesh = new T.Mesh(geometry, mat)
      mesh.castShadow = !receiverOnly.has(finish)
      mesh.receiveShadow = finish !== 'light'
      parent.add(mesh)
    }
    const tiles = this.tileGround ? new StaticTiles() : null
    this.groundFaces.forEach((pieces, finish) => {
      const mat = surface(finish)
      mat.userData.draped = true
      const parent = tiles && receiverOnly.has(finish) ? tiles : this.root
      for (const g of pieces.geometries()) add(g, finish, mat, parent)
    })
    if (tiles?.children.length) this.root.add(tiles)
    this.faces.forEach(({ count, positions, colors, uv }, finish) => {
      // These finishes use only vertex tint in the walk. Keep full attributes
      // for exports, atlas work, textured masonry and surveyed road surfaces.
      const plain =
        progressiveTextures &&
        this.scope === 'district' &&
        (finish === 'matte' || finish === 'metal' || finish === 'light')
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions.subarray(0, count * 9), 3))
      geometry.setAttribute('color', faceColours(colors.subarray(0, count * 9), plain))
      geometry.setAttribute('normal', faceNormals(geometry.attributes.position.array, plain))
      if (!plain) geometry.setAttribute('uv', new T.Float32BufferAttribute(uv.subarray(0, count * 6), 2))
      add(geometry, finish)
    })
    this.dry.finish(this.root, this.tileGround)
    return this.root
  }
}
// A district has one painter for the live walk, survey and export. A
// synchronous caller drains the same sections without yielding to a frame.
export function inSections<A extends unknown[]>(sections: (kit: Kit, ...args: A) => Iterator<void>) {
  return {
    sections,
    paint(kit: Kit, ...args: A) {
      const work = sections(kit, ...args)
      while (!work.next().done) continue
    },
  }
}

function measured<T>(work: () => T) {
  if (!profiling()) return work()
  const start = performance.now()
  const result = work()
  performance.measure('camwalk:geometry', { start })
  return result
}

export function build(paint: (k: Kit) => void) {
  return measured(() => {
    const k = new Kit()
    paint(k)
    return k.finish()
  })
}

// Nothing is attached or uploaded until finish. A cancelled job can just
// drop this closure, including its partial CPU batches.
export function beginBuild(sections: (k: Kit) => Iterator<void>) {
  const kit = new Kit()
  const work = sections(kit)
  return (until: number) =>
    measured(() => {
      while (!work.next().done) {
        if (performance.now() >= until) return
      }
      return kit.finish()
    })
}
export function disposeGroup(root: T.Object3D, source: 'kit' | 'imported' = 'kit') {
  const mats = new Set<T.Material>()
  const geometries = new Set<T.BufferGeometry>()
  root.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      geometries.add(obj.geometry)
      for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) mats.add(m)
    }
  })
  for (const geometry of geometries) geometry.dispose()
  // Kit materials borrow their normal and roughness maps. Imported
  // materials can own those maps and share one texture across slots.
  const maps = source === 'imported' ? new Set<T.Texture>() : undefined
  for (const m of mats) {
    if (maps) {
      for (const value of Object.values(m)) if (value instanceof T.Texture) maps.add(value)
    } else if ('map' in m && m.map instanceof T.Texture && !m.map.userData.shared) m.map.dispose()
    m.dispose()
  }
  if (maps) for (const map of maps) if (!map.userData.shared) map.dispose()
}
