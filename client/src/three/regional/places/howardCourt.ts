import type { Feature, Vec2 } from '../../../geo'
import { panel } from '../../blocks/botolphMasonry'
import { rigid, type Kit } from '../../kit'
import { clump } from '../../plants'
import { flat, gabled, gault, weathered, type Hole } from '../downingEast'
import {
  bays,
  black,
  deck,
  felt,
  foot,
  framed,
  joinery,
  light,
  onWall,
  plate,
  quadFront,
  slate,
  wall,
} from '../howardParts'
import type { Place } from '../placePainters'
import { along, pave, shrub } from '../placeParts'
import { strip } from '../ruralParts'
import { benches, borders, lawn, lodge, range, squash, tables, theatre } from './plans/howardCourt'

// Howard Court of Downing College, the kitchen beside it and the terrace of the
// Senior Combination Room.
// Lawn edging, borders, benches and terrace steps: The wub, 7 September 2013, and David
// Medcalf, 6 July 2019 (https://www.geograph.org.uk/photo/6217367), CC BY-SA.
// Path, grass and planting behind the West Range: undated view on Wikimedia Commons.
// Kitchen wall, gravel and stone steps: https://www.cambridge2000.com/cambridge2000/html/0008/P8152064.html
// Yard: https://www.geograph.org.uk/photo/6834368
// Outlines and paths: OpenStreetMap, 25 December 2026. Heights: Environment Agency lidar.
// Estimated: the yard side and the west end of the kitchen, its front to the quad, the
// bins and the plants. The real steps are up to 0.45 m high. They are drawn flat here,
// because the mapped paths across them have no raised floor.
const tarmac = 'asphalt:#8d8a84'
const bed = -0.034,
  over = -0.013,
  grass = 'grass:#7ea75c',
  slab = 'pavement:#dbd6cb',
  york = 'flags:#d8cba9',
  grey = 'flags:#bab5a7',
  nosing = 'stone:#8f897b',
  edging = 'portland:#d2c6ae',
  soil = 'aggregate:#5f4e3b',
  teak = 'matte:#8d8272',
  honey = 'portland:#d6c298',
  buff = 'stock:#c8b48c'

type Wall = typeof lodge
const quad = (at: Wall, [a, b]: Vec2, [near, far]: Vec2) => [at(a, near), at(b, near), at(b, far), at(a, far)]
/** Work in the frame of one of the walls of the court, at ground level. */
const beside = (k: Kit, at: Wall, u: number, out: number, paint: () => void) => {
  const [x, z] = at(u, out)
  rigid(k, k.ground(x, z), () => onWall(k, [x, z], at(u + 1, out), paint))
}

