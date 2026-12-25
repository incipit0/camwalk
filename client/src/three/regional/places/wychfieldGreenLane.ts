import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { clump, foliage, leafyShrub } from '../../plants'
import { boards, brick, dark, pale, terne } from '../greenLaneParts'
import type { Place } from '../placePainters'
import { cycleStand, gardenWall, hedge, pave, shrub } from '../placeParts'
import { strip, thicket } from '../ruralParts'
import plan, { at, beside, eastBays, westBays } from './plans/wychfieldGreenLane'

// Grounds of Green Lane and Round Court, Trinity Hall at Wychfield, with the
// north hedge of Storey's Way in front of them.
// Paths: OpenStreetMap, 25 December 2026. Trees and hedge height: Environment
// Agency 1 m lidar, December 2019. Garden, paths and low walls: 13 July 2018,
//   https://www.geograph.org.uk/photo/5841124
// Gate, piers, railings and planting beside them: 9 April 2026,
//   https://www.geograph.org.uk/photo/8293021
// Milestone: 22 September 2012, https://www.geograph.org.uk/photo/3346701
// West gate and cycle stores: Goodhart and Gray, Storey's Way photographic
// survey, 6 April 2016. Seen from the end, each canopy is one sheet that rises
// from the hedge to the path, and the lidar agrees.
// Estimated: the place of the milestone within 5 m, the lengths of the lawns,
// planting beyond the first few metres, racks, and all planting in Round Court.
const concrete = 'aggregate:#f6e6c4',
  joint = 'aggregate:#a99b80',
  tarmac = 'asphalt:#96938e',
  gravel = 'aggregate:#b3a58c',
  soil = 'aggregate:#6b5844',
  steel = 'metal:#33383b'
const turf = ['grass:#7c9f4c', 'grass:#678b41']

const ribbon: NonNullable<Place['ribbon']> = (k, f, i, s) => {
  // The steps belong to the building. Their path starts at the foot. The path
  // past the gables stops at the edge of the drive.
  const end = f.id === 'w165746372' ? 0.3 : f.id === 'w4938295' && i === f.points.length - 2 ? 1 - 1.8 / s.d : 1
  strip(k, s, -0.75, 0.75, concrete, -0.012, 0, end)
  for (const side of [-0.8, 0.75]) strip(k, s, side, side + 0.05, 'aggregate:#d8c9ab', -0.01, 0, end)
  const n = Math.max(1, Math.round((s.d * end) / 0.6)),
    w = 0.007 / s.d
  for (const side of [-0.25, 0.25]) strip(k, s, side - 0.007, side + 0.007, joint, -0.007, 0, end)
  for (let i = 1; i < n; i++) strip(k, s, -0.75, 0.75, joint, -0.007, (i * end) / n - w, (i * end) / n + w)
}

/** Concrete flags about 60 by 50 cm over a rectangle of any frame. */
function paved(
  k: Kit,
  at: (u: number, v: number) => Vec2,
  [u, U]: Vec2,
  [v, V]: Vec2,
  y = -0.018,
  [across, along] = [0.6, 0.5]
) {
  const area = (u: number, U: number, v: number, V: number, y: number, finish: string) =>
    pave(k, [at(u, v), at(U, v), at(U, V), at(u, V)], y, finish)
  area(u, U, v, V, y, concrete)
  const [m, n] = [Math.round((U - u) / across), Math.round((V - v) / along)]
  for (let i = 1; i < m; i++) {
    const c = u + ((U - u) * i) / m
    area(c - 0.007, c + 0.007, v, V, y + 0.004, joint)
  }
  for (let i = 1; i < n; i++) {
    const c = v + ((V - v) * i) / n
    area(u, U, c - 0.007, c + 0.007, y + 0.004, joint)
  }
}

