import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { kerbRays } from '../regional/castleEndGround'
import { sheet, shaded } from '../regional/homeFinish'
import { casement } from '../regional/homeFronts'
import {
  coat,
  facing,
  frameOn,
  heightAt,
  onPlan,
  piece,
  rake,
  slope,
  soffit,
  soldiers,
  toWorld,
  wall,
  type Bed,
  type Plane,
} from '../regional/planBlocks'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// Seventh-day Adventist church, Hobart Road. A gabled front with a tall glazed
// slot, a long hall behind it with a slate canopy over its north side, and a
// single-storey wing across the back of the car park. No building date found.
//
// Everything on the front, the north side and the first bay of the wing was
// measured from Verbcatcher’s photograph of 26 November 2021. Its known lens
// and the mapped corners give the camera, and that gives the heights and the
// widths. The roofs behind follow the 2022 survey. The south and east sides
// and the north end of the wing are not in any photograph and stay plain.
// https://commons.wikimedia.org/wiki/File:Cambridge_Seventh-day_Adventist_Church.jpg
const brick = coat('gault:#bfa28a'),
  upright = coat('gault:#bd957c')
const slates = 'slate:#6b6762',
  edge = '#3d3d3f'
const white = '#e9eae6',
  timber = '#4b382b',
  boarding = '#5a4333',
  iron = 'metal:#232528'
const navy = '#5a7097'

// U runs along the hall from the pavement and V towards the car park.
const frame = frameOn([2389.5, 891.9], [2410.482, 898.417])
const north = -0.72,
  south = -7.74,
  crown = -4.28,
  back = 22,
  wingFace = 16.04,
  wingCrown = 19.02,
  wingEnd = 13.17,
  step = 6.8,
  out = 0.2
const steep = 0.768,
  low = 0.405
const eave = 4.28
const slopes = (pitch: number): [Plane, Plane] => {
  const top = eave + pitch * (north + out - crown)
  return [
    [0, -pitch, top + pitch * crown],
    [0, pitch, top - pitch * crown],
  ]
}
const front = slopes(steep),
  hall = slopes(low)
const wing: [Plane, Plane] = [
  [low, 0, 4.15 - low * wingCrown],
  [-low, 0, 4.15 + low * wingCrown],
]
const canopy: Plane = [0, -0.644, 2.986]
const canopyEnd = 0.6,
  porch = 15.25,
  porchSide = 2.3
const ridge = heightAt(front[0], [0, crown])

const bar = (k: Kit, x: number, y: number, z: number, w: number, h: number, d = 0.05, tint = white) =>
  k.box(x, y, z, w, h, d, tint)

// Plastic window with two lights over a fixed pane.
function hallWindow(k: Kit, x: number, bottom: number, w: number, top: number, seed: number) {
  const middle = bottom + (top - bottom) * 0.33
  casement(k, x, bottom, w, middle - bottom + 0.03, -0.09, 1, 'plain', white, seed)
  casement(k, x, middle, w, top - middle, -0.09, 2, 'plain', white, seed + 3)
  bar(k, x, bottom - 0.025, 0.01, w + 0.1, 0.05, 0.2)
}

