import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub } from '../../plants'
import { yawOf } from '../../streetPlan'
import { boards, brick, dark, pale } from '../greenLaneParts'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  cycleStand,
  glazed,
  hedge,
  houseDoor,
  lampColumn,
  pave,
  pitched,
  sheet,
  stack,
  type P3,
} from '../placeParts'
import { strip } from '../ruralParts'
import { quad } from '../wychfieldParts'
import plan, {
  bollards,
  cars,
  cones,
  court,
  frames as lids,
  glasshouse as house,
  poles,
  stumps,
} from './plans/greenhouseCourt'

// Garden and drive of Greenhouse Court, Trinity Hall at Wychfield, with the
// ground of the sports pavilion, the gardeners' barn and Coote House.
// Paths and outlines: OpenStreetMap, 25 December 2026. Trees, glasshouse and
// roofs: Environment Agency 1 m lidar, December 2019.
// Box hedge, cold frames, lawn and yew: National Garden Scheme photograph,
//   undated. Mixed beds, white poles, barn, railings and bollards: about 2008,
//   https://rhpartnership.co.uk/projects/wychfield-trinity-hall
// Forecourt, gate and mounds: Goodhart and Gray, Storey's Way photographic
//   survey, 6 April 2016. Pavilion bed and slabs: about 2000,
//   https://5thgenerationarchitecture.co.uk/wychfield-sports-pavilion/
// Doors to the drive, parking and hedges: Trinity Hall visitor map, 2025.
// Estimated: all finishes and windows of Coote House, doors of the barn and
// sheds, the kinds of plants beyond the photographs, and the parked cars. The
// glasshouse is 4.25 m wide, where lidar suggests 3.2 m, and starts 3.2 m
// further east to keep the court path open. The distance of
// the hedge from the garden path is set by the route grid.
const concrete = 'aggregate:#f6e6c4',
  joint = 'aggregate:#a99b80',
  tan = 'aggregate:#d2b78e',
  slabs = 'flags:#cfcabd',
  tarmac = 'asphalt:#8d8882',
  setts = 'setts:#a9aeb3',
  soil = 'aggregate:#6b5844',
  steel = 'metal:#33383b'
const turf = ['grass:#7c9f4c', 'grass:#678b41']

const [north, along, east] = [Math.atan2(0.89, 0.456), Math.atan2(-1, 0.0418), Math.atan2(0.1432, 0.9897)]
/** X runs north along the court wall of C and D, and Z into the court. */
const inCourt = (k: Kit, paint: () => void) => k.at(-970.3, 0, -1230.6, north, paint)
/** X runs along the garden path from the steps of D, and Z to its south. */
const inGarden = (k: Kit, paint: () => void) => inCourt(k, () => k.at(15.69, 0, 4.09, along, paint))
/** X runs along the south wall of the pavilion, and Z away from it. */
const inHall = (k: Kit, paint: () => void) => k.at(-981.8, 0, -1282.6, east, paint)
/** Furniture that stays level, in any of these frames. */
const stand = (k: Kit, x: number, z: number, yaw: number, paint: () => void) =>
  rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, paint))
const rect = (k: Kit, [x, X]: Vec2, [z, Z]: Vec2, y: number, finish: string) =>
  pave(
    k,
    [
      [x, z],
      [X, z],
      [X, Z],
      [x, Z],
    ],
    y,
    finish
  )
/** Concrete flags with their joints. */
function paved(k: Kit, x: Vec2, z: Vec2, y = -0.018, size = 0.75) {
  rect(k, x, z, y, concrete)
  for (const [i, [a, b]] of [x, z].entries()) {
    const n = Math.round((b - a) / size)
    for (let j = 1; j < n; j++) {
      const c = a + ((b - a) * j) / n,
        cut: Vec2 = [c - 0.007, c + 0.007]
      rect(k, i ? x : cut, i ? cut : z, y + 0.004, joint)
    }
  }
}

// Paths that cross lie 1 mm apart.
const order = plan.ways
// Metres left out at the start or the end: across the drive, and up the
// steps, which belong to the building.
const trims: Record<string, Vec2 | undefined> = {
  w4938302: [1.86, 0],
  w25775212: [0, 1.86],
  w165746367: [0, 3.2],
  w165746368: [0, 3.2],
  w165746369: [0, 3.1],
}
const ribbon: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  if (f.id === 'w165746373') return strip(k, s, -2.2, 2.2, tarmac, -0.014)
  const [start, end] = trims[f.id] ?? [0, 0],
    t = i ? 0 : start / s.d,
    u = i === f.points.length - 2 ? 1 - end / s.d : 1,
    y = -0.014 + order.indexOf(f.id) * 0.001
  strip(k, s, -0.75, 0.75, concrete, y, t, u)
  for (const side of [-0.8, 0.75]) strip(k, s, side, side + 0.05, 'aggregate:#d8c9ab', y + 0.002, t, u)
  const n = Math.max(1, Math.round((s.d * (u - t)) / 0.6)),
    w = 0.007 / s.d
  for (const side of [-0.25, 0.25]) strip(k, s, side - 0.007, side + 0.007, joint, y + 0.004, t, u)
  for (let j = 1; j < n; j++) {
    const at = t + ((u - t) * j) / n
    strip(k, s, -0.75, 0.75, joint, y + 0.004, at - w, at + w)
  }
}

