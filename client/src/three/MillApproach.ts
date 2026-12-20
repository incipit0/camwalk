import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { bicycle } from './furniture'
import { spray } from './blocks/planting'
import { yawOf } from './streetPlan'

// South-facing view from the glazed link. The OS point records the central
// post only. The flanking posts and lane walls are visible in the photograph.
// https://www.geograph.org.uk/photo/7362969
const centre: Vec2 = [-98.42, 266.47]
const mouth = yawOf([-100.5, 266.98], [-96.85, 265.64])
const posts: Vec2[] = [-1.52, 0, 1.337].map((d) => [
  centre[0] + d * Math.cos(mouth),
  centre[1] - d * Math.sin(mouth),
])

// Project the guide between the posts at the end of Laundress
// Lane so the capsule clears each bollard before turning.
export const laundressGates: Vec2[][] = [posts[0], posts[2]].map(([x, z]) =>
  [-1.5, 1.5].map(
    (d): Vec2 => [(x + centre[0]) / 2 + d * Math.sin(mouth), (z + centre[1]) / 2 + d * Math.cos(mouth)]
  )
)

// Little St Mary’s Lane, from the turn of way 3993082 to Trumpington.
// The five cycles stand against the north face of churchyard fence 1193313883.
const start: Vec2 = [34.35, 302.01]
const yaw = yawOf(start, [68.27, 287.76])
const frame = ['#374039', '#803c32', '#536978', '#2f353a', '#60615c']
const cycles = [23.428, 25.474, 27.838, 30.385, 32.723].map((d, i) => {
  const v = 1.322 - i * 0.012
  const pos: Vec2 = [
    start[0] + d * Math.cos(yaw) + v * Math.sin(yaw),
    start[1] - d * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  return { pos, angle: yaw + Math.PI * (i % 2 ? -0.5 : 0.5) + [0.038, 0.013, -0.041, 0.028, -0.034][i] }
})
// Pembroke Chapel Gate, private OSM node n355702511. The step and
// opening meet the two surveyed corners, with the west reveal splayed.
// https://www.pem.cam.ac.uk/sites/default/files/downloads/2026_summer_programme_assistant_cip.pdf#page=9
const gate: Vec2 = [75.38, 284.53],
  angle = yawOf([74.07, 282.72], [77.03, 286.91])
export const millApproachFurniture = [
  ...Array.from({ length: 14 }, (_, i) => {
    const u = -2.36 + i * 0.392
    return { pos: [gate[0] + u * Math.cos(angle), gate[1] - u * Math.sin(angle)] as Vec2, r: 0.224, h: 2.48 }
  }),
  // The usual 0.75 m route padding closes the entire 1.2 m grid.
  ...posts.map((pos) => ({ pos, r: 0.069, h: 1.065, routePad: 0.54 })),
  ...cycles.flatMap(({ pos: [x, z], angle }) =>
    [-0.571, 0, 0.571].map((u) => ({
      pos: [x + u * Math.sin(angle), z + u * Math.cos(angle)] as Vec2,
      r: 0.248,
      h: 1.106,
    }))
  ),
]

export function millApproach(k: Kit) {
  const black = 'metal:#242626',
    cap = 'metal:#c9c7bd'
  // Perpendicular stone screen, ironwork in each of its three apertures.
  // https://historicengland.org.uk/listing/the-list/list-entry/1332189
  k.at(gate[0], 0, gate[1], angle, () => {
    const ashlar = 'portland:#ccb999',
      pale = 'portland:#ddccad'
    k.box(0.12, 0.052, 0, 5.478, 0.111, 0.488, ashlar)
    for (const s of [-1, 1]) {
      for (const u of [1.061, 2.612]) {
        k.box(s * u, 1.95, 0, 0.456, 3.911, 0.521, ashlar)
        for (const [y, w, h] of [
          [0.19, 0.521, 0.368],
          [2.478, 0.519, 0.103],
          [3.77, 0.559, 0.146],
          [4.321, 0.554, 0.098],
        ])
          k.box(s * u, y, 0, w, h, w, pale)
        k.box(s * u, 4.117, 0, 0.394, 0.65, 0.402, ashlar)
      }
    }
    for (const [x, r, h, n] of [
      [0, 0.843, 1.054, 14],
      [-1.84, 0.565, 0.816, 9],
      [1.84, 0.565, 0.816, 9],
    ]) {
      k.at(x, 0, 0, 0, () => {
        const spring = 2.518
        const head = (t: number) =>
          spring + (h * Math.sqrt(Math.max(0, 1 - ((t + 0.5) * (t + 0.5)) / 2.25))) / 0.942809
        for (const s of [-1, 1]) {
          for (let i = 0; i < 15; i++) {
            const u = 1 - (1 - i / 15) ** 2,
              v = 1 - (1 - (i + 1) / 15) ** 2
            const a = head(u),
              b = head(v)
            const X = s * r * u,
              Y = s * r * v
            k.box(
              (X + Y) / 2,
              (3.932 + (a + b) / 2) / 2,
              0,
              Math.abs(X - Y) + 0.001,
              3.932 - (a + b) / 2,
              0.443,
              ashlar
            )
            k.box(
              (X + Y) / 2,
              (a + b) / 2,
              0.002,
              Math.hypot(X - Y, a - b) + 0.015,
              0.154,
              0.581,
              pale,
              0,
              0,
              Math.atan2(b - a, Y - X)
            )
          }
        }
        for (let j = 0; j <= n; j++) {
          const u = ((2 * j) / n - 1) * 0.932,
            top = head(Math.abs(u)) - 0.037
          k.box(u * r, top / 2 + 0.054, 0, 0.032, top - 0.097, 0.05, black)
          k.ball(u * r, 2.344, 0, 0.047, 0.072, 0.053, black)
        }
        for (const y of [0.202, 0.449, 1.984, 2.258]) k.box(0, y, 0, r * 2, 0.053, 0.073, black)
        if (!x) k.box(0.085, 1.12, 0.036, 0.183, 0.24, 0.093, black)
      })
    }
    for (const y of [3.856, 3.953, 4.328]) k.box(0, y, 0, 5.719, 0.097, 0.544, pale)
    for (let i = -14; i <= 14; i++) k.cyl(i * 0.187, 4.132, 0, 0.064, 0.047, 0.303, ashlar, 8)
  })
  for (const [x, z] of posts) {
    k.cyl(x, 0.106, z, 0.061, 0.077, 0.131, black)
    k.cyl(x, 0.563, z, 0.047, 0.061, 0.816, black)
    k.cyl(x, 0.974, z, 0.064, 0.064, 0.037, black)
    k.cyl(x, 0.999, z, 0.057, 0.057, 0.034, cap)
    k.ball(x, 1.024, z, 0.061, 0.048, 0.061, cap)
  }
  // Flush cast access cover parallel to the western building line.
  k.at(-99.854, 0.051, 266.133, yawOf([-100.5, 266.98], [-101.24, 264.04]), () => {
    k.box(0, 0, 0, 0.847, 0.004, 0.513, black)
    k.box(0, 0.003, 0, 0.799, 0.004, 0.461, '#383735')
    for (let i = -6; i <= 6; i++)
      for (let j = -3; j <= 3; j++)
        k.box(0.056 * i, 0.006, 0.053 * j, 0.049, 0.003, 0.009, '#222324', 0, (i + j) % 2 ? -0.584 : 0.584)
    for (const s of [-1, 1]) k.box(0.354 * s, 0.008, 0, 0.027, 0.005, 0.076, black)
  })
  for (const [
    i,
    {
      pos: [x, z],
      angle,
    },
  ] of cycles.entries())
    k.at(x, -0.007, z, angle, () => bicycle(k, frame[i], i === 1))
  // Ivy at the rail feet and the fine outer branches of the hedge seen in
  // the reverse view on page 2 of the council's Little St Mary's Lane survey.
  k.at(66.99, 0, 290.08, yawOf([66.99, 290.08], [28.11, 306.61]), () => {
    for (let x = 0.43; x < 20; x += 0.84) {
      const h = 1.27 + 0.35 * Math.sin(x / 2) + 0.225 * Math.cos(x * 2.5)
      const bark = '#54483b'
      for (let i = 0; i < 3; i++) {
        const u = x + i * 0.294,
          v = 2 * h + 0.268 * Math.sin(x * 9 + i)
        const fork = x + 0.74 * (u - x),
          y = 0.34 + 0.74 * (v - 0.34)
        k.rod(x, 0.34, -0.464, u, v, -0.173, 0.013, bark, 5)
        for (const s of [-1, 1]) {
          const a = fork + 0.173 * s,
            b = y + 0.174 + 0.084 * s
          k.rod(fork, y, -0.249, a, b, -0.13, 0.006, bark, 5)
          spray(k, a, b, -0.13, 0.112)
        }
        spray(k, u, v, -0.171, 0.129)
        spray(k, u, 0.285 + 0.143 * Math.sin(u * 2), 0.124, 0.118)
      }
    }
  })
}