// White gutter and board along an eave from P to Q, seen from outside.
function gutter(bed: Bed, p: Vec2, q: Vec2, y: number) {
  facing(bed, p, q, (w) => {
    bar(bed.k, w / 2, y - 0.1, -0.015, w, 0.17, 0.03)
    bed.k.rod(0, y - 0.03, 0.055, w, y - 0.03, 0.055, 0.056, white, 7)
  })
}
/** Verge of a gable on the wall from P to Q, over the slopes given. */
function verge(bed: Bed, p: Vec2, q: Vec2, roofs: Plane[], over = 0.12, deep = 0.2) {
  const { k } = bed
  const at = (t: number, d: number): Vec2 => [p[0] + ((q[0] - p[0]) * t) / d, p[1] + ((q[1] - p[1]) * t) / d]
  facing(bed, p, q, (w) => {
    const y = (t: number) => Math.min(...roofs.map((plane) => heightAt(plane, at(t, w))))
    // Slopes meet at the apex.
    const [a, b] = roofs
    const rise = (t: number) => heightAt(a, at(t, w)) - heightAt(b, at(t, w))
    const apex = roofs.length > 1 ? (w * rise(0)) / (rise(0) - rise(w)) : 0
    const stops = roofs.length > 1 ? [-out, apex, w + out] : [0, w]
    for (let i = 1; i < stops.length; i++) {
      const [s, e] = [stops[i - 1], stops[i]]
      const [l, r]: Vec2[] = [
        [s, y(s) - 0.035],
        [e, y(e) - 0.035],
      ]
      rake(k, l, r, deep, 0, over, white)
      rake(k, [s, y(s) + 0.004], [e, y(e) + 0.004], 0.04, over - 0.03, over + 0.025, edge)
    }
    if (roofs.length > 1)
      // Boxed ends where the barge boards reach the gutters.
      for (const s of [-1, 1]) {
        const x = s < 0 ? -out / 2 : w + out / 2
        bar(k, x, y(x) - 0.2, over / 2 - 0.004, out, 0.23, over + 0.02)
      }
  })
}

function pipe(k: Kit, x: number, top: number, foot: number, z = 0.07, tint = white) {
  k.rod(x, top, z, x, foot, z, 0.036, tint, 8)
  for (let y = foot + 0.9; y < top; y += 1.5) bar(k, x, y, z - 0.02, 0.11, 0.035, 0.09, tint)
}

/** Glazed slot up to the barge boards. X runs from the north corner of the bay. */
function slot(k: Kit, w: number, roof: (x: number) => number) {
  const [l, r, sill, rail] = [0.91, 2.63, 3.03, 5.23]
  const m = w / 2,
    z = -0.07
  const top = (x: number) => roof(x) - 0.16
  const blind = 'glass:#b9c6b8',
    dark = 'glass:#3b4648'
  // Pale blinds behind the glass, not quite down to the sill.
  sheet(k, l, r, sill, sill + 0.4, z, dark)
  sheet(k, l, r, sill + 0.4, sill + 0.44, z, '#c3cf9e')
  sheet(k, l, r, sill + 0.44, rail, z, blind)
  for (const [a, b] of [
    [l, m],
    [m, r],
  ]) {
    k.tri([a, rail, z], [b, rail, z], [b, top(b), z], blind)
    k.tri([a, rail, z], [b, top(b), z], [a, top(a), z], blind)
  }
  const deep = 0.09,
    c = z + deep / 2 - 0.01
  for (const x of [l + 0.035, r - 0.035]) bar(k, x, (sill + top(x)) / 2, c, 0.07, top(x) - sill, deep)
  bar(k, m, (sill + top(m)) / 2, c, 0.075, top(m) - sill, deep)
  bar(k, m, sill + 0.035, c, r - l, 0.07, deep)
  bar(k, m, rail, c, r - l, 0.085, deep)
  bar(k, m, sill - 0.02, 0.012, r - l + 0.06, 0.04, 0.16)
  // Brick reveals down both sides.
  const side = shaded(brick, 0.7)
  for (const s of [-1, 1]) {
    const x = s < 0 ? l : r
    k.at(x, 0, 0, (-s * Math.PI) / 2, () => {
      const a = s < 0 ? 0 : z,
        b = s < 0 ? -z : 0
      piece(
        k,
        [
          [a, sill],
          [b, sill],
          [b, top(x)],
          [a, top(x)],
        ],
        0,
        side
      )
    })
  }
}