/** Clipped evergreen in one closed skin. The profile gives radius, height and light. */
const cushion: P3[] = [
  [0.84, -0.06, 0.45],
  [0.98, 0.25, 0.72],
  [1, 0.55, 0.92],
  [0.86, 0.84, 1.06],
  [0.5, 0.98, 1.16],
  [0, 1.02, 1.2],
]
const cone: P3[] = [
  [0.9, -0.03, 0.5],
  [1, 0.06, 0.7],
  [0.74, 0.42, 0.9],
  [0.4, 0.78, 1.02],
  [0.12, 0.98, 1.1],
  [0, 1, 1.1],
]
function clipped(
  k: Kit,
  x: number,
  z: number,
  [a, b, h]: P3,
  turn: number,
  tint: string,
  profile = cushion,
  square = 2.5,
  bend = 0
) {
  const n = 18,
    ring = Array.from({ length: n }, (_, i): Vec2 => {
      const t = (i * 2 * Math.PI) / n,
        [c, s] = [Math.cos(t), Math.sin(t)],
        r = (Math.abs(c) ** square + Math.abs(s) ** square) ** (-1 / square)
      return [c * r * a, s * r * b]
    }),
    around = (Math.PI * (a + b)) / n
  stand(k, x, z, turn, () => {
    for (let i = 0; i < n; i++)
      for (let j = 1; j < profile.length; j++) {
        const at = (side: number, level: number): [P3, Vec2] => {
          const [c, s] = ring[(i + side) % n],
            [r, y] = profile[level]
          return [
            [c * r, y * h, s * r + bend * Math.sin((Math.PI * c * r) / a)],
            [(i + side) * around, y * h + (1 - r) * Math.min(a, b)],
          ]
        }
        const [p, q, r, t] = [at(1, j - 1), at(0, j - 1), at(0, j), at(1, j)],
          [low, high] = [profile[j - 1][2], profile[j][2]]
        k.tri(p[0], q[0], r[0], tint, [p[1], q[1], r[1]], [low, low, high])
        if (profile[j][0]) k.tri(p[0], r[0], t[0], tint, [p[1], r[1], t[1]], [low, high, high])
      }
  })
}

/** Box clipped into rolling cushions beside the garden path. */
function* cloud(k: Kit) {
  const rand = rng(2608)
  // Each cushion crosses most of the hedge at a slant, with a wave along it.
  for (let i = 0; i < 21; i++) {
    inGarden(k, () =>
      clipped(
        k,
        1.75 + i * 0.608,
        1.93 + (i % 2 ? 0.1 : -0.1) + rand(0.05),
        [0.84 + rand(0.1), 0.45 + rand(0.06), 0.48 + rand(0.13)],
        0.8 + rand(0.3),
        'foliage:' + ['#7fab51', '#739f4a', '#86b059'][i % 3],
        cushion,
        2.3,
        0.13
      )
    )
    if (i % 5 === 4) yield
  }
  // Shade between the cushions
  inGarden(k, () =>
    terrain(k, () => {
      k.box(7.8, 0.12, 1.95, 12.4, 0.34, 0.8, 'foliage:#4b6b36')
      rect(k, [1.2, 14.45], [1.15, 2.75], -0.024, soil)
    })
  )
}

/** Brick bed against the glasshouse under ten glazed lids. Four stand open on struts. */
function frames(k: Kit) {
  const { u, e, deep, long } = lids,
    n = 10,
    w = long / n
  // X runs along the bed, and Z towards the path.
  inCourt(k, () =>
    stand(k, u + deep / 2, e + long / 2, -Math.PI / 2, () => {
      const half = long / 2,
        front = deep / 2
      k.box(0, 0.28, front - 0.055, long, 0.86, 0.11, brick)
      for (const s of [-1, 1]) k.box(s * (half - 0.055), 0.34, 0, 0.11, 0.98, deep - 0.2, brick)
      k.box(0, 0.73, front - 0.055, long + 0.04, 0.05, 0.15, pale)
      k.box(0, 0.24, 0, long - 0.2, 0.5, deep - 0.2, soil)
      for (let i = 0; i < 26; i++)
        clump(k, [(i / 25 - 0.5) * (long - 0.7), 0.46, i % 2 ? 0.25 : -0.2], 0.28, 0.45, '#86a552', {
          seed: i,
          cards: 6,
        })
      for (let i = 0; i < n; i++) {
        const open = i > 5,
          tilt = open ? 0.66 - (i % 2) * 0.12 : -0.09,
          run = deep + 0.06,
          [rise, reach] = [Math.sin(tilt) * run, Math.cos(tilt) * run]
        k.at((i + 0.5) * w - half, 0.96, -front, 0, () => {
          for (const s of [-1, -0.5, 0, 0.5, 1])
            k.box(s * (w / 2 - 0.03), rise / 2, reach / 2, 0.035, 0.05, run, dark, -tilt)
          for (const t of [0.02, 0.98]) k.box(0, rise * t, reach * t, w - 0.03, 0.045, 0.06, dark, -tilt)
          sheet(
            k,
            [
              [0.03 - w / 2, rise + 0.02, reach],
              [w / 2 - 0.03, rise + 0.02, reach],
              [w / 2 - 0.03, 0.02, 0],
              [0.03 - w / 2, 0.02, 0],
            ],
            'plateGlass:#b4c3c4'
          )
          if (open)
            for (const s of [-1, 1])
              k.rod(s * (w / 2 - 0.06), -0.2, deep - 0.06, s * (w / 2 - 0.06), rise, reach, 0.011, dark, 4)
        })
      }
    })
  )
}

