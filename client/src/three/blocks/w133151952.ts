import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import {
  black,
  fronted,
  lead,
  masonry,
  pane,
  part,
  poly,
  rim,
  roof,
  sash,
  shade,
  side,
  slates,
  type Opening,
  type Ring,
} from '../regional/stockwellParts'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// Mill Road Baptist Church, a red brick hall of the 1880s behind a later porch.
// Front and west side: Geograph photographs of 17 October 2015, 19 February 2016,
// 3 October 2020, 25 June 2021 and 3 March 2023.
// https://www.geograph.org.uk/photo/7142967
// Eaves, apex and porch heights come from 1 m lidar of December 2019. The tip of
// the belfry, the east side and the rear are estimates.
// The brick scan is a strong red, so its tint is cool.
const brick = 'brick:#c6cdc4',
  moulded = 'brick:#dcc4b8',
  dressing = 'stone:#cfc6b6',
  frame = '#eceae3',
  timber = '#a87a43',
  shingle = 'slate:#a9a08f'
const porch = 2.7,
  eaves = 7.6,
  apex = 10.4,
  footing = -0.3

/** Outline of the front window: jambs under an arch that is flatter at its crown. */
const sill = 4.2,
  half = 1.6,
  spring = 6.25,
  crown = 1.35
const arch = (t: number) => spring + crown * (1 - Math.abs(t) ** 2.5) ** 0.4
const steps = Array.from({ length: 15 }, (_, i) => -Math.cos((i / 14) * Math.PI))

/** Move a line that runs up, over and down away from the window it frames. */
function outset(line: Vec2[], by: number): Vec2[] {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      d = length(a, b)
    return [p[0] - ((b[1] - a[1]) / d) * by, p[1] + ((b[0] - a[0]) / d) * by]
  })
}
/** Flat strip between two such lines, in the plane of the wall. */
function strip(k: Kit, inner: Vec2[], outer: Vec2[], z: number, finish: string) {
  for (let i = 1; i < inner.length; i++) poly(k, [inner[i - 1], inner[i], outer[i], outer[i - 1]], z, finish)
}