function* ground(k: Kit) {
  // Grass round the lawn, up to the colonnade, the loggia and the back of the West Range
  pave(
    k,
    [lodge(43.5, 2.2), [349.5, 408], [359.7, 408], lawn[3], lawn[0], theatre(28.9, 8.65), lodge(9.4, 2.2)],
    bed,
    grass
  )
  pave(
    k,
    [theatre(28.9, 3), theatre(28.9, 8.65), lawn[0], lawn[1], theatre(0.9, 8.9), theatre(0.9, 3)],
    bed,
    grass
  )
  yield
  pave(k, [[371.2, 408], [376.9, 408], theatre(0.9, 8.9), lawn[1]], bed, grass)
  pave(
    k,
    [[380.2, 408], [387.5, 408], range(22.4, 0), [396.9, 426.4], [398.9, 430], [394.05, 433.2], [390.4, 427]],
    bed,
    grass
  )
  yield
  // Mowing stripes
  const [a, b, c, d] = lawn,
    n = 14
  const across = (p: Vec2, q: Vec2, t: number): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  for (let i = 0; i < n; i++) {
    pave(
      k,
      [across(a, b, i / n), across(a, b, (i + 1) / n), across(d, c, (i + 1) / n), across(d, c, i / n)],
      -0.03,
      i % 2 ? 'grass:#8fbb67' : 'grass:#729c50'
    )
    if (i % 3 === 2) yield
  }
  // The mapped path is wider in reality.
  pave(
    k,
    [
      [376.9, 408],
      [380.2, 408],
      [390.4, 427],
      [397.6, 439.4],
      [396, 439.7],
      theatre(0, 0.2),
      theatre(0.9, 0.2),
      theatre(0.9, 8.9),
    ],
    bed,
    slab
  )
  // Floors of the colonnade and of the loggia cover the mapped path. The passage lies between them.
  pave(k, [...quad(lodge, [0, 43.65], [0, 2.25])], over, york)
  pave(k, [...quad(theatre, [0.9, 29.4], [0, 3.05])], over, york)
  yield
  pave(
    k,
    [
      lodge(0, 0),
      lodge(0, 2.2),
      [367, 448.4],
      [364.1, 443.4],
      theatre(29.4, 3.05),
      theatre(28.9, 8.65),
      lodge(9.4, 2.2),
      lodge(9.4, 0),
    ],
    bed,
    slab
  )
  // Terrace of the theatre, with two broad treads down to the lawn
  pave(k, quad(theatre, [9.65, 19.35], [3, 7.7]), -0.022, york)
  yield
  for (const [i, near] of [7.7, 8.15].entries()) {
    pave(
      k,
      quad(theatre, [9.65, 19.35], [near, near + 0.45]),
      -0.02 + i * 0.002,
      i ? 'flags:#c9bc9c' : 'flags:#d2c5a4'
    )
    pave(k, quad(theatre, [9.65, 19.35], [near - 0.03, near + 0.03]), -0.012, nosing)
  }
  // Yard between the lodge, the theatre, the kitchen and the squash courts
  pave(
    k,
    [
      [351.4, 458.2],
      [350.7, 456.3],
      [355.8, 453.35],
      [356.4, 454.5],
      [365.3, 450],
      [367, 448.4],
      [370.4, 454.4],
      [396, 439.7],
      [397.6, 439.4],
      [402.9, 437.3],
      [407.3, 443.9],
      [405.6, 442.1],
      [372, 461.7],
      [381.1, 477.1],
      [377.2, 479.4],
      [365.9, 457.3],
      [354.7, 462.6],
      [352.6, 461.6],
    ],
    bed,
    tarmac
  )
  yield
  pave(
    k,
    [
      [394, 433.2],
      [398.9, 430],
      [396.9, 426.4],
      range(22.4, 0),
      range(44, 0),
      [407.3, 443.9],
      [402.9, 437.3],
      [397.6, 439.4],
    ],
    bed,
    slab
  )
  yield
  // Gravel, platform, terrace and steps of the Senior Combination Room
  const room = wallLine([388.2, 489.6], [398.6, 483.7]),
    east = wallLine([398.6, 483.7], [391.6, 471.3])
  pave(
    k,
    [
      room(-0.4, 1.6),
      room(-0.4, 4.6),
      room(16, 4.6),
      [412.4, 474.5],
      [410.3, 470.6],
      [395.7, 478.6],
      east(5.9, 1.6),
      room(13.6, 1.6),
    ],
    bed,
    'aggregate:#cdb68c'
  )
  yield
  pave(k, [room(-0.3, 0), room(-0.3, 1.6), room(13.56, 1.6), room(13.56, 0)], over, grey)
  pave(k, [east(0, 0), east(0, 1.6), east(8.1, 1.6), east(8.1, 0)], over, grey)
  for (const t of [0.55, 1.05, 1.57]) {
    pave(k, quad(room, [-0.3, 13.56 - 1.6 + t], [t - 0.025, t + 0.025]), over + 0.007, nosing)
    pave(k, quad(east, [-t, 6.6], [t - 0.025, t + 0.025]), over + 0.007, nosing)
  }
  yield
  const terrace: Vec2[] = [
    [394.8, 476.9],
    [391.6, 471.3],
    [405.8, 463.2],
    [409.3, 469],
  ]
  pave(k, terrace, over, grey)
  const [p, q] = [wallLine([394.8, 476.9], [409.3, 469]), 16.52]
  pave(k, quad(p, [0, q], [0, 1.85]), over + 0.003, 'flags:#c4bfb1')
  for (const out of [0.04, 0.64, 1.24, 1.82])
    pave(k, quad(p, [0, q], [out - 0.03, out + 0.03]), over + 0.007, nosing)
  yield
}
const wallLine = ([x, z]: Vec2, [X, Z]: Vec2): Wall => {
  const d = Math.hypot(X - x, Z - z),
    [c, s] = [(X - x) / d, (Z - z) / d]
  return (u, out) => [x + c * u - s * out, z + s * u + c * out]
}