/** Glasshouse on a brick base, with staging and plants behind the glass. */
function* glasshouse(k: Kit) {
  const { half, long } = house,
    [base, eaves, top] = [0.8, 1.9, 3.3],
    pane = 'plateGlass:#aebfc0'
  const inside = (paint: () => void) => inCourt(k, () => stand(k, house.u, house.e + long / 2, 0, paint))
  inside(() => {
    for (const s of [-1, 1]) {
      k.box(s * (half - 0.06), base / 2 - 0.15, 0, 0.12, base + 0.3, long, brick)
      k.box(s * (half - 0.06), base + 0.02, 0, 0.18, 0.06, long + 0.06, pale)
      k.box(s * half, eaves, 0, 0.1, 0.1, long + 0.1, dark)
      // One wall and slope of glass, seen from outside
      k.at(s * (half - 0.03), 0, 0, (s * Math.PI) / 2, () => {
        quad(k, -long / 2, long / 2, base, eaves, 0, pane)
        sheet(
          k,
          [
            [-long / 2, eaves, 0],
            [long / 2, eaves, 0],
            [long / 2, top, 0.03 - half],
            [-long / 2, top, 0.03 - half],
          ],
          pane
        )
      })
      k.box(s * (half - 0.6), 0.78, 0, 0.9, 0.05, long - 0.6, 'matte:#8b7a62')
    }
    k.box(0, top + 0.03, 0, 0.14, 0.1, long + 0.1, dark)
    rect(k, [0.1 - half, half - 0.1], [0.1 - long / 2, long / 2 - 0.1], -0.02, tan)
  })
  yield
  inside(() => {
    const n = 21,
      slope = Math.atan2(top - eaves, half),
      run = Math.hypot(top - eaves, half)
    for (let i = 0; i <= n; i++) {
      const z = (i / n - 0.5) * (long - 0.04),
        w = i % 3 ? 0.035 : 0.06
      for (const s of [-1, 1]) {
        k.box(s * (half - 0.02), (base + eaves) / 2, z, 0.04, eaves - base, w, dark)
        k.box((s * half) / 2, (eaves + top) / 2 + 0.01, z, run, 0.05, w, dark, 0, 0, -s * slope)
      }
    }
    for (const s of [-1, 1])
      k.at(0, 0, (s * long) / 2, s > 0 ? 0 : Math.PI, () => {
        const door = s < 0 ? 0.48 : 0
        for (const [l, r] of door
          ? [
              [-half, -door],
              [door, half],
            ]
          : [[-half, half]])
          k.box((l + r) / 2, base / 2 - 0.15, -0.06, r - l, base + 0.3, 0.12, brick)
        quad(k, -half, half, door ? 0.05 : base, eaves, -0.01, pane)
        k.tri([-half, eaves, -0.01], [half, eaves, -0.01], [0, top, -0.01], pane)
        for (const x of [-1.85, -1.2, -0.48, 0.48, 1.2, 1.85]) {
          const y = x * x < 0.3 && door ? 0 : base,
            Y = top - (Math.abs(x) * (top - eaves)) / half
          k.box(x, (y + Y) / 2, 0, 0.05, Y - y, 0.05, dark)
        }
        k.box(0, eaves, 0, 2 * half, 0.07, 0.06, dark)
        if (door) k.box(0, 0.55, 0, 0.96, 0.9, 0.04, dark)
      })
    for (let i = 0; i < 52; i++) {
      const [x, z] = [(i % 2 ? 1 : -1) * (half - 0.6), (i / 51 - 0.5) * (long - 1.2)]
      k.box(x, 0.9, z, 0.2, 0.2, 0.2, 'matte:#a8694c')
      clump(
        k,
        [x, 0.97, z],
        0.28 + ((i * 7) % 5) * 0.07,
        0.34,
        ['#7fa04c', '#91ad5a', '#6d9048', '#b77f6a'][(i * 3) % 4],
        { seed: i, cards: 8 }
      )
    }
  })
}

