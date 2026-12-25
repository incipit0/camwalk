import survey from './terrainData.json'
import { settleLanding } from './landingTerrain'

// The river is the vertical origin for every world pose. Only the offline
// survey needs the national grid or an absolute height above Ordnance Datum.
export const riverDatum = survey.datum
// `parent` is the index of the grid that each one refines, and -1 for the
// outer survey. The central grids nest. Small insets elsewhere stand alone.
export const terrainGrids = survey.grids.map(({ x, z, step, width, height, parent }) => ({
  x,
  z,
  step,
  width,
  height,
  parent,
  east: x + (width - 1) * step,
  south: z + (height - 1) * step,
}))

type Grid = (typeof terrainGrids)[number]
const decoded: Float32Array[] = []
const digit = new Uint8Array(128).fill(255)
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
for (let i = 0; i < alphabet.length; i++) digit[alphabet.charCodeAt(i)] = i

// Row-local zigzag deltas. Most samples differ from their neighbours by
// only a few centimetres, so a single printable digit suffices.
function decode(index: number) {
  const grid = terrainGrids[index]
  const { width, height, step } = grid
  const data = survey.grids[index].data
  const levels = new Float32Array(width * height)
  let p = 0
  for (let j = 0; j < height; ++j) {
    let units = 0
    const z = grid.z + j * step
    for (let i = 0; i < width; ++i) {
      let value = 0,
        shift = 0,
        d: number
      do {
        d = digit[data.charCodeAt(p++)]
        if (!(d < 64) || shift > 15) throw Error('Invalid terrain data')
        value |= (d & 31) << shift
        shift += 5
      } while (d & 32)
      units += (value >>> 1) ^ -(value & 1)
      const x = grid.x + i * step
      // On a refinement boundary interpolate the parent edge exactly, even
      // where its intermediate value would have rounded to a different cm.
      const seam = index && (i === 0 || j === 0 || i === width - 1 || j === height - 1)
      levels[j * width + i] = seam ? sample(grid.parent, x, z) : settleLanding(x, z, units / survey.scale)
    }
  }
  if (p !== data.length) throw Error('Terrain grid dimensions do not match survey')
  return (decoded[index] = levels)
}

function contains(g: Grid, x: number, z: number) {
  return x >= g.x && z >= g.z && x <= g.east && z <= g.south
}

export function terrainGridAt(x: number, z: number) {
  for (let i = terrainGrids.length - 1; i > 0; --i) {
    if (contains(terrainGrids[i], x, z)) return terrainGrids[i]
  }
  return terrainGrids[0]
}

// Barycentric interpolation agrees with the NW–SE diagonal of the mesh.
// Bilinear filtering would give a different floor between the same vertices.
function sample(index: number, x: number, z: number): number {
  const g = terrainGrids[index]
  const a = decoded[index] ?? decode(index)
  const u = Math.max(0, Math.min(g.width - 1, (x - g.x) / g.step))
  const v = Math.max(0, Math.min(g.height - 1, (z - g.z) / g.step))
  const i = Math.min(Math.floor(u), g.width - 2)
  const j = Math.min(Math.floor(v), g.height - 2)
  const s = u - i,
    t = v - j
  const n = j * g.width + i,
    m = n + g.width
  return s >= t
    ? (1 - s) * a[n] + (s - t) * a[n + 1] + t * a[m + 1]
    : (1 - t) * a[n] + (t - s) * a[m] + s * a[m + 1]
}

/** Land datum in metres. Bridges, floating decks and paving have their own offsets. */
export function terrainHeight(x: number, z: number): number {
  for (let i = terrainGrids.length - 1; i > 0; --i) {
    if (contains(terrainGrids[i], x, z)) return sample(i, x, z)
  }
  return sample(0, x, z)
}

/** Visit every source quad once, omitting coarse cells replaced by finer surveys. */
export function forEachTerrainCell(visit: (x: number, z: number, step: number) => void) {
  for (const [i, g] of terrainGrids.entries()) {
    const finer = terrainGrids.filter(({ parent }) => parent === i)
    for (let z = g.z; z < g.south; z += g.step) {
      for (let x = g.x; x < g.east; x += g.step) {
        if (finer.some((f) => x >= f.x && x < f.east && z >= f.z && z < f.south)) continue
        visit(x, z, g.step)
      }
    }
  }
}
