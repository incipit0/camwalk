import type { ColliderDesc } from '@dimforge/rapier3d-compat'
import {
  cityBoundary,
  cityBounds,
  forEachTerrainCell,
  terrainGridAt,
  terrainGrids,
  terrainHeight,
  withinCity,
} from '@camwalk/shared'
import { city, type Feature, type Vec2 } from '../geo'
import shore from '../geo/terrainShore.json'

// The infill sits below every painted street and garden. Visitors use
// the same offsets when no other surface covers a patch of bare ground.
export const infill = { grass: -0.1, pavement: -0.085 } as const

// The navigable reaches and connected marina share one level. Isolated
// pools elsewhere in Cambridge sit on their own surrounding terrain.
export function camWater(f: Feature) {
  return shore.water.includes(f.id)
}

// Regional nature reserves sometimes extend well past the water's edge.
// Preserve the original feature for vegetation and use the dry rings only
// when painting the ground, including any islands within the channel.
const meadows: Record<string, number[][][][]> = shore.grass
export function dryGrass(f: Feature): Feature[] {
  const parts = meadows[f.id] as Vec2[][][] | undefined
  return parts ? parts.map(([points, ...holes]) => ({ ...f, points, holes })) : [f]
}

// tools/terrain/shore.py clips only the affected terrain cells. A cell
// contains a local mm point table followed by dry faces and bank edges.
// Keep its byte offset so trees and shadows can reuse the same water mask.
const key = (x: number, z: number) => x * 8192 + z
const cells = new Map<number, number>()
function decodeCells() {
  // Avoid materialising a temporary array of individual characters.
  const raw = atob(shore.cells)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}
const bytes = decodeCells()
const data = new DataView(bytes.buffer)
for (let p = 0; p < bytes.length; ) {
  cells.set(key(data.getInt16(p, true), data.getInt16(p + 2, true)), p)
  p += 7 + bytes[p + 4] * 4 + bytes[p + 5] * 3 + bytes[p + 6] * 2
}

type Face = (x: number, z: number, u: number, v: number, r: number, s: number) => void
type Edge = (x: number, z: number, u: number, v: number) => void

function cut(p: number, x: number, z: number, face: Face, edge?: Edge) {
  const a = (i: number) => x + data.getUint16(p + 7 + 4 * bytes[i], true) / 1000
  const b = (i: number) => z + data.getUint16(p + 9 + 4 * bytes[i], true) / 1000
  let i = p + 7 + 4 * bytes[p + 4]
  const end = i + 3 * bytes[p + 5]
  for (; i < end; i += 3) face(a(i), b(i), a(i + 1), b(i + 1), a(i + 2), b(i + 2))
  if (edge) {
    for (; i < end + 2 * bytes[p + 6]; i += 2) edge(a(i), b(i), a(i + 1), b(i + 1))
  }
}

export function inCam(x: number, z: number) {
  const g = terrainGridAt(x, z)
  const u = Math.min(g.east - g.step, Math.floor(x / g.step) * g.step)
  const v = Math.min(g.south - g.step, Math.floor(z / g.step) * g.step)
  const p = cells.get(key(u, v))
  if (p === undefined) return false
  let wet = true
  const inside = (a: number, b: number, c: number, d: number) => (x - a) * (d - b) >= (z - b) * (c - a)
  cut(p, u, v, (a, b, c, d, e, f) => {
    if (inside(a, b, c, d) && inside(c, d, e, f) && inside(e, f, a, b)) wet = false
  })
  return wet
}

// Rapier only needs the playable area. Keep a halo beyond each bend
// in the outline even when its centre lies outside the perimeter.
function perimeter() {
  const { step } = terrainGrids[0]
  const border = new Set<number>()
  let [x, z] = cityBoundary.at(-1)!
  for (const [u, v] of cityBoundary) {
    const count = Math.ceil((2 * Math.hypot(u - x, v - z)) / step)
    for (let i = 0; i < count; i++) {
      const a = Math.floor((x + ((u - x) * i) / count) / step) * step
      const b = Math.floor((z + ((v - z) * i) / count) / step) * step
      for (let r = a - step; r <= a + step; r += step) {
        for (let s = b - step; s <= b + step; s += step) border.add(key(r, s))
      }
    }
    x = u
    z = v
  }
  return border
}

export interface TerrainField {
  x: number
  z: number
  step: number
  nx: number
  nz: number
  heights: Float32Array
}

export function fieldDescriptor(rapier: { ColliderDesc: typeof ColliderDesc }, f: TerrainField) {
  // Rapier splits each cell SW–NE. Turn the local field a quarter turn
  // so its rows run east and its columns north, preserving our diagonal.
  // Extend each edge by 1 mm. At city scale the float32 rotation can
  // otherwise leave hairline gaps between fields for vertical rays.
  return rapier.ColliderDesc.heightfield(f.nx, f.nz, f.heights, {
    x: f.nz * f.step + 0.002,
    y: 1,
    z: f.nx * f.step + 0.002,
  })
    .setTranslation(f.x, 0, f.z)
    .setRotation({ x: 0, y: Math.SQRT1_2, z: 0, w: Math.SQRT1_2 })
    .setDensity(0)
}