const greens = ['#5d7a3f', '#6b8743', '#7e9154', '#8d9a66', '#8c9c84']
type Mix = [share: number, tint: string, height: number, width: number, spikes: boolean][]
const prairie: Mix = [
  [0.22, '#b8aa70', 1.15, 0.85, false],
  [0.18, '#94ab58', 0.8, 0.7, false],
  [0.2, '#a396c4', 0.62, 0.5, true],
  [0.16, '#dcbb4e', 0.66, 0.5, true],
  [0.12, '#d3a0b2', 0.55, 0.5, true],
  [0.12, '#dfdccb', 0.6, 0.5, true],
]
const silver: Mix = [
  [0.4, '#a396c4', 0.55, 0.48, true],
  [0.35, '#9aa886', 0.42, 0.45, false],
  [0.25, '#b8aa70', 0.7, 0.6, false],
]
const within = ([x, z]: Vec2, ring: Vec2[]) =>
  ring.reduce((inside, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b) ? !inside : inside
  }, false)

/** Soil and mixed plants inside an outline of the current frame, `gap` metres apart. */
function* bed(
  k: Kit,
  frame: typeof inCourt,
  ring: Vec2[],
  mix: Mix,
  { gap = 0.62, shrubs = 0.3, tall = 1, y = -0.022 } = {}
) {
  frame(k, () => pave(k, ring, y, soil))
  const xs = ring.map(([x]) => x),
    zs = ring.map(([, z]) => z),
    [l, r, f, b] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)],
    rand = rng(Math.round(l * 31 + b * 97 + r * 11) + 90000)
  let count = 0
  for (let x = l + gap / 2; x < r; x += gap)
    for (let z = f + gap / 2; z < b; z += gap) {
      const p: Vec2 = [x + rand(gap * 0.7) - gap * 0.35, z + rand(gap * 0.7) - gap * 0.35],
        [kind, size, seed] = [rand(), rand(), rand(6)]
      if (![-0.24, 0.24].every((d) => within([p[0] + d, p[1]], ring) && within([p[0], p[1] + d], ring)))
        continue
      frame(k, () =>
        rigid(k, k.ground(...p), () => {
          if (kind < shrubs)
            return leafyShrub(
              k,
              [p[0], -0.03, p[1]],
              0.6 + size * 0.45,
              (0.36 + size * 0.4) * tall,
              foliage(greens[Math.floor(seed) % greens.length]),
              { seed, sides: 5, size: 0.36 }
            )
          let share = (kind - shrubs) / (1 - shrubs)
          const [, tint, height, width, spikes] =
            mix.find(([part]) => (share -= part) < 0) ?? mix[mix.length - 1]
          // Flower stems rise from a low leafy base.
          if (spikes)
            leafyShrub(k, [p[0], -0.03, p[1]], width * 1.3, height * tall * 0.6, foliage('#87986e'), {
              seed,
              sides: 5,
              size: 0.3,
              cards: 12,
            })
          const foot = spikes ? height * 0.15 : 0
          clump(k, [p[0], foot, p[1]], height * tall * (0.8 + size * 0.4), width, tint, { seed, spikes })
        })
      )
      if (++count % 10 === 0) yield
    }
}

