import { Color, ShapeUtils, Vector2 } from 'three'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub, type Foliage } from '../../plants'
import { length } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, boardFence, gardenWall, hedge, pave } from '../placeParts'
import {
  beds,
  benches,
  berberis,
  boards,
  chain,
  court,
  lamps,
  planters,
  raised,
  screen,
  sphere,
  walls,
} from './plans/fitzwilliamCourts'

// Fellows' Court, Tree Court and the garden round the Hall of Fitzwilliam College.
// Paths and lawns: OpenStreetMap, 25 December 2026. Trees: Environment Agency
// lidar, December 2019. Terrace, brick walls and planters by the main door:
// the architects' view of about 2021. White posts: view of 6 September 2000.
// Oval lawn, slate sphere, hedge, flower beds, lamps and boards: Chris, 6 August 2023,
//   https://www.geograph.org.uk/photo/7565841, /7565834, /7565863 and /7565865
// The sphere stands where the last two views cross. Estimated: the exact place of
// each lamp, board and bench, the four box beds, the depth of the beds and all shrubs.
const flag = 'flags:#d3cbb9',
  soil = 'aggregate:#77634b',
  mown = 'grass:#78a556',
  striped = 'grass:#91ba6b',
  brick = 'stock:#8d929e',
  coping = 'plaster:#c4bba7',
  black = 'metal:#24272a',
  teak = 'matte:#7c5f44'
const lawn = -0.038

/** Large flags in courses along `turn`. The scan lays 45 cm courses, so it is drawn a third larger. */
const slab = ([x, z]: Vec2, turn: number): Vec2 => {
  const [c, s] = [Math.cos(turn) / 1.35, Math.sin(turn) / 1.35]
  return [x * c - z * s, -x * s - z * c]
}
const grid = -0.505

/** Flagged ground of any simple outline, laid square to the Hall. */
function flags(k: Kit, outline: Vec2[], y = -0.024) {
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(
      outline.map((p) => new Vector2(...p)),
      []
    )) {
      let [a, b, c] = face.map((i) => outline[i])
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b]
      k.tri([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], flag, [
        slab(a, grid),
        slab(b, grid),
        slab(c, grid),
      ])
    }
  })
}
const plot = (...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => court(flat[i * 2], flat[i * 2 + 1]))

const main = new Set(['w155187253', 'w1532421707', 'w155187243', 'w155187248', 'w155187256'])
const minor = new Set(['w155187241', 'w1240760092', 'w1240760093', 'w155187242', 'w155187245', 'w93411681'])
const nosed = new Set(['w93411681', 'w155187240', 'w155187245', 'w155187247'])
// The terrace round the kite and the strip along the Hall cover these whole segments.
const covered = (id: string, i: number) => id === 'w155187235' || (id === 'w155187249' && i === 1)

const leaves = {
  green: foliage('#6d8a47'),
  deep: foliage('#4a6839'),
  lime: foliage('#93a84d'),
  grey: foliage('#8b9879'),
  bronze: foliage('#7d5444'),
  russet: foliage('#8f7c62'),
}
type Look = keyof typeof leaves

function plant(k: Kit, [x, z]: Vec2, size: number, look: Look, seed: number, tall = 0.8) {
  rigid(k, k.ground(x, z), () =>
    leafyShrub(k, [x, -0.04, z], size, size * tall, leaves[look], {
      seed,
      sides: 5,
      size: 0.24 + 0.17 * size,
      cards: Math.round(26 + 22 * size),
    })
  )
}
/** Leaves of a low plant with a share of its cards in the colour of its flowers. */
function blooming(color: string, leaf: Foliage = leaves.green): Foliage {
  const { tints, light = 1 } = foliage(color),
    // A pale flower lifts every card, so its leaves start darker by as much.
    green = leaf.tints.map((c) => '#' + new Color(c).multiplyScalar(1 / light).getHexString())
  return { core: leaf.core, tints: [green[0], tints[0], tints[2], green[2], tints[1]], light }
}
const blooms = {
  gold: blooming('#dba331'),
  lemon: blooming('#dccb6a'),
  purple: blooming('#8d7cb5', leaves.grey),
  crimson: blooming('#a93f52'),
  white: blooming('#dedbd0'),
}
type Bloom = keyof typeof blooms