/** Coped gable with the arched window, in the frame of its wall. */
function gable(k: Kit, w: number) {
  const mid = w / 2,
    top = (x: number) => apex - ((apex - eaves) * Math.abs(x - mid)) / mid,
    [l, r] = [mid - half, mid + half]
  poly(
    k,
    [
      [0, 2.4],
      [w, 2.4],
      [w, sill],
      [0, sill],
    ],
    0,
    brick
  )
  poly(
    k,
    [
      [0, sill],
      [l, sill],
      [l, top(l)],
      [0, eaves],
    ],
    0,
    brick
  )
  poly(
    k,
    [
      [r, sill],
      [w, sill],
      [w, eaves],
      [r, top(r)],
    ],
    0,
    brick
  )
  steps.slice(1).forEach((t, i) => {
    const s = steps[i],
      [x, X] = [mid + s * half, mid + t * half]
    poly(
      k,
      [
        [x, arch(s)],
        [X, arch(t)],
        [X, top(X)],
        [x, top(x)],
      ],
      0,
      brick
    )
  })
  const outline: Vec2[] = [[l, sill], ...steps.map((t): Vec2 => [mid + t * half, arch(t)]), [r, sill]]
  const deep = -0.24
  for (let i = 1; i < outline.length; i++) {
    const [a, b] = [outline[i - 1], outline[i]]
    const p: P3[] = [
      [a[0], a[1], 0],
      [a[0], a[1], deep],
      [b[0], b[1], deep],
      [b[0], b[1], 0],
    ]
    k.tri(p[0], p[1], p[2], moulded)
    k.tri(p[0], p[2], p[3], moulded)
  }
  strip(k, outline, outset(outline, 0.26), 0.03, moulded)
  strip(k, outset(outline, 0.26), outset(outline, 0.34), 0.05, dressing)
  // Rays of red, white and blue-grey glass spread from the middle of the cross.
  const hub: Vec2 = [mid + 0.05, 6.35]
  const corners: Vec2[] = [[r, sill], [l, sill], ...outline.slice(1, -1), [r, sill]]
  const around = corners.slice(1).flatMap((b, i) => {
    const a = corners[i],
      n = Math.ceil(length(a, b) / 0.24)
    return Array.from(
      { length: n },
      (_, j): Vec2 => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]
    )
  })
  const glass = ['#a5382c', '#cfd3d2', '#c4573f', '#7c94a4', '#8d2a2b', '#d9a48f', '#5d7788', '#b8452f']
  around.forEach((a, i) => {
    const b = around[(i + 1) % around.length],
      cuts = [0.22 + (i % 3) * 0.05, 0.6 + ((i * 3) % 4) * 0.06, 1]
    const at = (p: Vec2, t: number): Vec2 => [hub[0] + (p[0] - hub[0]) * t, hub[1] + (p[1] - hub[1]) * t]
    poly(k, [hub, at(b, cuts[0]), at(a, cuts[0])], deep, 'enamel:' + glass[(i * 3 + 1) % 8])
    for (const j of [1, 2])
      poly(
        k,
        [at(a, cuts[j - 1]), at(b, cuts[j - 1]), at(b, cuts[j]), at(a, cuts[j])],
        deep,
        'enamel:' + glass[(i * (2 * j + 1) + j) % 8]
      )
  })
  strip(k, outset(outline, -0.08), outline, deep + 0.05, frame)
  pane(k, [l, r], [sill, sill + 0.09], deep + 0.05, frame)
  for (const x of [mid - 0.56, mid + 0.56])
    pane(k, [x - 0.03, x + 0.03], [sill, arch(0.35)], deep + 0.045, frame)
  for (const y of [5.15, spring]) pane(k, [l, r], [y - 0.025, y + 0.025], deep + 0.04, frame)
  pane(k, [mid - 0.045, mid + 0.045], [5.2, 7.35], deep + 0.06, '#54595c')
  pane(k, [mid - 0.42, mid + 0.42], [6.72, 6.81], deep + 0.06, '#54595c')
  k.box(mid, sill - 0.07, 0.03, half * 2 + 0.4, 0.14, 0.2, dressing)
  // String courses stop at the arch.
  for (const [a, b] of [
    [0.6, l - 0.34],
    [r + 0.34, w - 0.6],
  ])
    k.box((a + b) / 2, 7.3, 0.03, b - a, 0.13, 0.08, moulded)
  const run = Math.hypot(mid, apex - eaves),
    lean = Math.atan2(apex - eaves, mid)
  for (const s of [-1, 1]) {
    k.box(
      mid + (s * mid) / 2,
      (eaves + apex) / 2 + 0.03,
      -0.16,
      run + 0.06,
      0.26,
      0.5,
      dressing,
      0,
      0,
      -s * lean
    )
    const x = mid + s * (mid - 0.3)
    k.box(x, 5.35, 0, 0.62, 5.9, 0.72, brick)
    k.box(x, 8.36, 0, 0.74, 0.13, 0.84, dressing)
    k.box(x, 8.48, 0, 0.5, 0.14, 0.58, dressing)
  }
  k.box(mid, apex + 0.16, -0.12, 0.5, 0.34, 0.42, dressing)
  k.box(mid, apex + 0.42, -0.12, 0.26, 0.26, 0.26, dressing)
  k.box(mid, 8.75, 0.02, 0.34, 0.5, 0.1, dressing)
  for (const [text, x, y, w] of [
    ['MILL ROAD', 8.75, 5.9, 2],
    ['BAPTIST', 8.62, 5.46, 1.74],
    ['CHURCH', 8.96, 5.02, 1.58],
  ] as const)
    k.sign(x, y, 0.03, w, 0.36, text, 'transparent', '#f4f2ec', 0, {
      font: 'Arial,Helvetica,sans-serif',
      weight: 700,
      height: 0.8,
      border: false,
      raised: true,
    })
}

