import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { alongFront, fan, panel, roof, wall } from '../regional/wollastonLodge'
import type { BuildingDetail } from './types'

// Centenary Building of Hughes Hall, 1997, by Shillam and Smith.
// Garden front: Cambridge 2000, photograph of 19 February 2004.
// https://www.cambridge2000.com/cambridge2000/html/0002/P21913870.html
// Roofs and the west side: undated aerial photograph by Feilden Fowles.
// https://www.feildenfowles.co.uk/projects/hughes-hall/
// Roof heights: Environment Agency 1 m lidar. Estimated: window sizes on the west side
// and the ends. The glazed link crosses the path to the next building above head height.
const brick = 'brick:#d29c80',
  zinc = 'metal:#8a93a3',
  pale = 'metal:#b4bcc4',
  trim = 'metal:#6f7785',
  frame = '#808a97',
  glass = 'glass:#46525c',
  curtain = '#b9b4a6',
  steel = '#4b5056'
const foot = -0.5,
  long = 17.88,
  deep = 6.6,
  // The top storey is zinc and glass above this level.
  top = 8.3
const slope = (v: number) => 10.35 + 0.2 * (v + 0.5)
const bays = [1.7, 4.2, 6.7, 8.5, 11.8, 13.6, 16.2],
  balcony = 10.15

/** Zinc-framed window with one opening light. Drawn curtains show at one side. */
function pane(k: Kit, x: number, y: number, w: number, h: number, z: number, split = 0.36) {
  panel(k, x - w / 2, x + w / 2, y, y + h, z, frame)
  const c = x - w / 2 + w * split
  panel(k, x - w / 2 + 0.07, c - 0.035, y + 0.07, y + h - 0.07, z + 0.01, glass)
  panel(k, c + 0.035, x + w / 2 - 0.07, y + 0.07, y + h - 0.07, z + 0.01, glass)
  panel(k, x - w / 2 + 0.1, x - w / 2 + 0.34, y + 0.07, y + h - 0.07, z + 0.016, curtain)
  k.box(c, y + h / 2, z + 0.02, 0.06, h, 0.04, frame)
}

/** Steel rail with thin bars. */
function rail(k: Kit, x: number, y: number, w: number, z: number, h = 1) {
  for (const v of [0.06, h]) k.box(x, y + v, z, w, 0.05, 0.05, steel)
  const n = Math.round(w / 0.16)
  for (let i = 0; i <= n; i++) k.box(x + (i / n - 0.5) * w, y + h / 2, z, 0.022, h, 0.022, steel)
}

function garden(k: Kit) {
  wall(k, [0, 0], [long, 0], (w) => {
    panel(k, 0, w, foot, top, 0, brick)
    panel(k, 0, w, top, slope(0), 0.02, zinc)
    k.box(w / 2, top, 0.05, w + 0.06, 0.1, 0.12, trim)
    for (const x of bays) {
      k.box(x, 1.45, 0.05, 1.72, 2.1, 0.1, zinc)
      pane(k, x, 0.5, 1.6, 1.85, 0.102)
      k.box(x, 0.42, 0.13, 1.76, 0.08, 0.22, trim)
      k.box(x, 5.78, 0.175, 1.72, 4.9, 0.35, zinc)
      pane(k, x, 3.42, 1.58, 1.85, 0.352)
      pane(k, x, 6.28, 1.58, 1.85, 0.352)
      for (const y of [3.34, 5.36, 6.2]) k.box(x, y, 0.2, 1.8, 0.07, 0.44, trim)
      panel(k, x + 1.02, x + 1.06, top, slope(0), 0.035, trim)
    }
    // A wide window over each bay, within one zinc band
    for (const [x, wide] of [
      [1.6, 2.1],
      [4.2, 2.1],
      [6.55, 1.9],
      [8.55, 1.3],
      [11.9, 1.3],
      [13.75, 1.7],
      [16.2, 2.1],
    ])
      pane(k, x, 9.02, wide, 1.22, 0.03, 0.4)
    // French windows and rails in the narrow bay between
    for (const [y, h] of [
      [0.32, 2.2],
      [3, 2.35],
      [5.9, 2.35],
      [8.35, 1.95],
    ]) {
      pane(k, balcony, y, 1.3, h, 0.04, 0.5)
      if (y > 1) {
        k.box(balcony, y - 0.06, 0.24, 1.44, 0.12, 0.46, trim)
        rail(k, balcony, y, 1.4, 0.44)
      }
    }
    k.box(0.12, 4.6, 0.08, 0.09, 9.2, 0.1, trim)
  })
}