/** Pair of sliding sashes with small panes in the upper half. */
function sashes(k: Kit, l: number, r: number, bottom: number, top: number) {
  const m = (l + r) / 2,
    z = -0.09,
    meet = bottom + (top - bottom) * 0.5
  for (const [a, b] of [
    [l, m],
    [m, r],
  ]) {
    const x = (a + b) / 2,
      w = b - a
    casement(k, x, bottom, w, meet - bottom + 0.03, z - 0.015, 1, 'plain', white, 5)
    casement(k, x, meet - 0.03, w, top - meet + 0.03, z, 1, 'plain', white, 5)
    for (const s of [-1, 1])
      sheet(
        k,
        x + (s * (w - 0.11)) / 6 - 0.01,
        x + (s * (w - 0.11)) / 6 + 0.01,
        meet + 0.02,
        top - 0.05,
        z + 0.02,
        white
      )
    const y = (meet + top) / 2
    sheet(k, a + 0.05, b - 0.05, y - 0.01, y + 0.01, z + 0.021, white)
  }
  bar(k, m, bottom - 0.03, 0.02, r - l + 0.12, 0.06, 0.24)
}

function street(bed: Bed) {
  const { k } = bed
  const bay = [-0.88, -2.5, -6.05]
  const [face, l, r] = bay
  // North part with its high window, set back behind the glazed bay.
  wall(bed, [0, north], [0, l], {
    brick,
    under: front,
    openings: [{ x: 0.95, w: 0.94, low: 3.69, top: 4.78 }],
    detail(w) {
      casement(k, 0.95, 3.69, 0.94, 0.4, -0.09, 1, 'plain', white, 2)
      casement(k, 0.95, 4.05, 0.94, 0.73, -0.09, 1, 'plain', white, 2)
      bar(k, 0.95, 3.67, 0.01, 1.02, 0.05, 0.18)
      soldiers(k, 0.06, w, 2.39, 2.615, upright)
      // Waste pipe from the corner to the drain in the angle.
      k.rod(0.02, 2.31, 0.06, w - 0.23, 2.28, 0.06, 0.028, iron, 7)
      k.rod(w - 0.23, 2.28, 0.06, w - 0.23, 0.02, 0.06, 0.028, iron, 7)
      pipe(k, w - 0.09, 5.45, 0.02)
      bar(k, w - 0.35, 0.96, 0.09, 0.4, 0.62, 0.18, '#b9b8b0')
    },
  })
  verge(bed, [0, north], [0, l], [front[0]])
  bar(k, -0.055, heightAt(front[0], [0, north + 0.1]) - 0.2, -north - out / 2, 0.13, 0.23, out)
  // Side walls of the bay under their short eaves.
  wall(bed, [0, l], [face, l], { brick, under: [front[0]] })
  wall(bed, [face, r], [0, r], { brick, under: [front[1]] })
  gutter(bed, [0, l + out], [face - 0.12, l + out], heightAt(front[0], [0, l + out]))
  gutter(bed, [face - 0.12, r - out], [0, r - out], heightAt(front[1], [0, r - out]))
  for (const [v, plane] of [
    [l, front[0]],
    [r, front[1]],
  ] as const) {
    const s = v === l ? 1 : -1
    const ring: Vec2[] = [
      [face - 0.12, v],
      [0, v],
      [0, v + s * out],
      [face - 0.12, v + s * out],
    ]
    soffit(bed, s > 0 ? ring : ring.reverse(), plane, 0.16, white)
  }
  // The bay itself. Brick piers stand beside the slot up to the roof.
  wall(bed, [face, l], [face, r], {
    brick,
    under: 3.03,
    openings: [{ x: 1.77, w: 1.72, low: 0.74, top: 2.37 }],
    detail(w) {
      sashes(k, 0.91, 2.63, 0.74, 2.37)
      soldiers(k, 0.89, 2.65, 2.372, 2.6, upright)
      soldiers(k, 0.27, 0.905, 3.03, 3.25, upright)
      soldiers(k, 2.635, w - 0.02, 3.03, 3.25, upright)
      const roof = (x: number) => Math.min(...front.map((plane) => heightAt(plane, [0, l - x])))
      for (const [a, b] of [
        [0, 0.91],
        [2.63, w],
      ])
        piece(
          k,
          [
            [a, 3.03],
            [b, 3.03],
            [b, roof(b)],
            [a, roof(a)],
          ],
          0,
          brick
        )
      slot(k, w, roof)
    },
  })
  verge(bed, [face, l], [face, r], front, 0.12, 0.24)
  // South part, half hidden behind the bay.
  wall(bed, [0, r], [0, south], {
    brick,
    under: front,
    phase: 3.4,
    openings: [
      { x: 0.9, w: 0.56, low: 3.69, top: 4.78 },
      { x: 0.9, w: 0.56, low: 1.04, top: 2.38 },
    ],
    detail(w) {
      casement(k, 0.9, 3.69, 0.56, 0.4, -0.09, 1, 'plain', white, 1)
      casement(k, 0.9, 4.05, 0.56, 0.73, -0.09, 1, 'plain', white, 1)
      casement(k, 0.9, 1.04, 0.56, 1.34, -0.09, 1, 'plain', white, 4)
      for (const y of [3.67, 1.02]) bar(k, 0.9, y, 0.01, 0.64, 0.05, 0.18)
      soldiers(k, 0.02, w - 0.02, 2.39, 2.615, upright)
    },
  })
  verge(bed, [0, r], [0, south], [front[1]])
  bar(k, -0.055, heightAt(front[1], [0, south - 0.1]) - 0.2, -south + out / 2, 0.13, 0.23, out)
}