/** Porch across the front under a hipped slate roof that ends at the gable wall. */
function entrance(k: Kit, ring: Ring) {
  const w = length(ring[0], ring[1]),
    head = 2.6,
    top = 3.8
  const small = (x: number): Opening => sash(k, x, 1.2, 0.72, 0.95, { frame, rows: 1, deep: 0.08 })
  const doors: Opening = {
    x: 6,
    y: footing,
    w: 2.3,
    h: 2.35 - footing,
    deep: 0.5,
    lining: brick,
    fill(z) {
      const [l, r] = [6 - 1.15, 6 + 1.15]
      pane(k, [l, r], [footing, 2.35], z, timber)
      k.box(6, -0.02, z / 2, 2.3, 0.08, -z, 'stone:#b5afa3')
      for (let i = 0; i < 4; i++) {
        const x = l + 0.29 + i * 0.573
        rim(k, [x - 0.27, x + 0.27], [0.04, 2.02], 0.09, z + 0.04, shade(timber, 1.15))
        pane(k, [x - 0.18, x + 0.18], [0.85, 1.93], z + 0.02, 'glass:#394349')
        pane(k, [x - 0.18, x + 0.18], [0.14, 0.72], z + 0.02, shade(timber, 0.8))
      }
      pane(k, [l + 0.06, r - 0.06], [2.09, 2.29], z + 0.02, 'glass:#394349')
      for (const x of [-0.07, 0.07]) k.box(6 + x, 1.1, z + 0.07, 0.03, 0.32, 0.03, 'metal:#b8bcbb')
    },
  }
  side(k, ring, 0, () => {
    masonry(k, [0, w], [footing, head], brick, [...[2.9, 4, 8.3, 9.3].map(small), doors])
    k.box(10.45, 1.55, 0.03, 0.85, 0.7, 0.06, '#33393a')
    pane(k, [10.09, 10.81], [1.26, 1.84], 0.064, '#d8d7cd')
  })
  side(k, ring, 1, (w) => masonry(k, [0, w], [footing, head], brick, [small(1.2)]))
  side(k, ring, 3, (w) => masonry(k, [0, w], [footing, head], brick))
  // The roof runs out half a metre past the walls.
  const low = head - 0.12,
    out = 0.4,
    hip = 2.3
  const a: P3 = [ring[0][0] - out, low, out],
    b: P3 = [ring[1][0] + out, low, out],
    c: P3 = [ring[1][0] + out, low, -porch],
    d: P3 = [ring[0][0] - out, low, -porch],
    m: P3 = [ring[0][0] + hip, top, -porch],
    n: P3 = [ring[1][0] - hip, top, -porch]
  sheet(k, [a, b, n, m], slates[1])
  sheet(k, [b, c, n], slates[1])
  sheet(k, [d, a, m], slates[1])
  sheet(k, [d, c, b, a], '#d9d5ca')
  k.box((a[0] + b[0]) / 2, low, out + 0.02, b[0] - a[0] + 0.1, 0.12, 0.1, black)
  for (const x of [a[0], b[0]]) k.box(x, low, (out - porch) / 2, 0.1, 0.12, porch + out, black)
  k.box(w / 2, top + 0.02, -porch + 0.04, w - 2 * hip + 0.2, 0.1, 0.12, lead)
}

/** Open lantern on the ridge under a slate cap with swept eaves. */
function belfry(k: Kit, x: number, z: number) {
  const q = Math.SQRT1_2
  k.at(x, 0, z, Math.PI / 4, () => {
    k.cyl(0, 10.3, 0, 1.35 * q, 1.8 * q, 1.4, shingle, 4)
    k.cyl(0, 11.02, 0, 1.6 * q, 1.6 * q, 0.1, '#54504a', 4)
    k.cyl(0, 11.98, 0, 1.55 * q, 1.95 * q, 0.22, shingle, 4)
    k.cyl(0, 12.68, 0, 0.03, 1.45 * q, 1.2, shingle, 4)
    k.cyl(0, 13.35, 0, 0.02, 0.04, 0.3, lead, 5)
  })
  k.box(x, 11.45, z, 0.5, 0.84, 0.5, '#23211f')
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1])
      if (i || j)
        k.box(x + i * 0.56, 11.46, z + j * 0.56, i && j ? 0.14 : 0.07, 0.86, i && j ? 0.14 : 0.07, '#3b3833')
  for (const s of [-1, 1]) {
    k.box(x, 11.78, z + s * 0.56, 1.1, 0.14, 0.07, '#3b3833')
    k.box(x + s * 0.56, 11.78, z, 0.07, 0.14, 1.1, '#3b3833')
  }
}

