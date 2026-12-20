import { camDeckHeight, terrainHeight } from '@camwalk/shared'
import { BufferGeometry, Float32BufferAttribute, Uint8BufferAttribute } from 'three'
import type { Vec2 } from '../geo'
import { clipTerrainTriangle } from './terrainDrape'
import { pavementLift } from './pavementHeight'
import { pembrokeLift } from './pembrokePlan'
import { inCam } from './terrainMesh'
import { walkHeight } from './walkHeight'

type Point = [number, number, number] & { uv?: Vec2; ground?: number; deck?: boolean }
type Footprint = { pos: Vec2; r: number; h: number; absolute?: boolean }

// Bake short indexed tiles. Adjacent terrain cuts meet at the same
// millimetre, so only the first needs a paving and water lookup.
function shadowTile() {
  const positions: number[] = [],
    shades: number[] = [],
    indices: number[] = []
  const cache = new Map<number, number>()
  function index(p: Point) {
    const x = Math.fround(p[0]),
      z = Math.fround(p[2])
    const shade = Math.round(p.uv![0] * 255)
    const key = (Math.round(x * 1000) * 2000000 + Math.round(z * 1000)) * 512 + shade + (p.deck ? 256 : 0)
    const cached = cache.get(key)
    if (cached !== undefined) return cached
    // Leave the water clear even where a wall or a tree hugs the bank.
    if (p.deck ? p.ground === undefined : inCam(x, z)) return -1
    // Silver Street asphalt and edge stones reach 8 mm above the deck.
    const lift = p.deck
      ? Math.max(0.008, p[1], pavementLift(p[0], p[2]))
      : Math.max(pavementLift(x, z), pembrokeLift(x, z))
    const i = shades.length
    // Cut points share the index cache. Sample only the first use and
    // keep the original precision until the final typed array conversion.
    const base = p.ground ?? terrainHeight(p[0], p[2])
    positions.push(x, base + (lift > 0 ? lift + 0.004 : -0.004), z)
    shades.push(shade)
    cache.set(key, i)
    return i
  }
  function face(a: Point, b: Point, c: Point) {
    const i = index(a),
      j = index(b),
      k = index(c)
    if (i >= 0 && j >= 0 && k >= 0 && i !== j && j !== k && k !== i) indices.push(i, j, k)
  }
  function finish() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('shade', new Uint8BufferAttribute(shades, 1, true))
    geometry.setIndex(indices)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    return geometry
  }
  return { face, finish }
}

// Shade is the square root of opacity. Interpolating it across cuts in
// the drape's UV channel preserves the soft quadratic falloff.
function vertex(x: number, z: number, shade: number, deck = false) {
  const point: Point = [x, 0, z]
  point.uv = [shade, 0]
  point.ground = deck ? camDeckHeight(x, z) : terrainHeight(x, z)
  point.deck = deck
  return point
}
function flat(a: Point, b: Point) {
  if (Math.abs(a[0] - b[0]) > 3 || Math.abs(a[2] - b[2]) > 3) return false
  const h = terrainHeight((a[0] + b[0]) / 2, (a[2] + b[2]) / 2)
  return Math.abs(h - (a.ground! + b.ground!) / 2) < 0.003
}

export function groundShadowMesh() {
  const tiles = new Map<number, ReturnType<typeof shadowTile>>()
  function face(a: Point, b: Point, c: Point) {
    const key = Math.floor(a[0] / 128) * 256 + Math.floor(a[2] / 128)
    let tile = tiles.get(key)
    if (!tile) tiles.set(key, (tile = shadowTile()))
    tile.face(a, b, c)
  }
  function drape(a: Point, b: Point, c: Point) {
    // A flat, small contact patch fits inside the 4 mm surface offset.
    if (flat(a, b) && flat(b, c) && flat(c, a)) {
      const h = terrainHeight((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)
      if (Math.abs(h - (a.ground! + b.ground! + c.ground!) / 3) < 0.003) return face(a, b, c)
    }
    clipTerrainTriangle(a, b, c, face)
  }
  function band(points: Vec2[], width: number, shade: number, closed = true, gate = false) {
    const n = points.length
    const normals = points.map(([x, z], i) => {
      const [u, v] = points[(i + 1) % n]
      const d = Math.hypot(u - x, v - z) || 1
      return [(v - z) / d, (x - u) / d]
    })
    const edge = points.map(([x, z], i) => {
      const [a, b] = normals[i === 0 && !closed ? 0 : (i + n - 1) % n]
      const [c, d] = normals[i === n - 1 && !closed ? i - 1 : i]
      // A limited mitre prevents spikes on acute roof corners and tiny recesses.
      const m = width / Math.max(1 + a * c + b * d, 0.91)
      return [vertex(x, z, shade), vertex(x + (a + c) * m, z + (b + d) * m, 0)]
    })
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n
      if (gate) {
        const [x, z] = points[i]
        const [u, v] = points[j]
        if (Math.abs((z + v) / 2 + 38.375 + 0.108 * ((x + u) / 2 + 17.705)) < 1.68) continue
      }
      drape(edge[i][0], edge[j][0], edge[i][1])
      drape(edge[j][0], edge[j][1], edge[i][1])
    }
  }
  function oval(x: number, z: number, rx: number, rz: number, shade: number, foot = 0) {
    // Bridge fixtures follow the deck chords above the river. Do not
    // subdivide them along facets of the terrain under the span.
    const deck = camDeckHeight(x, z) !== undefined
    const centre = vertex(x, z, shade, deck)
    // A parapet post can be centred just outside the paving. Its contact
    // lies on the flags touching the foot, above the structural deck.
    if (deck && foot > 0) {
      for (const [u, v] of [
        [x - foot, z],
        [x + foot, z],
        [x, z - foot],
        [x, z + foot],
      ]) {
        if (camDeckHeight(u, v) !== undefined) centre[1] = Math.max(centre[1], pavementLift(u, v))
      }
    }
    const first = vertex(x + rx, z, 0, deck)
    let previous = first
    for (let i = 1; i <= 12; i++) {
      const a = (i * Math.PI) / 6
      const next = i === 12 ? first : vertex(x + Math.cos(a) * rx, z + Math.sin(a) * rz, 0, deck)
      if (deck) face(centre, previous, next)
      else drape(centre, previous, next)
      previous = next
    }
  }

  function fixture({ pos: [x, z], h, r, absolute }: Footprint) {
    // Some colliders store the absolute top. Compare the height of the
    // object itself with the 3 m cutoff, including on raised footways.
    const height = absolute ? h - walkHeight(x, z) : h
    if (height < 3) oval(x, z, r + 0.37, r + 0.37, 0.39, r)
  }

  function finish() {
    return Array.from(tiles.values(), (tile) => tile.finish())
  }
  return { band, oval, fixture, finish }
}
