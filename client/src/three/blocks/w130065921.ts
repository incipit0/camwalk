import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { chimney, hipped, on, pane, pierced, sash, white, type Hole } from '../regional/groveParts'
import { sheet } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Blackfriars, Buckingham Road: a house by H. C. Hughes of the 1930s at the
// south end, the older Howfield at the north end and the wing by David Roberts
// that has joined them since 1961 to 1962. Dates and authors:
// https://www.blackfriarscambridge.org.uk/present-priory/
// Roof forms and levels: Environment Agency 1 m lidar.
// Seen in two photographs, published in 2014 and 2017: the curved brick bay with
// its sunk cross, the sash above it, the white hood on its left and the boarded
// gate on its right. The rest of the elevations is an estimate, and so is the
// place of the bay on the wall beside the drive.

const pink = 'stock:#f3dcc4',
  buff = 'stock:#e8d6ba',
  slate = 'slate:#8d8f92',
  concrete = 'stone:#ece7db',
  gutter = 'metal:#4a4c4c',
  shade = '#5c6b5e'
const foot = -0.5
const link = 10.03

/** A row of sashes: middle, sill, width and height. */
type Sash = [x: number, y: number, w: number, h: number]
type Look = { cols?: number; rows?: number; rail?: boolean; shutters?: boolean }
function wall(
  k: Kit,
  a: Vec2,
  b: Vec2,
  top: number,
  finish: string,
  list: Sash[],
  look: Look = {},
  more: Hole[] = [],
  from = foot
) {
  on(k, a, b, (w) => {
    const holes = list.map(([x, y, w, h]): Hole => ({ x, y, w, h, deep: 0.1 }))
    pierced(k, [0, w], [from, top], finish, [...holes, ...more])
    for (const [x, y, wide, h] of list) {
      sash(k, x, y, wide, h, -0.1, { cols: 2, rows: 4, ...look })
      k.box(x, y - 0.05, 0.03, wide + 0.16, 0.1, 0.16, concrete)
      if (!look.shutters) continue
      for (const s of [-1, 1]) {
        k.box(x + s * (wide * 0.75 + 0.04), y + h / 2, 0.025, wide * 0.5, h, 0.05, shade)
        for (const v of [0.27, 0.73])
          k.box(x + s * (wide * 0.75 + 0.04), y + h * v, 0.055, wide * 0.36, h * 0.38, 0.012, '#66766a')
      }
    }
  })
}
const row = (from: number, step: number, n: number, y: number, w: number, h: number) =>
  Array.from({ length: n }, (_, i): Sash => [from + i * step, y, w, h])

/** Round-headed doorway in a stone surround. */
const arch = (x: number, w = 1.3): Hole => ({ x, w, y: 0, h: 2.15, rise: w / 2, deep: 0.35 })
function archDoor(k: Kit, x: number, paint: string, w = 1.3) {
  k.box(x, 1.08, -0.31, w - 0.1, 2.12, 0.06, paint)
  sash(k, x, 2.16, w, w / 2, -0.33, { cols: 3, rows: 1, rail: false })
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + 0.13), 1.07, 0.03, 0.24, 2.15, 0.1, concrete)
    k.box(x + s * 0.28, 1.3, -0.27, 0.4, 1.3, 0.02, paint)
  }
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) * Math.PI) / 9,
      r = w / 2 + 0.12
    k.box(x - r * Math.cos(a), 2.15 + r * Math.sin(a), 0.03, 0.27, 0.25, 0.1, concrete, 0, 0, Math.PI / 2 - a)
  }
  k.box(x, -0.02, 0.35, w + 0.5, 0.16, 0.8, concrete)
}

// Plan in metres along the drive front from its east end (u) and out from it (v).