function* planting(k: Kit) {
  for (const [n, [at, [from, to], [near, far]]] of borders.entries()) {
    pave(k, quad(at, [from, to], [near, far]), -0.022, soil)
    const count = Math.round((to - from) * 1.9)
    for (let i = 0; i < count; i++) {
      const u = from + 0.35 + ((i + 0.5) * (to - from - 0.7)) / count,
        kind = (i * 7 + n * 3) % 9,
        out = near + 0.35 + ((i * 0.618) % 1) * (far - near - 0.7),
        [x, z] = at(u, out)
      const tall = at === range ? 1.25 : 1
      if (kind < 2) shrub(k, x, z, (0.75 + kind * 0.2) * tall, ['#4d6b38', '#5f7a3e', '#7b7a40'][(i + n) % 3])
      else
        rigid(k, k.ground(x, z), () => {
          if (kind < 6)
            clump(k, [x, 0, z], 0.7 + (kind % 3) * 0.12, 0.75, kind % 2 ? '#cdbb8a' : '#a9b375', {
              seed: i,
              cards: 14,
            })
          else
            clump(k, [x, 0, z], 0.62 + (kind % 2) * 0.35, 0.55, kind === 7 ? '#8a76ad' : '#8f9d86', {
              seed: i,
              cards: 11,
              spikes: true,
            })
        })
      if (i % 5 === 4) yield
    }
    yield
  }
}

function bench(k: Kit) {
  for (const s of [-1, 1]) {
    k.box(s * 0.78, 0.46, 0.06, 0.07, 0.96, 0.06, teak)
    k.box(s * 0.78, 0.3, 0.55, 0.07, 0.66, 0.06, teak)
    k.box(s * 0.78, 0.64, 0.32, 0.08, 0.04, 0.58, teak)
  }
  for (const z of [0.16, 0.28, 0.4, 0.52]) k.box(0, 0.43, z, 1.6, 0.03, 0.09, teak)
  for (const y of [0.56, 0.92]) k.box(0, y, 0.06, 1.52, 0.09, 0.04, teak)
  for (let i = -5; i <= 5; i++) k.box(i * 0.135, 0.74, 0.06, 0.05, 0.28, 0.022, teak)
}

/** Round black table with a chair on each side, against the wall. */
function cafeTable(k: Kit) {
  k.cyl(0, 0.72, 0.4, 0.31, 0.31, 0.03, black, 14)
  k.cyl(0, 0.36, 0.4, 0.025, 0.025, 0.7, black, 6)
  k.cyl(0, 0.02, 0.4, 0.05, 0.2, 0.05, black, 8)
  for (const s of [-1, 1])
    k.at(s * 0.68, 0, 0.4, (-s * Math.PI) / 2, () => {
      k.box(0, 0.44, 0, 0.4, 0.03, 0.38, black)
      for (const x of [-0.17, 0.17])
        for (const z of [-0.16, 0.16])
          k.box(x, z < 0 ? 0.42 : 0.22, z, 0.025, z < 0 ? 0.86 : 0.44, 0.025, black)
      for (const y of [0.62, 0.84]) k.box(0, y, -0.16, 0.34, 0.035, 0.02, black)
      for (const x of [-0.08, 0, 0.08]) k.box(x, 0.73, -0.16, 0.018, 0.2, 0.015, black)
    })
}

function furniture(k: Kit) {
  // The edging stops at the terrace of the theatre.
  const [a, b, c, d] = lawn
  const gap: Vec2[] = [19.5, 9.5].map((u) => theatre(u, 8.75))
  along(k, [gap[1], b, c, d, a, gap[0]], 3, (size) => k.box(0, -0.02, -0.15, size + 0.15, 0.28, 0.3, edging))
  for (const [at, u, out] of benches) beside(k, at, u, out, () => bench(k))
  for (const u of tables) beside(k, theatre, u, 0, () => cafeTable(k))
  const tints = ['#3f6b45', '#3a4147', '#3a4147', '#6a3a32', '#3a4147']
  tints.forEach((tint, i) =>
    beside(k, squash, 3 + i * 0.7, 0.16, () => {
      k.box(0, 0.55, 0.32, 0.56, 0.92, 0.62, 'matte:' + tint)
      k.box(0, 1.04, 0.34, 0.6, 0.07, 0.7, 'matte:' + tint, 0.06)
      for (const x of [-0.22, 0.22]) k.cyl(x, 0.09, 0.06, 0.09, 0.09, 0.05, joinery, 8, 0, 0, Math.PI / 2)
    })
  )
}