// Wheeled bins stand in the recess on most days.
function bins({ k }: Bed) {
  for (const [v, body, lid] of [
    [-1.02, '#3c4867', '#36415c'],
    [-1.66, '#56705a', '#4c6551'],
  ] as const)
    k.at(-0.5, 0, -v, -Math.PI / 2 + v * 0.05, () => {
      k.cyl(0, 0.53, 0, 0.41, 0.34, 0.94, body, 4, 0, Math.PI / 4)
      k.box(0, 1.03, 0.02, 0.58, 0.07, 0.68, lid)
      k.box(0, 0.98, -0.34, 0.5, 0.05, 0.06, lid)
      for (const s of [-1, 1]) k.cyl(s * 0.24, 0.11, -0.26, 0.1, 0.1, 0.05, '#1d1e20', 10, 0, 0, Math.PI / 2)
    })
}

/** Name board across the corner of the bay, facing traffic from Mill Road. */
function board(bed: Bed) {
  facing(bed, [-0.02, -1.68], [-0.83, -2.42], (w) => {
    const { k } = bed
    const m = w / 2,
      [y0, y1] = [2.45, 3.67]
    bar(k, m, (y0 + y1) / 2, 0.06, w, y1 - y0, 0.035, navy)
    const style = { font: 'Arial,sans-serif', weight: 400, height: 0.78, border: false, pixelsPerMetre: 420 }
    // The whole face uses the sign finish, so the lines of text leave no patch.
    k.sign(m, (y0 + y1) / 2, 0.0795, w, y1 - y0, '', navy, navy, 0, { ...style, pixelsPerMetre: 100 })
    k.sign(m, 3.08, 0.082, 0.76, 0.15, 'Seventh-day', navy, '#f1f3f5', 0, style)
    k.sign(m, 2.92, 0.082, 0.92, 0.15, 'Adventist Church', navy, '#f1f3f5', 0, style)
  })
}

