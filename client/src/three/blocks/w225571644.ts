import type { Kit } from '../kit'
import { sheet, threshold, walls } from '../regional/placeParts'
import {
  bar,
  between,
  cut,
  gabledRoof,
  jambs,
  opening,
  quad,
  quoins,
  rect,
  type V2,
} from '../regional/stoneYardParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Stone Yard Centre, the halls of St Andrew's Street Baptist Church.
// Doors, sign and brick link at the end of the passage: Geograph 5970168 by David
// Smith (2018), https://www.geograph.org.uk/photo/5970168
// Red brick, steep dark roof and the small tiled hood towards Downing Place:
// Geograph 5212918 by N Chadwick (2015), https://www.geograph.org.uk/photo/5212918
// That the building in the last photograph is this one is an inference.
// Eaves and ridge: Environment Agency 1 m lidar. Doors and windows towards
// Downing Place and the yards are estimates.
const brick = 'brick:#dcc2b8',
  buff = 'stock:#fff0cc',
  red = 'brick:#d0a698',
  tile = 'slate:#7d5a4a',
  stone = 'portland:#ded3bf',
  oak = 'matte:#7c4a26',
  frame = 'matte:#4a2f24',
  leaded = 'leaded:#46525a',
  glass = 'glass:#3a464d',
  iron = '#26282a'
const right = Math.PI / 2
const width = 11,
  eaves = 9,
  ridge = 13.6

/** Mullioned window with a stone sill and head. */
function light(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y + h / 2, 0.015, w, h, 0.03, '#d9d2c1')
  k.box(x, y + h / 2, 0.025, w - 0.12, h - 0.12, 0.03, glass)
  k.box(x, y + h / 2, 0.035, 0.05, h, 0.04, '#d9d2c1')
  k.box(x, y + h * 0.66, 0.035, w, 0.05, 0.04, '#d9d2c1')
  k.box(x, y - 0.05, 0.05, w + 0.16, 0.1, 0.14, stone)
  k.box(x, y + h + 0.12, 0.012, w + 0.26, 0.24, 0.04, stone)
}