/** Level patch between two stations and two distances north of the road. */
const patch = (k: Kit, s: number, S: number, q: number, Q: number, y: number, finish: string) =>
  pave(k, [at(s, q), at(S, q), at(S, Q), at(s, Q)], y, finish)

// Facing the road, with X to the east. The west gate faces up the road.
const south = Math.atan2(-0.4466, 0.8947),
  westward = Math.atan2(-0.8947, -0.4466)
const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  rigid(k, terrainHeight(x, z), () => k.at(x, 0, z, yaw, paint))

/** Upright bars and two rails from x to X. */
function bars(k: Kit, x: number, X: number, height = 1.92) {
  const n = Math.round((X - x) / 0.13)
  for (let i = 0; i <= n; i++) k.box(x + ((X - x) * i) / n, height / 2 + 0.03, 0, 0.018, height, 0.018, steel)
  for (const y of [0.12, height - 0.24]) k.box((x + X) / 2, y, 0, X - x, 0.045, 0.022, steel)
}

/** Pier clad in oak boards, with a light box and an entry panel. */
function pier(k: Kit, x: number, w: number, d: number, plaque: boolean) {
  k.at(x, 0, 0, 0, () => {
    k.box(0, 0.98, 0, w - 0.03, 2.2, d - 0.03, dark)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        const [half, z] = i % 2 ? [d / 2, w / 2] : [w / 2, d / 2]
        boards(k, -half + 0.02, half - 0.02, 0.08, 2.06, z)
      })
    k.box(0, 2.1, 0, w + 0.02, 0.05, d + 0.02, dark)
    k.box(0, 1.78, d / 2 + 0.07, 0.2, 0.32, 0.14, 'metal:#59646c')
    k.box(0, 0.66, d / 2 + 0.01, 0.2, 0.2, 0.03, 'metal:#c9ccca')
    k.box(0, 0.66, d / 2 + 0.03, 0.1, 0.1, 0.02, '#1f2224')
    if (!plaque) return
    k.box(0, 1.2, d / 2 + 0.012, 0.28, 0.62, 0.024, '#2a2325')
    k.box(0, 0.83, d / 2 + 0.012, 0.28, 0.08, 0.024, 'metal:#c0a04a')
    k.sign(0, 1.13, d / 2 + 0.026, 0.25, 0.08, 'TRINITY HALL', '#2a2325', '#d9c48a', 0, {
      border: false,
      height: 0.5,
    })
    shield(k, 0, 1.36, d / 2 + 0.026, 0.13)
  })
}

/** Black shield with a white field and a black crescent, `w` wide. */
function shield(k: Kit, x: number, y: number, z: number, w: number) {
  const face = (s: number, z: number, tint: string) => {
    const ring: Vec2[] = [
      [0, -0.62],
      [0.32, -0.42],
      [0.5, -0.2],
      [0.5, 0.5],
      [-0.5, 0.5],
      [-0.5, -0.2],
      [-0.32, -0.42],
    ]
    const p = ring.map(([u, v]): [number, number, number] => [x + u * w * s, y + v * w * s, z])
    for (let i = 2; i < p.length; i++) k.tri(p[0], p[i - 1], p[i], tint)
  }
  face(1, z, '#1d2023')
  face(0.72, z + 0.004, '#dfe3e6')
  k.cyl(x, y + w * 0.02, z + 0.006, w * 0.24, w * 0.24, 0.004, '#1d2023', 14, Math.PI / 2)
  k.cyl(x, y + w * 0.11, z + 0.01, w * 0.17, w * 0.17, 0.004, '#dfe3e6', 14, Math.PI / 2)
}