function longSide(bed: Bed) {
  const { k } = bed
  const x = (u: number) => wingFace - u
  const windows = [6.8, 9.62, 12.44, 15.1]
  const wide = 1.2,
    bottom = 0.54,
    top = 2.32
  wall(bed, [wingFace, north], [0, north], {
    brick,
    under: hall,
    phase: 1.3,
    openings: [
      ...windows.map((u) => ({ x: x(u), w: wide, low: bottom, top })),
      { x: x(3.45), w: 1.02, low: 0.2, top: 2.32 },
    ],
    detail(w) {
      windows.forEach((u, i) => hallWindow(k, x(u), bottom, wide, top, i))
      // Plain white door on a raised threshold.
      const d = x(3.45)
      bar(k, d, 1.26, -0.05, 1.02, 2.12, 0.08)
      bar(k, d, 1.24, -0.008, 0.88, 2.02, 0.03, '#dcddd8')
      bar(k, d - 0.36, 1.2, 0.03, 0.05, 0.16, 0.05, 'metal:#9a9a96')
      bar(k, d - 0.72, 1.62, 0.01, 0.17, 0.22, 0.014, '#c6452f')
      // Notice board. The times of services change, so keep it blank.
      bar(k, x(1.45), 1.74, 0.025, 1.05, 0.86, 0.04, '#4a5372')
      pipe(k, w - 0.07, 4.05, 0.02, 0.09)
      bar(k, w - 0.07, 2.47, 0.09, 0.17, 0.2, 0.17)
      for (const u of [0.34, 2.72, 5.2, 8.21, 11.03, 13.85]) {
        const p = x(u)
        // Post on the wall, tie and strut under the canopy.
        bar(k, p, 2.3, 0.05, 0.1, 1.95, 0.1, timber)
        bar(k, p, 2.58, 0.62, 0.075, 0.12, 1.2, timber)
        k.box(p, 2.03, 0.55, 0.075, 1.33, 0.12, timber, 0.86)
      }
      // Beam along the outer edge.
      bar(k, w / 2 - 0.3, 2.56, -north + 0.47, w - 0.8, 0.13, 0.08, timber)
    },
  })
  // Raised entry with a painted edge, ramped down towards the back.
  const slab = 'asphalt:#8d8a86',
    kerb = '#8f8b84',
    yellow = '#b39a58'
  for (const [a, b, s, e] of [
    [2.45, 5, 0.18, 0.18],
    [5, 8.9, 0.18, 0.01],
  ]) {
    k.tri([a, s, 0.02], [b, e, 0.02], [b, e, -north], slab)
    k.tri([a, s, 0.02], [b, e, -north], [a, s, -north], slab)
    facing(bed, [b, -0.02], [a, -0.02], (w) => {
      k.tri([0, -0.1, 0], [w, -0.1, 0], [w, s, 0], kerb)
      k.tri([0, -0.1, 0], [w, s, 0], [0, e, 0], kerb)
      rake(k, [0, e + 0.004], [w, s + 0.004], 0.07, -0.09, 0.008, yellow)
    })
    k.tri([a, s + 0.006, 0.02], [b, e + 0.006, 0.02], [b, e + 0.006, 0.1], yellow)
    k.tri([a, s + 0.006, 0.02], [b, e + 0.006, 0.1], [a, s + 0.006, 0.1], yellow)
  }
  facing(bed, [2.45, 0], [2.45, north], (w) => sheet(k, 0, w, -0.1, 0.18, 0, kerb))
  // Black railing with spear heads between the canopy and the street corner.
  facing(bed, [2.1, -0.02], [0.35, -0.02], (w) => {
    for (const y of [0.16, 0.98]) bar(k, w / 2, y, 0, w, 0.04, 0.03, iron)
    for (let i = 0; i <= 15; i++) {
      const at = 0.05 + ((w - 0.2) * i) / 15
      bar(k, at, 0.6, 0, 0.018, 1.08, 0.018, iron)
      k.cyl(at, 1.17, 0, 0, 0.022, 0.08, iron, 4)
    }
    for (const at of [0, w - 0.06]) bar(k, at, 0.56, 0, 0.09, 1.2, 0.09, iron)
  })
}

