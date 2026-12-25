import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub, type Foliage } from '../../plants'
import type { Place } from '../placePainters'
import { gardenWall, pave, sheet, type P3 } from '../placeParts'
import plan, { basin, bench, court, pond, seats, summerHouse, tables, tubs, turn } from './plans/fountainCourt'

// Fountain Court and the Fellows' Garden of Murray Edwards College.
// Moat, basin, lawns and paths: OpenStreetMap, 25 December 2026. Trees:
// Environment Agency lidar, December 2019.
// Court: Cmglee, September 2014,
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_New_Hall_Fountain_Court.jpg
// Pond, planting and summer house: Kim Fyson, July 2013,
//   https://www.geograph.org.uk/photo/4029105 and /4029099
// Terrace, tubs, border and bench: the college's own view of June 2024.
// Terraces by the library and the common room: cut-away drawing by Walters and
// Cohen, 2024. Estimated: the places of the pond (to 4 m) and of the summer house
// (to 5 m), and most of the shrubs. The real court lies half a metre lower, and
// the real terrace 0.7 m higher, than the ground that a walker follows here.
const flag = 'flags:#ddd6c8',
  worn = 'flags:#c3bcae',
  concrete = 'matte:#c4bdaf',
  soil = 'aggregate:#6b5844',
  gravel = 'aggregate:#b9a27e',
  oak = 'matte:#6a5440'

/** Draw in the frame of the court. */
const here = (k: Kit, paint: () => void) => k.at(court(0, 0)[0], 0, court(0, 0)[1], turn, paint)

/** Slabs of about 1.2 by 0.8 m laid along the court. The scan has 45 cm courses. */
function slabs(k: Kit, outline: Vec2[], y: number, finish = flag, hole: Vec2[] = []) {
  const points = [...outline, ...hole]
  const uv = ([x, z]: Vec2): Vec2 => [x / 1.8, -z / 1.8]
  here(k, () =>
    terrain(k, () => {
      const vectors = (ring: Vec2[]) => ring.map((p) => new Vector2(...p))
      for (const face of ShapeUtils.triangulateShape(vectors(outline), hole.length ? [vectors(hole)] : [])) {
        let [a, b, c] = face.map((i) => points[i])
        if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]
        k.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], finish, [uv(a), uv(b), uv(c)])
      }
    })
  )
}
const rect = (l: number, b: number, r: number, f: number): Vec2[] => [
  [l, b],
  [l, f],
  [r, f],
  [r, b],
]

/** Outline of a strip between two offsets to the right of a line. */
function beside(line: Vec2[], from: number, to: number): Vec2[] {
  const side = (a: Vec2, b: Vec2): Vec2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  const edge = (r: number) =>
    line.map((p, i): Vec2 => {
      const m = side(line[Math.max(0, i - 1)], line[Math.max(1, i)]),
        n = i < line.length - 1 ? side(p, line[i + 1]) : m,
        // Meet in the middle of a bend.
        mitre = r / (1 + m[0] * n[0] + m[1] * n[1])
      return [p[0] + (m[0] + n[0]) * mitre, p[1] + (m[1] + n[1]) * mitre]
    })
  return [...edge(from), ...edge(to).reverse()]
}

const green = foliage('#6d8a47'),
  deep = foliage('#48663a'),
  lime = foliage('#9fae4e'),
  bronze = foliage('#6d4a3c')
/** Leaves with a share of the cards in the colour of the flowers. */
const flowering = (color: string, leaf = green): Foliage => {
  const { tints, light } = foliage(color)
  return {
    core: leaf.core,
    tints: [leaf.tints[0], tints[2], leaf.tints[2], leaf.tints[1], leaf.tints[0]],
    light,
  }
}
const blooms = ['#d9b13a', '#c9654f', '#cf9aab', '#dcd8c8', '#8d83ad'].map((c) => flowering(c))