function milestone(k: Kit) {
  // Fine letters break up on a transparent sign, so this matches the stone.
  const ground = '#867a65',
    carved = { border: false, weight: 700, pixelsPerMetre: 900 }
  const stone = 'portland:#cfc8b8',
    cut = '#4d565e'
  stand(k, at(19, 5.72), south, () => {
    k.box(0, 0, 0, 0.62, 0.1, 0.42, 'portland:#a39d92')
    k.box(0, 0.56, 0, 0.45, 1.12, 0.25, stone)
    k.cyl(0, 1.06, 0, 0.19, 0.19, 0.23, stone, 20, Math.PI / 2)
    const z = 0.128
    shield(k, 0, 0.92, z, 0.36)
    for (const [y, side, text] of [
      [0.6, 1, '2006m'],
      [0.4, -1, '50m'],
    ] as const) {
      k.box(-side * 0.05, y, z, 0.14, 0.06, 0.006, cut)
      k.box(side * 0.07, y + 0.014, z, 0.12, 0.018, 0.006, cut)
      k.sign(0, y - 0.09, z + 0.002, 0.36, 0.09, text, ground, '#363d43', 0, carved)
    }
    k.sign(0, 0.17, z + 0.002, 0.36, 0.08, 'AD MMVI', ground, '#363d43', 0, carved)
  })
}

/** Closed gate between two oak piers, with railings to the yew on each side. */
function gate(k: Kit) {
  stand(k, at(7.8, 9.5), south, () => {
    pier(k, -2.1, 0.9, 0.5, true)
    pier(k, 2.1, 0.9, 0.5, false)
    for (const s of [-1, 1]) {
      bars(k, Math.min(s * 0.12, s * 1.62), Math.max(s * 0.12, s * 1.62))
      bars(k, Math.min(s * 2.6, s * 3.55), Math.max(s * 2.6, s * 3.55))
      // Oak hand grips
      k.box(s * 1.5, 1.15, 0.05, 0.05, 1.3, 0.04, '#7d7468')
    }
    k.box(0, 1, 0, 0.15, 2, 0.17, 'metal:#59646c')
  })
  paved(k, at, [6, 9.6], [5.75, 9.9])
  paved(k, at, [3.9, 11.7], [9.9, 14.1])
  for (const [l, r, bed] of [
    [5.55, 6, 4.3],
    [9.6, 10.05, 11.3],
  ]) {
    patch(k, l, r, 5.75, 9.4, -0.014, 'cobble:#cfc8bb')
    patch(k, Math.min(l, bed), Math.max(r, bed), 5.75, 9.4, -0.022, soil)
    const mid = (Math.min(l, bed) + Math.max(r, bed) + (bed < l ? -0.45 : 0.45)) / 2
    for (let i = 0; i < 9; i++) {
      const [x, z] = at(mid + (((i * 7) % 5) - 2) * 0.24, 6.1 + i * 0.36)
      shrub(k, x, z, 0.36 + ((i * 3) % 4) * 0.07, ['#6b8a49', '#7f9a55', '#93a874', '#8a5a41'][(i * 5) % 4])
    }
  }
}

/** Lone gate on the path beside the cycle stores. Its leaf stands open. */
function westGate(k: Kit) {
  stand(k, at(64.6, 11.3), westward, () => {
    pier(k, 0, 0.9, 0.4, true)
    bars(k, 0.46, 4.3)
    k.box(-2.42, 1, 0, 0.16, 2, 0.16, dark)
    bars(k, -3.25, -2.5)
    k.at(-2.42, 0, -0.68, Math.PI / 2, () => bars(k, -0.6, 0.6))
  })
  // Dogwood, grasses and spring bulbs outside it
  const rand = rng(6413)
  patch(k, 65, 70.4, 7.1, 11.6, -0.022, soil)
  for (let i = 0; i < 26; i++) {
    const [x, z] = at(65.4 + rand(4.7), 7.4 + rand(3.9))
    rigid(k, terrainHeight(x, z), () =>
      i % 3
        ? clump(k, [x, 0, z], 0.35 + rand(0.2), 0.45, '#7f9c4e', { seed: i })
        : clump(k, [x, 0, z], 0.9 + rand(0.4), 1.3, '#a9794f', { seed: i, cards: 8 })
    )
  }
}