/** Gable towards Downing Place. X runs from north to south. */
function front(k: Kit) {
  const c = width / 2
  const door = opening(c, 0, 2.3, 2.5, 0.72),
    lancets = [-1.35, 0, 1.35].map((u) => opening(c + u, 5, 0.86, u ? 8.2 : 9, 0.72)),
    low = [2.1, 8.9].map((x) => rect(x - 0.75, 1.3, x + 0.75, 3.1))
  const outline: V2[] = [
    [0, -0.6],
    [width, -0.6],
    [width, eaves],
    [c, ridge + 0.1],
    [0, eaves],
  ]
  cut(k, outline, [door, ...lancets, ...low], 0, brick)
  jambs(k, door, 0, -0.4, stone)
  bar(k, door.slice(1).concat([door[0]]), 0.3, 0.06, 0.06, stone)
  k.box(c, 1.25, -0.36, 2.3, 2.5, 0.06, oak)
  for (const s of [-1, 1]) {
    for (const [y, h] of [
      [0.62, 0.7],
      [1.68, 1],
    ])
      k.box(c + s * 0.56, y, -0.32, 0.72, h, 0.03, 'matte:#8b562f')
    k.box(c + s * 0.12, 1.2, -0.29, 0.04, 0.26, 0.05, 'metal:#a99763')
  }
  cut(k, opening(c, 2.5, 2.3, 2.5, 0.72).slice(1), [], -0.34, leaded)
  k.box(c, 2.5, -0.32, 2.3, 0.12, 0.1, stone)
  k.box(c, 0, 0.1, 2.7, 0.14, 0.6, stone)
  for (const l of lancets) {
    jambs(k, l, 0, -0.26, stone)
    cut(k, l, [], -0.22, leaded)
    bar(k, l, 0.2, 0.04, 0.04, stone, true)
  }
  for (const y of [6, 7, 8]) for (const u of [-1.35, 0, 1.35]) k.box(c + u, y, -0.18, 0.84, 0.05, 0.05, iron)
  for (const l of low) {
    jambs(k, l, 0, -0.18, stone)
    quad(k, l[0][0], 1.3, l[1][0], 3.1, -0.16, leaded)
    bar(k, l, 0.18, 0.04, 0.04, stone, true)
    for (const u of [0.5, 1]) k.box(l[0][0] + u, 2.2, -0.1, 0.08, 1.8, 0.1, stone)
    k.box(l[0][0] + 0.75, 2.6, -0.1, 1.5, 0.08, 0.1, stone)
  }
  for (const [y, h] of [
    [0.25, 0.7],
    [3.9, 0.22],
    [4.75, 0.14],
  ])
    k.box(c, y, 0.03, width + 0.02, h, y < 1 ? 0.08 : 0.12, y < 1 ? red : stone)
  for (const s of [0, 1]) quoins(k, s * width, 0.7, eaves, 0.014, s ? -1 : 1, stone, [0.2, 0.4])
  // Coped gable on kneelers, with a round light at its head
  bar(
    k,
    [
      [-0.12, eaves + 0.02],
      [c, ridge + 0.24],
      [width + 0.12, eaves + 0.02],
    ],
    0.24,
    0.12,
    0.5,
    stone
  )
  for (const x of [0.1, width - 0.1]) k.box(x, eaves - 0.12, 0, 0.6, 0.34, 0.5, stone)
  k.cyl(c, 11.4, 0.02, 0.62, 0.62, 0.06, stone, 18, right)
  k.cyl(c, 11.4, 0.045, 0.45, 0.45, 0.04, leaded, 18, right)
  k.box(c, ridge + 0.5, -0.1, 0.2, 0.6, 0.2, stone)
  // Corner turret from the first floor up, under a tiled hood
  const x = width - 0.25
  const plan: V2[] = [
    [-0.95, 0],
    [-0.5, 0.62],
    [0.5, 0.62],
    [0.95, 0],
  ]
  plan.slice(1).forEach(([X, Z], i) => {
    const [u, v] = plan[i]
    k.at(x + (u + X) / 2, 0, (v + Z) / 2, Math.atan2(v - Z, X - u), () => {
      const w = Math.hypot(X - u, Z - v)
      quad(k, -w / 2, 4.6, w / 2, 8.6, 0, brick)
      k.box(0, 4.6, -0.04, w + 0.06, 0.2, 0.2, stone)
      k.box(0, 8.55, -0.02, w + 0.08, 0.16, 0.24, stone)
      k.box(0, 6.8, 0.01, w - 0.3, 1.5, 0.04, stone)
      k.box(0, 6.8, 0.03, w - 0.5, 1.3, 0.03, leaded)
    })
    sheet(
      k,
      [
        [x + u * 1.18, 8.6, v * 1.18],
        [x + X * 1.18, 8.6, Z * 1.18],
        [x, 10.5, -0.1],
      ],
      tile
    )
    // Corbel below it
    sheet(
      k,
      [
        [x, 3.7, 0],
        [x + X, 4.55, Z],
        [x + u, 4.55, v],
      ],
      stone
    )
  })
}