/** Slate canopy along the hall, and the wing roof coming down to meet it. */
function canopyRoof(bed: Bed) {
  const { k } = bed
  const start = 0.03
  const valley = wingCrown - (4.15 - heightAt(canopy, [0, north])) / low
  const along: Vec2[] = [
    [start, north],
    [valley, north],
    [porch, canopyEnd],
    [start, canopyEnd],
  ]
  slope(bed, along, canopy, slates)
  soffit(bed, along, canopy, 0.09, '#3f3026')
  // Lead along the wall.
  facing(bed, [valley, north], [start, north], (w) => {
    bar(k, w / 2, heightAt(canopy, [0, north]) + 0.05, 0.02, w, 0.13, 0.03, '#63666a')
  })
  gutter(bed, [porch - 0.06, canopyEnd], [start - 0.12, canopyEnd], heightAt(canopy, [0, canopyEnd]))
  // Boarded end towards the street, with a gutter pipe back to the corner.
  facing(bed, [start, canopyEnd], [start, north], (w) => {
    const [a, b] = [heightAt(canopy, [0, canopyEnd]), heightAt(canopy, [0, north])]
    k.tri([0, a - 0.14, 0], [w, a - 0.14, 0], [w, b, 0], boarding)
    k.tri([0, a - 0.14, 0], [w, b, 0], [0, a, 0], boarding)
    for (let i = 1; i < 11; i++) {
      const x = (w * i) / 11
      sheet(k, x - 0.005, x + 0.005, a - 0.14, a + ((b - a) * i) / 11 - 0.1, 0.004, '#33261c')
    }
    rake(k, [-0.02, a - 0.03], [w, b - 0.03], 0.19, 0, 0.09, white)
    rake(k, [-0.02, a + 0.006], [w, b + 0.006], 0.04, 0.06, 0.115, edge)
    k.rod(-0.02, a - 0.16, 0.06, w + 0.06, a - 0.22, 0.06, 0.045, white, 7)
  })
}