const greens = ['#5d7a3f', '#6b8743', '#51703b', '#7e9154', '#8d9a66']
/**
 * Mixed bed between two distances from a wall. `skip` holds the bays and
 * paths, each from one distance along the wall to another.
 */
function* border(
  k: Kit,
  point: (d: number, out: number) => Vec2,
  [from, to]: Vec2,
  [near, far]: Vec2,
  skip: Vec2[],
  thick = 1
) {
  const rand = rng(Math.round(from * 31 + far * 97 + point(0, 0)[0] * 13 + 40000))
  for (let d = from + 0.5; d < to; d += 0.62 / thick) {
    const out = near + 0.35 + rand(Math.max(0.1, far - near - 0.7)),
      here = d + rand(0.4) - 0.2
    const kind = rand(),
      // Taller plants stand at the back.
      size = (0.6 + rand(0.5)) * (1.1 - out / 9)
    if (skip.some(([a, b]) => here > a - size * 0.45 && here < b + size * 0.45)) continue
    const [x, z] = point(here, out)
    rigid(k, terrainHeight(x, z), () => {
      if (kind < 0.6)
        leafyShrub(k, [x, -0.03, z], size * 1.45, size, foliage(greens[Math.floor(rand(greens.length))]), {
          seed: rand(6),
          sides: 5,
        })
      else if (kind < 0.8) clump(k, [x, 0, z], 0.45, 0.75, '#8f86ad', { seed: rand(6), spikes: true })
      else clump(k, [x, 0, z], 0.6 + rand(0.5), 0.9, kind < 0.9 ? '#b3a56f' : '#86a04f', { seed: rand(6) })
    })
    if (Math.floor(d * 2) % 5 === 0) yield
  }
}

/** Two flagged paths with a striped lawn between them, and beds below the bays. */
function* garden(k: Kit) {
  for (const [q, Q] of [
    [14.7, 35.4],
    [38.6, 52.3],
    [55.2, 75.1],
  ])
    for (let i = 0; i < 4; i++) patch(k, 5.95 + i * 0.94, 6.89 + i * 0.94, q, Q, -0.03, turf[i % 2])
  yield
  paved(k, at, [5.9, 9.8], [35.4, 38.6])
  paved(k, at, [5.9, 9.8], [52.3, 55.2])
  const sides = [
    // Edge of the path, of its lawn and of the bed, then the wall
    {
      range: 'kp',
      side: -1,
      bays: westBays,
      edge: 4.4,
      lawn: 2.95,
      bed: 2.65,
      wall: -1.6,
      doors: [6, 22, 38.9],
    },
    { range: 'ej', side: 1, bays: eastBays, edge: 11.25, lawn: 12.35, bed: 12.6, wall: 16, doors: [22, 38.9] },
  ] as const
  for (const { range, side, bays, edge, lawn, bed, wall, doors } of sides) {
    const span = (a: number, b: number): [number, number] => [Math.min(a, b), Math.max(a, b)]
    for (let q = 14.7; q < 75; q += 6.7) {
      patch(k, ...span(edge, lawn), q, Math.min(75, q + 6.25), -0.03, turf[Math.round(q) % 2])
      patch(k, ...span(edge, lawn), q + 6.25, Math.min(75, q + 6.7), -0.02, concrete)
    }
    patch(k, ...span(lawn, bed), 14.5, 75, -0.024, 'aggregate:#a59a86')
    patch(k, ...span(bed, wall), 14.5, 75, -0.028, soil)
    yield
    // Slabs from the path to each stair and door
    const point = (d: number, out: number) => beside(range, side, d, out),
      reach = side < 0 ? 5.8 : 4.4
    const links = [
      ...bays.flatMap(([d, kind]) => (kind === 'stair' ? [[d + 1.01, 3.3]] : [])),
      ...doors.map((d) => [d, 0]),
    ]
    for (const [d, out] of links) paved(k, point, [d - 0.65, d + 0.65], [out, reach], -0.016, [0.65, 0.6])
    const skip = [
      ...bays.map(([d, kind]): Vec2 => (kind === 'stair' ? [d - 0.2, d + 1.8] : [d, d])),
      ...doors.map((d): Vec2 => [d - 0.7, d + 0.7]),
    ]
    yield* border(k, point, [1, 60], [1.7, side < 0 ? 4.1 : 3.3], skip, 1.35)
    // Lower plants fill the strip along the wall.
    yield* border(k, point, [1, 60], [0.1, 1.1], [...skip, ...bays.map(([d]): Vec2 => [d - 1.6, d + 1.9])])
    // Short lamps along the edge of the bed
    for (const d of [3.5, 15, 30.5, 48]) {
      const [x, z] = point(d, side < 0 ? 4.45 : 3.55)
      stand(k, [x, z], 0, () => {
        k.cyl(0, 0.22, 0, 0.035, 0.035, 0.56, dark, 8)
        k.box(0, 0.55, 0, 0.13, 0.15, 0.13, dark)
        k.box(0, 0.54, 0, 0.14, 0.07, 0.14, '#efe9d6')
      })
    }
    yield
  }
}