function ends(k: Kit) {
  for (const [a, b] of [
    [
      [0, deep],
      [0, 0],
    ],
    [
      [long, 0],
      [long, deep],
    ],
  ] as [Vec2, Vec2][])
    wall(k, a, b, (w) => {
      const south = !a[0],
        at = (v: number) => (south ? w - v : v),
        line: Vec2[] = [
          [0, foot],
          [w, foot],
          [w, slope(south ? 0 : deep)],
          [0, slope(south ? deep : 0)],
        ]
      fan(k, line, 0, brick)
      for (const y of south ? [9] : [0.8, 3.7, 6.5, 9]) pane(k, at(1.4), y, 0.7, 1.4, 0.03, 0.5)
    })
}

/** Under-roof windows and the lower parts to the west. Its corners follow the mapped outline. */
function west(k: Kit) {
  wall(k, [long, deep], [0, deep], (w) => {
    panel(k, 0, w, foot, 10.62, 0, brick)
    panel(k, 0, w, 10.62, slope(deep), -0.35, glass)
    k.box(w / 2, 10.62, -0.1, w, 0.08, 0.5, pale)
    for (let x = 0.1; x <= w; x += 1.26)
      k.box(x, (10.62 + slope(deep)) / 2, -0.3, 0.06, slope(deep) - 10.62, 0.1, frame)
    for (const x of [12.6, 14.5, 16.4]) pane(k, x, 8.75, 0.9, 0.95, 0.03, 0.5)
  })
  // Dark glazing south of the core
  const glazed = (a: Vec2, b: Vec2, h: number, storeys: number[]) =>
    wall(k, a, b, (w) => {
      panel(k, 0, w, foot, h, 0, 'glass:#3a454d')
      const n = Math.max(1, Math.round(w / 1.3))
      for (let i = 0; i <= n; i++) k.box((i * w) / n, h / 2, 0.03, 0.07, h + 0.4, 0.09, trim)
      for (const y of storeys) k.box(w / 2, y, 0.04, w, 0.3, 0.1, zinc)
      k.box(w / 2, h, 0.02, w + 0.1, 0.16, 0.16, pale)
    })
  const [p, q, r]: Vec2[] = [
    [6.55, 8.9],
    [1.19, 7.63],
    [1.2, deep],
  ]
  glazed(p, q, 8.05, [2.75, 5.5])
  glazed(q, r, 8.05, [2.75, 5.5])
  roof(
    k,
    [[...r], [6.55, deep], p, q].map(([x, v]) => [x, 8.08, v]),
    pale
  )
  // Recessed rooms with balconies to the north
  const line: Vec2[] = [
    [long, deep],
    [17.81, 10.02],
    [16.23, 10.08],
    [15.42, 11.34],
    [12.58, 9.66],
    [12.58, deep],
  ]
  wall(k, line[0], line[1], (w) => {
    panel(k, 0, w, foot, 8.1, 0, brick)
    for (const y of [0.9, 3.7, 6.4]) pane(k, w / 2, y, 0.7, 1.3, 0.03, 0.5)
  })
  for (let i = 1; i < 4; i++) {
    glazed(line[i], line[i + 1], 8.05, [2.75, 5.5])
    wall(k, line[i], line[i + 1], (w) => {
      for (const y of [2.9, 5.65]) rail(k, w / 2, y, w, 0.1)
    })
  }
  const last = line.at(-1)!
  roof(
    k,
    [last, ...line.slice(0, 5)].map(([x, v]) => [x, 8.09, v]),
    'metal:#9aa0a4'
  )
}

