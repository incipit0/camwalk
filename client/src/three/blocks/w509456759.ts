import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import {
  bar,
  deck,
  flat,
  iron,
  offset,
  onSite,
  plate,
  rect,
  sides,
  soffit,
  wall,
  type Opening,
} from '../regional/hillsVillas'
import { cycleStand, sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Offices by Gort Scott for Jesus College, completed in 2015.
// Volumes and roof heights: Environment Agency 1 m lidar, 2022. Finishes, window
// order and the open-topped chimneys: photographs on the project page, Geograph
// 7836269 of July 2023 and Geograph 6963992. Estimated: the sides away from the
// road, the store and paving in the court, and all sill levels. The two birches
// of the court stand inside the mapped outline, where the walk plants no trees.
// https://www.gortscott.com/projects/51-hills-road
// https://www.geograph.org.uk/photo/7836269
// https://www.geograph.org.uk/photo/6963992
const brick = 'stock:#ccd2da',
  dark = 'stock:#838994',
  precast = 'portland:#eef0ef',
  frame = '#2b2e30',
  glass = 'glass:#4c5b64',
  base = -0.35
// Plan from the south-west corner: X east along Claremont, Z negative towards Highsett.
const wide = 13.8,
  far = -18.95,
  courtBack = -11.3,
  courtSide = 8.4
const parapet = 10.3,
  crown = 13.5,
  low = 6.95

const light = (x: number, y: number, w = 1.1, h = 2): Opening => ({
  ring: rect(x, y, w, h),
  frame,
  glass,
  cols: [0.5],
  bar: 0.06,
  rim: 0.05,
  deep: 0.34,
  sill: 'metal:#33373a',
})
const pair = (xs: number[], ys: number[]) => ys.flatMap((y) => xs.map((x) => light(x, y)))
const upper = [4.15, 7.5]

/** Street window in a deep white frame that splays towards the glass. */
function display(k: Kit, x: number, w = 2.2) {
  const outer = rect(x, 0.12, w, 2.72),
    inner = offset(outer, -0.3).map(([u, y]): Vec2 => [u + 0.12, y + 0.06]),
    z = -0.5
  plate(k, inner, [], z, 'glass:#7d918f')
  outer.forEach((a, i) => {
    const j = (i + 1) % 4,
      b = outer[j]
    const p = ([u, y]: Vec2, d: number): P3 => [u, y, d]
    sheet(k, [p(a, 0.03), p(b, 0.03), p(inner[j], z), p(inner[i], z)], precast)
    const [c, d] = [offset(outer, 0.06)[i], offset(outer, 0.06)[j]]
    sheet(k, [p(c, 0.03), p(d, 0.03), p(b, 0.03), p(a, 0.03)], precast)
  })
}
/** Headers left standing out of the wall, one in four. */
function headers(k: Kit, l: number, r: number, b: number, t: number, holes: Vec2[][] = []) {
  const tint = 'stock:#dbe0e6'
  let row = 0
  for (let y = b; y < t; y += 0.3, row++)
    for (let x = l + 0.15 + (row % 2) * 0.24; x < r - 0.12; x += 0.48) {
      if (
        holes.some((h) => x > h[0][0] - 0.15 && x < h[1][0] + 0.15 && y > h[0][1] - 0.15 && y < h[2][1] + 0.1)
      )
        continue
      const [X, Y, d] = [x + 0.11, y + 0.075, 0.055]
      flat(k, x, X, y, Y, d, tint)
      k.tri([x, y, 0], [X, y, 0], [X, y, d], dark)
      k.tri([x, y, 0], [X, y, d], [x, y, d], dark)
      k.tri([X, y, d], [X, y, 0], [X, Y, 0], tint)
      k.tri([X, y, d], [X, Y, 0], [X, Y, d], tint)
      k.tri([x, y, 0], [x, y, d], [x, Y, d], tint)
      k.tri([x, y, 0], [x, Y, d], [x, Y, 0], tint)
    }
}
/** Brickwork with every other header left out. */
function screen(k: Kit, l: number, r: number) {
  for (let row = 0; row < 15; row++)
    for (let x = l + (row % 2) * 0.17; x < r - 0.1; x += 0.34) {
      const y = 0.35 + row * 0.155
      flat(k, x, x + 0.13, y, y + 0.09, 0.006, 'matte:#1d1c1c')
    }
}
/** White top storey: wide windows between fins that deepen towards the roof. */
function finned(k: Kit, l: number, r: number, b: number, t: number, n: number) {
  const bay = (r - l) / n
  wall(
    k,
    [l, r, b, t],
    precast,
    Array.from({ length: n }, (_, i) => ({
      ...light(l + (i + 0.5) * bay, b + 0.15, bay - 0.42, 1.75),
      deep: 0.12,
      sill: undefined,
    }))
  )
  for (let i = 0; i <= n; i++) {
    const x = Math.min(r - 0.05, Math.max(l + 0.05, l + i * bay)),
      out = 0.45
    for (const s of [-1, 1]) {
      const p: P3[] = [
        [x + s * 0.05, b + 0.1, 0.02],
        [x + s * 0.05, t, out],
        [x + s * 0.05, t, 0],
      ]
      const uv: Vec2[] = [
        [0, 0],
        [out, t - b],
        [0, t - b],
      ]
      k.tri(p[0], s > 0 ? p[1] : p[2], s > 0 ? p[2] : p[1], precast, s > 0 ? uv : [uv[0], uv[2], uv[1]])
    }
    sheet(
      k,
      [
        [x - 0.05, b + 0.1, 0.02],
        [x + 0.05, b + 0.1, 0.02],
        [x + 0.05, t, out],
        [x - 0.05, t, out],
      ],
      precast
    )
  }
  k.box((l + r) / 2, t + 0.05, 0.12, r - l + 0.1, 0.12, 0.76, precast)
}
/** Open-topped brick chimney with piers between its slots. */
function vents(
  k: Kit,
  l: number,
  r: number,
  back: number,
  front: number,
  from: number,
  top: number,
  n: number
) {
  const slot = 1.15,
    d = front - back
  sides(k, [l, r], [back, front], (w) => flat(k, -w / 2, w / 2, from, top - slot, 0, brick))
  deck(
    k,
    [
      [l, front],
      [r, front],
      [r, back],
      [l, back],
    ],
    top - slot,
    'matte:#2a2928'
  )
  const gap = (r - l - 0.4) / n
  for (let i = 0; i <= n; i++) k.box(l + 0.2 + i * gap, top - slot / 2, (back + front) / 2, 0.4, slot, d, brick)
  k.box((l + r) / 2, top - slot / 2, back + 0.1, r - l, slot, 0.18, dark)
  k.box((l + r) / 2, top + 0.05, (back + front) / 2, r - l + 0.06, 0.1, d + 0.06, precast)
}

function tower(k: Kit) {
  // Hills Road, seen from outside: north on the left.
  k.at(0, 0, courtBack, -Math.PI / 2, () => {
    const w = -courtBack,
      street = [4.3, 7, 9.7]
    wall(k, [0, w, 3.35, parapet], brick, pair([1.35, 3.15, 4.95, 6.75, 8.55], upper))
    plate(
      k,
      [
        [2.95, base],
        [w, base],
        [w, 3.35],
        [2.95, 3.35],
      ],
      street.map((x) => rect(x, 0.12, 2.2, 2.72)),
      0,
      dark
    )
    for (const x of street) display(k, x)
    k.box(w / 2, 3.42, 0.012, w, 0.3, 0.03, dark)
    headers(k, 9.75, w, 3.7, parapet)
    k.box((w - 1.7) / 2, parapet + 0.04, -0.12, w - 1.7, 0.1, 0.34, precast)
    // Gated way into the court, under the upper floors.
    soffit(k, 0, 2.95, -4, 0, 3.35, dark)
    k.at(2.95, 0, -2, -Math.PI / 2, () => flat(k, -2, 2, base, 3.35, 0, dark))
    flat(k, 0, 2.95, base, 3.35, -4, 'glass:#39444a')
    for (let i = 0; i < 23; i++) bar(k, 0.12 + i * 0.125, 0.02, 2.05, -0.1)
    for (const y of [0.12, 1.98]) k.box(1.48, y, -0.1, 2.9, 0.05, 0.04, iron)
    k.box(1.48, 1, -0.1, 0.06, 2, 0.06, iron)
  })
  // Claremont. The chimney flank is rough with headers. A street window and screens stand below.
  const flank = 6.5
  const spy = light(2.3, 4.15, 0.95)
  plate(
    k,
    [
      [0, base],
      [wide, base],
      [wide, 3.35],
      [0, 3.35],
    ],
    [rect(4.35, 0.12, 2.2, 2.72), rect(11.6, base + 0.01, 2.7, 2.95)],
    0,
    dark
  )
  display(k, 4.35)
  screen(k, 0.55, 2.75)
  screen(k, 6, 9.8)
  k.box(wide / 2, 3.42, 0.012, wide, 0.3, 0.03, dark)
  flat(k, 10.25, 12.95, base, 2.95, -1.3, 'glass:#5a6668')
  for (const x of [10.25, 11.15, 12.05, 12.95]) k.box(x, 1.2, -1.26, 0.07, 3.1, 0.08, frame)
  soffit(k, 10.25, 12.95, -1.3, 0, 2.6, precast)
  for (const [x, turn] of [
    [10.25, 1],
    [12.95, -1],
  ])
    k.at(x, 0, -0.65, (turn * Math.PI) / 2, () => flat(k, -0.65, 0.65, base, 2.95, 0, dark))
  wall(k, [0, flank, 3.35, 13.85], brick, [spy])
  headers(k, 0, flank, 3.7, 13.7, [spy.ring])
  wall(k, [flank, wide, 3.35, parapet], brick, pair([8.3, 11.6], upper))
  k.box((flank + wide) / 2, parapet + 0.04, -0.12, wide - flank, 0.1, 0.34, precast)
  vents(k, 0, flank, -1.65, -0.002, 13.8, 15, 6)
  k.at(0, 0, -0.825, -Math.PI / 2, () => flat(k, -0.825, 0.825, parapet, 13.85, 0, brick))
  k.at(flank, 0, -0.825, Math.PI / 2, () => flat(k, -0.825, 0.825, parapet, 13.85, 0, brick))
  k.at(flank / 2, 0, -1.65, Math.PI, () => flat(k, -flank / 2, flank / 2, parapet, 13.85, 0, brick))
  // White storey, set back a little on every side.
  const [l, r, back, front] = [0.3, 11.2, -8.7, -0.35]
  k.at(l, 0, back, -Math.PI / 2, () => finned(k, 0, 7.05, parapet, crown, 4))
  k.at(r, 0, front, Math.PI / 2, () => finned(k, 0, front - back, parapet, crown, 4))
  k.at(r, 0, back, Math.PI, () => finned(k, 0, r - l, parapet, crown, 5))
  k.at(0, 0, front, 0, () => finned(k, flank, r, parapet, crown, 2))
  deck(
    k,
    [
      [l, front],
      [r, front],
      [r, back],
      [l, back],
    ],
    crown + 0.02,
    'matte:#8f8f8b'
  )
  for (const x of [3, 6, 9]) k.box(x, crown + 0.22, -4.6, 2.4, 0.06, 4.4, 'glass:#2c3440', 0.12)
  deck(
    k,
    [
      [0, 0],
      [wide, 0],
      [wide, courtBack],
      [0, courtBack],
    ],
    parapet - 0.04,
    'matte:#99978f'
  )
}

/** The court side of the tall block, the lower range and the outer sides. */
function rear(k: Kit) {
  k.at(courtSide, 0, courtBack, Math.PI, () => {
    wall(k, [0, courtSide, 3.1, parapet], brick, pair([1.3, 3.3, 5.25, 7.2], upper))
    k.box(courtSide / 2, 3.25, 0.012, courtSide, 0.35, 0.03, dark)
    // Three brick piers before a glass wall.
    flat(k, 0, courtSide - 2.9, base, 3.1, -1.2, glass)
    soffit(k, 0, courtSide, -1.2, 0, 3.1, precast)
    for (const x of [0.4, 2.9, 5.4]) k.box(x, 1.4, -0.3, 0.6, 3.5, 0.6, dark)
    for (const x of [1.2, 2, 3.7, 4.5]) k.box(x, 1.5, -1.17, 0.07, 3.1, 0.06, frame)
  })
  const n = courtBack - far
  k.at(courtSide, 0, far, -Math.PI / 2, () => {
    wall(
      k,
      [0, n, base, 3.3],
      dark,
      [1.4, 3.8, 6.2].map((x) => light(x, 0.15, 1.7, 2.5))
    )
    wall(k, [0, n, 3.3, low], brick, pair([1.2, 3, 4.8, 6.6], [4.15]))
    finned(k, 0.9, n, low, parapet - 0.1, 4)
  })
  k.at(wide, 0, 0, Math.PI / 2, () => {
    wall(k, [0, -courtBack, base, parapet], brick, [
      ...pair([2.4, 5.4, 8.6], upper),
      light(5.4, 0.9, 1.1, 1.6),
      light(8.6, 0.9, 1.1, 1.6),
    ])
    wall(k, [-courtBack, -far, base, low], brick, pair([13, 16.2], [0.8, 4.15]))
    k.at(-courtBack, 0, -0.02, 0, () => finned(k, 0, n - 1.1, low, parapet - 0.1, 3))
  })
  k.at(wide, 0, far, Math.PI, () => {
    wall(k, [0, wide - courtSide, base, low + 0.2], brick, [light(2.7, 4.15)])
    headers(k, 0, wide - courtSide, 7.2, 10.6)
  })
  vents(k, courtSide, wide, far, far + 1, low, 11.9, 4)
  deck(
    k,
    [
      [courtSide, courtBack],
      [wide, courtBack],
      [wide, far],
      [courtSide, far],
    ],
    parapet - 0.06,
    'matte:#99978f'
  )
}

function forecourt(k: Kit) {
  // The dark brick court wall, with a barred notch towards the road.
  const n = courtBack - far
  k.at(0, 0, far, -Math.PI / 2, () => {
    k.box(n / 2, 0.67, -0.17, n, 2.05, 0.34, dark)
    k.box(n / 2, 1.73, -0.17, n + 0.04, 0.08, 0.4, precast)
    for (let i = 0; i < 9; i++) bar(k, n - 1.7 + i * 0.13, 1.77, 2.15, -0.17)
    k.box(n - 1.18, 2.12, -0.17, 1.14, 0.04, 0.04, iron)
  })
  k.box(courtSide / 2, 0.95, far + 0.17, courtSide, 2.6, 0.34, dark)
  k.box(courtSide / 2, 2.29, far + 0.17, courtSide, 0.08, 0.4, precast)
  k.box(2.3, 1, far + 2, 3.6, 2.7, 3, dark)
  k.box(2.3, 2.45, far + 2, 3.8, 0.3, 3.2, precast)
  k.box(2.3, 2.62, far + 2, 3.5, 0.06, 2.9, 'grass:#8a9a58')
  if (k.scope !== 'district') return
  terrain(k, () => {
    k.convexGround(
      [
        [0.05, far + 0.1],
        [0.05, courtBack + 2],
        [courtSide, courtBack + 2],
        [courtSide, far + 0.1],
      ],
      -0.003,
      'flags:#cfcac0'
    )
    for (const x of [5.4, 6.3, 7.2]) cycleStand(k, x, -14.4)
  })
}

const model: BuildingDetail = {
  id: 'w509456759',
  name: '51 Hills Road',
  view: [902.5, 948.5, 914.5, 938.5, 6],
  wall: brick,
  eaves: parapet,
  roofRise: 0,
  mass(k, site: Feature) {
    if (site.points.length !== 4) return false
    onSite(k, site.points[0], site.points[1], () => {
      tower(k)
      rear(k)
      forecourt(k)
    })
    return true
  },
}
export default model
