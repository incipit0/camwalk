import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { face as upward } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, hedge, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import { beside, strip, thicket } from '../ruralParts'
import { houses } from '../storeysWayHouses'
import { joints } from '../storeysWayParts'
import plan, { at, bed, cabinets, cars, mirrorLamp, piers, pole, posts, shed } from './plans/storeysWayHomes'

// Storey's Way, Cambridge: the street itself and the homes on its south side,
// Nos 74 to 60. The blocks for Nos 64 and 57 share these grounds.
// Fronts, roofs, chimneys, hedges, drives, fence, shed, cabinets, piers and road
//   markings: Storey's Way Photographic Survey, M Goodhart and J Gray, 6 to 7 April 2016.
// No. 74 from the north, its yew hedge and gate: Geograph 8297966, 9 April 2026.
// Footways, kerbs and yellow lines: Geograph 6706726, 17 December 2020, and
//   8297962 and 8297965, 9 April 2026. Mirrors: Geograph 5631193, 19 December 2017.
// No. 68: Geograph 4836655, 18 February 2016. No. 62: cambridge2000.com, P5291005, 2000.
// Eaves, ridges, hips, hedge lines and trees: Environment Agency 1 m lidar, 11 December 2019.
// Estimated: rear walls and the sides away from the street, openings behind the hedges,
//   the store at No. 68, plots between the houses, beds, cars and all lamps but two.
// The carriageway is about 7 m wide on the ground. The standard ribbon of 5.9 m stays.
const street = region.roads.find((f) => f.id === 'w4195849')!
const gravel = 'aggregate:#cdb184',
  dark = 'aggregate:#93866f',
  pink = 'aggregate:#b3867a',
  buff = 'aggregate:#c9a987',
  walk = 'asphalt:#a19b93',
  earth = 'aggregate:#75664f',
  yellow = 'marking:#d8b750',
  white = 'marking:#e1dfd4',
  mown = 'grass:#7d9c52',
  // As along Churchill Road
  kerb = 'aggregate:#c2c3c0'

/** Asphalt over the flags, 6 mm higher, and a short bank down to the ground behind them. */
function* footways(k: Kit) {
  const low = (p: P3) => p[1] < -0.036
  // Side roads cross the line of the footway here and lie over it.
  const mouths: [x: number, z: number, side: number][] = [
    [-855.3, -1104.2, 1],
    [-881.3, -1026.1, -1],
  ]
  for (let i = 4; i < street.points.length - 1; i++)
    for (const side of [-1, 1]) {
      const open = (p: P3) => mouths.some(([x, z, s]) => s === side && Math.hypot(p[0] - x, p[2] - z) < 9)
      const lift = (p: P3, by: number): P3 => [p[0], low(p) ? by - 0.021 : p[1] + by, p[2]]
      terrain(k, () =>
        raisedFootway(street, i, side, roadSection(street, i), {
          tri(a, b, c, finish, uv) {
            const flush = low(a) && low(b) && low(c),
              flags = finish.startsWith('pavement')
            // Under the side road, which lies at -0.021
            const by = flush && open(a) && open(b) ? -0.009 : flags || !flush ? 0.006 : 0.01
            upward(k, lift(a, by), lift(b, by), lift(c, by), flags ? walk : kerb, flags ? uv : undefined)
          },
          groundWall(a, _p, _q, b) {
            if (low(a) && low(b)) return
            const out = (p: P3): P3 => {
              // Away from the middle of the road, along the line between both edges
              const [u, , v] = roadSection(street, i).point(0, side, 0),
                [x, , z] = roadSection(street, i).point(0, 0, 0),
                d = Math.hypot(u - x, v - z)
              return [p[0] + ((u - x) / d) * 0.36, side > 0 ? -0.02 : -0.05, p[2] + ((v - z) / d) * 0.36]
            }
            const [p, q, r, s] = [lift(a, 0.006), lift(b, 0.006), out(b), out(a)],
              finish = side > 0 || i < 7 ? walk : earth
            upward(k, p, q, r, finish)
            upward(k, p, r, s, finish)
          },
        })
      )
      yield
    }
}

/** Close the edge of the road above the low footway at both mouths. */
function lips(k: Kit) {
  terrain(k, () => {
    for (const [i, side] of [
      [4, -1],
      [5, 1],
      [6, 1],
    ]) {
      const s = roadSection(street, i),
        end = Math.min(1, 9 / s.d),
        ring = [
          [0, -0.0095],
          [0, -0.04],
          [end, -0.04],
          [end, -0.0095],
        ].map(([t, y]) => s.point(t, side * s.half, y))
      if (side < 0) ring.reverse()
      k.groundWall(ring[0], ring[1], ring[2], ring[3], 'asphalt:#8f8b85')
    }
  })
}