/** Shrub in the frame of the court. */
function shrub(
  k: Kit,
  x: number,
  z: number,
  wide: number,
  high: number,
  leaf: Foliage,
  seed: number,
  y = -0.04
) {
  rigid(k, k.ground(x, z), () =>
    leafyShrub(k, [x, y, z], wide, high, leaf, {
      seed,
      sides: 5,
      size: 0.2 + 0.16 * Math.max(wide, high),
      cards: Math.round(24 + 20 * wide * high),
    })
  )
}
const blades = (k: Kit, x: number, z: number, high: number, tint: string, seed: number) =>
  rigid(k, k.ground(x, z), () => clump(k, [x, -0.03, z], high, high * 0.75, tint, { seed, cards: 14 }))

/** Purple flower spikes over green leaves. */
function spires(k: Kit, x: number, z: number, high: number, seed: number) {
  blades(k, x, z, high * 0.75, '#7f9a50', seed)
  rigid(k, k.ground(x, z), () =>
    clump(k, [x, 0, z], high, high * 0.3, '#8a6d94', { seed: seed + 3, cards: 7, spikes: true })
  )
}

/** Mixed border along X. Tall plants stand at the back, on the +Z or the -Z side. */
function* border(k: Kit, [l, r]: Vec2, z: number, depth: number, high: number, seed: number) {
  const next = rng(seed)
  here(k, () => pave(k, rect(l - 0.4, z - depth / 2 - 0.1, r + 0.4, z + depth / 2 + 0.1), -0.03, soil))
  const n = Math.round((r - l) / 0.5)
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) / n) * (r - l),
      back = i % 2,
      at = z + (back ? -0.22 : 0.24) * depth + next(0.12) - 0.06,
      tall = high * (back ? 1 : 0.62) * (0.85 + next(0.3))
    here(k, () => {
      if (i % 7 === 3) spires(k, x, at, tall * 1.2, i)
      else if (i % 7 === 5) blades(k, x, at, tall * 1.1, '#9fae6a', i)
      else
        shrub(
          k,
          x,
          at,
          1.1 + next(0.4),
          tall,
          [green, blooms[0], lime, green, blooms[(i + seed) % 5]][i % 5],
          i
        )
    })
    if (i % 6 === 5) yield
  }
}