function flowers(k: Kit, [x, z]: Vec2, height: number, bloom: Bloom, seed: number) {
  rigid(k, k.ground(x, z), () =>
    leafyShrub(k, [x, -0.04, z], 1.25 * height + 0.35, height, blooms[bloom], {
      seed,
      sides: 5,
      size: 0.27,
      cards: 46,
    })
  )
}

type Mix = [weight: number, draw: (k: Kit, at: Vec2, seed: number, r: () => number) => void][]
const shrubs = (look: Look, from: number, to: number) => (k: Kit, at: Vec2, seed: number, r: () => number) =>
  plant(k, at, from + (to - from) * r(), look, seed)
const drift = (bloom: Bloom, height: number) => (k: Kit, at: Vec2, seed: number) =>
  flowers(k, at, height, bloom, seed)
const grasses = (k: Kit, [x, z]: Vec2, seed: number) =>
  rigid(k, k.ground(x, z), () =>
    clump(k, [x, -0.02, z], 1.05, 0.7, ['#b9b483', '#a9ab74', '#c4b98e'][seed % 3], { seed, cards: 18 })
  )

const mixed: Mix = [
  [4, drift('gold', 0.7)],
  [2, drift('purple', 0.75)],
  [1, drift('lemon', 0.65)],
  [1, grasses],
  [2, shrubs('green', 0.9, 1.4)],
  [1, shrubs('grey', 0.8, 1.2)],
  [1, shrubs('bronze', 0.8, 1.2)],
]
const warm: Mix = [
  [2, drift('crimson', 0.75)],
  [2, shrubs('bronze', 0.9, 1.4)],
  [3, shrubs('green', 0.9, 1.5)],
  [1, shrubs('lime', 0.8, 1.3)],
  [1, drift('white', 0.6)],
  [1, grasses],
]
const wood: Mix = [
  [4, shrubs('deep', 1.4, 2.4)],
  [2, shrubs('green', 1.2, 2)],
  [1, shrubs('lime', 1, 1.6)],
  [1, drift('white', 0.8)],
]
const lavender: Mix = [[1, drift('purple', 0.55)]]

/** Soil and plants in a rectangle of the court, about `gap` metres apart. */
function* bed(
  k: Kit,
  [l, back, r, front]: [number, number, number, number],
  gap: number,
  mix: Mix,
  bare = false
) {
  if (!bare) pave(k, plot(l, back, l, front, r, front, r, back), -0.034, soil)
  const rand = rng(Math.round(l * 131 + back * 17 + 90000)),
    total = mix.reduce((sum, [n]) => sum + n, 0)
  const cols = Math.max(1, Math.round((r - l) / gap)),
    rows = Math.max(1, Math.round((front - back) / gap))
  let seed = Math.round(l * 7 + 400)
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const at = court(
        l + ((i + 0.5 + (rand() - 0.5) * 0.5) * (r - l)) / cols,
        back + ((j + 0.5 + (rand() - 0.5) * 0.5) * (front - back)) / rows
      )
      let pick = rand() * total
      const [, draw] = mix.find(([n]) => (pick -= n) < 0) ?? mix[0]
      draw(k, at, seed++, rand)
    }
    yield
  }
}

/** Black bollard with a louvred light under its cap. */
function lamp(k: Kit, [x, z]: Vec2) {
  terrain(k, () => {
    k.cyl(x, 0.33, z, 0.075, 0.075, 0.76, black, 8)
    k.cyl(x, 0.8, z, 0.05, 0.05, 0.2, '#e9e3cc', 8)
    for (const y of [0.74, 0.8, 0.86]) k.cyl(x, y, z, 0.072, 0.078, 0.022, black, 8)
    k.cyl(x, 0.95, z, 0.045, 0.082, 0.1, black, 8)
  })
}

function bench(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-0.82, 0.82]) {
        k.box(s, 0.28, -0.24, 0.07, 0.66, 0.07, teak)
        k.box(s, 0.42, 0.24, 0.07, 0.94, 0.07, teak)
        k.box(s, 0.62, 0, 0.08, 0.05, 0.56, teak)
      }
      for (const d of [-0.2, -0.07, 0.06]) k.box(0, 0.44, d, 1.7, 0.035, 0.11, teak)
      for (const y of [0.6, 0.72, 0.84]) k.box(0, y, 0.24, 1.6, 0.08, 0.03, teak)
    })
  )
}