/** Lawn with mower stripes, the mixed beds and the walls of the court. */
function* planting(k: Kit) {
  inCourt(k, () => {
    for (let i = 0; i < 26; i++) {
      const u = 0.35 + i * 0.5
      rect(k, [u, u + 0.5], [5.2, i < 1 ? 15.4 : 19.75], -0.03, turf[i % 2])
    }
    for (const [u, e] of [
      [13.12, 10.47],
      [1.07, 13.27],
    ])
      rect(k, [u - 0.45, u + 0.45], [e - 0.45, e + 0.45], -0.022, soil)
    for (const [u, e] of cones) clipped(k, u, e, [0.72, 0.72, 2.45], u, 'foliage:#64864a', cone, 2)
    // Box cubes by the wall
    for (const [u, e] of [
      [10.6, 2.6],
      [1.2, 2.6],
      [-14.2, 2.7],
    ])
      hedge(
        k,
        [
          [u - 0.45, e],
          [u + 0.45, e],
        ],
        0.8,
        0.8,
        '#6a8f45'
      )
  })
  yield
  yield* cloud(k)
  yield* bed(
    k,
    inCourt,
    [
      [-10.7, 5.4],
      [-2.6, 5.2],
      [-2.1, 8.6],
      [-2.7, 10],
      [-4.4, 10.7],
      [-6.4, 10.4],
      [-7.6, 12.6],
      [-9.3, 12.5],
      [-9.8, 10.6],
      [-10.8, 9.6],
    ],
    prairie
  )
  yield* bed(
    k,
    inCourt,
    [
      [-15.8, 5.5],
      [-13.4, 5.5],
      [-13.2, 9.2],
      [-11.7, 14.4],
      [-10.3, 15.6],
      [-8.2, 15],
      [-6.3, 16.3],
      [-3.4, 15.2],
      [-1.9, 16.4],
      [-1.9, 19.9],
      [-15.8, 20.3],
    ],
    prairie,
    { gap: 0.7 }
  )
  // White poles for climbers, and slabs set loose among the plants
  inCourt(k, () => {
    for (const [u, e] of poles) stand(k, u, e, 0, () => k.cyl(0, 1.45, 0, 0.045, 0.045, 3.1, '#e9e7e0', 10))
    for (const [i, [u, e]] of (
      [
        [-9.4, 11.6],
        [-8.7, 9.9],
        [-7.4, 8.6],
        [-7.2, 15.4],
        [-6.9, 17],
        [-1, 13.4],
        [0.3, 14.6],
      ] as Vec2[]
    ).entries())
      k.at(u, 0, e, i * 0.7, () => rect(k, [-0.42, 0.42], [-0.3, 0.3], -0.008, concrete))
  })
  yield
  // Beds along the walls of the court, broken by the stairs
  for (const [u, U] of [
    [-15.9, -8.6],
    [-4.9, -2.3],
    [0.2, 3.6],
    [7.1, 13],
    [16.6, 21.4],
  ])
    yield* bed(
      k,
      inCourt,
      [
        [u, 0.25],
        [U, 0.25],
        [U, 1.8],
        [u, 1.8],
      ],
      silver,
      { gap: 0.6, tall: 0.9, y: -0.02 }
    )
}

/** Upright bars between two posts, along X from x to X. */
function bars(k: Kit, x: number, X: number, height: number, gap = 0.13) {
  const n = Math.round((X - x) / gap)
  for (let i = 1; i < n; i++)
    k.box(x + ((X - x) * i) / n, height / 2 + 0.02, 0, 0.018, height - 0.1, 0.018, steel)
  for (const end of [x, X]) k.box(end, height / 2, 0, 0.06, height + 0.1, 0.06, steel)
  for (const y of [0.13, height - 0.16]) k.box((x + X) / 2, y, 0, X - x, 0.045, 0.024, steel)
}

