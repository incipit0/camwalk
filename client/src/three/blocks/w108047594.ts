import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { bench } from '../regional/girtonGarden'
import { alongFront, fan, light, panel, roof, wall } from '../regional/wollastonLodge'
import type { BuildingDetail } from './types'

// Fenner's Pavilion of 1972, the cricket pavilion of the University.
// https://www.cambridge2000.com/cambridge2000/html/0004/P4050452.html, 5 April 2000
// https://www.geograph.org.uk/photo/2161274, 15 November 2010
// https://commons.wikimedia.org/wiki/File:Pavilion_at_Fenner%27s_Field_ground,_Cambridge_University_Cricket_Club,_England_02.jpg, 27 June 2019
// Roof heights and the terrace: Environment Agency 1 m lidar. The outside stair stands
// under the clock, as in the photographs, 1.7 m along from its mapped line.
// Estimated: the rear, the steps at both ends of the terrace and the number of seats.
const brick = 'brick:#c9a083',
  dark = '#2c2724',
  boards = 'matte:#4a3230',
  joint = 'matte:#38241f',
  lead = 'metal:#6d747a',
  felt = 'matte:#56544f',
  glass = 'glass:#3d474d',
  turf = 'grass:#7d9c52',
  steel = '#1f2122',
  white = '#eceae4'
const foot = -0.4,
  long = 26.1,
  // Edge of the level terrace in front of the wall, and the foot of its bank.
  terrace = 1.1,
  edge = -3.3,
  toe = -6.5,
  stair = 16.4
const bays = 7,
  bay = (long - 0.3) / bays

/** Glazed upper floor under its boarded fascia. */
function upper(k: Kit) {
  wall(k, [0, 0], [long, 0], (w) => {
    panel(k, 0, w, 2.55, 4.9, -0.02, glass)
    k.box(w / 2, 2.62, 0.02, w, 0.14, 0.1, dark)
    for (let i = 0; i <= bays; i++) k.box(0.15 + i * bay, 3.75, 0.03, 0.24, 2.3, 0.14, dark)
    for (let i = 0; i < bays; i++) k.box(0.15 + (i + 0.5) * bay, 3.75, 0.02, 0.1, 2.3, 0.1, dark)
    // The boards lean out and change direction at every other post.
    for (let i = 0; i < bays; i++) {
      const [a, b] = [i ? 0.15 + i * bay : 0, i < bays - 1 ? 0.15 + (i + 1) * bay : w],
        lean = (y: number) => 0.05 + (0.35 * (y - 4.85)) / 1.45
      k.tri([a, 4.85, lean(4.85)], [b, 4.85, lean(4.85)], [b, 6.3, lean(6.3)], boards)
      k.tri([a, 4.85, lean(4.85)], [b, 6.3, lean(6.3)], [a, 6.3, lean(6.3)], boards)
      for (let j = 0; j < 9; j++) {
        // Thin joints at 45 degrees, cut off by the four sides of the panel.
        const from = a + ((b - a + 1.45) * (j + 0.5)) / 9 - 1.45,
          [p, q] = [Math.max(0, a - from), Math.min(1.45, b - from - 0.035)],
          flip = (x: number) => (i % 2 ? a + b - x : x)
        if (q - p < 0.1) continue
        const at = (t: number, by: number): [number, number, number] => {
          const y = 4.85 + t
          return [flip(from + t + by), y, lean(y) + 0.008]
        }
        const line = [at(p, 0), at(p, 0.035), at(q, 0.035), at(q, 0)]
        if (i % 2) line.reverse()
        k.tri(line[0], line[1], line[2], joint)
        k.tri(line[0], line[2], line[3], joint)
      }
    }
    k.box(w / 2, 6.32, 0.36, w + 0.1, 0.08, 0.14, dark)
    k.box(w / 2, 4.84, 0.04, w, 0.08, 0.14, dark)
    // Clock
    k.cyl(17.6, 5.62, 0.36, 0.52, 0.52, 0.16, dark, 20, Math.PI / 2)
    k.cyl(17.6, 5.62, 0.45, 0.45, 0.45, 0.02, '#f3f2ec', 20, Math.PI / 2)
    k.box(17.6, 5.77, 0.468, 0.035, 0.3, 0.012, dark)
    k.box(17.7, 5.6, 0.468, 0.22, 0.045, 0.012, dark)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      k.box(17.6 + 0.38 * Math.sin(a), 5.62 + 0.38 * Math.cos(a), 0.466, 0.025, 0.07, 0.01, dark, 0, 0, -a)
    }
    // Lead canopy over the seats
    k.tri([0.1, 2.3, 0.95], [w, 2.3, 0.95], [w, 2.56, 0], lead)
    k.tri([0.1, 2.3, 0.95], [w, 2.56, 0], [0.1, 2.56, 0], lead)
    k.box(w / 2, 2.24, 0.92, w, 0.14, 0.06, lead)
    k.tri([w, 2.2, 0.95], [0.1, 2.2, 0.95], [0.1, 2.2, -0.5], dark)
    k.tri([w, 2.2, 0.95], [0.1, 2.2, -0.5], [w, 2.2, -0.5], dark)
  })
  // Below, the wall stands back under the canopy.
  wall(k, [0, 0.5], [long, 0.5], (w) => {
    panel(k, 0, w, foot, 2.55, 0, brick)
    for (const x of [5.6, 9.2, 12.8, 20.4])
      light(k, x, terrace + 0.25, 2.6, 0.8, { cols: 4, rows: 1, frame: white })
    for (const x of [3.6, 14.9, 22.6]) k.box(x, terrace + 0.68, 0.03, 0.95, 1.36, 0.06, dark)
    for (const [x, y] of [
      [0.72, 0],
      [25.2, 0],
    ])
      k.box(x, y + 1, 0.03, 0.95, 2.1, 0.06, '#3a2b26')
  })
  for (const [a, b] of [
    [
      [0, 0.5],
      [0, 0],
    ],
    [
      [long, 0],
      [long, 0.5],
    ],
  ] as [Vec2, Vec2][])
    wall(k, a, b, (w) => panel(k, 0, w, foot, 2.55, 0, brick))
}