function rearWing(bed: Bed) {
  const { k } = bed
  const y = (v: number) => wingEnd - v
  const [x, z] = toWorld(bed.frame, [wingFace - 0.5, 1.28])
  const sill = k.scope === 'building' ? 0.1 : Math.max(-0.2, walkHeight(x, z) - bed.level) + 0.09
  // Only the window next to the entrance is on record. The others repeat it.
  const windows = [4, 7.2, 10.4]
  const door = { x: y(1.28), w: 1.72, low: sill, top: sill + 2.02 }
  wall(bed, [wingFace, wingEnd], [wingFace, north], {
    brick,
    under: 2.95,
    phase: 0.6,
    openings: [...windows.map((v) => ({ x: y(v), w: 1.16, low: 0.53, top: 2.13 })), door],
    detail() {
      windows.forEach((v, i) => hallWindow(k, y(v), 0.53, 1.16, 2.13, i + 5))
      const { x, w, low, top } = door
      const h = top - low
      bar(k, x, low + h / 2, -0.07, w, h, 0.05)
      for (const s of [-1, 1]) {
        const c = x + s * w * 0.245
        bar(k, c, low + h / 2, -0.03, w * 0.46, h - 0.08, 0.05, '#f1f2ef')
        // Dark glass with a round head over a moulded panel.
        const g = low + 1.3
        sheet(k, c - 0.17, c + 0.17, low + 0.72, g + 0.25, -0.002, 'glass:#2d3336')
        k.cyl(c, g + 0.25, -0.004, 0.17, 0.17, 0.006, 'glass:#2d3336', 16, Math.PI / 2)
        sheet(k, c - 0.2, c + 0.2, low + 0.14, low + 0.55, -0.002, '#d3d5d1')
        sheet(k, c - 0.17, c + 0.17, low + 0.17, low + 0.52, 0.001, '#f1f2ef')
        bar(k, x + s * 0.07, low + 0.98, 0.02, 0.03, 0.17, 0.05, 'metal:#a8a69c')
      }
      // Step up to the doors.
      bar(k, x, low - 0.16, 0.02, w + 0.2, 0.32, 0.12, '#a5a097')
      pipe(k, y(2.42), 2.78, -0.3)
      bar(k, y(2.34), 2.2, 0.06, 0.1, 1.05, 0.1, timber)
      k.box(y(2.34), 2.14, 0.38, 0.075, 0.95, 0.1, timber, 0.86)
    },
  })
  const [west, east] = wing
  const side = wingFace - 0.17,
    far = back + 0.2
  const valley = wingCrown - (4.15 - heightAt(canopy, [0, north])) / low
  const over: Vec2[] = [
    [porch, canopyEnd],
    [valley, north],
    [wingCrown, north],
    [wingCrown, porchSide],
    [porch, porchSide],
  ]
  const end = wingEnd + 0.12
  slope(bed, over, west, slates)
  const cover: Vec2[] = [
    [porch, north],
    [wingFace, north],
    [wingFace, porchSide],
    [porch, porchSide],
  ]
  soffit(bed, cover, west, 0.09, '#3f3026')
  slope(
    bed,
    [
      [side, porchSide],
      [wingCrown, porchSide],
      [wingCrown, end],
      [side, end],
    ],
    west,
    slates
  )
  slope(
    bed,
    [
      [wingCrown, north],
      [far, north],
      [far, end],
      [wingCrown, end],
    ],
    east,
    slates
  )
  gutter(bed, [side, end], [side, porchSide], heightAt(west, [side, 0]))
  gutter(bed, [porch, porchSide], [porch, canopyEnd + 0.06], heightAt(west, [porch, 0]))
  gutter(bed, [far, north], [far, end], heightAt(east, [far, 0]))
  // Cheek where the porch roof ends.
  facing(bed, [wingFace, porchSide], [porch, porchSide], (w) => {
    const [a, b] = [heightAt(west, [wingFace, 0]), heightAt(west, [porch, 0])]
    rake(k, [0, a - 0.03], [w, b - 0.03], 0.17, -0.03, 0.03, white)
  })
  wall(bed, [back, wingEnd], [wingFace, wingEnd], { brick, under: wing, phase: 2.2 })
  verge(bed, [back, wingEnd], [wingFace, wingEnd], [east, west])
  // The wall of the hall goes on above the wing.
  wall(bed, [back, north], [wingFace, north], { brick, under: hall, foot: 2.7, phase: 5 })
  // The back is not on record. Give it the windows of the front.
  const rear = [2.4, 5.7, 9, 12.1]
  wall(bed, [back, north], [back, wingEnd], {
    brick,
    under: 2.95,
    phase: 1.1,
    openings: rear.map((x) => ({ x, w: 1.16, low: 0.53, top: 2.13 })),
    detail: () => rear.forEach((x, i) => hallWindow(k, x, 0.53, 1.16, 2.13, i + 2)),
  })
  facing(bed, [wingCrown, north], [wingCrown, end], (w) => k.rod(0, 4.155, 0, w, 4.155, 0, 0.06, '#5b5a59', 6))
}