/** Dry-laid slate in uneven courses. */
function slateSphere(k: Kit) {
  const [x, z] = sphere,
    r = 0.8,
    n = 30
  pave(
    k,
    Array.from(
      { length: 16 },
      (_, i): Vec2 => [x + 1.3 * Math.cos((i * Math.PI) / 8), z + 1.3 * Math.sin((i * Math.PI) / 8)]
    ),
    -0.02,
    'cobble:#6b6765'
  )
  rigid(k, k.ground(x, z) - 0.06, () => {
    for (let i = 0; i < n; i++) {
      const h = (2 * r) / n,
        y = (i + 0.5) * h,
        rough = 1 - ((i * 7) % 5) * 0.009,
        wide = Math.sqrt(r * r - (y - r) ** 2) * rough
      k.cyl(
        x,
        y,
        z,
        wide,
        wide * 0.97,
        h,
        ['#625c5a', '#6e6765', '#565150', '#78716d'][(i * 3) % 4],
        13,
        0,
        i * 1.7
      )
    }
  })
}

/** Rings mown round the middle of the oval lawn, light and dark in turn. */
function* oval(k: Kit) {
  pave(
    k,
    plot(37.4, -9, 57.4, -9, 57.4, 2.4, 54.6, 0.9, 51.9, -0.4, 47.8, -1.1, 40.1, 0.2, 37.4, 0.4),
    lawn,
    mown
  )
  yield
  const point = (t: number, i: number): Vec2 =>
    court(47.3 + 9.8 * t * Math.cos((i * Math.PI) / 16), -5.1 + 3.8 * t * Math.sin((i * Math.PI) / 16))
  for (let ring = 6; ring > 0; ring -= 2) {
    const [r, q] = [ring / 6, (ring - 1) / 6]
    for (let i = 0; i < 32; i++)
      terrain(k, () =>
        k.convexGround([point(r, i), point(q, i), point(q, i + 1), point(r, i + 1)], lawn + 0.006, striped)
      )
    yield
  }
}

/** One of the four box-edged beds south of the kite. */
function boxBed(k: Kit, [x, z]: Vec2, seed: number) {
  const at = (u: number, v: number): Vec2 => [x + 0.8752 * u - 0.4838 * v, z + 0.4838 * u + 0.8752 * v]
  const s = 1.32
  pave(k, [at(-s, -s), at(-s, s), at(s, s), at(s, -s)], -0.03, soil)
  hedge(k, [at(-s, -s), at(s, -s), at(s, s), at(-s, s), at(-s, -s)], 0.42, 0.34, '#56783d')
  for (const [i, [u, v]] of [
    [-0.55, -0.5],
    [0.6, -0.55],
    [-0.5, 0.6],
    [0.55, 0.5],
  ].entries())
    if ((i + seed) % 3)
      flowers(k, at(u, v), 0.6, (['crimson', 'lemon', 'white'] as const)[(i + seed) % 3], seed * 5 + i)
    else plant(k, at(u, v), 0.8, 'grey', seed * 5 + i)
}