/** The house of the 1930s, with a lower block towards the drive. */
function house(k: Kit) {
  const [l, b, r, f] = [1.4, -16.6, 12, 0],
    top = 7.7
  const pair = (from: number, step: number, n: number) => [
    ...row(from, step, n, 0.75, 1.1, 2),
    ...row(from, step, n, 4.45, 1.1, 1.75),
  ]
  // Seven bays face the garden, with a round-headed door in the middle.
  wall(
    k,
    [l, b],
    [l, f],
    top,
    pink,
    pair(1.45, 2.28, 7).filter(([x, y]) => y > 2 || Math.abs(x - 8.3) > 1),
    { shutters: true },
    [arch(8.29)]
  )
  on(k, [l, b], [l, f], () => archDoor(k, 8.29, '#4b5b4e'))
  wall(k, [r, b], [l, b], top, pink, pair(1.8, 3.5, 3), { shutters: true })
  wall(k, [r, -8.28], [r, b], top, pink, pair(2.2, 3.9, 2))
  const [L, R, F, low] = [3.2, 8.9, 2.4, 5.9]
  wall(k, [l, f], [L, f], top, pink, [[0.9, 4.45, 0.8, 1.5]])
  wall(k, [R, f], [r, f], top, pink, [
    [1.6, 0.9, 1, 1.7],
    [1.6, 4.45, 1, 1.5],
  ])
  on(k, [L, f], [R, f], (w) => pane(k, 0, w, low - 0.3, top, 0, pink))
  wall(
    k,
    [L, F],
    [R, F],
    low,
    pink,
    [
      [1.2, 0.9, 1, 1.7],
      [4.5, 0.9, 1, 1.7],
      [1.2, 3.7, 1, 1.5],
      [2.85, 3.7, 1, 1.5],
      [4.5, 3.7, 1, 1.5],
    ],
    {},
    [arch(2.85, 1.1)]
  )
  on(k, [L, F], [R, F], () => archDoor(k, 2.85, '#39483f', 1.1))
  wall(k, [L, f], [L, F], low, pink, [[1.2, 3.7, 0.8, 1.4]])
  wall(k, [R, F], [R, f], low, pink, [[1.2, 3.7, 0.8, 1.4]])
  const roof = { over: 0.6, trim: white, gutter }
  hipped(k, [l, b, r, f], [top, 10.2], slate, roof)
  hipped(k, [L, f - 2.6, R, F], [low, 7], slate, { over: 0.35, trim: white, gutter })
  chimney(k, 9.6, -13.6, [8, 11.4], [1.3, 0.8], pink, 4)
  chimney(k, 8.8, -3.4, [8.4, 11.4], [1, 0.8], pink, 3)
}

/** Three storeys of regular windows under a thin flat roof. */
function wing(k: Kit) {
  const [l, r, b] = [12, 28.4, -8.22],
    n = 6,
    bay = (r - l) / n,
    ground = (y: number) => row(bay / 2, bay, n, y, 1.8, 1.35)
  const frame = { cols: 2, rows: 1, rail: false }
  const floors = [0.95, 4.15, 7.35]
  // The drive ends at a glazed entrance in the fourth bay.
  const door = 3.5 * bay
  wall(
    k,
    [l, 0],
    [r, 0],
    link,
    buff,
    floors.flatMap(ground).filter(([x, y]) => y > 2 || Math.abs(x - door) > 1),
    frame,
    [{ x: door, w: 2, y: 0, h: 2.4, deep: 0.5 }]
  )
  on(k, [l, 0], [r, 0], (w) => {
    sash(k, door, 0.02, 2, 2.38, -0.5, { cols: 3, rows: 1, rail: false, frame: 0.09 })
    k.box(door, 2.62, 0.45, 2.8, 0.14, 1.5, concrete)
    k.box(door, -0.03, 0.2, 2.3, 0.14, 1.4, concrete)
    for (const y of [3.2, 6.4]) k.box(w / 2, y, 0.01, w, 0.26, 0.05, concrete)
  })
  wall(k, [r, b], [l, b], link, buff, floors.flatMap(ground), frame)
  on(k, [r, b], [l, b], (w) => {
    for (const y of [3.2, 6.4]) k.box(w / 2, y, 0.01, w, 0.26, 0.05, concrete)
  })
  // Its ends rise over the lower roofs beside them.
  on(k, [r, 0], [r, b], (w) => pane(k, 0, w, 5.6, link, 0, buff))
  on(k, [l, b], [l, 0], (w) => pane(k, 0, w, 7, link, 0, buff))
  k.box((l + r) / 2, link + 0.06, b / 2, r - l + 0.36, 0.2, -b + 0.36, '#eceae3')
  k.box((l + r) / 2, link + 0.17, b / 2, r - l + 0.1, 0.02, -b + 0.1, 'matte:#74746f')
  k.box(17.5, link + 0.55, -4.6, 2.6, 0.8, 2, 'matte:#b9b7ae')
}