function* moated(k: Kit) {
  // The paved peninsula between moat and basin
  const [bx, bz, r] = basin
  const ring = (radius: number, n: number) =>
    Array.from({ length: n }, (_, i): Vec2 => {
      const a = (i / n) * 2 * Math.PI
      return [bx + radius * Math.cos(a), bz + radius * Math.sin(a)]
    })
  const point: Vec2[] = [
    [-17.12, -4.36],
    [-29.45, -4.27],
    [-32.07, -3.22],
    [-34.03, -1.16],
    [-34.24, 0.99],
    [-33.2, 3.38],
    [-31.64, 4.82],
    [-29.03, 5.47],
    [-17.12, 5.17],
  ]
  slabs(k, point, -0.02, flag, ring(r + 0.1, 20))
  yield
  // Rim outside the moat, then a walk along the north gallery
  const rim: Vec2[] = [
    [-17, -5.48],
    [-29.35, -5.35],
    [-30.73, -5.18],
    [-32.98, -4.09],
    [-35.06, -1.4],
    [-35.18, 1.15],
    [-34.26, 3.95],
    [-32.2, 5.91],
    [-29.13, 6.77],
    [-17.1, 6.6],
  ]
  slabs(k, beside(rim, 0, 1.1), -0.028)
  slabs(k, rect(-41.1, -11.8, -17.3, -10.4), -0.03)
  slabs(k, rect(-18.4, -10.4, -17.3, -6.58), -0.03)
  slabs(k, rect(-18.4, 7.7, -17.3, 11.9), -0.03)
  slabs(k, rect(-41.2, 11.45, -18.4, 11.9), -0.03)
  yield
  here(k, () => {
    terrain(k, () => {
      const n = 22,
        wide = (2 * Math.PI * (r + 0.35)) / n
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * Math.PI
        k.at(bx + (r + 0.18) * Math.cos(a), 0, bz + (r + 0.18) * Math.sin(a), Math.PI / 2 - a, () => {
          k.box(0, 0.2, 0, wide + 0.01, 0.7, 0.35, concrete)
          if (i % 5 === 2) k.box(0, 0.5, 0, 0.12, 0.13, 0.4, 'metal:#83888a')
        })
      }
      // Curved wall round the end of the peninsula, with a cut for the overflow
      const m = 15,
        span = 1.06 * Math.PI
      for (let i = 0; i < m; i++) {
        if (i === 9) continue
        const a = Math.PI + ((i + 0.5) / m - 0.5) * span
        k.at(bx + 4.9 * Math.cos(a), 0, 0.55 + 4.9 * Math.sin(a), Math.PI / 2 - a, () =>
          k.box(0, 0.22, 0, (5.1 * span) / m, 0.78, 0.36, concrete)
        )
      }
      for (const [z, l] of [
        [-4.22, -29.2],
        [5.24, -29.2],
      ])
        k.box((l - 17.2) / 2, 0.005, z, -17.2 - l, 0.09, 0.26, concrete)
    })
  })
  for (const [name, line, depth, height] of plan.walls)
    if (name.startsWith('low')) gardenWall(k, line, height, concrete, concrete, depth - 0.06)
  yield
  // Blue glazed pots on either side of the red doors
  const pots: Vec2[] = [
    [-17.85, -3.7],
    [-18.3, -3.1],
    [-17.8, -2.5],
    [-18.25, -1.8],
    [-17.8, 2.9],
    [-17.85, 3.9],
    [-18.35, 4.3],
    [-17.75, 4.75],
  ]
  here(k, () =>
    pots.forEach(([x, z], i) => {
      const size = 1 + ((i * 3) % 4) * 0.12
      terrain(k, () => k.cyl(x, 0.19 * size, z, 0.24 * size, 0.18 * size, 0.42 * size, 'enamel:#2c3f9f', 12))
      shrub(k, x, z, 0.75 * size, 0.85 * size, i % 4 === 1 ? bronze : blooms[(i % 3) + 1], i, 0.34 * size)
    })
  )
}

/** Broad canna leaves and a red flower, 1.5 m above the tub. */
function canna(k: Kit, x: number, z: number, foot: number, dark: boolean, seed: number) {
  const tint = dark ? 'matte:#5e4038' : 'matte:#5f8a40'
  for (let i = 0; i < 9; i++) {
    const a = seed + i * 2.4,
      [c, s] = [Math.cos(a), Math.sin(a)],
      y = foot + 0.1 + i * 0.1,
      long = 0.72 - i * 0.03,
      out = 0.36 + (i % 3) * 0.06
    const at = (u: number, v: number): P3 => [x + c * v * out - s * u, y + v * long, z + s * v * out + c * u]
    k.tri(at(0, 0), at(0.13, 0.5), at(0, 1), tint)
    k.tri(at(0, 0), at(0, 1), at(-0.13, 0.5), tint)
  }
  k.rod(x, foot, z, x, foot + 1.45, z, 0.014, '#6d8a47', 5)
  for (let i = 0; i < 3; i++)
    k.cyl(x + 0.03 * (i - 1), foot + 1.42 + i * 0.07, z, 0.075, 0.02, 0.12, '#d4532f', 5)
}

function wicker(k: Kit) {
  const weave = 'matte:#8d8578'
  k.box(0, 0.4, 0, 0.6, 0.12, 0.58, weave)
  k.box(0, 0.66, -0.27, 0.6, 0.46, 0.08, weave, -0.12)
  for (const s of [-1, 1]) k.box(s * 0.29, 0.33, 0, 0.07, 0.62, 0.58, weave)
}