/** Brick stair core in two parts, each under its own light roof. */
function core(k: Kit) {
  const [a, b, near, far] = [6.53, 12.6, deep, 12.07],
    joint = 9.5
  const part = (x: number, X: number, v: number, front: number, back: number, windows: [number, number][]) => {
    const height = (d: number) => front + ((back - front) * (d - near)) / (v - near)
    const side = (from: Vec2, to: Vec2, low: number) =>
      wall(k, from, to, (w) =>
        fan(
          k,
          [
            [0, low],
            [w, low],
            [w, height(to[1])],
            [0, height(from[1])],
          ],
          0,
          brick
        )
      )
    side([X, v], [x, v], foot)
    side([x, v], [x, near], foot)
    side([X, near], [X, v], foot)
    side([x, near], [X, near], 11)
    wall(k, [X, v], [x, v], () => windows.forEach(([u, y]) => pane(k, u, y, 0.95, 0.95, 0.03, 0.5)))
    const over = 0.22
    const plate = (y: number): [number, number, number][] => [
      [x - over, height(near) + y, near - over],
      [X + over, height(near) + y, near - over],
      [X + over, height(v) + y, v + over],
      [x - over, height(v) + y, v + over],
    ]
    roof(k, plate(0.12), pale)
    for (const [z, y] of [
      [near - over, height(near)],
      [v + over, height(v)],
    ])
      k.box((x + X) / 2, y + 0.05, -z, X - x + 2 * over, 0.16, 0.05, zinc)
    const run = Math.hypot(v - near + 2 * over, back - front),
      lean = Math.atan2(back - front, v - near)
    for (const u of [x - over, X + over])
      k.box(u, (height(near) + height(v)) / 2 + 0.05, -(near + v) / 2, 0.05, 0.16, run, zinc, lean)
  }
  part(a, joint, far - 0.3, 13.25, 13.2, [[1.4, 6.4]])
  part(joint, b, far, 13.45, 14, [
    [1.5, 3.6],
    [1.5, 6.5],
    [1.5, 9.4],
  ])
  k.cyl(5.7, 12.35, -5.9, 0.24, 0.24, 1.7, 'metal:#a5554a', 12)
  k.cyl(5.7, 13.3, -5.9, 0.36, 0.36, 0.08, 'metal:#a5554a', 12)
}

/** Glazed stair over the path to the Margaret Wileman Building, open below. */
function link(k: Kit) {
  const [a, near, far, low, high] = [-2.84, 2.6, 6.3, 2.75, 8.05]
  for (const [p, q] of [
    [
      [a, near],
      [0, near],
    ],
    [
      [0, far],
      [a, far],
    ],
  ] as [Vec2, Vec2][])
    wall(k, p, q, (w) => {
      panel(k, 0, w, low, high, 0, 'glass:#8c9ca3')
      for (let i = 0; i <= 2; i++)
        k.box(0.05 + (i * (w - 0.1)) / 2, (low + high) / 2, 0.02, 0.09, high - low, 0.1, trim)
      for (const y of [low, 5.4, high]) k.box(w / 2, y, 0.03, w, 0.14, 0.12, trim)
      // The stair shows through the frosted panes.
      k.box(w / 2, 4.1, 0.012, w - 0.2, 0.2, 0.012, '#74838b', 0, 0, 0.62)
      k.box(w / 2, 6.8, 0.012, w - 0.2, 0.2, 0.012, '#74838b', 0, 0, -0.62)
    })
  k.box(a / 2, low, -(near + far) / 2, -a, 0.16, far - near - 0.02, steel)
  roof(
    k,
    [
      [a, 8.2, near - 0.15],
      [0, 8.2, near - 0.15],
      [0, 8.6, far + 0.1],
      [a, 8.6, far + 0.1],
    ],
    'metal:#59616b'
  )
  for (let i = 1; i < 5; i++)
    k.rod((a * i) / 5, 8.22, -near + 0.15, (a * i) / 5, 8.62, -far - 0.1, 0.025, 'metal:#59616b', 4)
}

const front: [Vec2, Vec2] = [
  [1077.8, 341.3],
  [1087.4, 326.2],
]
const model: BuildingDetail = {
  id: 'w135921514',
  name: 'Centenary Building, Hughes Hall',
  view: [1093.5, 342, 1082.6, 333.7, 5],
  mass(k, site) {
    if (site.points.length !== 12) return false
    alongFront(k, ...front, () => {
      garden(k)
      ends(k)
      west(k)
      core(k)
      link(k)
      const eaves = -0.5,
        back = 7.05
      const plate = (y: number): [number, number, number][] => [
        [-0.25, slope(eaves) + y, eaves],
        [long + 0.25, slope(eaves) + y, eaves],
        [long + 0.25, slope(back) + y, back],
        [-0.25, slope(back) + y, back],
      ]
      roof(k, plate(0.1), pale)
      const [p, q, r, s] = plate(0).map(([x, y, v]): [number, number, number] => [x, y, -v])
      k.tri(p, r, q, trim)
      k.tri(p, s, r, trim)
      for (const v of [eaves, back]) k.box(long / 2, slope(v) + 0.03, -v, long + 0.5, 0.18, 0.05, trim)
      for (const x of [-0.25, long + 0.25])
        k.box(x, slope(3.27) + 0.03, -3.27, 0.05, 0.18, 7.7, trim, Math.atan(0.2))
    })
    return true
  },
}
export default model