/** Curved bay of the chapel, 4.3 m high, with a cross sunk into the brick. */
function bay(k: Kit, x: number) {
  const r = 2.2,
    set = -0.62,
    top = 4.3,
    n = 12,
    from = Math.asin(-set / r)
  const at = (i: number): Vec2 => {
    const a = Math.PI - from - ((Math.PI - 2 * from) * i) / n
    return [x + r * Math.cos(a), set + r * Math.sin(a)]
  }
  const course = '#8f7c66'
  let run = 0
  for (let i = 0; i < n; i++)
    on(k, at(i), at(i + 1), (w) => {
      // Keep the courses running round the curve.
      for (const [y, Y] of [
        [foot, 0.95],
        [0.95, top],
      ])
        k.at(-run, 0, 0, 0, () => pane(k, run, run + w, y, Y, 0, i < 5 ? 'stock:#ebcdb0' : pink))
      run += w
      k.box(w / 2, 0.95, 0, w + 0.02, 0.05, 0.03, course)
      k.box(w / 2, top - 0.02, -0.02, w + 0.06, 0.08, 0.16, 'matte:#5b5049')
      k.box(w / 2, top - 0.24, 0, w + 0.03, 0.05, 0.025, course)
    })
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)]
    k.tri([a[0], top + 0.02, a[1]], [b[0], top + 0.02, b[1]], [x, top + 0.02, 0], 'matte:#75716a')
  }
  // The sunk cross reads as a shadow line round slightly darker brick.
  const [face, y] = [set + r, 2.85]
  for (const [w, h, v] of [
    [0.27, 1.6, y - 0.1],
    [1.26, 0.27, y + 0.12],
  ]) {
    k.box(x, v, face - 0.005, w, h, 0.03, '#77614c')
    k.box(x + 0.02, v - 0.02, face + 0.004, w - 0.05, h - 0.05, 0.03, 'stock:#d9bb9c')
  }
}