function* terrace(k: Kit) {
  slabs(k, rect(-5.5, 20.75, 13.2, 27.45), -0.022, worn)
  here(k, () =>
    terrain(k, () => {
      k.box(-0.4, 0, 27.55, 10.4, 0.1, 0.2, concrete)
      k.box(-5.6, 0, 24.1, 0.2, 0.1, 6.7, concrete)
      // The way down to the lawn stays open, with a flush edge.
      k.convexGround(rect(4.8, 27.45, 13.2, 27.7), -0.014, concrete)
    })
  )
  yield
  here(k, () => {
    tubs.forEach(([x, z], i) => {
      terrain(k, () => {
        k.cyl(x, 0.27, z, 0.35, 0.29, 0.64, '#94584a', 12)
        for (const y of [0.18, 0.4]) k.cyl(x, y, z, 0.355, 0.345, 0.04, '#6e4038', 12)
      })
      rigid(k, k.ground(x, z), () => canna(k, x, z, 0.55, i % 2 === 0, i))
      shrub(k, x, z, 0.7, 0.42, i % 2 ? green : lime, i, 0.5)
    })
    terrain(k, () => {
      seats.forEach(([x, z], i) =>
        k.at(x, 0, z, i ? 0.15 : -0.1, () => {
          for (const s of [-1, 1]) k.at(s * 0.82, 0, 0, -s * (Math.PI / 2 - 0.35), () => wicker(k))
          k.cyl(0, 0.36, 0, 0.03, 0.05, 0.68, 'metal:#6d7376', 8)
          k.cyl(0, 0.71, 0, 0.36, 0.36, 0.03, 'metal:#9aa0a0', 16)
        })
      )
      // Slatted bench on scrolled iron legs
      k.at(...([bench[0], 0, bench[1], 0.12] as const), () => {
        for (let i = 0; i < 4; i++)
          k.box(0, 0.43 + i * 0.012, -0.16 + i * 0.13, 2.2, 0.03, 0.085, 'matte:#c9a273')
        for (let i = 0; i < 5; i++)
          k.box(0, 0.52 + i * 0.1, -0.24 - i * 0.045, 2.2, 0.07, 0.03, 'matte:#c9a273', -0.42)
        for (const s of [-0.85, 0.85]) {
          k.rod(s, 0, 0.24, s, 0.44, -0.12, 0.018, '#2f3230', 6)
          k.rod(s, 0, -0.26, s, 0.44, 0.2, 0.018, '#2f3230', 6)
          k.rod(s, 0.42, -0.2, s, 0.96, -0.45, 0.018, '#2f3230', 6)
        }
      })
    })
  })
  yield
  yield* border(k, [-10.2, 3.2], 28.4, 1.5, 0.95, 5)
  here(k, () => {
    pave(k, rect(-11.8, 24.6, -5.9, 26.9), -0.031, soil)
    for (const [x, z, w, h] of [
      [-10.3, 25.7, 2, 1.7],
      [-8.8, 25.9, 2.2, 2],
      [-7.4, 25.7, 1.9, 1.75],
    ])
      shrub(k, x, z, w, h, green, x)
  })
  yield
  yield* border(k, [-43.2, -31.8], 21.75, 0.95, 0.6, 11)
  yield* border(k, [-20.2, -12], 21.65, 0.95, 0.55, 23)
}

/** Picnic table along X with a bench on either side. */
function table(k: Kit) {
  for (let i = 0; i < 4; i++) k.box(0, 0.73, -0.29 + i * 0.193, 1.8, 0.04, 0.18, oak)
  for (const s of [-1, 1]) {
    k.box(0, 0.44, s * 0.62, 1.8, 0.05, 0.26, oak)
    k.box(s * 0.65, 0.4, 0, 0.09, 0.09, 1.42, oak)
    for (const v of [-1, 1]) k.box(s * 0.65, 0.34, v * 0.4, 0.09, 0.8, 0.09, oak, -v * 0.42)
  }
}