function shell(k: Kit) {
  const back = 6.24,
    fall = (v: number) => 6.32 - 0.14 * v
  wall(k, [0, back], [0, 0], (w) => {
    fan(
      k,
      [
        [0, foot],
        [w - 0.5, foot],
        [w - 0.5, fall(0.5)],
        [0, fall(back)],
      ],
      0,
      brick
    )
    panel(k, w - 0.5, w, 2.55, fall(0), 0, brick)
    k.box(3.1, 3.7, 0.02, 0.5, 1.5, 0.06, dark)
    panel(k, 2.94, 3.26, 3.05, 4.35, 0.056, glass)
    k.box(4.4, 2.5, 0.06, 0.3, 0.2, 0.12, white)
    k.box(3.9, 1.9, 0.05, 0.42, 0.3, 0.1, '#5d5f5e')
  })
  wall(k, [20.43, back], [0, back], (w) => {
    panel(k, 0, w, foot, fall(back), 0, brick)
    for (const x of [3.4, 6.2, 9, 11.8, 14.6, 17.4]) {
      k.box(x, 3.95, 0.02, 1.5, 0.62, 0.06, dark)
      panel(k, x - 0.68, x + 0.68, 3.7, 4.2, 0.056, glass)
    }
    k.box(1.6, 1.05, 0.03, 1.05, 2.15, 0.07, '#3a2b26')
    k.box(1.6, 2.35, 0.3, 1.5, 0.1, 0.7, lead)
    k.box(w / 2, fall(back), 0.05, w, 0.14, 0.12, dark)
    for (const x of [4.8, 13.2]) k.box(x, 2.6, 0.06, 0.09, 5.4, 0.09, dark)
  })
  roof(
    k,
    [
      [-0.05, 6.34, -0.42],
      [long, 6.34, -0.42],
      [long, fall(back), back + 0.1],
      [-0.05, fall(back), back + 0.1],
    ],
    felt
  )
  // The glazed corner towards the lower east block
  wall(k, [long, 0], [long, 2.32], (w) => {
    panel(k, 0, w, 2.55, 4.9, 0, glass)
    for (const x of [0.06, w / 2, w - 0.05]) k.box(x, 3.7, 0.02, 0.12, 2.4, 0.1, dark)
    k.box(w / 2, 2.62, 0.02, w, 0.14, 0.1, dark)
    fan(
      k,
      [
        [0, 4.85],
        [w, 4.85],
        [w, fall(2.32)],
        [0, 6.3],
      ],
      0.03,
      boards
    )
    panel(k, 0.5, w, foot, 2.55, 0, brick)
  })
}