function* markings(k: Kit) {
  const y = -0.003
  for (let i = 4; i < 14; i++) {
    const s = roadSection(street, i)
    terrain(k, () => {
      for (const side of [-1, 1]) {
        const from = (i === 4 && side < 0) || (i === 6 && side > 0) ? 6 / s.d : 0,
          to = i === 5 && side > 0 ? 1 - 5.5 / s.d : 1
        for (const inset of [0.27, 0.42])
          strip(k, s, side * (s.half - inset - 0.025), side * (s.half - inset + 0.025), yellow, y, from, to)
      }
      if (i > 4 && i < 9) return
      // The hatching runs 10 m into the first of these stretches.
      for (let t = i === 9 ? 15 : 3; t < s.d - 2; t += 6)
        strip(k, s, -0.05, 0.05, white, y, t / s.d, (t + 2) / s.d)
    })
    yield
  }
  // Hatched taper through the bend
  const axis = street.points.slice(7, 11),
    size = 31,
    wide = (s: number) => 0.55 * Math.min(1, s / 9, (size - s) / 9)
  const spot = (s: number, r: number) => beside(axis, s + 1, r - 0.25)
  terrain(k, () => {
    const dash = (a: { x: number; z: number }, b: { x: number; z: number }, w: number) => {
      const [p, q]: Vec2[] = [
        [a.x, a.z],
        [b.x, b.z],
      ]
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () =>
        k.box(0, y - 0.004, 0, length(p, q) + 0.02, 0.008, w, white)
      )
    }
    for (let s = 0; s < size; s += 3.1)
      for (const side of [-1, 1]) dash(spot(s, side * wide(s)), spot(s + 3.1, side * wide(s + 3.1)), 0.1)
    for (let s = 5; s < size - 5; s += 2.2) dash(spot(s - 0.45, -wide(s)), spot(s + 0.45, wide(s)), 0.16)
    // Triangles on the ramps of both speed tables, in the lane that climbs them
    for (const table of [-46.4, 134])
      for (const way of [-1, 1])
        for (const q of [0.95, 2.05]) {
          const s = table - way * 4.2,
            [a, b, c] = [at(s, -way * q - 0.4), at(s, -way * q + 0.4), at(s + way * 1.75, -way * q)]
          upward(k, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], white)
        }
  })
  yield
}

const ring = (...points: Vec2[]) => points.map(([s, q]) => at(s, q))
const box = (s: number, S: number, q: number, Q: number) => ring([s, q], [S, q], [S, Q], [s, Q])
function* grounds(k: Kit) {
  // Front gardens, from the footway to behind the fronts of the houses
  pave(k, box(-56, 20, -4.4, -22), -0.046, mown)
  pave(k, box(20, 127, -4.4, -24), -0.046, mown)
  yield
  const yew: Vec2[] = [
    [-862.4, -1080.2],
    [-862.3, -1090],
    [-860.7, -1096],
    [-860.6, -1103.5],
    [-864.4, -1110],
    [-869.9, -1115],
    [-880.8, -1120.6],
    [-896, -1127],
    [-897, -1110],
    [-886, -1104],
    [-874, -1085],
  ]
  pave(k, yew, -0.046, mown)
  // The footway widens to the hedge round the bend.
  const verge: Vec2[] = [
    [-862.8, -1090.2],
    [-861.6, -1093.5],
    [-861.5, -1103],
    [-865, -1109.3],
    [-864.1, -1109.7],
    [-859.6, -1103],
    [-859.6, -1095.3],
    [-861, -1090.2],
  ]
  pave(k, verge, -0.018, walk)
  yield
  for (const [outline, finish] of [
    // No. 74
    [
      [
        [-862.1, -1085.6],
        [-862.1, -1089.8],
        [-868.5, -1091.6],
        [-872.3, -1093.6],
        [-875.4, -1089.5],
        [-878.9, -1085.6],
        [-877, -1080.4],
        [-868, -1080.4],
        [-867.5, -1085.6],
      ],
      gravel,
    ],
    // Nos 72 and 70
    [ring([-54.4, -7.2], [-34, -6.8], [-20.2, -6.9], [-20.2, -14.4], [-54.4, -14.6]), gravel],
    [ring([-20.2, -6.9], [3.4, -7], [4.7, -14.3], [-20.2, -14.4]), gravel],
    // No. 68
    [ring([8.5, -4.75], [12.2, -4.75], [12.4, -5.8], [23.6, -7.2], [27, -13.9], [8, -14.6]), gravel],
    // No. 66
    [ring([31, -4.75], [35, -4.75], [35.2, -6.6], [51.4, -7], [51.2, -14.2], [30, -18], [30, -6.4]), gravel],
    // No. 64
    [
      ring([55.7, -4.75], [59.8, -4.75], [60, -6.2], [71.2, -6.4], [71.3, -14.2], [53, -14.9], [53.4, -6.4]),
      gravel,
    ],
    // No. 62
    [
      ring(
        [72.4, -4.75],
        [76.3, -4.75],
        [77.4, -9],
        [93.4, -9.6],
        [93.2, -14.8],
        [82.2, -14.8],
        [82.1, -19.6],
        [78.7, -19.6],
        [72.6, -14.6]
      ),
      dark,
    ],
    // No. 60
    [
      ring(
        [117.2, -4.75],
        [123.3, -4.75],
        [124.8, -8],
        [124.8, -16.4],
        [103.4, -16.6],
        [103.4, -8.4],
        [116, -7.4]
      ),
      pink,
    ],
    [box(105.1, 106.9, -4.75, -8.6), pink],
  ] as [Vec2[], string][]) {
    pave(k, outline, -0.02, finish)
    yield
  }
  // Asphalt ramps from the raised footway into the drives that the map omits
  terrain(k, () => {
    for (const [s, S] of [
      [8.6, 12.1],
      [31.1, 34.9],
      [55.7, 59.8],
      [105.1, 106.9],
      [117.2, 123.3],
    ]) {
      const [a, b, c, d] = [at(s, -4.41), at(S, -4.41), at(S, -4.95), at(s, -4.95)]
      upward(k, [a[0], 0.078, a[1]], [b[0], 0.078, b[1]], [c[0], -0.014, c[1]], walk)
      upward(k, [a[0], 0.078, a[1]], [c[0], -0.014, c[1]], [d[0], -0.014, d[1]], walk)
    }
  })
  yield
}