function* paths(k: Kit) {
  // Gravel path from the tennis court to the covered walkway, in one piece
  const line: Vec2[] = [
    [-717, -1110.2],
    [-686, -1112.8],
    [-669.7, -1143.1],
    [-668.6, -1142.6],
    [-652.8, -1171.8],
  ]
  // The map steps aside by a metre in one place. A real path would bend.
  line.splice(2, 2, [-670.4, -1141.8], [-667.6, -1144.5])
  pave(k, beside(line, -0.75, 0.75), -0.018, gravel)
  for (const r of [-0.8, 0.8]) pave(k, beside(line, r - 0.05, r + 0.05), -0.012, 'matte:#7d6a58')
  yield
  // Terraces beside the library and the common room
  slabs(k, rect(-53.7, -11.8, -51.5, 15.45), -0.024, worn)
  slabs(k, rect(-53.7, 15.45, -44.8, 20.2), -0.024, worn)
  slabs(k, rect(-51.1, -27.6, -41.4, -20.45), -0.024, worn)
  slabs(k, rect(-41.4, -30, -22.6, -26.9), -0.024, worn)
  slabs(k, rect(-22.6, -23.2, -16.7, -20.9), -0.024, worn)
  yield
  here(k, () => {
    terrain(k, () => {
      for (const [x, z, along] of tables) k.at(x, 0, z, along ? 0 : Math.PI / 2, () => table(k))
    })
    // Clipped box beside the library doors
    for (const [x, z] of [
      [-53.1, 14.6],
      [-53.1, 5.2],
      [-53.1, -4.4],
      [-45.4, 19.6],
    ])
      rigid(k, k.ground(x, z), () =>
        leafyShrub(k, [x, -0.05, z], 0.95, 0.85, deep, { seed: z, sides: 7, size: 0.2, cards: 120 })
      )
  })
}

function* garden(k: Kit) {
  const grow = (by: number): Vec2[] => {
    const middle = court(-15.5, 33.8)
    return pond.map(([x, z]) => {
      const [u, v] = [x - middle[0], z - middle[1]],
        d = Math.hypot(u, v)
      return [middle[0] + u * (1 + by / d), middle[1] + v * (1 + by / d)]
    })
  }
  pave(k, grow(0.8), -0.034, 'aggregate:#6f6a48')
  pave(k, grow(0.1), -0.024, 'water:#33432f')
  yield
  const next = rng(41)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * Math.PI + next(0.12),
      out = 1 + next(0.12),
      x = -15.5 + 4.75 * Math.cos(a) * out,
      z = 33.8 + 3.35 * Math.sin(a) * out
    // The side towards the hall is lower, so that the water shows from the path.
    const high = (Math.sin(a) < -0.2 ? 0.6 : 0.95) + next(0.35)
    here(k, () => {
      if (i % 5 === 2) spires(k, x, z, high + 0.2, i)
      else if (i % 5 === 4) shrub(k, x, z, 0.8, high * 0.6, [green, lime, blooms[0]][i % 3], i)
      else blades(k, x, z, high, ['#8fa65c', '#7f9a50', '#a3b26c'][i % 3], i)
    })
    if (i % 8 === 7) yield
  }
  here(k, () =>
    terrain(k, () => {
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4,
          d = 0.42 * Math.sqrt(i),
          [x, z] = [-14.6 + d * Math.cos(a), 34 + 0.8 * d * Math.sin(a)]
        k.cyl(x, -0.008, z, 0.19, 0.19, 0.012, ['matte:#6f8f4c', 'matte:#7f9a52', 'matte:#5f8044'][i % 3], 8)
        if (i % 6 === 2) k.cyl(x + 0.05, 0.05, z, 0.09, 0.03, 0.09, '#eeeae0', 7)
      }
    })
  )
  yield
  // Octagonal summer house under the trees
  const [sx, sz] = summerHouse
  here(k, () => {
    pave(
      k,
      Array.from({ length: 14 }, (_, i): Vec2 => {
        const a = (i / 14) * 2 * Math.PI
        return [sx + (3.1 + (i % 3) * 0.3) * Math.cos(a), sz + (3 + (i % 2) * 0.4) * Math.sin(a)]
      }),
      -0.03,
      'aggregate:#8f7b63'
    )
    rigid(k, k.ground(sx, sz), () => k.at(sx, 0, sz, 0, () => pavilion(k)))
  })
  yield
  // Ferns, ivy and young shrubs below the tall trees
  const wood: Vec2[] = [
    [-29.6, 47.2],
    [-26, 57.5],
    [-34.6, 54.6],
    [-38.8, 57.2],
    [-42.6, 51.2],
    [-47.8, 52],
    [-17.4, 55.6],
    [-14.8, 51.8],
    [-9.4, 56.4],
    [-4.6, 52.4],
    [1.2, 55],
    [-18.6, 47.4],
    [-42.8, 42.2],
    [-48.6, 46.6],
  ]
  for (const [i, [x, z]] of wood.entries()) {
    here(k, () => {
      shrub(k, x, z, 1.3 + (i % 3) * 0.4, 0.7 + (i % 4) * 0.3, i % 3 ? deep : green, i)
      for (const [u, v] of [
        [1, 0.4],
        [0.5, 1],
        [-0.8, 0.8],
        [-0.6, -0.9],
        [0.5, -1],
      ])
        blades(k, x + u, z + v, 0.36 + (i % 3) * 0.07, i % 2 ? '#7f9c56' : '#6f8d4c', i + u)
    })
    if (i % 4 === 3) yield
  }
}