/** Planting by the outer walls, along the gables and in Round Court. */
function* outskirts(k: Kit) {
  const bed = function* (range: 'kp' | 'ej', side: 1 | -1, to: number, depth: number, doors: number[]) {
    const bays = side > 0 ? eastBays : westBays,
      point = (d: number, out: number) => beside(range, side, d, out)
    const skip = [
      ...bays.map(([d]): Vec2 => [d - 1.7, d + 1.9]),
      ...doors.map((d): Vec2 => [d - 0.8, d + 0.8]),
    ].sort((a, b) => a[0] - b[0])
    let from = 0.4
    for (const [a, b] of [...skip, [to, to]]) {
      if (a - from > 0.8 && a <= to)
        pave(k, [point(from, 0), point(a, 0), point(a, depth), point(from, depth)], -0.02, soil)
      from = b
    }
    for (const [d, kind] of bays)
      if (kind === 'stair' && d < to) paved(k, point, [d + 0.3, d + 1.7], [2.9, 4.6], -0.016, [0.7, 0.6])
    yield* border(k, point, [1, to], [0.1, depth], skip)
  }
  yield* bed('kp', 1, 60, 1.6, [22])
  yield* bed('ej', -1, 60, 1.8, [22, 38.9])
  // Low box and climbers below the three street gables
  for (const [s, S] of [
    [-12.8, -2.2],
    [17.2, 27.4],
    [50, 62.3],
  ]) {
    patch(k, s, S, 13.6, 14.6, -0.02, soil)
    hedge(k, [at(s, 13.85), at(S, 13.85)], 0.42, 0.42, '#5f7f42')
    for (let i = 0; i < 4; i++) {
      const [x, z] = at(s + 1 + ((S - s - 2) * i) / 3, 14.35)
      if (i % 3) shrub(k, x, z, 0.55, '#7a8f63')
      else
        rigid(k, terrainHeight(x, z), () => leafyShrub(k, [x, 0, z], 0.9, 1.9, foliage('#5d7a42'), { seed: s }))
    }
    yield
  }
  // Metres east along the link of Round Court, then towards the street
  const court = (s: number, t: number): Vec2 => [
    -980.5 + 0.887 * s - 0.462 * t,
    -1208.5 + 0.462 * s + 0.887 * t,
  ]
  const beds: Vec2[][] = [
    [
      [4.2, 0.1],
      [18.8, 0.1],
      [18.2, 1.8],
      [4.6, 2.2],
    ],
    [
      [10, 12],
      [14, 10.8],
      [19.2, 11.4],
      [18.6, 15.6],
      [12, 16.4],
      [9, 15],
    ],
  ]
  // Under the entrance box, then from the lodge door to the drive
  paved(k, court, [-13.7, -9.75], [-7.7, 0.9])
  paved(k, court, [-19.5, -13.7], [-7.3, -4.9])
  const front: Vec2[] = [
    [-13.7, 0.9],
    [-8.5, 0.9],
    [-8.5, 15.6],
    [-10.2, 15.6],
    [-10.2, 2.4],
    [-13.7, 2.4],
  ]
  pave(
    k,
    front.map((p) => court(...p)),
    -0.022,
    soil
  )
  for (let i = 0; i < 15; i++) {
    const [x, z] = i < 4 ? court(-13.2 + i * 0.95, 1.65) : court(-9.45 - (i % 2) * 0.25, 2.6 + (i - 4) * 1.2)
    shrub(k, x, z, 0.4 + ((i * 3) % 4) * 0.07, greens[(i * 3) % greens.length])
  }
  yield
  // Deep beds round the lawn of the court, below the link and along the curved path
  const rand = rng(8842)
  for (const ring of beds) {
    pave(
      k,
      ring.map((p) => court(...p)),
      -0.02,
      soil
    )
    const [l, r, b, t] = [
      Math.min(...ring.map((p) => p[0])),
      Math.max(...ring.map((p) => p[0])),
      Math.min(...ring.map((p) => p[1])),
      Math.max(...ring.map((p) => p[1])),
    ]
    for (let i = 0; i < 20; i++) {
      const [x, z] = court(l + 0.8 + rand(r - l - 1.6), b + 0.5 + rand(t - b - 1))
      if (i % 3) shrub(k, x, z, 0.45 + rand(0.4), greens[i % greens.length])
      else
        rigid(k, terrainHeight(x, z), () =>
          clump(k, [x, 0, z], 0.9, 0.8, i % 2 ? '#b3a56f' : '#86a04f', { seed: i })
        )
      if (i % 5 === 4) yield
    }
  }
}