const beech = {
  core: ['#c2976a', '#bd8c60', '#b3a066'],
  tints: ['#dda47a', '#d6b488', '#c8bf86', '#cf9a6c', '#e0b08a'],
  rough: 0.05,
  sprays: 12,
  size: 0.42,
}
const styles: Record<string, NonNullable<Parameters<typeof thicket>[4]>> = {
  beech,
  yew: {
    core: ['#6d8f5c', '#648455', '#769a64'],
    tints: ['#9dbd8b', '#8cae7f', '#abc795'],
    rough: 0.04,
    sprays: 13,
    size: 0.36,
  },
  green: {
    core: ['#66833f', '#5f7b3c'],
    tints: ['#adc787', '#bccf92', '#9cba7c'],
    rough: 0.05,
    sprays: 11,
    size: 0.42,
  },
  laurel: {
    core: ['#5d7d45', '#668a4d'],
    tints: ['#9cba8a', '#adc696', '#8dae7c'],
    rough: 0.13,
    sprays: 8,
    size: 0.62,
  },
}
/** Close-boarded gate between two posts. */
function gate(k: Kit, line: Vec2[], height: number, tint: string) {
  along(k, line, 9, (w) => {
    k.box(0, height / 2 + 0.04, 0, w, height - 0.08, 0.05, tint)
    for (const s of [-1, 1]) k.box((s * w) / 2, height / 2, 0, 0.12, height + 0.14, 0.12, tint)
    k.at(0, 0, 0.026, 0, () =>
      joints(
        k,
        [
          [-w / 2, 0.1],
          [w / 2, 0.1],
          [w / 2, height - 0.05],
          [-w / 2, height - 0.05],
        ],
        '#17181a',
        0.16
      )
    )
  })
}
function* boundaries(k: Kit) {
  for (const [name, line, depth, height] of plan.walls) {
    const kind = name.split('-')[0],
      style = styles[kind]
    if (style) thicket(k, line, depth, height, style)
    else if (name === 'fence-dark') boardFence(k, line, height, '#6f4b3e')
    else if (name === 'fence-shed') boardFence(k, line, height, '#96917f')
    else if (name === 'gate-68') gate(k, line, height, 'matte:#8a4636')
    else if (name === 'gate-64') gate(k, line, height, 'matte:#2a2c2f')
    else if (name === 'rail-74')
      along(k, line, 2.7, (w) => {
        for (const y of [0.35, 0.68, 1.02]) k.box(0, y, 0, w, 0.14, 0.05, 'matte:#6b3528')
        for (const s of [-1, 1]) k.box((s * w) / 2, 0.55, 0, 0.12, 1.25, 0.12, 'matte:#5f2f25')
      })
    else if (name === 'gate-74')
      along(k, line, 9, (w) => {
        const iron = 'metal:#26292b'
        for (const y of [0.15, 1.12]) k.box(0, y, 0, w, 0.04, 0.04, iron)
        for (let i = 0; i <= 9; i++)
          k.box((i / 9 - 0.5) * w, 0.64, 0, i % 9 ? 0.018 : 0.06, i % 9 ? 1.15 : 1.5, 0.03, iron)
      })
    yield
  }
}

