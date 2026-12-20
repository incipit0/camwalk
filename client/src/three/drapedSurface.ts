import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { clipTerrainPolygon, clipTerrainTriangle, type GroundPoint } from './terrainDrape'

// Same area-weighted normals and float32 accumulation order as Three.
// The indexed ground has tightly packed positions, so its construction
// can skip millions of per-component BufferAttribute reads and writes.
export function groundNormals(p: Float32Array, indices: Uint16Array | Uint32Array) {
  const n = new Float32Array(p.length)
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i],
      b = 3 * indices[i + 1],
      c = 3 * indices[i + 2]
    const x = p[c] - p[b],
      y = p[c + 1] - p[b + 1],
      z = p[c + 2] - p[b + 2]
    const u = p[a] - p[b],
      v = p[a + 1] - p[b + 1],
      w = p[a + 2] - p[b + 2]
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u
    for (let j = i; j < i + 3; ++j) {
      const k = 3 * indices[j]
      n[k] += nx
      n[k + 1] += ny
      n[k + 2] += nz
    }
  }
  // WebGL unpacks these as signed normalised values. Keep full precision
  // until the last step so each face still contributes its actual area.
  const packed = new Int16Array(n.length)
  for (let i = 0; i < n.length; i += 3) {
    const x = n[i],
      y = n[i + 1],
      z = n[i + 2]
    const scale = 32767 / (Math.sqrt(x * x + y * y + z * z) || 1)
    packed[i] = Math.round(x * scale)
    packed[i + 1] = Math.round(y * scale)
    packed[i + 2] = Math.round(z * scale)
  }
  return new T.BufferAttribute(packed, 3, true)
}

// Roads have many narrow, long faces. Keep one copy of each intersection
// that the clipper generates, without hashing floats or welding across a
// colour, kerb edge or UV seam. One surface belongs to one material.
class Patch {
  constructor(private tile: number) {}
  private count = 0
  private used = 0
  private rgb!: T.Color
  private positions = new Float32Array(3 * 128)
  private colors = new Uint16Array(3 * 128)
  private uv = new Float32Array(2 * 128)
  private indices = new Uint32Array(3 * 128)

  private grow() {
    const { positions, colors, uv } = this
    this.positions = new Float32Array(positions.length * 2)
    this.colors = new Uint16Array(colors.length * 2)
    this.uv = new Float32Array(uv.length * 2)
    this.positions.set(positions)
    this.colors.set(colors)
    this.uv.set(uv)
  }

  private vertex(p: GroundPoint) {
    if (p.index !== undefined && p.tile === this.tile) return p.index
    p.tile = this.tile
    const n = this.count++,
      i = n * 3
    if (i === this.positions.length) this.grow()
    this.positions[i] = p[0]
    this.positions[i + 1] = p[1] + terrainHeight(p[0], p[2])
    this.positions[i + 2] = p[2]
    this.uv[n * 2] = p.uv ? p.uv[0] : p[0]
    this.uv[n * 2 + 1] = p.uv ? p.uv[1] : -p[2]
    this.colors[i] = Math.round(this.rgb.r * 65535)
    this.colors[i + 1] = Math.round(this.rgb.g * 65535)
    this.colors[i + 2] = Math.round(this.rgb.b * 65535)
    return (p.index = n)
  }

  add(a: GroundPoint, b: GroundPoint, c: GroundPoint, rgb: T.Color) {
    this.rgb = rgb
    if (this.used === this.indices.length) {
      const old = this.indices
      this.indices = new Uint32Array(old.length * 2)
      this.indices.set(old)
    }
    this.indices[this.used++] = this.vertex(a)
    this.indices[this.used++] = this.vertex(b)
    this.indices[this.used++] = this.vertex(c)
  }

  geometry() {
    const g = new T.BufferGeometry()
    const used = this.indices.subarray(0, this.used)
    const indices = this.count < 65535 ? new Uint16Array(used) : used.slice()
    const positions = this.positions.slice(0, this.count * 3)
    g.setIndex(new T.BufferAttribute(indices, 1))
    g.setAttribute('position', new T.BufferAttribute(positions, 3))
    g.setAttribute('color', new T.BufferAttribute(this.colors.slice(0, this.count * 3), 3, true))
    g.setAttribute('uv', new T.BufferAttribute(this.uv.slice(0, this.count * 2), 2))
    g.setAttribute('normal', groundNormals(positions, indices))
    return g
  }
}

function turn(a: GroundPoint, b: GroundPoint, c: GroundPoint) {
  return (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])
}

// Two level triangles ABC and ACD can be clipped as one outline. Reject
// a concave, folded or degenerate strip, even at a very tight corner.
function joins(points: GroundPoint[], a: GroundPoint, c: GroundPoint, d: GroundPoint) {
  const [p, b, q] = points
  if (p[0] !== a[0] || p[1] !== a[1] || p[2] !== a[2] || q[0] !== c[0] || q[2] !== c[2]) return false
  const sign = Math.sign(turn(a, b, c))
  return sign * turn(b, c, d) > 0 && sign * turn(c, d, a) > 0 && sign * turn(d, a, b) > 0
}

export class DrapedSurface {
  private rgb = new T.Color()
  private pending?: GroundPoint[]
  private patches = new Map<number, Patch>()
  constructor(private tiled: boolean) {}

  // Tile boundaries lie on survey grid lines. Splitting the output instead
  // of the source polygons keeps even long meadow faces tightly bounded.
  private emit = (a: GroundPoint, b: GroundPoint, c: GroundPoint) => {
    const tile = this.tiled
      ? Math.floor((a[0] + b[0] + c[0]) / (3 * 192)) * 8192 + Math.floor((a[2] + b[2] + c[2]) / (3 * 192))
      : 0
    let patch = this.patches.get(tile)
    if (!patch) this.patches.set(tile, (patch = new Patch(tile)))
    patch.add(a, b, c, this.rgb)
  }

  private flush() {
    if (!this.pending) return
    clipTerrainPolygon(this.pending, this.emit)
    this.pending = undefined
  }

  add(a: GroundPoint, b: GroundPoint, c: GroundPoint, rgb: T.Color) {
    // Kit hands over fresh world-space vertices. Only implicit planar UVs
    // can span the removed diagonal without changing texture interpolation.
    const level = !a.uv && !b.uv && !c.uv && a[1] === b[1] && b[1] === c[1]
    if (level && this.pending && this.rgb.equals(rgb) && joins(this.pending, a, b, c)) {
      this.pending.push(c)
      this.flush()
      return
    }
    this.flush()
    this.rgb.copy(rgb)
    if (level) this.pending = [a, b, c]
    else clipTerrainTriangle(a, b, c, this.emit)
  }

  addConvex(points: GroundPoint[], rgb: T.Color) {
    this.flush()
    this.rgb.copy(rgb)
    clipTerrainPolygon(points, this.emit)
  }

  *geometries() {
    this.flush()
    for (const patch of this.patches.values()) yield patch.geometry()
  }
}