/** Forecourt, bays and hedges between the ranges and the field. */
function* drive(k: Kit) {
  inCourt(k, () => {
    rect(k, [-41, -24.2], [-22.9, -9], -0.034, tan)
    rect(k, [-24.3, -10.2], [-22.9, -12.35], -0.027, setts)
    // Both run across the drive, just above its asphalt.
    rect(k, [-41, -24.2], [-21.7, -17.4], -0.003, tan)
    rect(k, [-24.2, -10.2], [-21.7, -17.4], -0.003, setts)
    rect(k, [-10.3, 23.7], [-18.7, -15.1], -0.024, tan)
    rect(k, [-9.2, 16.9], [-28, -21.2], -0.024, tan)
    terrain(k, () => {
      for (let i = 0; i <= 10; i++)
        rect(k, [-8.66 + i * 2.5, -8.54 + i * 2.5], [-27.8, -23], -0.018, 'setts:#8d9094')
      k.at(7, 0, -15.1, 0, () => k.box(0, -0.03, 0, 32.8, 0.1, 0.12, pale))
    })
    // Path below the oak boxes, with a short link to each door
    paved(k, [-9.3, 22.2], [-15.04, -13.7])
    for (const u of [-5.5, 5.3, 16.2]) paved(k, [u - 0.65, u + 0.65], [-13.7, -11.4], -0.018)
    paved(k, [-2, -0.05], [-12.5, 0.2], -0.02, 0.65)
    // Front door of Coote House
    paved(k, [22.3, 23.7], [-23.2, -21.4], -0.018, 0.7)
  })
  yield
  for (const [u, U] of [
    [-9.2, -6.3],
    [-4.7, -2.1],
    [0.1, 4.5],
    [6.1, 15.4],
    [17, 21.8],
  ])
    yield* bed(
      k,
      inCourt,
      [
        [u, -13.65],
        [U, -13.65],
        [U, -11.45],
        [u, -11.45],
      ],
      silver,
      { gap: 0.72, tall: 0.95, shrubs: 0.4 }
    )
  inCourt(k, () => {
    // Low evergreen mounds in front of the lodge
    rect(k, [-16.4, -10], [-14.3, -12.35], -0.02, soil)
    const rand = rng(511)
    for (let i = 0; i < 13; i++) {
      const wide = 0.6 + rand(0.3),
        [x, z] = [-16 + i * 0.47, i % 2 ? -12.9 : -13.7]
      if (i % 3 === 1)
        rigid(k, k.ground(x, z), () =>
          leafyShrub(k, [x, -0.03, z], 1, 0.6, foliage('#93a383'), { seed: i, sides: 5, size: 0.34 })
        )
      else
        clipped(
          k,
          x,
          z,
          [wide, wide * 0.85, 0.42 + rand(0.25)],
          rand(3),
          'foliage:' + ['#9dbd63', '#86a562', '#93b558'][i % 3],
          cushion,
          2
        )
    }
  })
  yield
  for (let i = 0; i < 16; i++) {
    const w = 37.9 / 16,
      u = -48 + (i + 0.5) * w
    inCourt(k, () => stand(k, u, -23.35 + (i / 16) * 0.1, 0, () => bars(k, -w / 2, w / 2, 1.6)))
    if (i % 4 === 3) yield
  }
  inCourt(k, () => {
    // Oak pier with a light and an entry panel, then the gate slid open beyond the drive
    stand(k, -9.5, -15.05, -Math.PI / 2, () => {
      k.box(0, 0.98, 0, 0.87, 2.2, 0.37, dark)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          const [half, z] = i % 2 ? [0.2, 0.45] : [0.45, 0.2]
          boards(k, 0.02 - half, half - 0.02, 0.08, 2.06, z)
        })
      k.box(0, 2.1, 0, 0.92, 0.05, 0.42, dark)
      k.box(0, 1.78, 0.27, 0.2, 0.32, 0.14, 'metal:#59646c')
      k.box(0, 1.2, 0.212, 0.28, 0.6, 0.024, '#2a2325')
      k.box(0, 0.68, 0.21, 0.2, 0.2, 0.03, 'metal:#c9ccca')
    })
    stand(k, -9.5, -13.55, -Math.PI / 2, () => bars(k, -1, 1, 1.8))
    stand(k, -9.5, -25, -Math.PI / 2, () => {
      bars(k, -2.8, 2.8, 1.75, 0.12)
      k.box(0, 0.06, 0, 5.7, 0.12, 0.09, steel)
      k.box(-2.86, 1, 0.12, 0.12, 2.1, 0.12, steel)
    })
    // Ground track across the drive
    terrain(k, () => k.box(-9.5, 0, -18.7, 0.05, 0.012, 7, 'metal:#6f7678'))
    for (const [u, e] of bollards)
      stand(k, u, e, 0, () => {
        k.box(0, 0.36, 0, 0.13, 0.88, 0.13, 'matte:#c4bbaa')
        k.box(0, 0.81, 0, 0.14, 0.02, 0.14, 'matte:#a89f8f')
      })
    lampColumn(k, -6.4, -13.2, Math.PI, 6, 'metal:#dcdedb')
  })
  yield
  for (const [name, line, depth, height] of plan.walls)
    if (name.startsWith('hedge')) hedge(k, line, height, depth, '#5f7f42')
  yield
  for (const [i, [u, e, paint, west]] of cars.entries()) {
    parkedCar(k, {
      way: 'w4938257',
      segment: 9,
      centre: court(u, e),
      yaw: north + (west ? Math.PI : 0),
      paint,
      scale: i % 2 ? 0.96 : 1,
      height: 1,
    })
    yield
  }
}

/** Slabs, bed and tarmac by the pavilion, its stub with two bays, and the yard of the barn. */
function* outer(k: Kit) {
  inHall(k, () => {
    pave(
      k,
      [
        [-6.2, 1.9],
        [-1, -0.3],
        [4.3, -0.3],
        [4.6, 0.1],
        [18.2, 0.1],
        [17, 2.2],
        [12.2, 5.6],
        [8.6, 10.6],
        [-6, 2.9],
      ],
      -0.026,
      tarmac
    )
    pave(
      k,
      [
        [-1, -6],
        [4.4, -6],
        [4.4, 0.2],
        [5.2, 1.7],
        [6.6, 2.75],
        [8.6, 3.05],
        [11.2, 2.75],
        [10.6, 3.6],
        [8.4, 5],
        [5.6, 5.35],
        [2, 5],
        [-1, 3.6],
      ],
      -0.014,
      slabs
    )
  })
  yield
  const edge: Vec2[] = [
    [4.55, 0.05],
    [4.75, 0.9],
    [5.4, 1.75],
    [6.7, 2.6],
    [8.6, 2.9],
    [11.2, 2.6],
    [14, 1.75],
    [17.2, 0.55],
    [17.2, 0.05],
  ]
  yield* bed(k, inHall, edge, silver, { gap: 0.72, shrubs: 0.4, y: -0.01 })
  inHall(k, () => {
    terrain(k, () => {
      // Stone kerb round the bed
      edge.slice(1, -1).forEach((b, i) => {
        const a = edge[i],
          d = Math.hypot(b[0] - a[0], b[1] - a[1])
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          k.box(0, 0.03, 0, d + 0.05, 0.2, 0.13, pale)
        )
      })
    })
    for (const [x, z] of stumps)
      stand(k, x, z, 0, () => {
        k.box(0, 0.36, 0, 0.15, 0.88, 0.15, 'matte:#b39a63')
        k.cyl(0, 0.85, 0, 0.012, 0.106, 0.1, 'matte:#b39a63', 4, 0, Math.PI / 4)
      })
    // Path along the field front
    paved(k, [2.6, 26.4], [-20.5, -18.65], -0.03, 0.9)
  })
  yield
  inCourt(k, () => {
    rect(k, [31, 34], [-37, -22.6], -0.02, tarmac)
    terrain(k, () => {
      for (const e of [-22.9, -28.2, -33.1]) k.box(32.2, -0.012, e, 2.3, 0.008, 0.09, 'marking:#dcdad0')
      k.box(31.05, -0.012, -28, 0.09, 0.008, 10.3, 'marking:#dcdad0')
      for (let i = 0; i < 4; i++) k.at(32.1, 0, -33.8 - i * 0.85, Math.PI / 2, () => cycleStand(k, 0, 0))
    })
    // Yard west of the barn, and gravel round the glasshouse
    rect(k, [25.5, 31.4], [-17.9, -5.2], -0.024, tarmac)
    rect(k, [16.4, 23.8], [5, 19.7], -0.032, 'cobble:#b9b2a4')
    rect(k, [18.6, 23.8], [1.4, 5.1], -0.032, tan)
    rect(k, [25.3, 26.3], [-5.2, 17.4], -0.024, tan)
  })
}