/** Howfield: a tall square block with lower ranges on two sides. */
function howfield(k: Kit) {
  const [l, b, r, f] = [37.3, -11.4, 45.25, -3.4],
    top = 7.6,
    roof = { over: 0.5, trim: white, gutter }
  wall(k, [r, f], [r, b], top, pink, [...row(2, 4, 2, 0.8, 1.15, 1.95), ...row(2, 4, 2, 4.6, 1.15, 1.75)])
  wall(k, [r, b], [l, b], top, pink, [...row(2, 4, 2, 0.8, 1.15, 1.95), ...row(2, 4, 2, 4.6, 1.15, 1.75)])
  on(k, [l, f], [r, f], (w) => pane(k, 0, w, 5.6, top, 0, pink))
  on(k, [l, b], [l, f], (w) => pane(k, 0, w, 5.8, top, 0, pink))
  hipped(k, [l, b, r, f], [top, 10.5], slate, roof)
  chimney(k, 38.6, -7.6, [8.4, 11.9], [0.8, 1.2], pink, 2)

  // Range towards the wing.
  const low = 6.15
  wall(
    k,
    [28.4, 0],
    [36.76, 0],
    low,
    pink,
    [[1.6, 0.85, 1.1, 1.7], [6.6, 0.85, 1.1, 1.7], ...row(1.6, 2.5, 3, 3.85, 1.05, 1.5)],
    {},
    [{ x: 4.1, w: 1.1, y: 0, h: 2.2, deep: 0.2 }]
  )
  on(k, [28.4, 0], [36.76, 0], () => {
    k.box(4.1, 1.1, -0.17, 1.1, 2.18, 0.05, '#2f3f56')
    k.box(4.1, 1.65, -0.14, 0.6, 0.7, 0.02, 'glass:#4b575e')
    k.box(4.1, 2.42, 0.32, 1.7, 0.1, 0.7, white)
    k.box(4.1, -0.02, 0.3, 1.5, 0.16, 0.7, concrete)
  })
  wall(k, [l, -11.3], [28.42, -11.15], low, pink, [
    ...row(1.7, 2.8, 3, 0.85, 1.1, 1.7),
    ...row(1.7, 2.8, 3, 3.85, 1.05, 1.5),
  ])
  wall(k, [28.42, -11.15], [28.4, -8.2], low, pink, [])
  hipped(k, [28.4, -11.25, 37.3, 0], [low, 8.1], slate, { ...roof, over: 0.4, ends: [0, 0], along: true })
  // Close the open end of that roof above the range beyond.
  on(k, [36.8, 0], [36.8, -11.2], (w) => k.tri([0, low, 0], [w, low, 0], [w / 2, 8.1, 0], pink))

  // Range beside the drive, with the chapel bay near its right end.
  const eaves = 5.95
  wall(
    k,
    [36.8, 4.85],
    [45.3, 4.85],
    eaves,
    pink,
    [
      [2.9, 0.9, 0.95, 1.35],
      [5.8, 4.55, 1.05, 1.2],
      [2, 4.1, 0.95, 1.35],
    ],
    {},
    [{ x: 1.1, w: 0.95, y: 0, h: 2.1, deep: 0.15 }]
  )
  on(k, [36.8, 4.85], [45.3, 4.85], () => {
    k.box(1.1, 1.04, -0.12, 0.95, 2.08, 0.05, '#efece3')
    k.box(1.1, 1.5, -0.09, 0.6, 0.85, 0.02, 'glass:#4b575e')
    // White lean-to hood on shaped brackets.
    sheet(
      k,
      [
        [0.3, 2.75, 1.05],
        [3.55, 2.75, 1.05],
        [3.55, 3.45, 0],
        [0.3, 3.45, 0],
      ],
      'metal:#d5d5cf'
    )
    sheet(
      k,
      [
        [0.3, 3.39, 0],
        [3.55, 3.39, 0],
        [3.55, 2.69, 1.05],
        [0.3, 2.69, 1.05],
      ],
      white
    )
    k.box(1.93, 2.72, 1.05, 3.3, 0.12, 0.05, white)
    for (const x of [0.36, 3.49]) {
      k.box(x, 2.65, 0.45, 0.07, 0.07, 0.9, white)
      k.box(x, 2.35, 0.05, 0.07, 0.7, 0.08, white)
      k.box(x, 2.36, 0.35, 0.06, 0.06, 0.8, white, -0.75)
    }
    bay(k, 5.8)
  })
  wall(k, [45.3, 4.85], [45.27, -3.4], eaves, pink, [
    ...row(2.2, 3.6, 2, 0.85, 1.1, 1.7),
    ...row(2.2, 3.6, 2, 3.8, 1.05, 1.4),
  ])
  wall(k, [36.76, 0], [36.8, 4.85], eaves, pink, [[2.4, 3.8, 0.9, 1.3]])
  hipped(k, [36.8, -3.4, 45.3, 4.85], [eaves, 8.1], slate, { ...roof, over: 0.4 })
  chimney(k, 43.9, -2.2, [6.4, 9.6], [0.7, 0.7], pink, 2)
}

const model: BuildingDetail = {
  id: 'w130065921',
  name: 'Blackfriars',
  view: [-557.5, -1103, -569.5, -1096, 4],
  wall: pink,
  roof: slate,
  eaves: link,
  mass(k, site) {
    if (site.points.length !== 10) return false
    k.at(-546, 0, -1077.2, 2.47195, () => {
      house(k)
      wing(k)
      howfield(k)
    })
    return true
  },
}
export default model