/** Kitchen of 1970 in smooth stone slabs, with a brick yard side and an older end at the quad. */
function kitchen(k: Kit, site: Feature) {
  if (site.points.length !== 7) return
  framed(k, site, 0, (ring) => {
    const [a, b, c, d, e, f, g] = ring
    const top = 7.2,
      low = 4.2,
      inner = -13,
      old = 43,
      lid = weathered
    // Garden wall. The Senior Combination Room covers its first 12 m.
    const room = 11.9,
      slots = [3.6, 8.9, 14.2]
    wall(k, a, [room, 0], [4.9, top], honey)
    wall(
      k,
      [room, 0],
      b,
      [foot, top],
      honey,
      slots.map((x): Hole => ({ x, w: 1.1, sill: 0.12, head: top - 0.3, depth: 0.45 })),
      (w) => {
        slots.forEach((x, i) => {
          const z = -0.44
          panel(k, x, 5.5, z, 1.1, 2.9, 'matte:#b9b2a2')
          light(
            k,
            { x, w: 1.1, sill: 2.95, head: 5.5, depth: -z - 0.02 },
            { across: 1, up: 4, kind: 'fixed', frame: joinery, tint: 'glass:#28323b' }
          )
          panel(k, x, 2.65, z + 0.02, 1.1, 0.6, 'metal:#6f7376')
          if (i === 1)
            light(
              k,
              { x, w: 1.1, sill: 0.12, head: 2.35, depth: -z - 0.02 },
              { across: 1, up: 2, kind: 'fixed', frame: joinery, tint: 'glass:#28323b' }
            )
          else
            for (const s of [-1, 1]) {
              k.box(x + s * 0.27, 1.24, z + 0.03, 0.52, 2.2, 0.06, 'matte:#6e4529')
              for (let j = 0; j < 3; j++)
                panel(k, x + s * 0.27 + (j - 1) * 0.15, 1.24, z + 0.066, 0.014, 2.1, 'matte:#4c2e1b')
            }
          // Paler slabs stand forward on both sides of each slot.
          for (const s of [-1, 1])
            k.box(
              x + s * 0.74,
              (foot + top) / 2 + 0.06,
              0.02,
              0.38,
              top - foot + 0.12,
              0.34,
              'portland:#ddd2b8'
            )
        })
        // Slab joints
        for (let y = 0.9; y < top; y += 0.9) panel(k, w / 2, y, 0.004, w, 0.014, 'matte:#a99a75')
      }
    )
    // The Dining Hall covers the foot of this wall.
    wall(k, [b[0], b[1] - 0.06], [old, 0], [4.4, top], honey)
    for (const line of [
      [a, [old, 0]],
      [
        [old, inner],
        [g[0], inner],
      ],
    ] as [Vec2, Vec2][])
      onWall(k, ...line, (w) => k.box(w / 2, top + 0.02, -0.12, w, 0.1, 0.36, lid))

    // Yard side: a low strip with doors and vents, and the kitchen windows above it
    const doors: Hole[] = [6, 17.5, 30].map((x) => ({
        x,
        w: x > 17 && x < 18 ? 2 : 1.1,
        sill: 0.08,
        head: 2.3,
        depth: 0.14,
      })),
      vents: Hole[] = [2.6, 10, 13.2, 22, 25.6, 34, 37].map((x) => ({
        x,
        w: 1.2,
        sill: 2.35,
        head: 3.1,
        depth: 0.08,
      }))
    wall(k, f, g, [foot, low], buff, [...doors, ...vents], (w) => {
      for (const o of doors) {
        k.box(o.x, 1.18, -0.12, o.w, 2.24, 0.05, 'matte:#33393c')
        if (o.w > 1.5) k.box(o.x, 1.18, -0.09, 0.03, 2.2, 0.02, black)
      }
      for (const o of vents)
        for (let i = 0; i < 5; i++) k.box(o.x, 2.43 + i * 0.15, -0.05, 1.2, 0.05, 0.08, 'metal:#8d9193', 0.5)
      k.box(17.5, 2.75, 0.7, 4.2, 0.14, 1.4, 'matte:#4b4e4f')
      for (const x of [15.6, 19.4]) k.rod(x, 0, 1.3, x, 2.7, 1.3, 0.04, joinery, 6)
      k.box(w / 2, low + 0.02, -0.12, w, 0.1, 0.36, lid)
    })
    flat(k, [g[0], f[0]], [f[1], inner], low - 0.05, felt)
    const high: Hole[] = [4, 11, 18, 25, 32, 39].map((x) => ({ x, w: 4.6, sill: 5, head: 6.2, depth: 0.12 }))
    wall(k, [old, inner], [g[0], inner], [low - 0.1, top], buff, high, () => {
      for (const o of high)
        light(k, o, { across: 5, up: 1, kind: 'fixed', frame: joinery, tint: 'glass:#53636b' })
    })
    // West end towards the squash courts
    const turn: Vec2 = [g[0] - (g[0] * (g[1] - inner)) / g[1], inner],
      plain: Hole[] = [3.4, 6.4].map((x) => ({ x, w: 1.2, sill: 4.6, head: 6 }))
    wall(k, g, turn, [foot, low], buff)
    wall(
      k,
      turn,
      a,
      [foot, top],
      buff,
      [...plain, { x: 9.8, w: 1.1, sill: 0.08, head: 2.3, depth: 0.14 }],
      (w) => {
        for (const o of plain) light(k, o, { across: 2, up: 1, kind: 'fixed', frame: joinery })
        k.box(9.8, 1.18, -0.12, 1.1, 2.24, 0.05, 'matte:#33393c')
        k.box(w / 2, top + 0.02, -0.12, w, 0.1, 0.36, lid)
      }
    )
    deck(k, { x: [0, old], z: [inner, 0] }, top - 0.06, felt)
    for (const [x, z, w, h, depth] of [
      [16, -7.6, 3.4, 1.1, 2],
      [22.5, -8.8, 1.6, 0.8, 1.6],
      [32, -7, 2.6, 1.3, 1.8],
    ])
      k.box(x, top + h / 2 - 0.06, z, w, h, depth, 'metal:#8a8e90')

    // Older part: stone to the quad in line with the West Range, and brick behind
    const eaves = 8.5
    quadFront(
      k,
      c,
      d,
      eaves,
      bays(2.7, 3.43, 4, { 0: { door: 0.12, step: true }, 3: { door: 0.12, step: true } }),
      {
        ends: [1, 0],
        seed: 41,
      }
    )
    wall(k, [old, 0], c, [4.4, eaves], gault)
    wall(k, d, [old, d[1]], [foot, eaves], gault)
    wall(k, [old, d[1]], [old, 0], [top - 0.1, eaves], gault)
    wall(k, [old, d[1]], e, [foot, top], gault)
    wall(k, e, f, [foot, top], gault)
    flat(k, [f[0], old], [e[1], inner], top - 0.06, felt)
    gabled(k, [old, c[0] - 0.05], [d[1], 0.3], [eaves + 0.02, 9.8], slate, false)
    for (const [p, q] of [
      [[old, 0.3], c],
      [d, [old, d[1]]],
    ] as [Vec2, Vec2][])
      onWall(k, p, q, (w) =>
        plate(
          k,
          [
            [0, eaves],
            [w, eaves],
            [w / 2, 9.8],
          ],
          -0.02,
          gault
        )
      )
  })
}

const place: Place = {
  *paint(k) {
    yield* ground(k)
    yield* planting(k)
    furniture(k)
  },
  ribbon(k, f, i, section) {
    // Two mapped ways overlap in the yard. The asphalt of the wider one covers both.
    if (f.id === 'w134800844' && i > 1) return strip(k, section, -1.05, 1.05, tarmac, -0.002)
    // Flat treads from the path to the back doors of the West Range. The terrace steps are above.
    if (!['w134800807', 'w134800821', 'w134800809'].includes(f.id)) return
    strip(k, section, -1.1, 1.1, york, -0.02)
    const n = Math.max(1, Math.round(section.d / 2.6))
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        half = 0.03 / section.d
      strip(k, section, -1.1, 1.1, nosing, -0.013, t - half, t + half)
    }
  },
  homes: { w13221340: kitchen },
}
export default place