function mainRoof(bed: Bed) {
  const { k } = bed
  const rect = (u0: number, u1: number, v0: number, v1: number): Vec2[] => [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
  const [n, s] = [north + out, south - out]
  const face = -1,
    recess = -0.12
  slope(bed, rect(face, recess, crown, -2.3), front[0], slates)
  slope(bed, rect(recess, step + 0.12, crown, n), front[0], slates)
  slope(bed, rect(face, recess, -6.25, crown), front[1], slates)
  slope(bed, rect(recess, step + 0.12, s, crown), front[1], slates)
  slope(bed, rect(step, back + 0.12, crown, n), hall[0], slates)
  slope(bed, rect(step, back + 0.12, s, crown), hall[1], slates)
  k.rod(face, ridge + 0.01, -crown, step + 0.12, ridge + 0.01, -crown, 0.07, '#5b5a59', 6)
  const lower = heightAt(hall[0], [0, crown])
  k.rod(step, lower + 0.01, -crown, back + 0.12, lower + 0.01, -crown, 0.07, '#5b5a59', 6)
  // The front stands above the hall. Close the step in brick.
  facing(bed, [step, south], [step, north], (w) => {
    const at = (planes: Plane[], x: number): Vec2 => [
      x,
      Math.min(...planes.map((p) => heightAt(p, [0, south + x]))),
    ]
    const m = crown - south
    piece(k, [at(hall, 0), at(hall, m), at(front, m), at(front, 0)], 0, brick)
    piece(k, [at(hall, m), at(hall, w), at(front, w), at(front, m)], 0, brick)
  })
  verge(bed, [step, south], [step, north], [front[1], front[0]], 0.1, 0.16)
  gutter(bed, [wingFace, n], [recess, n], eave)
  gutter(bed, [back + 0.12, n], [wingFace, n], eave)
  gutter(bed, [recess, s], [back + 0.12, s], heightAt(front[1], [0, s]))
  const under = (u0: number, u1: number, v0: number, v1: number, plane: Plane) =>
    soffit(bed, rect(u0, u1, v0, v1), plane, 0.15, white)
  under(recess, back, north, n, hall[0])
  under(recess, back, s, south, front[1])
  // Long blind walls behind the garden of the next house and at the back.
  wall(bed, [0, south], [back, south], { brick, under: hall, phase: 4 })
  wall(bed, [back, south], [back, north], { brick, under: hall, phase: 2 })
  verge(bed, [back, south], [back, north], [hall[1], hall[0]])
}

/** Tarmac up to the pavement and round the car park, with the painted bay. */
function yard(k: Kit) {
  const at = (p: Vec2) => toWorld(frame, p)
  const tar = 'asphalt:#93908c'
  const lay = (ring: Vec2[]) => k.convexGround(ring.map(at), -0.014, tar)
  const rays = kerbRays(
    (
      [
        [0, 4.95],
        [0, canopyEnd],
        [0, south],
      ] as Vec2[]
    ).map(at),
    ['w4196808']
  )
  for (let i = 1; i < rays.length; i++) {
    const [a, b] = [rays[i - 1], rays[i]]
    const far = ({ from, out, depth }: typeof a): Vec2 => [from[0] + out[0] * depth, from[1] + out[1] * depth]
    if (a.depth && b.depth && a.from !== b.from) k.convexGround([far(a), far(b), b.from, a.from], -0.014, tar)
  }
  lay([
    [0, north],
    [wingFace, north],
    [wingFace, 4.95],
    [0, 4.95],
  ])
  lay([
    [13, 4.95],
    [wingFace, 4.95],
    [wingFace, wingEnd],
    [13, wingEnd],
  ])
  const yellow = 'marking:#c3a04a'
  const line = (a: Vec2, b: Vec2, w = 0.08) => {
    const [x, z] = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
    const [p, q] = [at(a), at(b)]
    k.box(
      x,
      0.004,
      z,
      Math.hypot(q[0] - p[0], q[1] - p[1]),
      0.004,
      w,
      yellow,
      0,
      Math.atan2(p[1] - q[1], q[0] - p[0])
    )
  }
  // Hatched strip beside the accessible bay, and the edge of the walkway.
  const [l, r, near, off] = [4.3, 8.45, 2.6, 3.85]
  line([l, near], [r, near])
  line([l, off], [12.9, off])
  line([l, near], [l, 4.9])
  for (let i = 0; i < 5; i++) line([l + (i * (r - l)) / 4, near], [l + (i * (r - l)) / 4, off])
  line([9.4, 0.72], [13.1, 0.78], 0.1)
  line([13.1, 0.78], [15.1, 2.05], 0.1)
}

const model: BuildingDetail = {
  id: 'w372216785',
  name: 'Seventh-day Adventist Church, Hobart Road',
  aliases: ['Adventist Church', 'Seventh-day Adventist Church'],
  view: [2381.6, 884.7, 2388.6, 895.2, 3.6],
  eaves: eave,
  mass(k, site) {
    onPlan(k, site, frame, eave - 0.1, (bed) => {
      street(bed)
      board(bed)
      if (k.scope !== 'building') bins(bed)
      longSide(bed)
      canopyRoof(bed)
      rearWing(bed)
      mainRoof(bed)
    })
    if (k.scope !== 'building') terrain(k, () => yard(k))
    return true
  },
}
export default model