/** A plain bicycle of a few hundred triangles for a full rack. Its length runs along Z. */
function cycle(k: Kit, x: number, z: number, paint: string, lean: number) {
  const tyre = '#2b2a2c'
  k.at(x, 0, z, 0, () => {
    const p = (y: number, z: number): [number, number, number] => [Math.sin(lean) * y, y, z]
    const tube = (a: [number, number, number], b: [number, number, number], r: number, tint: string) =>
      k.rod(...a, ...b, r, tint, 4)
    for (const hub of [-0.52, 0.52])
      for (let i = 0; i < 12; i++) {
        const on = (j: number) =>
          p(0.34 + 0.32 * Math.cos((j * Math.PI) / 6), hub + 0.32 * Math.sin((j * Math.PI) / 6))
        tube(on(i), on(i + 1), 0.02, tyre)
      }
    const [rear, front, axle, seat, head] = [
      p(0.34, -0.52),
      p(0.34, 0.52),
      p(0.3, -0.05),
      p(0.82, -0.2),
      p(0.84, 0.36),
    ]
    for (const [a, b] of [
      [rear, axle],
      [rear, seat],
      [seat, axle],
      [axle, head],
      [seat, head],
      [front, p(1, 0.33)],
      [seat, p(0.93, -0.23)],
    ])
      tube(a, b, 0.017, paint)
    k.box(p(0.95, 0)[0], 0.95, -0.24, 0.13, 0.05, 0.26, tyre)
    k.box(p(1.01, 0)[0], 1.01, 0.34, 0.5, 0.025, 0.03, tyre)
  })
}

/**
 * Cycle canopy: oak battens with gaps on three steel beams, held by a row of
 * posts with branching struts. X runs down the road and Z towards the hedge.
 */