const [tarred, straw, door] = [['matte:#403a35', 'matte:#38322e', 'matte:#49423c'], 'slate:#cdbf9d', '#3f5c48']
/** Barn with a steep pale roof and tarred boards, and the flat sheds beside it. */
function headquarters(k: Kit) {
  const [w, d, eaves, ridge, base] = [7.2, 11, 3, 7.1, 0.7],
    over = 0.4,
    slope = (ridge - eaves) / (w / 2),
    low = eaves - over * slope
  const planks = (l: number, r: number, Y: number, top?: number) => {
    const rows = Math.round(((top ?? Y) - base) / 0.2),
      half = (r - l) / 2,
      mid = (l + r) / 2
    const wide = (y: number) => (top && y > Y ? Math.max(0.01, half * (1 - (y - Y) / (top - Y))) : half)
    for (let i = 0; i < rows; i++) {
      const [y, h] = [0, 1].map((j) => base + (((top ?? Y) - base) * (i + j)) / rows),
        [a, b] = [wide(y), wide(h)],
        tint = tarred[(i * 5 + (i >> 1)) % 3]
      k.tri([mid - a, y, 0], [mid + a, y, 0], [mid + b, h, 0], tint)
      k.tri([mid - a, y, 0], [mid + b, h, 0], [mid - b, h, 0], tint)
    }
    quad(k, l, r, -0.4, base, 0.02, brick)
  }
  k.at(-963.2, 0, -1255.9, Math.atan2(-0.44, 0.898), () => {
    k.at(w / 2, 0, 0, 0, () => {
      planks(-w / 2, w / 2, eaves, ridge)
      k.box(0, 1.35, 0.03, 2.9, 2.75, 0.06, '#2a2624')
      for (const s of [-1, 1]) {
        k.box(s * 0.69, 1.32, 0.07, 1.34, 2.6, 0.04, door)
        for (const y of [0.4, 1.35, 2.3]) k.box(s * 0.69, y, 0.1, 1.2, 0.14, 0.02, '#36503f')
      }
      k.box(0, 4.9, 0.02, 0.8, 0.9, 0.05, '#1f1c1b')
    })
    k.at(w / 2, 0, -d, Math.PI, () => planks(-w / 2, w / 2, eaves, ridge))
    k.at(0, 0, -d / 2, -Math.PI / 2, () => {
      planks(-d / 2, d / 2, eaves)
      for (const x of [-2.6, 2.4]) glazed(k, x, 1.3, 1.2, 0.9, { frame: '#4a453f', lights: 3, sill: '' })
    })
    k.at(w, 0, -d / 2, Math.PI / 2, () => planks(-d / 2, d / 2, eaves))
    // Thick roof with a rounded ridge
    k.rod(w / 2, ridge + 0.2, 0.36, w / 2, ridge + 0.2, -d - 0.36, 0.17, 'matte:#9c9073', 8)
    for (const s of [-1, 1])
      k.at(w / 2, 0, -d / 2, (s * Math.PI) / 2, () => {
        const [l, r, z] = [-d / 2 - 0.35, d / 2 + 0.35, w / 2 + over]
        const face = (z: number, y: number, Z: number, Y: number, finish: string) =>
          sheet(
            k,
            [
              [l, y, z],
              [r, y, z],
              [r, Y, Z],
              [l, Y, Z],
            ],
            finish
          )
        face(z, low + 0.26, 0, ridge + 0.26, straw)
        face(z - 0.1, low - 0.02, z, low + 0.26, 'matte:#9c9073')
        face(0, ridge, z - 0.1, low - 0.02, 'matte:#6f6650')
        for (const e of [-1, 1]) {
          const x = e * r,
            ring: P3[] = [
              [x, low - 0.02, z - 0.1],
              [x, low + 0.26, z],
              [x, ridge + 0.26, 0],
              [x, ridge, 0],
            ]
          sheet(k, e > 0 ? ring : ring.reverse(), 'matte:#9c9073')
        }
      })
    // Flat sheds
    for (const [l, r, near, far] of [
      [w, 22.7, 0, -3.3],
      [15.4, 22.7, -3.3, -7.45],
    ]) {
      k.box((l + r) / 2, 1.1, (near + far) / 2, r - l, 3, near - far, brick)
      k.box((l + r) / 2, 2.67, (near + far) / 2, r - l + 0.16, 0.18, near - far + 0.16, '#5d5a54')
      k.box((l + r) / 2, 2.77, (near + far) / 2, r - l - 0.1, 0.02, near - far - 0.1, 'matte:#7d807f')
    }
    for (const x of [9.6, 14.7, 20.2]) {
      k.box(x, 1.05, 0.02, 1.1, 2.16, 0.05, '#e4e0d4')
      k.box(x, 1.02, 0.05, 0.94, 2.04, 0.04, door)
      k.box(x + 0.34, 1.02, 0.08, 0.05, 0.12, 0.04, 'metal:#b9b4a6')
    }
    for (const x of [11.6, 12.9, 17, 18.3]) glazed(k, x, 1.2, 0.95, 0.8, { frame: '#e4e0d4' })
    k.at(22.7, 0, -3.7, Math.PI / 2, () => glazed(k, 0.6, 1.2, 1.4, 0.8, { frame: '#e4e0d4', lights: 3 }))
  })
}