function pavilion(k: Kit) {
  const r = 1.8,
    eaves = 2.3,
    over = 2.3,
    tile = 'slate:#a08a63'
  const at = (i: number, d: number, y: number): P3 => {
    const a = ((i + 0.5) * Math.PI) / 4
    return [d * Math.sin(a), y, d * Math.cos(a)]
  }
  k.cyl(0, 0.02, 0, r * 1.12, r * 1.14, 0.3, 'plaster:#a89c88', 8, 0, Math.PI / 8)
  for (let i = 0; i < 8; i++) {
    const [p, q] = [at(i, r, 0), at(i + 1, r, 0)]
    k.box(p[0], eaves / 2 + 0.1, p[2], 0.15, eaves - 0.1, 0.15, '#4a3b2e', 0, ((i + 0.5) * Math.PI) / 4)
    sheet(k, [at(i, over, eaves), at(i + 1, over, eaves), [0, 4.55, 0]], tile)
    sheet(k, [at(i + 1, over, eaves - 0.02), at(i, over, eaves - 0.02), [0, eaves + 0.1, 0]], '#cfc8b8')
    k.rod(...at(i, over, eaves + 0.02), 0, 4.58, 0, 0.035, 'matte:#6f5a43', 5)
    // White boards below the eaves
    k.at(0, 0, 0, ((i + 1) * Math.PI) / 4, () =>
      k.box(
        0,
        eaves - 0.08,
        over * Math.cos(Math.PI / 8),
        2 * over * Math.sin(Math.PI / 8),
        0.18,
        0.05,
        '#ddd8cb'
      )
    )
    // Benches and rails on five sides leave the front open.
    if (i < 1 || i > 5) continue
    k.at((p[0] + q[0]) / 2, 0, (p[2] + q[2]) / 2, ((i + 1) * Math.PI) / 4, () => {
      k.box(0, 0.98, -0.04, 1.3, 0.07, 0.05, oak)
      k.box(0, 0.58, -0.3, 1.2, 0.05, 0.4, oak)
      for (let j = 0; j < 6; j++) k.box(-0.5 + j * 0.2, 0.78, -0.05, 0.06, 0.36, 0.03, oak)
    })
  }
  k.cyl(0, 4.74, 0, 0.03, 0.09, 0.4, 'metal:#7d8488', 8)
  k.ball(0, 5, 0, 0.08, 0.1, 0.08, 'metal:#7d8488')
}

const place: Place = {
  *paint(k) {
    yield* moated(k)
    yield* paths(k)
    yield* terrace(k)
    yield* garden(k)
  },
}
export default place