function canopy(k: Kit, site: Feature) {
  const [a, b, c, d] = site.points,
    centre: Vec2 = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4],
    sides = [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1])],
    long = Math.max(...sides) + 0.2
  const timber = ['matte:#66584a', 'matte:#5e5144', 'matte:#6e6050'],
    post = 'matte:#6e6350',
    iron = 'metal:#7b8286'
  const half = 1.85,
    slope = 0.25,
    under = (z: number) => 2.6 - slope * z
  k.at(centre[0], 0, centre[1], south, () => {
    const n = Math.round(long / 0.19)
    for (let i = 0; i < n; i++)
      k.box(
        (i + 0.5) * (long / n) - long / 2,
        under(0) + 0.09,
        0,
        0.125,
        0.03,
        half * 2.06,
        timber[(i * 5) % 3],
        Math.atan(slope)
      )
    for (const z of [-1.25, 0, 1.25]) k.box(0, under(z), z, long - 0.3, 0.13, 0.07, iron)
    const posts = Math.max(2, Math.round(long / 2.9))
    for (let i = 0; i < posts; i++) {
      const x = ((i + 0.5) / posts - 0.5) * long
      k.box(x, 0.85, 0, 0.17, 2, 0.17, post)
      k.box(x, 1.88, 0, 0.2, 0.1, 0.2, iron)
      for (const s of [-1, 1])
        for (const z of [-1.25, 1.25]) k.rod(x, 1.88, 0, x + s * 0.85, under(z) - 0.05, z, 0.022, iron, 5)
    }
    const racks = Math.floor(long / 1.5)
    for (let i = 0; i < racks; i++) cycleStand(k, ((i + 0.5) / racks - 0.5) * (long - 0.8), 0.62, iron)
  })
}

const place: Place = {
  ribbon,
  *paint(k) {
    // Tarmac between the raised footway and the hedge
    for (let s = -23; s < 70; s += 9.4) patch(k, s, s + 9.4, 4.25, 5.95, -0.012, tarmac)
    // On to the mouth of the car park, and round the mouth of the drive to Greenhouse Court
    patch(k, -25.44, -23, 4.25, 7.9, -0.012, tarmac)
    pave(k, [at(71, 4.25), at(77.4, 4.25), at(76, 6.6), at(72.1, 6.6), at(71, 5.95)], -0.027, 'asphalt:#c6c1b7')
    yield
    for (const [name, line, depth, height] of plan.walls) {
      if (name.startsWith('beech'))
        thicket(k, line, depth, height, {
          core: ['#b39a62', '#bb925a', '#a39a5c'],
          tints: ['#cfa878', '#bdb983', '#d6b488', '#c49a68', '#aeb078'],
          rough: 0.05,
          sprays: 11,
          size: 0.42,
        })
      else if (name.startsWith('yew')) hedge(k, line, height, depth, '#4a6238')
      else if (name.startsWith('low')) gardenWall(k, line, height - 0.09, brick, pale, 0.34)
      yield
    }
    gate(k)
    yield
    milestone(k)
    westGate(k)
    yield
    yield* garden(k)
    yield* outskirts(k)
    // Gravel floor of the cycle stores, and a few of the bicycles
    for (const [s, S] of [
      [16.6, 24.3],
      [32.4, 51.8],
      [55.4, 61.5],
    ])
      patch(k, s, S, 7.1, 11.9, -0.026, gravel)
    const paints = ['#2f4a6b', '#7b2f33', '#2d2f33', '#3f6b52', '#a7a9a8', '#8a5a2e']
    for (const [i, s] of [57, 58.1, 60, 35, 36.3, 38.6, 43.1, 44.4, 48.9, 19.2, 21.6].entries())
      stand(k, at(s, 9.3), south, () => cycle(k, 0, 0, paints[i % 6], i % 2 ? 0.12 : -0.1))
  },
  homes: { w165746360: canopy, w165746361: canopy, w165746362: canopy },
}
export default place