/** Two storeys of pale roughcast under a brown hipped roof, with a low porch to the drive. */
function coote(k: Kit) {
  const wall = 'matte:#e4dccb',
    [w, d, eaves] = [9.9, 9.5, 5.6]
  k.at(-992.4, 0, -1264, Math.atan2(-0.444, 0.896), () => {
    const side = (x: number, z: number, yaw: number, long: number, windows: P3[]) =>
      k.at(x, 0, z, yaw, () => {
        quad(k, -long / 2, long / 2, -0.4, eaves, 0, wall)
        k.box(0, 0.05, 0.02, long + 0.04, 0.7, 0.04, brick)
        for (const [x, y, w] of windows)
          glazed(k, x, y, w, y > 2 ? 1.2 : 1.35, { lights: Math.round(w / 0.6), transom: 0.7 })
      })
    side(w / 2, 0, 0, w, [
      [-3.1, 0.95, 1.8],
      [0.2, 0.95, 1.2],
      [3.2, 0.95, 1.8],
      [-3.1, 3.6, 1.8],
      [0.2, 3.6, 1.2],
      [3.2, 3.6, 1.8],
    ])
    side(w, -d / 2, Math.PI / 2, d, [
      [2.6, 0.95, 1.8],
      [-2.4, 3.6, 1.8],
      [2.6, 3.6, 1.8],
    ])
    side(w / 2, -d, Math.PI, w, [
      [-2.9, 0.95, 1.2],
      [2.9, 0.95, 1.8],
      [-2.9, 3.6, 1.2],
      [0.3, 3.6, 0.7],
      [2.9, 3.6, 1.8],
    ])
    side(0, -d / 2, -Math.PI / 2, d, [
      [-2.6, 0.95, 1.8],
      [2.4, 0.95, 1.8],
      [-2.6, 3.6, 1.8],
      [2.4, 3.6, 1.8],
    ])
    k.at(w / 2, 0, -d / 2, Math.PI / 2, () =>
      pitched(k, {
        w: d / 2,
        d: w / 2,
        eaves,
        ridge: 7.6,
        finish: 'slate:#b08a74',
        wall,
        hips: [4, 4],
        over: 0.42,
      })
    )
    stack(k, 3.1, -4.6, 6.2, 8.9, brick)
    // Low part with the front door
    k.box(10.8, 1.4, -2.28, 1.8, 3.6, 4.56, wall)
    k.box(10.86, 3.22, -2.28, 1.94, 0.14, 4.74, 'matte:#77736b')
    k.box(10.86, 3.3, -2.28, 1.8, 0.02, 4.6, 'matte:#74777a')
    k.at(11.7, 0, -2.28, Math.PI / 2, () => {
      houseDoor(k, 0.9, 0.02, '#2f4a5c')
      glazed(k, -1.1, 1, 1, 1.2)
    })
    k.at(10.8, 0, 0, 0, () => glazed(k, 0, 1, 0.9, 1.2))
  })
}

const place: Place = {
  ribbon,
  *paint(k) {
    yield* drive(k)
    yield* outer(k)
    frames(k)
    yield
    yield* glasshouse(k)
    yield* planting(k)
  },
  homes: { w4939972: coote, w165746357: headquarters },
}
export default place