// Use compact heightfields around the finer survey and river cutouts.
// Only the small remaining rectangles need independent triangle indices.
function splitFields(fields: TerrainField[]) {
  const strips = new Map<number, { left: number; top: number; right: number; bottom: number }>()
  for (const [i, g] of terrainGrids.entries()) {
    const { step } = g
    // The central grids nest. Insets elsewhere have no cells in the river mesh.
    const nested = g.parent === i - 1
    // The 1 m Mill Lane inset has only 320 cells and a steep retaining
    // wall. Keep its exact triangles in the river mesh. Stretching a
    // separate heightfield here shifts its edge up the face of the wall.
    if (nested && step === 1) {
      strips.set(step, { left: g.x, top: g.z, right: g.east, bottom: g.south })
      continue
    }
    const finer = terrainGrids.filter(({ parent }) => parent === i)
    const child = finer.find((f) => f === terrainGrids[i + 1])
    let left = child?.x ?? g.east,
      top = child?.z ?? g.south
    let right = child?.east ?? g.x,
      bottom = child?.south ?? g.z
    for (const p of cells.values()) {
      const x = data.getInt16(p, true),
        z = data.getInt16(p + 2, true)
      if (!navigable(x, z) || terrainGridAt(x + 0.5, z + 0.5) !== g) continue
      left = Math.min(left, x)
      top = Math.min(top, z)
      right = Math.max(right, x + step)
      bottom = Math.max(bottom, z + step)
    }
    // Trim the far survey to the playable bounds with a one-cell halo.
    const west = Math.max(g.x, (Math.floor(cityBounds.west / step) - 1) * step)
    const north = Math.max(g.z, (Math.floor(cityBounds.north / step) - 1) * step)
    const east = Math.min(g.east, (Math.ceil(cityBounds.east / step) + 1) * step)
    const south = Math.min(g.south, (Math.ceil(cityBounds.south / step) + 1) * step)
    // Leave out the central grid with its river strips first, then the small
    // insets, so that an inset only divides the fields on its own side.
    const holes = [{ x: left, z: top, east: right, south: bottom }, ...finer.filter((f) => f !== child)]
    function field(x: number, z: number, u: number, v: number) {
      if (x >= u || z >= v) return
      const hole = holes.find((h) => h.x < h.east && x < h.east && u > h.x && z < h.south && v > h.z)
      if (hole) {
        const a = Math.max(z, hole.z),
          b = Math.min(v, hole.south)
        field(x, z, u, a)
        field(x, b, u, v)
        field(x, a, hole.x, b)
        field(hole.east, a, u, b)
        return
      }
      const nx = (u - x) / step,
        nz = (v - z) / step
      const heights = new Float32Array((nx + 1) * (nz + 1))
      let p = 0
      for (let b = v; b >= z; b -= step) {
        for (let a = x; a <= u; a += step) heights[p++] = terrainHeight(a, b)
      }
      fields.push({ x: (x + u) / 2, z: (z + v) / 2, nx, nz, step, heights })
    }
    field(west, north, east, south)
    if (nested) strips.set(step, { left, top, right, bottom })
  }
  return strips
}

function navigable(x: number, z: number) {
  // Follow the punt limits in life/puntWater.ts. Above the weir the
  // westernmost 16 m cell on w169783540 begins at x = -128. Keep the
  // separate First/Second Island footbridges on the walking surface.
  return z >= city.bounds[0][1] && (z < city.bounds[1][1] || (x >= -128 && z < 475))
}

export function terrainFaces(collision: boolean, face: Face, edge?: Edge, fields?: TerrainField[]) {
  const strips = fields ? splitFields(fields) : undefined
  const border = collision && !strips ? perimeter() : undefined
  forEachTerrainCell((x, z, step) => {
    const box = strips?.get(step)
    if (box && (x < box.left || x >= box.right || z < box.top || z >= box.bottom)) return
    if (
      border &&
      step === terrainGrids[0].step &&
      !border.has(key(x, z)) &&
      !withinCity(x + step / 2, z + step / 2)
    )
      return
    const p = cells.get(key(x, z))
    // The six navigable arches have their own deck colliders. Keep the
    // walking surface under the minor crossings outside the punt reaches.
    if (p !== undefined && (!collision || navigable(x, z))) {
      cut(p, x, z, face, edge)
      return
    }
    face(x, z, x, z + step, x + step, z + step)
    face(x, z, x + step, z + step, x + step, z)
  })
}

// Use the same indexed faces for visual tiles and the walkable ground.
// A millimetre key also welds clipped vertices to regular grid corners.
export class TerrainBuffer {
  private points = new Map<number, number>()
  private cuts?: Map<number, number>
  private xyz: number[] = []
  private faces: number[] = []

  private vertex(x: number, z: number) {
    // Nearly all lookups are ordinary survey corners. Keep them small
    // integer keys and only allocate a mm table for tiles with cut faces.
    const regular = Number.isInteger(x) && Number.isInteger(z)
    const points = regular ? this.points : (this.cuts ??= new Map<number, number>())
    const k = regular ? key(x, z) : Math.round(x * 1000) * 8192000 + Math.round(z * 1000)
    let i = points.get(k)
    if (i === undefined) {
      i = this.xyz.length / 3
      points.set(k, i)
      this.xyz.push(x, terrainHeight(x, z), z)
    }
    return i
  }

  face: Face = (x, z, u, v, r, s) => {
    this.faces.push(this.vertex(x, z), this.vertex(u, v), this.vertex(r, s))
  }

  finish<I extends Uint16Array | Uint32Array>(Index: new (values: number[]) => I) {
    return { vertices: new Float32Array(this.xyz), indices: new Index(this.faces) }
  }
}

export function terrainMesh(collision: boolean, fields?: TerrainField[]) {
  const buffer = new TerrainBuffer()
  terrainFaces(collision, buffer.face, undefined, fields)
  return buffer.finish(Uint32Array)
}