/** Brick changing rooms at the east end, and the taller block behind. */
function east(k: Kit) {
  const [near, far, end] = [2.32, 9.72, 32.75],
    fall = (v: number) => 5.75 - 0.115 * (v - near)
  const window = (x: number, y: number, w: number, h: number) => {
    k.box(x, y + h / 2, 0.02, w, h, 0.08, dark)
    panel(k, x - w / 2 + 0.07, x - 0.03, y + 0.07, y + h * 0.68, 0.064, glass)
    panel(k, x + 0.03, x + w / 2 - 0.07, y + 0.07, y + h * 0.68, 0.064, glass)
    panel(k, x - w / 2 + 0.07, x + w / 2 - 0.07, y + h * 0.68 + 0.05, y + h - 0.07, 0.064, glass)
  }
  wall(k, [long, near], [end, near], (w) => {
    panel(k, 0, w, foot, 5.75, 0, brick)
    k.box(1.75, 3.6, 0.02, 0.34, 2.2, 0.07, dark)
    panel(k, 1.64, 1.86, 2.6, 4.6, 0.06, glass)
    k.box(0.75, 1.5, 0.02, 0.8, 0.6, 0.06, steel)
    k.box(2.45, 1.02, 0.02, 0.85, 2.05, 0.07, steel)
    panel(k, 2.12, 2.78, 0.3, 1.9, 0.06, 'glass:#6b7579')
    window(4.8, 0.55, 2.3, 1.35)
    window(4.8, 2.6, 2.3, 2.3)
    k.box(w / 2, 5.78, 0.06, w + 0.1, 0.1, 0.16, dark)
  })
  wall(k, [end, near], [end, far], (w) => {
    fan(
      k,
      [
        [0, foot],
        [w, foot],
        [w, fall(far)],
        [0, fall(near)],
      ],
      0,
      brick
    )
    window(4.9, 2.9, 1.3, 1.3)
    window(5.9, 0.6, 1.1, 1.25)
    const lean = Math.atan2(fall(far) - fall(near), w)
    k.box(w / 2, (fall(near) + fall(far)) / 2 + 0.03, 0.05, w, 0.1, 0.14, dark, 0, 0, lean)
  })
  wall(k, [end, far], [25.9, 9.45], (w) => {
    panel(k, 0, w, foot, fall(far), 0, brick)
    window(2.2, 2.9, 1.3, 1)
    k.box(5.1, 1.05, 0.03, 1, 2.1, 0.06, '#3a2b26')
  })
  roof(
    k,
    [
      [long, fall(near), near],
      [end, fall(near), near],
      [end, fall(far), far],
      [long, fall(far), far],
    ],
    felt
  )
  const [a, b, front, rear, top] = [20.43, 25.9, 5.1, 9.3, 7.1]
  for (const [p, q, from] of [
    [[a, front], [b, front], 5.4],
    [[b, front], [b, rear], 4.7],
    [[b, rear], [a, rear], foot],
    [[a, rear], [a, front], foot],
  ] as [Vec2, Vec2, number][])
    wall(k, p, q, (w) => {
      panel(k, 0, w, from, top, 0, brick)
      k.box(w / 2, top, -0.06, w + 0.06, 0.09, 0.2, dark)
    })
  roof(
    k,
    [
      [a, top, front],
      [b, top, front],
      [b, top, rear],
      [a, top, rear],
    ],
    felt
  )
}