/** Convex mirror with a dark rim, facing local +Z. */
function mirror(k: Kit, y: number, z: number) {
  k.cyl(0, y, z, 0.41, 0.41, 0.05, '#2b2c2c', 18, Math.PI / 2)
  k.cyl(0, y, z + 0.035, 0.32, 0.37, 0.06, 'metal:#dfe8ee', 18, Math.PI / 2)
  k.box(0, y, z - 0.08, 0.08, 0.08, 0.14, 'metal:#8d9292')
}
function* furniture(k: Kit) {
  // Towards the road from its north side, and from its south side
  const south = Math.atan2(-0.4466, 0.8947),
    north = south + Math.PI
  const lamps: [Vec2, number][] = [
    [[-885.5, -1133.6], south],
    [at(8, -4.8), north],
    ...[-22, 28, 62, 98].map((s): [Vec2, number] => [at(s, 4.85), south]),
  ]
  for (const [[x, z], yaw] of lamps) {
    lampColumn(k, x, z, yaw)
    terrain(k, () => k.at(x, 0, z, yaw, () => k.box(0, 2.35, 0.09, 0.22, 0.3, 0.02, 'enamel:#eceae4')))
  }
  lampColumn(k, ...mirrorLamp, -0.75)
  yield
  terrain(k, () => {
    k.at(...([mirrorLamp[0], 0, mirrorLamp[1], -0.35] as const), () => mirror(k, 2.5, 0.16))
    const wood = 'matte:#4f453b'
    k.cyl(pole[0], 4, pole[1], 0.11, 0.16, 8.6, wood, 10)
    k.box(pole[0], 7.9, pole[1], 0.9, 0.09, 0.1, wood, 0, 0.7)
    k.at(pole[0], 0, pole[1], -1.3, () => mirror(k, 2.6, 0.2))
    for (const [x, z] of cabinets)
      k.at(x, 0, z, north, () => {
        k.box(0, 0.55, 0, 0.9, 1.3, 0.4, 'enamel:#3d6c5c')
        k.box(0, 1.22, 0, 0.96, 0.06, 0.46, 'enamel:#345c4e')
        for (let i = 0; i < 6; i++) k.box(0, 0.25 + i * 0.16, 0.205, 0.78, 0.09, 0.03, 'enamel:#44786a')
      })
    for (const [[x, z], w, h] of piers)
      k.at(x, 0, z, south, () => {
        k.box(0, h / 2 - 0.1, 0, w, h + 0.2, w, 'stock:#cdaa76')
        k.box(0, h + 0.04, 0, w + 0.1, 0.09, w + 0.1, 'stone:#c9bda6')
      })
    // Hydrant plate beside the drive of No. 60
    k.at(...([at(123.7, -4.62)[0], 0, at(123.7, -4.62)[1], north] as const), () => {
      k.box(0, 0.3, 0, 0.12, 0.8, 0.08, 'matte:#b9ac7c')
      k.box(0, 0.75, 0.02, 0.22, 0.26, 0.05, 'enamel:#e6c84a')
      k.sign(0, 0.75, 0.048, 0.2, 0.24, 'H', '#e6c84a', '#1f1f1c')
    })
  })
  yield
  // Gate of No. 74: red-brown posts with pale balls, and one leaf left open
  terrain(k, () => {
    const red = 'matte:#6b3528'
    for (const [x, z] of posts) {
      k.box(x, 0.8, z, 0.23, 1.8, 0.23, red)
      k.ball(x, 1.83, z, 0.14, 0.15, 0.14, 'stone:#d9d8d2')
    }
    k.at(posts[1][0], 0, posts[1][1], -2.6, () => {
      const dot = (r: number, i: number): Vec2 => [
        0.66 + r * Math.cos((i * Math.PI) / 5),
        0.85 + r * Math.sin((i * Math.PI) / 5),
      ]
      for (const x of [0.13, 1.2]) k.box(x, 0.85, 0, 0.1, 1.25, 0.06, red)
      for (const y of [0.27, 1.4]) k.box(0.66, y, 0, 1.1, 0.1, 0.06, red)
      for (let i = 0; i < 10; i++) {
        for (const r of [0.42, 0.16]) k.rod(...dot(r, i), 0, ...dot(r, i + 1), 0, 0.028, red, 5)
        if (i % 2) k.rod(...dot(0.16, i), 0, ...dot(0.42, i), 0, 0.02, red, 5)
      }
    })
  })
  hedge(
    k,
    [
      [-867, -1091.9],
      [-872, -1094.3],
    ],
    0.38,
    0.42,
    '#8e8f9a'
  )
  yield
  // Nursery shed
  const [x, z] = shed(0, 0)
  terrain(k, () =>
    k.at(x, 0, z, yawOf(shed(-1, 0), shed(1, 0)), () => {
      const cedar = 'matte:#8f5a44'
      k.box(0, 1.1, 0, 5.5, 2.6, 2.7, cedar)
      k.box(0, 2.45, 0, 5.8, 0.14, 3, 'matte:#4a4846')
      for (const s of [0, Math.PI])
        k.at(0, 0, 0, s, () =>
          k.at(0, 0, 1.352, 0, () => {
            for (let i = 1; i < 11; i++) k.box(0, i * 0.215, 0, 5.46, 0.016, 0.01, 'matte:#5f3a2c')
          })
        )
      k.box(1.4, 1.05, -1.37, 1, 2.05, 0.05, 'matte:#6f4434')
    })
  )
  // Sleepers round the bed at No. 64
  const edge = [...bed, bed[0]]
  along(k, edge, 6, (w) => k.box(0, 0.12, 0, w + 0.12, 0.4, 0.14, 'matte:#8a7355'))
  pave(k, bed, 0.24, earth)
  yield
  for (const [[cx, cz], yaw, paint] of cars) {
    parkedCar(k, { way: street.id, segment: 12, centre: [cx, cz], yaw, paint, scale: 1, height: 1 })
    yield
  }
}