export default {
  id: 'w225571644',
  name: 'Stone Yard Centre',
  partOf: 'w191546268',
  view: [403, 175.7, 401.9, 166.5, 5.5],
  wall: brick,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    const p = site.points
    k.at(p[7][0], 0, p[7][1], yawOf(p[7], p[0]), () => {
      front(k)
      // The plan widens towards the back.
      const east: V2 = [12.23, -20.04],
        north: V2 = [0.32, -19.9]
      for (const [a, b] of [
        [north, [0, 0]],
        [[width, 0], east],
      ] as [V2, V2][])
        between(k, a, b, (d) => {
          quad(k, 0, -0.9, d, eaves, 0, brick)
          for (const y of [3.95, 0.3]) k.box(d / 2, y, 0.02, d, 0.14, 0.05, y < 1 ? red : stone)
          k.box(d / 2, eaves - 0.02, 0.16, d, 0.12, 0.14, iron)
          for (let i = 0; i < 5; i++) for (const y of [1.2, 5.2]) light(k, 2.2 + i * 3.85, y, 1.2, 1.6)
        })
      gabledRoof(k, [0, width, -0.2], [0.32, 12.23, -20.1], eaves, ridge, tile, 0.24, 'matte:#7a4c3a')
      // Rear gable above the link
      between(k, east, north, (d) => {
        const c = d / 2
        cut(
          k,
          [
            [0, -0.6],
            [d, -0.6],
            [d, eaves],
            [c, ridge],
            [0, eaves],
          ],
          [],
          0,
          brick
        )
        for (const s of [-1, 1]) light(k, c + s * 1.1, 8.6, 1, 1.6)
        bar(
          k,
          [
            [-0.2, eaves - 0.1],
            [c, ridge + 0.04],
            [d + 0.2, eaves - 0.1],
          ],
          0.18,
          0.12,
          0.12,
          'matte:#6a4636'
        )
      })
    })
    // Two-storey link, with the entrance at the end of the brick passage
    const h = 6.3,
      ring = [...p.slice(1, 7)]
    walls(
      k,
      site,
      h,
      (face, base, i) => {
        if (i === 5) return // Inside the hall
        const { w } = face
        quad(k, -w / 2, base, w / 2, h, 0, buff)
        for (const y of [0.35, 3.1, 5.9]) quad(k, -w / 2, y - 0.09, w / 2, y + 0.09, 0.012, red)
        k.box(0, h + 0.05, -0.08, w + 0.1, 0.14, 0.32, stone)
        if (i !== 2) return
        const x = 4.2 - w / 2,
          y = threshold(k, site, face, x)
        // Glazed oak doors with cut corners, in a grey steel frame
        k.box(x, y + 1.2, 0.03, 2.1, 2.5, 0.08, 'metal:#8d9291')
        for (const s of [-1, 1]) {
          const u = x + s * 0.46
          k.box(u, y + 1.14, 0.075, 0.9, 2.24, 0.03, oak)
          const a = u - s * 0.4,
            b = u + s * 0.34
          cut(
            k,
            [
              [a, y + 0.62],
              [b - s * 0.24, y + 0.62],
              [b, y + 0.9],
              [b, y + 1.72],
              [b - s * 0.24, y + 2],
              [a, y + 2],
            ],
            [],
            0.095,
            glass
          )
          k.box(u, y + 0.1, 0.095, 0.9, 0.18, 0.012, 'metal:#a9adac')
          k.rod(x + s * 0.06, y + 0.55, 0.14, x + s * 0.06, y + 1.35, 0.14, 0.018, 'metal:#b9bcba', 6)
        }
        k.sign(x, y + 2.62, 0.12, 2.1, 0.3, 'STONE YARD CENTRE', '#7c2f3d', '#f3efe6', 0, {
          border: false,
          height: 0.56,
          tracking: 0.04,
        })
        k.box(x, y + 2.76, 0.09, 2.2, 0.66, 0.05, '#ece8dd')
        for (const [u, v, W, H] of [
          [x - 0.1, 3.9, 1.3, 1.7],
          [x + 2, 3.9, 1.3, 1.7],
          [x - 2.6, 3.9, 1.1, 1.7],
        ]) {
          k.box(u, v + H / 2, 0.02, W, H, 0.05, frame)
          for (const s of [-1, 1]) k.box(u + (s * W) / 4, v + H / 2, 0.04, W / 2 - 0.1, H - 0.14, 0.03, glass)
          k.box(u, v + H * 0.45, 0.05, W, 0.06, 0.03, frame)
          quad(k, u - W / 2 - 0.12, v + H, u + W / 2 + 0.12, v + H + 0.24, 0.014, red)
        }
      },
      ring
    )
    linkRoof(k, ring, h)
    return true
  },
} satisfies BuildingDetail

/** Flat felt roof of the link, in map coordinates. */
function linkRoof(k: Kit, ring: [number, number][], y: number) {
  const [a, b, c, d, e, f] = ring
  const cap = (...points: [number, number][]) =>
    sheet(
      k,
      points.map(([x, z]) => [x, y - 0.02, z]),
      'matte:#6b6c6a'
    )
  cap(b, c, d, e)
  cap(a, b, e, f)
}
