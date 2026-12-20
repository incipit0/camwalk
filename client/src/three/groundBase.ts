import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../geo'
import { absolute, type Kit } from './kit'
import { surface } from './materials'
import { StaticTiles } from './staticTiles'
import { groundNormals } from './drapedSurface'
import { TerrainBuffer, terrainFaces } from './terrainMesh'

type Layer = 'grass' | 'pavement'
const [[west, north], [east, south]] = city.bounds

// Only the handful of infill faces straddling the old central survey
// need trimming. Let grass extend one triangle beneath the stone lip.
function trim(ring: Vec2[], axis: 0 | 1, limit: number, sign: number) {
  const clipped: Vec2[] = []
  let a = ring.at(-1)!
  for (const b of ring) {
    const ad = sign * (a[axis] - limit),
      bd = sign * (b[axis] - limit)
    if (ad * bd < 0) {
      const t = ad / (ad - bd)
      clipped.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
    if (bd >= 0) clipped.push(b)
    a = b
  }
  return clipped
}

type Tile = ReturnType<TerrainBuffer['finish']>
type Bank = (x: number, z: number, u: number, v: number) => void

// Emit one row of indexed tiles at a time. A single city-wide draw would
// send the entire survey to the GPU on every street and reflection pass.
export function groundTiles(emit: (layer: Layer, tile: Tile) => void, bank?: Bank) {
  const tiles = new Map<number, TerrainBuffer>()
  let row = Infinity
  function flush() {
    for (const [id, buffer] of tiles) emit(id & 1 ? 'pavement' : 'grass', buffer.finish(Uint16Array))
    tiles.clear()
  }
  function tile(id: number) {
    let buffer = tiles.get(id)
    if (!buffer) {
      buffer = new TerrainBuffer()
      tiles.set(id, buffer)
    }
    return buffer
  }
  terrainFaces(
    false,
    (x, z, u, v, r, s) => {
      const cx = (x + u + r) / 3,
        cz = (z + v + s) / 3
      const h = cz >= -512 && cz < 512 ? 128 : 512
      const w = cx >= -512 && cx < 512 ? h : 512
      const next = Math.floor(cz / h) * h
      if (next !== row) {
        flush()
        row = next
      }
      // Tile origins are even metres. Use the spare bit for material.
      const id = Math.floor(cx / w) * w
      const left = Math.min(x, u, r),
        right = Math.max(x, u, r)
      const top = Math.min(z, v, s),
        bottom = Math.max(z, v, s)
      if (left >= west && right <= east && top >= north && bottom <= south) {
        tile(id + 1).face(x, z, u, v, r, s)
        return
      }
      tile(id).face(x, z, u, v, r, s)
      if (right <= west || left >= east || bottom <= north || top >= south) return
      let ring: Vec2[] = [
        [x, z],
        [u, v],
        [r, s],
      ]
      if (left < west) ring = trim(ring, 0, west, 1)
      if (right > east) ring = trim(ring, 0, east, -1)
      if (top < north) ring = trim(ring, 1, north, 1)
      if (bottom > south) ring = trim(ring, 1, south, -1)
      for (let i = 2; i < ring.length; i++) tile(id + 1).face(...ring[0], ...ring[i - 1], ...ring[i])
    },
    bank
  )
  flush()
}

// Close every exposed shore down through the waterline. Keep the face
// exactly on the mapped edge so the college masonry, quays and landing
// stages can project in front without a second wall through their fronts.
function bankWall(
  k: Pick<Kit, 'tri'>,
  x: number,
  z: number,
  u: number,
  v: number,
  t: number,
  end: number,
  college: boolean
) {
  const a = Math.max(terrainHeight(x, z) - 0.04, 0)
  const b = Math.max(terrainHeight(u, v) - 0.04, 0)
  const stain = (x: number, z: number) => 0.076 + 0.027 * Math.sin(x * 3.2 - z * 1.43)
  const p = Math.min(a, stain(x, z)),
    q = Math.min(b, stain(u, v))
  function strip(y: number, h: number, top: number, far: number, tint: string) {
    if (top > y)
      k.tri([x, y, z], [u, h, v], [x, top, z], tint, [
        [t, y],
        [end, h],
        [t, top],
      ])
    if (far > h)
      k.tri([u, h, v], [u, far, v], [x, top, z], tint, [
        [end, h],
        [end, far],
        [t, top],
      ])
  }
  strip(-0.16, -0.16, p, q, college ? '#49432e' : 'rubble:#818167')
  strip(p, q, a, b, college ? 'rubble:#ae9f87' : 'rubble:#c1b79f')
}

// The survey emits bank segments by cell, often in opposite directions.
// Walk the connected sections so the stone courses continue through the
// cuts. U measures distance along the bank, V is height above the Cam.
export function bankWalls(k: Pick<Kit, 'tri'>) {
  const ends = new Map<number, number>()
  const points: { x: number; z: number; next: number; t: number }[] = []
  function endpoint(x: number, z: number) {
    // Shore coordinates are integer millimetres. Only unmatched endpoints
    // stay in the map while the survey rows pass through.
    const key = Math.round(x * 1000) * 8192000 + Math.round(z * 1000)
    const other = ends.get(key)
    const i = points.length
    points.push({ x, z, next: other ?? -1, t: NaN })
    if (other === undefined) ends.set(key, i)
    else {
      points[other].next = i
      ends.delete(key)
    }
  }
  const edge: Bank = (x, z, u, v) => {
    // Keep the existing backing beneath the hand-built college walls.
    if (x > -270 && z < 310 && z > -450) {
      const t = Math.abs(u - x) >= Math.abs(v - z) ? x : z
      bankWall(k, x, z, u, v, t, t + Math.hypot(u - x, v - z), true)
      return
    }
    endpoint(x, z)
    endpoint(u, v)
  }
  function follow(i: number) {
    let distance = 0
    while (i >= 0 && Number.isNaN(points[i].t)) {
      // Consecutive pairs are the two ends of the same segment.
      const a = points[i],
        b = points[i ^ 1]
      a.t = distance
      distance += Math.hypot(b.x - a.x, b.z - a.z)
      b.t = distance
      // Wrap between segments on the rubble scan's 2.5 m repeat. Over
      // the full 8 km chain float32 UVs otherwise lose short edge detail.
      distance %= 2.5
      i = b.next
    }
  }
  function finish() {
    for (const i of ends.values()) follow(i)
    for (let i = 0; i < points.length; i += 2) {
      const a = points[i],
        b = points[i + 1]
      if (Number.isNaN(a.t)) follow(i) // Closed island.
      bankWall(k, a.x, a.z, b.x, b.z, a.t, b.t, false)
    }
  }
  return { edge, finish }
}

// Rows in both survey resolutions often form a regular 32 × 32 tile.
// The coastline, boundary and infill change the topology of some tiles.
// Keep one immutable candidate per length and check every element on a hit.
// All tiles in this group are built and disposed together.
function tileIndices() {
  const byCount = new Map<number, T.BufferAttribute>()
  return (indices: Uint16Array | Uint32Array) => {
    if (!(indices instanceof Uint16Array)) return new T.BufferAttribute(indices, 1)
    const prior = byCount.get(indices.length)
    if (prior) {
      const data = prior.array
      for (let i = 0; i < indices.length; i++) {
        if (data[i] !== indices[i]) return new T.BufferAttribute(indices, 1)
      }
      return prior
    }
    const attribute = new T.BufferAttribute(indices, 1)
    byCount.set(indices.length, attribute)
    return attribute
  }
}

// Each layer has one fixed tint. Keep the same normalised RGB data and
// component count for every tile, including cropped boundary tiles.
function tileColours(tints: Record<Layer, T.Color>) {
  const byCount = {
    grass: new Map<number, T.BufferAttribute>(),
    pavement: new Map<number, T.BufferAttribute>(),
  }
  return (layer: Layer, length: number) => {
    const prior = byCount[layer].get(length)
    if (prior) return prior
    const rgb = new Uint8Array(length)
    const color = tints[layer]
    const red = Math.round(color.r * 255),
      green = Math.round(color.g * 255),
      blue = Math.round(color.b * 255)
    for (let i = 0; i < length; i += 3) {
      rgb[i] = red
      rgb[i + 1] = green
      rgb[i + 2] = blue
    }
    const attribute = new T.BufferAttribute(rgb, 3, true)
    byCount[layer].set(length, attribute)
    return attribute
  }
}

export function groundBase(k: Kit) {
  const group = new StaticTiles()
  const materials = { grass: surface('grass'), pavement: surface('pavement') }
  materials.pavement.userData.draped = true
  for (const material of Object.values(materials)) {
    material.vertexColors = true
    material.side = T.DoubleSide
  }
  const tints = { grass: new T.Color('#84994d'), pavement: new T.Color('#dbd8cc') }
  const indexFor = tileIndices()
  const colourFor = tileColours(tints)
  const banks = bankWalls(k)
  absolute(k, () => {
    groundTiles((layer, { vertices, indices }) => {
      const geometry = new T.BufferGeometry()
      const uv = new Float32Array((vertices.length / 3) * 2)
      const delta = layer === 'grass' ? -0.1 : -0.085
      for (let i = 0, j = 0; i < vertices.length; i += 3) {
        vertices[i + 1] += delta
        uv[j++] = vertices[i]
        uv[j++] = -vertices[i + 2]
      }
      geometry.setAttribute('position', new T.BufferAttribute(vertices, 3))
      geometry.setAttribute('uv', new T.BufferAttribute(uv, 2))
      geometry.setAttribute('color', colourFor(layer, vertices.length))
      geometry.setIndex(indexFor(indices))
      geometry.setAttribute('normal', groundNormals(vertices, indices))
      geometry.computeBoundingBox()
      geometry.boundingSphere = geometry.boundingBox!.getBoundingSphere(new T.Sphere())
      const mesh = new T.Mesh(geometry, materials[layer])
      mesh.receiveShadow = true
      group.add(mesh)
    }, banks.edge)
    banks.finish()
  })
  k.attach(group)
}