/** Five bays of tall windows between stepped buttresses. */
function west(k: Kit, w: number) {
  const bay = w / 5,
    openings: Opening[] = []
  for (let i = 0; i < 5; i++) {
    const x = (i + 0.5) * bay
    openings.push(
      { ...sash(k, x, 1.3, 1.5, 1.75, { frame, cols: 2, sill: dressing, deep: 0.2 }), lining: brick },
      { ...sash(k, x, 3.9, 1.5, 2.6, { frame, cols: 2, rows: 3, sill: dressing, deep: 0.2 }), lining: brick }
    )
  }
  masonry(k, [0, w], [footing, eaves], brick, openings)
  for (let i = 0; i < 5; i++) {
    // Segmental head over the square opening
    const x = (i + 0.5) * bay,
      ys = [-1, -0.6, 0, 0.6, 1].map((t): Vec2 => [x + t * 0.75, 6.5 - 0.3 * t * t])
    for (const [i, j] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ])
      poly(k, i < 2 ? [ys[i], ys[j], [ys[i][0], 6.5]] : [ys[i], ys[j], [ys[j][0], 6.5]], 0.006, brick)
    strip(k, ys, outset(ys, 0.24), 0.02, moulded)
  }
  k.box(w / 2, 0.45, 0.03, w, 0.1, 0.1, moulded)
  k.box(w / 2, eaves - 0.2, 0.03, w, 0.16, 0.1, moulded)
  for (let i = 1; i <= 5; i++) {
    const x = i === 5 ? w - 0.25 : i * bay
    k.box(x, 2, 0.27, 0.5, 4.6, 0.54, brick)
    k.box(x, 5.2, 0.15, 0.5, 2.1, 0.3, brick)
    k.box(x, 4.36, 0.4, 0.54, 0.09, 0.42, dressing, 0.75)
    k.box(x, 6.32, 0.16, 0.54, 0.09, 0.44, dressing, 0.75)
  }
  k.box(bay * 2 + 0.36, eaves / 2, 0.06, 0.09, eaves, 0.09, black)
}

const model: BuildingDetail = {
  id: 'w133151952',
  name: 'Mill Road Baptist Church',
  view: [1748, 661, 1757.5, 676, 4.2],
  wall: brick,
  eaves,
  roofRise: apex - eaves,
  mass(k, site) {
    if (site.points.length !== 4) return false
    // X follows Mill Road from the east. The mapped west side is a line of railings.
    fronted(k, site, 1, (plot) => {
      const full = length(plot[0], plot[1]),
        w = full - 0.75
      const nave = part(plot, [0, w], [porch, 30]),
        long = length(nave[1], nave[2])
      side(k, nave, 0, (w) => gable(k, w))
      side(k, nave, 1, (w) => west(k, w))
      side(k, nave, 2, (w) => masonry(k, [0, w], [footing, eaves], brick))
      side(k, nave, 3, (w) =>
        masonry(
          k,
          [0, w],
          [footing, eaves],
          brick,
          [0.3, 0.5, 0.7].map((t) => sash(k, w * t, 3.9, 1.4, 2.5, { frame, cols: 2, rows: 3, deep: 0.12 }))
        )
      )
      // The ridge runs back from the street.
      roof(k, [nave[1], nave[2], nave[3], nave[0]], {
        eaves: eaves - 0.05,
        ridge: apex - 0.25,
        finish: slates[0],
        ends: [undefined, brick],
      })
      belfry(k, w / 2, -7.5)
      entrance(k, part(plot, [0, full - 0.35], [0, porch]))
      side(k, plot, 1, () => {
        const from = 3.2
        for (const y of [0.12, 1.05])
          k.box((from + long + porch) / 2, y, -0.05, long + porch - from, 0.045, 0.04, black)
        for (let x = from; x < long + porch; x += 0.15) k.box(x, 0.55, -0.05, 0.02, 1.1, 0.02, black)
      })
    })
    return true
  },
}
export default model