/** Grass bank, seats, rails and stairs towards the field. */
function ground(k: Kit) {
  const [a, b] = [3.1, 22.9],
    reach = 1.5
  const level = (points: Vec2[], y: number, finish: string) =>
    k.convexGround(
      points.map(([x, v]): Vec2 => [x, -v]),
      y,
      finish
    )
  const strip = (x: number, X: number, v: number, V: number, y: number, finish: string) =>
    level(
      [
        [x, V],
        [x, v],
        [X, v],
        [X, V],
      ],
      y,
      finish
    )
  strip(a, b, -2.3, 0.5, terrace, 'pavement:#c6c1b4')
  strip(a, b, edge, -2.3, terrace, turf)
  const bank = (p: [number, number, number][]) => {
    for (let i = 2; i < p.length; i++) k.tri(p[0], p[i - 1], p[i], turf)
  }
  const [y, Z] = [-0.3, -toe]
  bank([
    [a - reach, y, Z],
    [b + reach, y, Z],
    [b, terrace, -edge],
    [a, terrace, -edge],
  ])
  bank([
    [a - reach, y, 2.3],
    [a - reach, y, Z],
    [a, terrace, -edge],
    [a, terrace, 2.3],
  ])
  bank([
    [b + reach, y, Z],
    [b + reach, y, 2.3],
    [b, terrace, 2.3],
    [b, terrace, -edge],
  ])
  // Steps at both ends rise along the front between the bank and a sloping brick wall.
  for (const s of [-1, 1]) {
    const x = s < 0 ? a : b
    for (let i = 0; i < 6; i++)
      k.box(
        x + s * (0.17 + i * 0.32),
        (terrace - i * 0.18 + foot) / 2,
        1.55,
        0.34,
        terrace - i * 0.18 - foot,
        1.5,
        'stone:#c9c1b0'
      )
    const cheek: Vec2[] = [
      [x + s * 2.1, foot],
      [x - s * 0.3, foot],
      [x - s * 0.3, 2.05],
      [x + s * 0.1, 2.05],
      [x + s * 2.1, 0.75],
    ]
    if (s > 0) cheek.splice(0, 2, cheek[1], cheek[0]), cheek.splice(2, 3, cheek[4], cheek[3], cheek[2])
    fan(k, cheek, 0.8, brick)
    k.at(0, 0, 0.58, Math.PI, () => fan(k, cheek.map(([u, v]): Vec2 => [-u, v]).reverse(), 0, brick))
    k.box(
      x + s * 1.1,
      1.4,
      0.69,
      Math.hypot(2, 1.3) + 0.06,
      0.07,
      0.3,
      'brick:#a88470',
      0,
      0,
      -s * Math.atan2(1.3, 2)
    )
    k.box(x - s * 0.1, 2.08, 0.69, 0.44, 0.07, 0.3, 'brick:#a88470')
    k.rod(x + s * 0.1, terrace + 0.95, 2.3, x + s * 1.9, 0.95, 2.3, 0.025, steel, 6)
    for (const [u, top] of [
      [0.1, terrace + 0.95],
      [1.9, 0.95],
    ])
      k.rod(x + s * u, 0, 2.3, x + s * u, top, 2.3, 0.025, steel, 6)
  }
  // Post and rail fence along the terrace, open at the stair
  for (const [p, q] of [
    [a, stair - 0.75],
    [stair + 0.75, b],
  ]) {
    const n = Math.round((q - p) / 1.9)
    for (let i = 0; i <= n; i++) k.box(p + ((q - p) * i) / n, terrace + 0.42, 2.9, 0.08, 0.9, 0.08, steel)
    for (const h of [0.45, 0.82]) k.box((p + q) / 2, terrace + h, 2.93, q - p, 0.1, 0.04, steel)
  }
  for (const x of [5, 7.2, 9.4, 11.6, 13.8, 18.9, 21.1])
    k.at(x, terrace, 1.25, 0, () => bench(k, 'matte:#4d2f26'))
}

/** Black steel stair from the upper floor to the terrace and on to the field. */
function flight(k: Kit) {
  const half = 0.65
  const run = (z: number, y: number, Z: number, Y: number) => {
    const n = Math.round((y - Y) / 0.19),
      lean = Math.atan2(y - Y, Z - z),
      length = Math.hypot(Z - z, y - Y)
    for (let i = 1; i <= n; i++)
      k.box(stair, y - ((y - Y) * i) / n, z + ((Z - z) * (i - 0.5)) / n, 2 * half, 0.04, (Z - z) / n, steel)
    for (const s of [-1, 1]) {
      const x = stair + s * half
      k.box(x, (y + Y) / 2 - 0.06, (z + Z) / 2, 0.06, 0.24, length, steel, lean)
      for (const up of [0.5, 0.95]) k.box(x, (y + Y) / 2 + up, (z + Z) / 2, 0.045, 0.045, length, steel, lean)
      for (const t of [0.04, 0.5, 0.96])
        k.box(x, y + (Y - y) * t + 0.45, z + (Z - z) * t, 0.045, 1, 0.045, steel)
    }
  }
  k.box(stair, 2.62, 0.55, 1.36, 0.07, 1.1, steel)
  for (const s of [-1, 1]) {
    for (const up of [0.5, 0.95]) k.box(stair + s * half, 2.62 + up, 0.55, 0.045, 0.045, 1.1, steel)
    k.box(stair + s * half, 1.8, 1.05, 0.07, 1.6, 0.07, steel)
  }
  run(1.1, 2.62, 3.3, terrace)
  run(3.45, terrace, 5.7, -0.1)
}

const front: [Vec2, Vec2] = [
  [1010, 363.9],
  [1022.2, 372.1],
]
const model: BuildingDetail = {
  id: 'w108047594',
  name: "Fenner's Pavilion",
  view: [1006, 387, 1019.5, 370.4, 3.5],
  mass(k, site) {
    if (site.points.length !== 9) return false
    alongFront(k, ...front, () => {
      upper(k)
      shell(k)
      east(k)
      for (const [x, v, from] of [
        [-0.18, 1.2, 0],
        [long + 0.12, -0.12, 0.5],
      ]) {
        k.rod(x, from, -v, x, 9, -v, 0.045, white, 8)
        k.cyl(x, 9.04, -v, 0.03, 0.08, 0.1, white, 8)
      }
      if (k.scope !== 'district') return
      ground(k)
      flight(k)
    })
    return true
  },
}
export default model