const place: Place = {
  *paint(k) {
    // Fellows' Court: mown in stripes that run towards the Hall
    for (let i = 0; i < 28; i++) {
      const v = -12.6 - i * 1.2,
        far = v - 1.2 < -32.2 ? 6.85 : -0.12
      pave(k, plot(-27.25, v, far, v, far, v - 1.2, -27.25, v - 1.2), lawn, i % 2 ? mown : striped)
      if (i % 3 === 2) yield
    }
    pave(k, plot(-9.3, -12.6, -9.2, -11.1, -0.1, -11.3, -0.1, -12.6), lawn, mown)
    flags(k, plot(-27.25, -46.2, 6.85, -46.2, 6.85, -47.5, -27.25, -47.4))
    yield
    // Terrace round the kite and along the south front
    flags(k, plot(-29.25, -12.15, -9.5, -12.15, -9.1, -10.9, -13.96, -6.4, -22.6, 2.6, -22.6, 5.3, -29.25, 5.3))
    flags(k, plot(-22.6, 2.5, -9.9, 2.5, -8.6, 1, -8.6, 2.9, -11.5, 5.3, -22.6, 5.3))
    // The glass and the open west tip stand back under the kite roof, so the flags run in below it.
    flags(
      k,
      plot(-22.6, 2.55, -13.96, -6.45, -9.14, -10.95, 0.1, -11.2, 0.1, -9.6, -8.3, -9.4, -16.6, -1, -16.6, 2.52)
    )
    flags(k, plot(-16.6, 2.52, -16.6, 1.3, -10.2, 1.3, -1.9, -6.9, -1.6, -5.75, -9.92, 2.51))
    yield
    flags(k, plot(-8.6, 0.95, -0.1, 0.95, -0.1, 0, 34.5, 0, 34.4, -2, 36.4, -2, 36.4, 2.3, -8.6, 2.9))
    yield
    // Pale paving under the saw-tooth front of the library
    flags(k, [
      [-756.55, -1207.9],
      [-755.6, -1208.2],
      [-752.4, -1225.6],
      [-749.8, -1230.9],
      [-752.2, -1232.4],
      [-755.4, -1231.4],
      [-757.9, -1209.1],
    ])
    yield
    // Tree Court, the oval lawn and the plots west of the Hall
    pave(k, plot(37.35, -46, 57.65, -46, 57.65, -10.8, 37.35, -10.8), lawn, mown)
    pave(k, plot(59.4, -46, 68.45, -46, 68.45, -1, 59.4, -1), lawn, mown)
    yield
    pave(k, plot(-29.3, 5.2, 0, 5.2, 0.2, 9, -7, 26.4, -7, 35, -29.3, 35), lawn, mown)
    yield
    yield* oval(k)
    slateSphere(k)
    yield

    for (const line of [walls.west, walls.east, raised.bed]) gardenWall(k, line, 0.44, brick, coping, 0.28)
    gardenWall(k, raised.lavender, 0.2, brick, coping, 0.2)
    boardFence(k, screen, 1.8, '#75685a')
    yield
    // Clipped plants close enough to read as one low hedge
    for (const [i, end] of berberis.slice(1).entries()) {
      const from = berberis[i],
        n = Math.round(length(from, end) / 0.36)
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n
        plant(
          k,
          [from[0] + (end[0] - from[0]) * t, from[1] + (end[1] - from[1]) * t],
          0.8,
          'russet',
          i * 40 + j,
          1.05
        )
      }
      yield
    }
    yield
    along(k, chain, 1.6, (w, _, last) => {
      for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 0.28, 0, 0.07, 0.7, 0.07, '#ecebe4')
      k.rod(-w / 2, 0.5, 0, 0, 0.36, 0, 0.012, '#d8d7cf', 4)
      k.rod(0, 0.36, 0, w / 2, 0.5, 0, 0.012, '#d8d7cf', 4)
    })
    for (const [i, p] of planters.entries()) {
      terrain(k, () =>
        k.at(p[0], 0, p[1], grid, () => {
          k.box(0, 0.24, 0, 1.2, 0.46, 0.44, 'plaster:#b9b2a1')
          k.box(0, 0.49, 0, 1.3, 0.08, 0.5, 'plaster:#c4bdac')
          k.box(0, 0.535, 0, 1.12, 0.02, 0.36, '#4a3b2d')
        })
      )
      rigid(k, k.ground(...p) + 0.5, () => {
        for (const u of [-0.32, 0.02, 0.34]) {
          const [x, z] = [p[0] + u * 0.8752, p[1] + u * 0.4838]
          leafyShrub(k, [x, 0, z], 0.5, 0.4, blooms.crimson, { seed: i + u, sides: 4, size: 0.2, cards: 26 })
        }
      })
    }
    yield
    for (const p of lamps) lamp(k, p)
    bench(k, benches[0], grid + Math.PI / 2)
    bench(k, benches[1], grid)
    for (const [x, z] of boards)
      terrain(k, () =>
        k.at(x, 0, z, grid + 2.5, () => {
          k.box(0, 0.95, 0, 0.6, 2.1, 0.08, 'matte:#1f2224')
          for (const yaw of [0, Math.PI])
            k.at(0, 0, 0, yaw, () => {
              k.sign(0, 1.72, 0.046, 0.5, 0.13, 'Fitzwilliam College', '#1f2224', '#e8e6de', 0, {
                height: 0.5,
                border: false,
                weight: 400,
              })
              k.box(0, 1.1, 0.042, 0.46, 0.8, 0.006, '#c9d3d6')
            })
        })
      )
    yield

    // Beds along the east range and the main path
    yield* bed(k, [60.1, -40.2, 68.1, -27], 1.25, warm)
    yield* bed(k, [59.8, -24.5, 68.1, -11.1], 1.1, mixed)
    yield* bed(k, [59.8, -8.7, 65.4, -1.2], 1.1, [...mixed, [5, drift('purple', 0.75)]])
    yield* bed(k, [54.8, -39.5, 57.2, -27.3], 0.95, lavender)
    // South side of the Hall, from the terrace to the garden
    yield* bed(k, [4, 4.4, 33.5, 7.6], 1.6, wood)
    yield* bed(k, [-14.6, 3.7, -2.2, 5.3], 0.95, mixed)
    yield* bed(k, [-1.4, 4, 1.2, 6], 1, mixed)
    yield* bed(k, [35.2, 3.2, 39.6, 7], 1.7, wood, true)
    for (const [u, v, size, look] of [
      ...[
        [-6.9, 0, 1.1, 'grey'],
        [-5.4, -0.4, 1.2, 'lime'],
        [-3.9, -1.6, 1.5, 'green'],
        [-2.4, -0.5, 1.2, 'deep'],
      ],
      ...[
        [-2.2, -3, 1.4, 'deep'],
        [-0.9, -1.6, 1.3, 'green'],
        [-1.1, -4.3, 1.3, 'lime'],
        [-1, -12.6, 1.2, 'deep'],
      ],
      ...[
        [-1.1, -14.2, 1.7, 'green'],
        [-1, -15.8, 1.4, 'deep'],
        [-0.9, -17.2, 1.1, 'lime'],
        [33.9, -34.5, 1.4, 'deep'],
      ],
      ...[
        [33.8, -37.5, 1.7, 'green'],
        [34, -41, 1.5, 'bronze'],
        [33.9, -44, 1.6, 'deep'],
        [40.2, -14.5, 1.5, 'green'],
      ],
      ...[
        [40.6, -17, 1.9, 'deep'],
        [40.4, -25, 1.6, 'bronze'],
        [40.3, -28.6, 2, 'green'],
        [40.8, -32.5, 1.6, 'lime'],
      ],
    ] as [number, number, number, Look][])
      plant(k, court(u, v), size, look, u * 3 + v)
    yield
    for (const [i, bed] of beds.entries()) {
      boxBed(k, bed, i)
      yield
    }
    // Shrubs at the foot of the chapel, and the ground kept bare under the great plane
    for (const [a, r, size, look] of [
      [1.15, 9, 1.7, 'green'],
      [0.9, 9.1, 1.4, 'grey'],
      [0.35, 8.8, 0.9, 'green'],
      [-0.12, 8.9, 0.8, 'lime'],
      [-0.5, 8.9, 1, 'green'],
      [5.1, 9.1, 1.7, 'deep'],
      [4.85, 9.3, 1.5, 'green'],
      [1.75, 9.1, 1.2, 'deep'],
    ] as [number, number, number, Look][])
      plant(k, [-817.5 + r * Math.cos(a), -1229.4 + r * Math.sin(a)], size, look, a * 9)
    pave(
      k,
      Array.from({ length: 14 }, (_, i): Vec2 => {
        const a = (i * Math.PI) / 7,
          r = 2.2 + 0.2 * Math.sin(i * 2.3)
        return [-799.1 + r * Math.cos(a), -1224.3 + r * Math.sin(a)]
      }),
      lawn,
      'grass:#76814a'
    )
  },
  ribbon(k, f, i, { point, d }) {
    if (covered(f.id, i)) return
    const half = 0.9,
      y = main.has(f.id) ? -0.01 : minor.has(f.id) ? -0.02 : -0.015
    const [a, b] = [f.points[i], f.points[i + 1]],
      turn = Math.atan2(b[0] - a[0], b[1] - a[1])
    const [p, q, r, s] = [point(0, -half, y), point(0, half, y), point(1, half, y), point(1, -half, y)]
    const uv = [p, q, r, s].map(([x, , z]) => slab([x, z], turn))
    k.tri(p, q, r, flag, [uv[0], uv[1], uv[2]])
    k.tri(p, r, s, flag, [uv[0], uv[2], uv[3]])
    // The steps rise by a hand's breadth or two, so only their nosings show.
    if (nosed.has(f.id))
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.PI / 2 - Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
        for (const t of [-0.3, 0, 0.3]) {
          k.box(0, y + 0.006, t * d, 2 * half, 0.006, 0.07, 'marking:#efeadd')
          k.box(0, y + 0.006, t * d + 0.06, 2 * half, 0.006, 0.05, 'marking:#8d8678')
        }
      })
  },
}
export default place
