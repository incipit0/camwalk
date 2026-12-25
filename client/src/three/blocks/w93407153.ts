import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  along,
  annulus,
  atSlit,
  doors,
  drum,
  face,
  light,
  lining,
  pierced,
  type Hole,
  type Slit,
} from '../regional/lasdunHall'
import { sheet, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Olisa Library, Fitzwilliam College, Edward Cullinan Architects, 2008 to 2009.
// Tower, turret and both roofs: Environment Agency lidar, December 2019. The drums
// are fitted to the mapped outline, about 0.5 m from the surveyed tower. Tower
// windows, link and finishes: Chris, 6 August 2023. West front: Simon Feneley's
// view on the architects' page. South end: D Anderson, 13 January 2013.
// Estimated: windows on the hidden sides, and how the roofs meet above the east wall.
// https://www.geograph.org.uk/photo/7565841
// https://www.cullinanstudio.com/projectfitzwilliam-college
// https://commons.wikimedia.org/wiki/File:Fitzwilliam_College_2012.jpg
const brick = 'stock:#a9a3a8',
  frame = 'matte:#46585f',
  glass = 'glass:#4d666d',
  teal = 'glass:#5c9292',
  zinc = 'metal:#8d9499',
  soffit = 'matte:#dccbb0',
  boards = ['matte:#a89e90', 'matte:#9b9285', 'matte:#b0a596', 'matte:#968d80', 'matte:#a39a8d']
const storeys = [3.4, 6.7]

/** Glass from the ground up, with teal panels at the floors. */
function curtain(k: Kit, w: number, high: number, bays: number, from = 0) {
  const posts = Array.from({ length: bays - 1 }, (_, i) => ((i + 1) * w) / bays)
  light(k, [0, from, w, high - from], 0, {
    frame,
    glass,
    posts,
    rails: storeys.filter((y) => y > from).map((y) => y - from + 0.55),
  })
  for (const y of storeys) if (y > from) face(k, 0, w, y - 0.25, y + 0.5, 0.008, teal)
}

/** Round brick stair tower with a narrow and a wide light in each pair. */
function tower(k: Kit) {
  const r = 2.85,
    high = 13.6,
    arc: Vec2 = [Math.PI / 2, 2 * Math.PI - 0.6]
  const pairs = [2.75, 4.27, 5]
  const slits = pairs.flatMap((a): Slit[] =>
    [
      [0.6, 3],
      [5, 2.2],
      [9.3, 2.9],
    ].flatMap(([y, h]): Slit[] => [
      [a - 0.16, y, 0.75, h],
      [a + 0.13, y, 0.42, h],
    ])
  )
  drum(k, r, arc, [-0.6, high], brick, { slits, facet: 0.23 })
  for (const [a, y, w, h] of slits)
    atSlit(k, r, a, () => {
      const hole: Hole = [-w / 2, y, w, h]
      lining(k, hole, 0.24, brick, 0.03)
      light(k, hole, -0.21, { frame, glass, rails: h > 2.5 ? [h * 0.3] : [], bar: 0.05 })
      k.box(0, y - 0.05, 0.02, w + 0.1, 0.1, 0.12, brick)
    })
  // The upper part, seen over the roofs, turns all the way round.
  const rest: Vec2 = [arc[1] - 2 * Math.PI, arc[0]],
    ring: Vec2 = [0, 2 * Math.PI]
  drum(k, r, rest, [8, high], brick, { facet: 0.3 })
  drum(k, r + 0.07, ring, [12.35, 12.5], brick, { facet: 0.26 })
  annulus(k, [r - 0.02, r + 0.07], ring, 12.5, brick, 0.26)
  k.cyl(0, high + 0.05, 0, r + 0.12, r + 0.12, 0.12, zinc, 24)
}

/** Edge of a zinc roof with its boarded soffit, from the wall head to a tip turned slightly up. */
function eave(k: Kit, l: number, r: number, wall: Vec2, tip: Vec2) {
  const [z, y] = wall,
    [Z, Y] = tip
  sheet(
    k,
    [
      [l, y, z],
      [r, y, z],
      [r, Y, Z],
      [l, Y, Z],
    ],
    soffit
  )
  for (let i = 1; i < 5; i++) {
    const t = i / 5
    k.box((l + r) / 2, y + (Y - y) * t, z + (Z - z) * t + 0.004, r - l, 0.014, 0.014, 'matte:#b39f85')
  }
  k.box((l + r) / 2, Y + 0.12, Z, r - l + 0.06, 0.26, 0.07, zinc)
  for (const x of [l, r]) {
    const end: P3[] = [
      [x, y, z],
      [x, Y, Z],
      [x, Y + 0.2, Z],
      [x, y + 0.7, z],
    ]
    sheet(k, x === l ? end : end.reverse(), zinc)
  }
}

const back = 0.75,
  out = 0.25,
  lower = (z: number) => 10.42 + (0.9 - z) * 0.075,
  upper = (z: number) => 11.95 + (-1.5 - z) * 0.17

/** West front: seven oak fins like a saw blade. X runs from the tower and Z faces the garden. */
function sawtooth(k: Kit, w: number) {
  const pitch = w / 7,
    lift = 3.1
  for (let i = 0; i < 7; i++) {
    const l = i * pitch,
      r = l + pitch - 0.06,
      from = i < 2 ? lift : -0.4
    // The boards lean out to the south, where a glazed return closes each fin.
    along(k, [l, -back], [r, out], (d) => {
      const n = 8
      for (let j = 0; j < n; j++) {
        const a = (j * d) / n,
          b = ((j + 1) * d) / n,
          rise = (x: number) => 8.55 + (0.55 * x) / d
        for (const [y, tint] of [
          [from, (i * 3 + j) % 5],
          [lift, (i * 2 + j * 3 + 1) % 5],
        ]) {
          if (y === lift || from < lift) {
            const Y = y === lift ? [rise(a), rise(b)] : [lift - 0.015, lift - 0.015]
            if (y === lift || from !== lift)
              sheet(
                k,
                [
                  [a, y, 0],
                  [b, y, 0],
                  [b, Y[1], 0],
                  [a, Y[0], 0],
                ],
                boards[tint]
              )
          }
        }
      }
      k.rod(0, 8.57, 0.02, d, 9.12, 0.02, 0.045, zinc, 4)
    })
    along(k, [r, out], [l + pitch, -back], (d) => {
      const base = from < lift ? -0.1 : lift
      light(k, [0, base, d, 8.75 - base], 0, { frame, glass, rails: [4.6 - base, 6.4 - base], bar: 0.05 })
      face(k, 0.05, d - 0.05, lift + 0.05, 4.55, 0.008, teal)
    })
    // Sloping zinc top, falling back to the glass strip behind.
    sheet(
      k,
      [
        [l, 8.55, -back],
        [r, 9.1, out],
        [l + pitch, 8.75, -back],
      ],
      zinc
    )
  }
  face(k, 0, w, 8.4, 9.75, -back - 0.05, glass)
  for (let i = 0; i <= 14; i++) k.box((i * w) / 14, 9.1, -back - 0.02, 0.06, 1.3, 0.06, frame)
  // Set back under the first two fins: oak boards, one low window and the dark lobby.
  const under = 2 * pitch
  sheet(
    k,
    [
      [0, lift, -back - 0.6],
      [under, lift, -back - 0.6],
      [under, lift, out],
      [0, lift, out],
    ],
    soffit
  )
  const lookout: Hole = [2.6, 1.1, 1.5, 0.9]
  pierced(k, [1.6, under], [-0.4, lift], [lookout], boards[3], -back - 0.1)
  lining(k, lookout, 0.1, frame, -back - 0.1)
  light(k, lookout, -back - 0.2, { frame, glass, bar: 0.05 })
  light(k, [0, -0.1, 1.6, lift + 0.1], -back - 0.12, { frame, glass, posts: [0.8] })
  along(k, [under, out - 0.7], [under, -back - 0.1], (d) => face(k, 0, d, -0.4, lift, 0, boards[1]))
  // The entrance glass stands forward of the fins and turns back to meet them.
  along(k, [0, 0], [0, -back - 0.1], (d) => curtain(k, d, 10.3, 1, -0.4))
  eave(k, -0.2, w + 0.5, [-back, 9.75], [0.9, lower(0.9) - 0.24])
}

const model: BuildingDetail = {
  id: 'w93407153',
  name: 'Olisa Library, Fitzwilliam College',
  aliases: ['Fitzwilliam College Library'],
  view: [-762.5, -1227, -752, -1229, 5.5],
  wall: brick,
  eaves: 10.8,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 18) return false
    const level = foundationLevel(site),
      ground = (x: number, z: number) => (k.scope === 'building' ? 0 : k.ground(x, z) - level)
    k.at(-749.85, 0, -1233.4, 0, () => tower(k))
    // Glazed link between the tower and the older range
    along(k, p[7], [-748.05, -1235.5], (w) => {
      curtain(k, w, 9.5, 1, -0.4)
      k.box(w / 2, 9.55, -0.4, w + 0.1, 0.12, 0.9, zinc)
    })
    // The older range hides the lower part of the north wall.
    along(k, p[6], p[7], (w) => {
      face(k, 0, w, -0.6, 8.7, 0, brick)
      light(k, [0, 8.7, w, 2.4], -0.1, { frame, glass, posts: [2.2, 4.4, 6.6, 8.8, 11] })
    })
    along(k, p[5], p[6], (w) => {
      const north = w - 13,
        slots: Hole[] = [1.6, 2.9, 4.2, 9, 14, 15.2, 19.4, 24.2, 25.5].flatMap((x): Hole[] =>
          [
            [0.7, 1.9],
            [4, 2],
            [7.2, 2.2],
          ].map(([y, h]) => [x, y, 0.5, h])
        )
      const high: Hole[] = [20.6, 23.6, 26.6].map((x) => [x, 11.6, 1.4, 1.2])
      pierced(k, [0, north], [-0.6, 10.95], slots, brick)
      pierced(k, [north, w], [-0.6, 13.95], [...slots, ...high], brick)
      for (const hole of [...slots, ...high]) {
        lining(k, hole, 0.22, brick)
        light(k, hole, -0.2, { frame, glass, bar: 0.05 })
      }
      k.box(north / 2, 11.05, 0.12, north + 0.3, 0.22, 0.4, zinc)
      k.box((north + w) / 2, 14.1, 0.25, w - north + 0.5, 0.24, 0.62, zinc)
    })
    // South turret and the glazed wall beside it
    k.at(-750.62, 0, -1204.7, 0, () => {
      const slits: Slit[] = [1.2, 5.2].flatMap((y): Slit[] => [
        [2.1, y, 0.4, 2.4],
        [0.9, y, 0.4, 2.4],
      ])
      drum(k, 1.65, [-0.75, 4.1], [-0.5, 9.4], brick, { slits, facet: 0.3 })
      for (const [a, y, w, h] of slits)
        atSlit(k, 1.65, a, () => {
          lining(k, [-w / 2, y, w, h], 0.2, brick, 0.03)
          light(k, [-w / 2, y, w, h], -0.17, { frame, glass, bar: 0.05 })
        })
      k.cyl(0, 9.45, 0, 1.74, 1.74, 0.12, zinc, 20)
    })
    along(k, p[17], p[0], (w) => curtain(k, w, 10.45, 4, -0.4))
    along(k, p[15], p[16], (w) => {
      curtain(k, w, 10.45, 5, -0.4)
      const y = ground(3.55, 0.3)
      doors(k, [2.6, y, 1.9, 2.3], 0.02, frame, glass)
      k.box(3.55, 2.55, 0.35, 2.6, 0.12, 0.8, zinc)
    })
    // Roofs, in the frame of the west front
    k.at(p[16][0], 0, p[16][1], yawOf(p[16], p[17]), () => {
      sawtooth(k, 16.77)
      const flat = (plan: Vec2[], y: (z: number) => number) => {
        const ring = plan.map(([x, z]): P3 => [x, y(z), z])
        sheet(k, ring, zinc)
        // Boards close the overhangs from below.
        sheet(k, ring.map(([x, y, z]): P3 => [x, y - 0.2, z]).reverse(), soffit)
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length]
          sheet(k, [[a[0], a[1] - 0.2, a[2]], [b[0], b[1] - 0.2, b[2]], b, a], zinc)
        })
      }
      flat(
        [
          [-6.2, -2.9],
          [-0.2, 0.9],
          [17.27, 0.9],
          [19.4, -3.4],
          [21, -7.2],
          [5.2, -13.1],
        ],
        lower
      )
      const plan: Vec2[] = [
        [-9.6, -8.6],
        [-7.6, -1.5],
        [16, -1.5],
        [16, -5.2],
        [5.7, -13.2],
        [-7.1, -17.9],
      ]
      flat(plan, upper)
      eave(k, -7.4, 16, [-2.9, 11.35], [-1.5, 11.75])
      // Clerestory below the upper roof
      light(k, [-7, 10.4, 22.8, 1.1], -2.85, {
        frame,
        glass,
        posts: Array.from({ length: 11 }, (_, i) => (i + 1) * 1.9),
        bar: 0.06,
      })
      for (const [a, b] of [
        [plan[2], plan[3]],
        [plan[3], plan[4]],
      ])
        along(k, a, b, (w) =>
          sheet(
            k,
            [
              [0, 10.4, -0.1],
              [w, 10.4, -0.1],
              [w, upper(b[1]) - 0.05, 0],
              [0, upper(a[1]) - 0.05, 0],
            ],
            zinc
          )
        )
    })
    return true
  },
}
export default model