const bushes: [s: number, q: number, size: number, tint?: string][] = [
  // No. 72, then the court of No. 70
  [-44, -6.7, 0.9, '#8ba04a'],
  [-38.6, -6.6, 1.1],
  [-24.2, -6.6, 1, '#6f8a4e'],
  [-4.4, -6.4, 1, '#6f8a4e'],
  // No. 68, against the wall
  [11.7, -13.2, 1.1, '#6a6f45'],
  [13.7, -13.3, 1.3, '#77704a'],
  [18.4, -13.4, 0.8],
  [24.8, -6.5, 1.2],
  // No. 66
  [38, -13.3, 0.7],
  [44.3, -6.7, 1.1, '#7f9a52'],
  // The bed at No. 64
  [67.6, -10, 0.7, '#8a5a50'],
  [69, -10.2, 0.9, '#7f9a52'],
  [70.2, -9.9, 0.65, '#a3a649'],
  // No. 62
  [84.6, -8.2, 1.1],
  [88.2, -7.8, 1.3, '#c08a8a'],
  [95.4, -13.8, 1.2, '#7f9a52'],
  [97.4, -8.6, 1.4],
  // No. 60
  [103.6, -7, 1.3, '#6f8a4e'],
  [110.2, -7.1, 1.1],
  [124.9, -9.6, 1.5, '#5f7f45'],
]

const place: Place = {
  *paint(k) {
    yield* footways(k)
    lips(k)
    yield* markings(k)
    yield* grounds(k)
    yield* boundaries(k)
    yield* furniture(k)
    for (const [s, q, size, tint] of bushes) shrub(k, ...at(s, q), size, tint)
    for (const [x, z, size, tint] of [
      [-868.2, -1096.8, 0.9, '#7f9a52'],
      [-867.6, -1103, 1.1, '#a3a649'],
      [-876.5, -1112.6, 1.2, '#8a5a50'],
      [-884.4, -1117, 1.3, '#6f8a4e'],
      [-889.4, -1117.8, 1.4, '#5f7f45'],
    ] as const)
      shrub(k, x, z, size, tint)
  },
  ribbon(k, f, i, s) {
    const finish = f.id === 'w148247971' ? dark : f.id === 'w155187237' ? buff : gravel
    // The path to No. 57 starts in the middle of the carriage road, so that part lies under it.
    const under = f.id === 'w155187237' && !i ? 3 / s.d : 0
    if (under) strip(k, s, -s.half, s.half, finish, -0.027, 0, under * 1.1)
    strip(k, s, -s.half, s.half, finish, -0.021, under)
  },
  homes: houses,
}
export default place
