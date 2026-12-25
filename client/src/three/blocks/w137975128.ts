import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import { bicycle } from '../furniture'
import { terrain, type Kit } from '../kit'
import {
  along,
  block,
  boxSash,
  course,
  downpipe,
  edge,
  iron,
  inward,
  lead,
  lower,
  pitch,
  plinth,
  ridge,
  sheet,
  up,
  weathered,
  white,
  windowWall,
  type Hole,
  type Light,
  type Point,
} from '../regional/magdaleneCourt'
import { groundOver, shrub } from '../regional/magdaleneGrounds'
import { prioritySign } from '../regional/magdaleneKerb'
import { cabinet, driveGate as gate, forecourtDeep, forecourtWall } from '../regional/magdalenePlan'
import { length, nearest, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Benson Hall by Harry Redfern, 1911–12, with the older ranges of the Old
// Lodge behind the forecourt wall. The street front, the forecourt and the
// drive are placed from photographs. The sides to the private garden are
// plain and estimated.
// https://www.geograph.org.uk/photo/6674854
// https://www.geograph.org.uk/photo/5562654
// https://www.geograph.org.uk/photo/4385096
// https://www.geograph.org.uk/photo/5027378
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// https://gedmartin.net/martinalia-mainmenu-3/341-magdalene-cambridge-lutyens-building
const buff = 'stock:#dccfb9',
  mixed = 'stock:#c6b5a4',
  brown = 'stock:#bdb2a4',
  honey = 'portland:#d2bf9f',
  tile = 'slate:#d3ab92',
  stoneTile = 'slate:#c3bcae',
  mossy = 'slate:#c2b8a2'
const sides = [-1, 1]
// Heights from the ground floor of this building.
const front = 6.1,
  frontRidge = 8.55,
  lodge = 4.2,
  lodgeRidge = 7.95,
  wing = 5.3,
  wingRidge = 7.95,
  cottageRidge = 8.9

type Paint = (w: number, base: number, step: (x: number) => number) => void
// The shared helper counts from the First Court datum. Count from here instead.
function face(k: Kit, site: Feature, a: Vec2, b: Vec2, paint: Paint) {
  const shift = lower(site)
  edge(k, site, a, b, (w, base, step) =>
    k.at(0, -shift, 0, 0, () => paint(w, base + shift, (x) => step(x) + shift))
  )
}
const flat = (w: number, y: number): Vec2[] => [
  [0, y],
  [w, y],
]

// White timber cornice with carved blocks beneath the wide top moulding.
function modillions(k: Kit, from: number, to: number, y: number, size = 1) {
  const x = (from + to) / 2,
    w = to - from,
    s = size
  k.box(x, y - 0.46 * s, 0.02, w, 0.1 * s, 0.12, white)
  k.box(x, y - 0.36 * s, 0.04, w, 0.1 * s, 0.18, white)
  const n = Math.round(w / (0.34 * s))
  for (let i = 0; i < n; i++)
    k.box(from + (w * (i + 0.5)) / n, y - 0.27 * s, 0.13 * s, 0.13 * s, 0.1 * s, 0.24 * s, white)
  k.box(x, y - 0.18 * s, 0.13 * s, w + 0.04, 0.09 * s, 0.4 * s, white)
  k.box(x, y - 0.09 * s, 0.16 * s, w + 0.1, 0.1 * s, 0.46 * s, white)
  k.box(x, y - 0.02, 0.17 * s, w + 0.14, 0.05, 0.5 * s, lead)
}

const cross = (x: number, sill: number, h: number, upper = true): Light => ({
  x,
  sill,
  w: 1.02,
  h,
  lights: 2,
  jamb: 0.13,
  splay: 0.12,
  plain: true,
  bare: true,
  transoms: [h * (upper ? 0.56 : 0.6)],
  tone: honey,
})

// A chimney with blind arches between corbelled bands.
function arcaded(k: Kit, x: number, z: number, foot: number, top: number) {
  const w = 1.42,
    d = 1.02
  k.at(x, 0, z, 0, () => {
    block(k, -w / 2 - 0.12, w / 2 + 0.12, -d / 2 - 0.1, d / 2 + 0.1, foot, top - 2.75, buff)
    k.box(0, top - 2.72, 0, w + 0.32, 0.08, d + 0.28, weathered)
    // Solid core, with piers and arches built out in front of it.
    block(k, -w / 2 + 0.12, w / 2 - 0.12, -d / 2 + 0.12, d / 2 - 0.12, top - 2.75, top - 0.95, 'stock:#9d8d78')
    for (const [turn, l, out] of [
      [0, w, d / 2],
      [Math.PI / 2, d, w / 2],
      [Math.PI, w, d / 2],
      [-Math.PI / 2, d, w / 2],
    ])
      k.at(0, 0, 0, turn, () => {
        const z = out,
          pier = 0.27,
          spring = top - 1.62,
          high = top - 0.98
        const r = l / 2 - pier
        for (const s of sides) {
          const x = s * (l / 2 - pier / 2)
          sheet(
            k,
            [x - pier / 2, top - 2.7, z],
            [x + pier / 2, top - 2.7, z],
            [x + pier / 2, high, z],
            [x - pier / 2, high, z],
            buff
          )
          k.box(x, spring, z + 0.01, pier + 0.04, 0.08, 0.08, 'stock:#cdbfa0')
        }
        const n = 8
        const at = (i: number): Point => {
          const a = (Math.PI * i) / n
          return [-r * Math.cos(a), spring + Math.min(r, 0.52) * Math.sin(a), z]
        }
        for (let i = 0; i < n; i++) {
          const a = at(i),
            b = at(i + 1)
          sheet(k, a, b, [b[0], high, z], [a[0], high, z], buff)
          sheet(k, a, [a[0], a[1], z - 0.14], [b[0], b[1], z - 0.14], b, 'stock:#a89a84')
        }
        for (const s of sides) {
          const p: Point[] = [
            [s * r, top - 2.7, z],
            [s * r, top - 2.7, z - 0.14],
            [s * r, spring, z - 0.14],
            [s * r, spring, z],
          ]
          const uv: Vec2[] = [
            [0, 0],
            [0.14, 0],
            [0.14, 1.1],
            [0, 1.1],
          ]
          if (s < 0) sheet(k, p[0], p[3], p[2], p[1], buff, [uv[0], uv[3], uv[2], uv[1]])
          else sheet(k, p[0], p[1], p[2], p[3], buff, uv)
        }
      })
    for (const [y, h, out] of [
      [0.92, 0.09, 0.05],
      [0.8, 0.14, 0.02],
      [0.68, 0.09, 0.07],
      [0.57, 0.13, 0.11],
      [0.42, 0.17, 0.16],
      [0.29, 0.09, 0.1],
      [0.16, 0.18, 0.04],
      [0.05, 0.08, 0.1],
    ])
      k.box(0, top - y, 0, w + 2 * out, h, d + 2 * out, y > 0.4 && y < 0.6 ? 'stock:#d8c8a2' : 'stock:#c0ad92')
    k.box(0, top + 0.01, 0, w - 0.5, 0.03, d - 0.4, '#2d2622')
  })
}

function streetFront(k: Kit, w: number, base: number, step: (x: number) => number) {
  const door = 1.45,
    pairs = [4.6, 6.6, 11.3, 13.7]
  const low = pairs.map((x): Light => ({ ...cross(x, 1.45, 1.35, false), ground: '#a18c74', splay: 0.09 }))
  windowWall(
    k,
    w,
    base,
    flat(w, front - 0.35),
    buff,
    [...[1.6, ...pairs].map((x) => cross(x, 3.55, 1.72)), ...low],
    [{ x: door, w: 1.12, low: base, high: step(door) + 2.35 }]
  )
  // The lower lights are bricked up behind upright iron bars.
  for (const x of pairs) {
    for (const u of [-0.4, -0.24, -0.08, 0.08, 0.24, 0.4]) k.box(x + u, 2.125, -0.03, 0.022, 1.36, 0.022, iron)
    for (const y of [1.7, 2.1, 2.5]) k.box(x, y, -0.03, 1.04, 0.02, 0.03, iron)
  }
  const gap: [number, number][] = [[door - 0.76, door + 0.76]]
  plinth(k, w, base, 0.84, buff, gap, honey)
  course(k, w, 0.8, 0.1, 0.13, honey, gap)
  modillions(k, -0.36, w + 0.36, front)

  // Panelled white door in a flat stone surround under a moulded hood.
  k.at(door, step(door), 0, 0, () => {
    k.box(0, 1.17, -0.17, 1.1, 2.36, 0.05, white)
    for (const u of [-0.27, 0.27])
      for (const [y, h] of [
        [0.4, 0.5],
        [1.1, 0.72],
        [1.93, 0.66],
      ]) {
        k.box(u, y, -0.15, 0.4, h, 0.03, '#d5d1c6')
        k.box(u, y, -0.137, 0.3, h - 0.1, 0.03, white)
      }
    k.ball(0.45, 1.05, -0.11, 0.035, 0.035, 0.035, '#b99a52')
    for (const s of sides) {
      k.box(s * 0.68, 1.24, -0.03, 0.25, 2.62, 0.24, honey)
      k.box(s * 0.68, 0.12, 0, 0.3, 0.26, 0.26, honey)
      k.box(s * 0.56, 1.18, 0.06, 0.05, 2.36, 0.06, 'portland:#c2ad8b')
      k.box(s * 0.7, 2.86, 0.12, 0.17, 0.24, 0.2, honey)
    }
    k.box(0, 2.56, -0.02, 1.6, 0.42, 0.24, honey)
    k.box(0, 2.42, 0.06, 1.17, 0.05, 0.06, 'portland:#c2ad8b')
    k.box(0, 2.82, 0.08, 1.7, 0.1, 0.34, honey)
    k.box(0, 2.99, 0.17, 1.94, 0.08, 0.52, honey)
    k.box(0, 3.06, 0.2, 2.04, 0.07, 0.6, weathered)
    k.box(0, -0.02, -0.02, 1.36, 0.1, 0.5, 'portland:#b9ad9a')
  })

  // The shallow breast of the hall fireplace with an empty niche.
  const breast = 9
  block(k, breast - 1, breast + 1, -0.1, 0.17, base, 5.1, buff)
  sheet(
    k,
    [breast - 1, 5.1, 0.17],
    [breast + 1, 5.1, 0.17],
    [breast + 1, 5.34, 0.005],
    [breast - 1, 5.34, 0.005],
    'portland:#a3947c'
  )
  k.box(breast, (base + 0.84) / 2, 0.1, 2.16, 0.84 - base, 0.26, buff)
  k.box(breast, 0.87, 0.12, 2.24, 0.1, 0.32, honey)
  k.box(breast, 4.55, 0.18, 0.4, 0.5, 0.05, honey)
  k.box(breast, 4.52, 0.208, 0.24, 0.32, 0.012, '#6d5f4b')
  downpipe(k, 3.2, 0.3, front - 0.35, white)
  arcaded(k, breast, -0.86, front - 0.6, 10)
}

// The white timber window over the forecourt has an arched middle light
// between two narrow ones, with slim columns and a flat entablature.
function serlian(k: Kit, x: number, sill: number) {
  const r = 0.36,
    spring = 1.36,
    n = 10
  k.at(x, sill, 0, 0, () => {
    k.box(0, -0.07, 0.06, 2.3, 0.12, 0.3, white)
    k.box(0, 0.72, -0.13, 2.02, 1.5, 0.03, 'glass:#3a4754')
    k.cyl(0, spring, -0.13, r + 0.03, r + 0.03, 0.03, 'glass:#3a4754', 20, Math.PI / 2)
    for (const u of [-1.02, -0.45, 0.45, 1.02]) {
      k.cyl(u, 0.66, 0.0, 0.075, 0.09, 1.2, white, 10)
      k.box(u, 0.04, 0, 0.23, 0.1, 0.23, white)
      k.box(u, 1.28, 0, 0.22, 0.08, 0.22, white)
    }
    for (const s of sides) {
      k.box(s * 0.735, 1.4, -0.02, 0.84, 0.16, 0.26, white)
      k.box(s * 0.735, 1.51, 0.02, 0.92, 0.07, 0.34, white)
      k.box(s * 0.735, 0.66, -0.1, 0.03, 1.3, 0.05, white)
      for (const y of [0.35, 0.7, 1.05]) k.box(s * 0.735, y, -0.1, 0.46, 0.025, 0.05, white)
    }
    for (let i = 0; i < n; i++) {
      const at = (j: number, g: number, z: number): Point => {
        const a = (Math.PI * j) / n
        return [-(r + g) * Math.cos(a), spring + (r + g) * Math.sin(a), z]
      }
      sheet(k, at(i, 0.18, 0.12), at(i, 0, 0.12), at(i + 1, 0, 0.12), at(i + 1, 0.18, 0.12), white)
      sheet(k, at(i, 0, 0.12), at(i, 0, -0.12), at(i + 1, 0, -0.12), at(i + 1, 0, 0.12), white)
      sheet(k, at(i, 0.18, 0), at(i, 0.18, 0.12), at(i + 1, 0.18, 0.12), at(i + 1, 0.18, 0), white)
    }
    k.box(0, spring + r + 0.1, 0.08, 0.15, 0.3, 0.16, white)
    for (const y of [0.35, 0.7, 1.05, 1.36]) k.box(0, y, -0.1, 0.72, 0.025, 0.05, white)
    for (const u of [-0.12, 0.12]) k.box(u, 0.84, -0.1, 0.022, 1.66, 0.05, white)
  })
}

const casement = (x: number, sill: number, w: number, h: number): Hole => ({ x, w, low: sill, high: sill + h })
function glaze(k: Kit, set: Hole[], columns = 3) {
  for (const o of set) {
    boxSash(k, o.x, o.low, o.w, o.high - o.low, Math.max(2, Math.round((o.w / 1.2) * columns)), 2)
    k.box(o.x, o.low - 0.03, -0.02, o.w + 0.08, 0.07, 0.24, white)
  }
}

function flatHead(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  columns: number
) {
  k.at(x, y, z, 0, () => {
    k.box(0, h / 2, -depth / 2 - 0.03, w - 0.06, h, depth, 'metal:#6e6d69')
    boxSash(k, 0, 0.06, w - 0.1, h - 0.1, columns, 2, 0.02)
    for (const s of sides) k.box(s * (w / 2 - 0.03), h / 2, 0.02, 0.1, h, 0.14, white)
    k.box(0, 0.02, 0.05, w + 0.08, 0.07, 0.2, white)
    k.box(0, h + 0.04, 0.12 - depth / 2, w + 0.26, 0.09, depth + 0.2, white)
    k.box(0, h + 0.095, 0.1 - depth / 2, w + 0.2, 0.025, depth + 0.16, lead)
  })
}

const hipAt = 17.9
// The Old Lodge behind the forecourt wall. One end rises to a cornice.
function lodgeFront(k: Kit, w: number, base: number) {
  const low = [
    casement(8.75, 2.95, 1.05, 1.06),
    casement(16.4, 3.0, 0.9, 0.96),
    casement(2.7, 1, 1.1, 1.3),
    casement(5.6, 1, 1.1, 1.3),
  ]
  const wide = casement(12.8, 3.05, 1.42, 1.4)
  windowWall(
    k,
    hipAt,
    base,
    [
      [0, lodge],
      [11.9, lodge],
      [12, 4.62],
      [13.6, 4.62],
      [13.7, lodge],
      [hipAt, lodge],
    ],
    buff,
    [],
    [...low, wide]
  )
  glaze(k, [...low, wide], 4)
  // A long flat hood shelters the window that breaks the eaves.
  k.box(12.8, 4.6, 0.02, 3, 0.09, 0.62, white)
  k.box(12.8, 4.66, 0, 2.94, 0.03, 0.6, lead)
  k.tri([11.5, 4.67, 0.24], [14.1, 4.67, 0.24], [12.8, 5.65, -1.7], stoneTile)
  k.tri([11.5, 4.67, 0.24], [12.8, 5.65, -1.7], [11.5, 4.67, -0.7], stoneTile)
  k.tri([14.1, 4.67, 0.24], [14.1, 4.67, -0.7], [12.8, 5.65, -1.7], stoneTile)
  k.rod(0, lodge - 0.04, 0.2, 11.3, lodge - 0.04, 0.2, 0.05, '#d9d5c9', 6)
  k.rod(14.3, lodge - 0.04, 0.2, hipAt + 0.2, lodge - 0.04, 0.2, 0.05, '#d9d5c9', 6)
  for (const x of [7.4, 9.7]) k.cyl(x, 2.1, 0.09, 0.045, 0.045, 4, white, 8)
  flatHead(k, 5, lodge + 0.62, -0.72, 2, 1.32, 1.35, 5)

  const rest = w - hipAt
  k.at(hipAt, 0, 0, 0, () => {
    windowWall(
      k,
      rest,
      base,
      flat(rest, 5),
      buff,
      [1.15, 3.3].map(
        (x): Light => ({
          x,
          sill: 3.35,
          w: 0.92,
          h: 1.12,
          lights: 2,
          plain: true,
          bare: true,
          jamb: 0.13,
          splay: 0.1,
          tone: honey,
        })
      )
    )
    modillions(k, 0, rest, 5.3, 0.7)
  })
}

// The house on the drive. The far part is an older cottage.
function driveSide(k: Kit, w: number, base: number, step: (x: number) => number) {
  const split = 7,
    corner = 15.1
  const up = [
    casement(1.6, 3.5, 0.9, 1.1),
    casement(4.5, 3.4, 0.8, 1.35),
    casement(6.4, 3.9, 0.45, 0.9),
    casement(9.6, 3.75, 1.3, 1.05),
    casement(17.2, 4.05, 1.55, 1.2),
  ]
  const down = [
    casement(1.6, 0.95, 0.9, 1.15),
    casement(5.3, 0.95, 0.9, 1.15),
    casement(13.9, 0.95, 1.3, 1.65),
    casement(17.2, 1.0, 1.3, 1.5),
  ]
  const door = 3.4,
    bay = 9.1
  windowWall(
    k,
    w,
    base,
    [
      [0, wing + 0.1],
      [split, wing + 0.1],
      [split + 0.01, wing],
      [corner, wing],
      [corner + 0.01, front - 0.35],
      [w, front - 0.35],
    ],
    brown,
    [],
    [
      ...up,
      ...down,
      { x: door, w: 0.92, low: base, high: step(door) + 2.05 },
      { x: bay, w: 1.9, low: 0.7, high: 2.55 },
    ]
  )
  glaze(k, [...up, ...down])
  k.box(door, step(door) + 1.02, -0.1, 0.9, 2.06, 0.06, white)
  for (const s of sides) k.box(door + s * 0.24, step(door) + 1.1, -0.06, 0.3, 1.5, 0.03, '#d5d1c6')
  // A canted white bay stands on a bracketed sill.
  k.at(bay, 0, 0, 0, () => {
    const plan: Vec2[] = [
      [-1.15, 0],
      [-0.72, 0.52],
      [0.72, 0.52],
      [1.15, 0],
    ]
    for (let i = 1; i < 4; i++) {
      const a = plan[i - 1],
        b = plan[i],
        l = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(l / 2, 0.62, -0.03, l + 0.06, 0.16, 0.12, white)
        k.box(l / 2, 0.45, -0.1, l - 0.06, 0.22, 0.1, white)
        boxSash(k, l / 2, 0.7, l - 0.04, 1.75, i === 2 ? 5 : 2, 2, -0.03)
        k.box(l / 2, 2.53, 0, l + 0.1, 0.16, 0.16, white)
        k.box(l / 2, 2.64, 0.03, l + 0.2, 0.06, 0.26, lead)
      })
    }
    const top = plan.map((p) => [p[0], 2.67, p[1]] as Point)
    for (const [y, tint] of [
      [2.67, lead],
      [0.34, white],
    ] as const) {
      const q = top.map((p): Point => [p[0], y, p[2]])
      if (y > 1) sheet(k, q[0], q[1], q[2], q[3], tint)
      else sheet(k, q[3], q[2], q[1], q[0], tint)
    }
  })
  // Tie plates on either side of an oval plaque with the college cipher.
  for (const x of [11.3, 13.4])
    for (const s of sides) k.box(x, 4.45, 0.02, 0.09, 0.72, 0.035, white, 0, 0, s * 0.5)
  k.cyl(12.35, 4.25, 0.03, 0.3, 0.3, 0.07, white, 24, Math.PI / 2)
  k.box(12.35, 4.52, 0.03, 0.22, 0.3, 0.07, white)
  k.box(12.35, 3.95, 0.03, 0.2, 0.28, 0.07, white)
  k.cyl(12.35, 4.25, 0.06, 0.22, 0.22, 0.04, '#cfcac0', 20, Math.PI / 2)
  for (const s of sides) k.box(12.35, 4.25, 0.085, 0.04, 0.32, 0.02, '#8d8779', 0, 0, s * 0.5)
  for (const x of [3.05, corner - 0.1]) k.cyl(x, 2.6, 0.09, 0.05, 0.05, 5, white, 8)
  modillions(k, corner, w + 0.36, front)
  k.rod(0, wing + 0.04, 0.19, corner, wing - 0.03, 0.19, 0.05, '#4c4842', 6)
  for (const x of [1.9, 5.3]) flatHead(k, x, wing + 0.62, -0.62, 1.05, 1.1, 1.0, 2)
}

// The cupola on the drive range: a white eight-sided lantern on a lead base.
function cupola(k: Kit) {
  k.box(0, 0.05, 0, 0.86, 0.6, 0.86, lead)
  k.box(0, 0.38, 0, 0.96, 0.08, 0.96, white)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8
    k.box(0.33 * Math.sin(a), 0.85, 0.33 * Math.cos(a), 0.09, 0.88, 0.09, white, 0, a)
  }
  k.cyl(0, 0.82, 0, 0.24, 0.24, 0.8, '#5c6468', 8)
  k.cyl(0, 1.2, 0, 0.4, 0.4, 0.16, white, 8, 0, Math.PI / 8)
  k.cyl(0, 1.32, 0, 0.5, 0.44, 0.08, white, 8, 0, Math.PI / 8)
  k.cyl(0, 1.52, 0, 0.16, 0.47, 0.32, lead, 8, 0, Math.PI / 8)
  k.cyl(0, 1.75, 0, 0.05, 0.16, 0.16, lead, 8, 0, Math.PI / 8)
  k.ball(0, 1.88, 0, 0.07, 0.08, 0.07, white)
  k.rod(0, 1.9, 0, 0, 2.2, 0, 0.015, iron, 5)
}

function plainStack(
  k: Kit,
  at: Vec2,
  yaw: number,
  foot: number,
  top: number,
  w: number,
  d: number,
  pots: number
) {
  k.at(at[0], 0, at[1], yaw, () => {
    block(k, -w / 2, w / 2, -d / 2, d / 2, foot, top - 0.25, brown)
    k.box(0, top - 0.22, 0, w + 0.12, 0.12, d + 0.12, 'stock:#b3a38d')
    k.box(0, top - 0.08, 0, w + 0.2, 0.16, d + 0.2, 'stock:#b3a38d')
    for (let i = 0; i < pots; i++)
      k.cyl((i - (pots - 1) / 2) * 0.42, top + 0.22, 0, 0.11, 0.14, 0.5, i % 2 ? '#8d4d3a' : '#a4583f', 10)
  })
}

// The street wall of mottled brick is about three metres high. An old
// doorway with a four-centred head stands near the First Court end.
function forecourt(k: Kit, w: number, base: number, step: (x: number) => number) {
  const door = w - 7.5,
    thick = forecourtDeep
  const top = (x: number) => 3.05 - (x / w) * 0.3
  const sill = step(door)
  const cuts = [0, door - 0.86, door + 0.86, w]
  for (let i = 0; i < 3; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      low = i === 1 ? sill + 2.2 : base
    sheet(k, [a, low, 0], [b, low, 0], [b, top(b), 0], [a, top(a), 0], mixed)
    k.at(b, 0, -thick, Math.PI, () =>
      sheet(k, [0, low, 0], [b - a, low, 0], [b - a, top(a), 0], [0, top(b), 0], mixed)
    )
  }
  const tilt = Math.atan2(top(w) - top(0), w)
  k.box(w / 2, (top(0) + top(w)) / 2 + 0.04, -thick / 2, w, 0.1, thick + 0.14, 'stock:#a89884', 0, 0, tilt)
  k.box(w / 2, (top(0) + top(w)) / 2 + 0.11, -thick / 2, w, 0.06, thick - 0.04, 'stock:#a89884', 0, 0, tilt)
  course(k, w, base + 0.45, 0.9, 0.04, mixed, [[door - 0.9, door + 0.9]])
  // Weathered stone jambs and lintel around a plank door.
  k.at(door, sill, 0, 0, () => {
    k.box(0, 0.95, -0.22, 1.1, 1.95, 0.06, '#4b372a')
    for (const u of [-0.36, -0.12, 0.12, 0.36]) k.box(u, 0.95, -0.185, 0.02, 1.9, 0.02, '#33251c')
    for (const y of [0.4, 1.4]) k.box(0, y, -0.18, 0.96, 0.06, 0.02, iron)
    for (const s of sides) {
      for (let i = 0; i < 5; i++)
        k.box(
          s * (0.7 + (i % 2 ? 0 : 0.05)),
          0.185 + i * 0.39,
          -0.1,
          i % 2 ? 0.3 : 0.4,
          0.375,
          0.3,
          i % 2 ? 'portland:#b5a890' : 'portland:#c3b59b'
        )
      k.tri(
        [s * 0.55, 1.6, -0.02],
        s > 0 ? [s * 0.55, 1.98, -0.02] : [0, 1.98, -0.02],
        s > 0 ? [0, 1.98, -0.02] : [s * 0.55, 1.98, -0.02],
        'portland:#bcae95'
      )
    }
    k.box(0, 2.08, -0.1, 1.86, 0.28, 0.3, 'portland:#bcae95')
    k.box(0, 2.26, -0.06, 2, 0.09, 0.36, weathered)
    k.box(0, -0.05, -0.1, 1.2, 0.12, 0.5, 'portland:#a99d89')
  })
}

// Brick piers and open iron gates beside the private drive carry on the line
// of the front, so that the footway and the drive both stay clear. Distances
// count from the corner of the house, which is on the right.
function driveGate(k: Kit, w: number, step: (x: number) => number) {
  const at = (d: number) => w - d,
    ground = (d: number) => step(at(d)) - 0.02
  const cap = 'stock:#a89884'
  for (const d of gate.piers)
    k.at(at(d), ground(d), gate.back, 0, () => {
      k.box(0, 1.2, 0, gate.pier, 3, gate.pier, mixed)
      k.box(0, 2.72, 0, 0.94, 0.08, 0.94, cap)
      k.box(0, 2.82, 0, 1.06, 0.14, 1.06, cap)
      k.box(0, 2.92, 0, 0.9, 0.08, 0.9, weathered)
    })
  // The short wall between the pier and the corner of the house.
  const { short } = gate
  k.box(at(short.at), 1.18 + ground(1), short.back, short.w, 2.7, short.d, mixed)
  k.box(at(short.at), 2.58 + ground(1), short.back, short.w, 0.12, 0.46, cap)
  for (const d of gate.posts) k.cyl(at(d), ground(d) + 0.22, gate.out, 0.09, 0.15, 0.6, '#e4e1d8', 10)
  // Each leaf swings back against the edge of the drive.
  for (const [d, turn] of gate.leaves)
    k.at(at(d), ground(4.5), gate.hinge, Math.PI / 2 + turn, () => {
      const l = gate.leaf
      const high = (u: number) => 2.35 - 0.62 * Math.sin((u / l) * Math.PI * 0.5)
      for (const u of [0, l]) k.box(u, 0.08 + high(u) / 2, 0, 0.055, high(u), 0.055, iron)
      for (const y of [0.18, 0.95, 1.08]) k.box(l / 2, y, 0, l, 0.045, 0.035, iron)
      for (let i = 1; i < 11; i++) {
        const u = (l * i) / 11
        k.box(u, 0.1 + high(u) / 2, 0, 0.022, high(u), 0.022, iron)
      }
      for (let i = 0; i < 6; i++) {
        const a = (l * i) / 6,
          b = (l * (i + 1)) / 6
        k.rod(a, 0.08 + high(a), 0, b, 0.08 + high(b), 0, 0.028, iron, 5)
      }
    })
}

// One big shrub grows over the First Court end of the forecourt wall and hangs
// above the pavement, with a green cabinet beneath it. It covers the coping
// and stops at waist height, as in the views of June 2016 and May 2020.
// https://www.geograph.org.uk/photo/5223151
// https://www.geograph.org.uk/photo/6480679
export const overhang: [number, number, number, number, number][] = [
  // Metres from the street end, out from the wall, radius, foot and height.
  [0.95, 0.02, 0.8, 1.15, 2.7],
  [2.1, 0.12, 0.88, 1, 3.2],
  [3.35, 0.1, 0.9, 1.05, 3.25],
  [4.5, 0, 0.75, 1.5, 2.6],
]
function overgrowth(k: Kit, a: Vec2, b: Vec2, ground: (x: number, z: number) => number) {
  const w = length(a, b)
  overhang.forEach(([d, out, r, foot, h], i) => {
    const [x, z] = inward(a, b, along(a, b, w - d), -out)
    shrub(k, x, z, r, h, (u, v) => ground(u, v) + foot, i % 2, 2)
  })
  const [x, z] = inward(a, b, along(a, b, w - cabinet.along), -cabinet.out)
  k.at(x, ground(x, z), z, yawOf(a, b), () => {
    const paint = 'matte:#33412f'
    k.box(0, 0.56, 0, cabinet.w, 1.16, cabinet.d, paint)
    k.box(0, 1.16, 0, 1.2, 0.05, 0.46, 'matte:#3d4c38')
    for (const s of sides) {
      k.box(s * 0.28, 0.58, 0.205, 0.52, 0.98, 0.012, 'matte:#394834')
      k.box(s * 0.07, 0.62, 0.216, 0.03, 0.12, 0.012, '#23271f')
    }
  })
}

// The flags of the footway run up to the foot of the front and its walls.
const footway: Vec2[] = region.roads.find((f) => f.id === 'w1426200767')!.points
function paving(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b),
    n = Math.ceil(w / 1.25)
  const reach = (q: Vec2) => {
    for (let d = 0; d < 2.4; d += 0.1) {
      const [x, z] = inward(a, b, q, -d)
      if (footway.some((p, i) => i > 0 && nearest(x, z, footway[i - 1], p) < 0.82 ** 2)) return d + 0.15
    }
    return 0
  }
  const rows = Array.from({ length: n + 1 }, (_, i) => {
    const q = along(a, b, (w * i) / n)
    return [up(q, -0.041), up(inward(a, b, q, -reach(q)), -0.041)]
  })
  terrain(k, () => {
    for (let i = 1; i <= n; i++)
      sheet(k, rows[i - 1][0], rows[i - 1][1], rows[i][1], rows[i][0], 'flags:#b8b3a9')
  })
}

const model: BuildingDetail = {
  id: 'w137975128',
  name: 'Benson Hall, Magdalene College',
  partOf: 'w137975134',
  view: [-146, -726, -136.3, -727.7, 3.6],
  eaves: front,
  mass(k, site) {
    const p = site.points
    face(k, site, p[13], p[0], (w, base, step) => streetFront(k, w, base, step))
    face(k, site, p[0], p[1], (w, base) => {
      windowWall(
        k,
        w,
        base,
        flat(w, front - 0.35),
        buff,
        [],
        [
          { x: 2.45, w: 2, low: 3.35, high: 4.75 },
          { x: 2.45, w: 0.74, low: 4.75, high: 5.14 },
        ]
      )
      course(k, w, 0.8, 0.1, 0.13, honey)
      serlian(k, 2.45, 3.4)
      modillions(k, -0.36, w + 0.1, front)
    })
    face(k, site, p[1], p[2], (w, base) => lodgeFront(k, w, base))
    face(k, site, p[12], p[13], (w, base, step) => driveSide(k, w, base, step))
    const streetEnd = forecourtWall[1]
    face(k, site, p[0], streetEnd, (w, base, step) => {
      forecourt(k, w, base, step)
      // Two cycles left against the wall, as on 18 June 2016.
      if (k.scope === 'district')
        for (const [x, tint] of [
          [1.6, '#2f3d46'],
          [5.7, '#8b8f8d'],
        ] as const)
          k.at(x, step(x) - 0.03, 0.34, Math.PI / 2, () => bicycle(k, tint, x > 3))
    })
    if (k.scope === 'district') {
      const beyond = (d: number) => along(p[0], p[13], length(p[0], p[13]) + d)
      face(k, site, beyond(8), p[13], (w, _, step) => driveGate(k, w, step))
      paving(k, beyond(2.77), p[13])
      paving(k, p[13], p[0])
      paving(k, p[0], streetEnd)
      const ground = groundOver(foundationLevel(site))
      prioritySign(k, ground)
      overgrowth(k, p[0], streetEnd, ground)
    }

    // Garden sides, unseen from the street.
    const plain = (i: number, y: number, set: Hole[]) =>
      face(k, site, p[i], p[(i + 1) % p.length], (w, base) => {
        windowWall(k, w, base, flat(w, y), brown, [], set)
        glaze(k, set)
      })
    const pairOf = (...x: number[]) =>
      x.flatMap((u) => [casement(u, 0.95, 1.05, 1.35), casement(u, 3.35, 1, 1.15)])
    face(k, site, p[3], p[4], (w, base) => {
      const line: Vec2[] = [
        [0, 6.6],
        [w, 4.75],
      ]
      windowWall(k, w, base, line, brown, [], [casement(2.2, 1, 1.1, 1.4)])
      glaze(k, [casement(2.2, 1, 1.1, 1.4)])
    })
    plain(4, 4.75, [casement(1.6, 1, 1.1, 1.4), casement(4.4, 1, 1.1, 1.4)])
    plain(5, lodge, [casement(2.6, 1, 1.1, 1.4)])
    plain(6, lodge, [])
    plain(
      7,
      lodge,
      [2, 5.2, 8.6, 12].map((x) => casement(x, 0.95, 1.1, 1.45))
    )
    face(k, site, p[8], p[9], (w, base) => {
      const set = [casement(2.6, 0.95, 1.1, 1.35), casement(5.6, 0.95, 1.1, 1.35), casement(4.6, 4.4, 1.1, 1.2)]
      windowWall(
        k,
        w,
        base,
        [
          [0, lodge],
          [4.67, lodgeRidge],
          [w, 4.9],
        ],
        brown,
        [],
        set
      )
      glaze(k, set)
    })
    plain(9, front - 0.05, pairOf(2, 6))
    plain(10, wing, pairOf(2.2, 6, 9.8, 13.6))
    face(k, site, p[11], p[12], (w, base) => {
      const set = pairOf(1.8, 4.2)
      windowWall(
        k,
        w,
        base,
        [
          [0, wing + 0.1],
          [w / 2, cottageRidge],
          [w, wing + 0.1],
        ],
        brown,
        [],
        set
      )
      glaze(k, set)
    })
    roofs(k, site)
    return true
  },
}

const middle = (a: Vec2, b: Vec2): Vec2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
function roofs(k: Kit, site: Feature) {
  const p = site.points
  // Front block, hipped at both ends.
  const f = length(p[13], p[0]),
    deep = 4.86,
    half = deep / 2
  const set = (d: number, v: number) => inward(p[13], p[0], along(p[13], p[0], d), v)
  const q = [p[13], p[0], set(f, deep), set(0, deep)],
    top = [set(half, half), set(f - half, half)]
  const red = '#74503f',
    lap = 0.44
  pitch(k, [up(q[0], front), up(q[1], front), up(top[1], frontRidge), up(top[0], frontRidge)], tile, lap)
  pitch(k, [up(q[1], front), up(q[2], front), up(top[1], frontRidge)], tile, lap)
  pitch(k, [up(q[2], front), up(q[3], front), up(top[0], frontRidge), up(top[1], frontRidge)], tile, lap)
  pitch(k, [up(q[3], front), up(q[0], front), up(top[0], frontRidge)], tile, lap)
  ridge(k, up(top[0], frontRidge), up(top[1], frontRidge), red)
  for (const [i, j] of [
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 0],
  ])
    ridge(k, up(q[i], front), up(top[j], frontRidge), red)
  const yaw = yawOf(p[13], p[0])
  const rear = set(1.5, 2.7)
  k.at(rear[0], 0, rear[1], yaw, () => arcaded(k, 0, 0, front + 0.6, 10.3))

  // The range along the drive, with the older cottage at its far end.
  const split = 7,
    into = 16.9
  const outer = along(p[12], p[13], split),
    inner = along(p[11], p[10], split - 0.3)
  const end = middle(p[11], p[12]),
    step = middle(outer, inner),
    last = middle(along(p[12], p[13], into), inward(p[12], p[13], along(p[12], p[13], into), 5))
  const high = wing + 0.1
  pitch(k, [up(p[12], high), up(outer, high), up(step, cottageRidge), up(end, cottageRidge)], mossy)
  pitch(k, [up(inner, high), up(p[11], high), up(end, cottageRidge), up(step, cottageRidge)], mossy)
  k.tri(up(inner, wing - 0.1), up(step, cottageRidge), up(outer, wing - 0.1), brown)
  k.tri(up(outer, wing - 0.1), up(step, cottageRidge), up(inner, wing - 0.1), brown)
  pitch(
    k,
    [up(outer, wing), up(along(p[12], p[13], 15.1), wing), up(last, wingRidge), up(step, wingRidge)],
    mossy
  )
  pitch(k, [up(p[10], wing), up(inner, wing), up(step, wingRidge), up(last, wingRidge)], mossy)
  ridge(k, up(end, cottageRidge), up(step, cottageRidge), '#8a7868')
  ridge(k, up(step, wingRidge), up(last, wingRidge), '#8a7868')
  const drive = yawOf(p[12], p[13])
  plainStack(k, step, drive + Math.PI / 2, wingRidge - 1, 10.1, 1.5, 0.72, 3)
  plainStack(
    k,
    inward(p[12], p[13], along(p[12], p[13], split + 0.1), 1.35),
    drive + Math.PI / 2,
    wing + 0.4,
    9.7,
    0.8,
    0.72,
    1
  )
  const t = 13.1 - split,
    run = length(step, last)
  const perch = along(step, last, Math.min(run, t))
  k.at(perch[0], wingRidge, perch[1], drive, () => cupola(k))

  // The lodge, in metres along its front and back into the range.
  const w = length(p[1], p[2])
  const at = (u: number, v: number): Vec2 => {
    const c: Vec2 = [p[1][0] + ((p[2][0] - p[1][0]) * u) / w, p[1][1] + ((p[2][1] - p[1][1]) * u) / w]
    return inward(p[1], p[2], c, v)
  }
  const depth = 9.35,
    mid = depth / 2,
    start = -2.3,
    notch = 12.3,
    apex = 13.7,
    recess = 7.7
  const e = (u: number, v: number) => up(at(u, v), lodge),
    r = (u: number) => up(at(u, mid), lodgeRidge)
  pitch(k, [e(start, 0), e(hipAt, 0), r(apex), r(start)], stoneTile, 0.2)
  pitch(k, [e(hipAt, 0), e(hipAt, recess), r(apex)], stoneTile, 0.2)
  pitch(k, [e(hipAt, recess), e(notch, recess), r(notch), r(apex)], stoneTile)
  pitch(k, [e(notch, depth), e(start, depth), r(start), r(notch)], stoneTile)
  k.tri(e(notch, recess), r(notch), e(notch, depth), brown)
  k.tri(e(notch, recess), e(notch, depth), r(notch), brown)
  ridge(k, r(start), r(apex), '#8a8378')
  ridge(k, r(apex), e(hipAt, 0), '#8a8378')
  // The taller end runs on until it meets the roof of the Old Library.
  const eaves = 5.3,
    crest = 8.25,
    far = w + 2.1
  const c = (u: number, v: number) => up(at(u, v), eaves),
    g = (u: number) => up(at(u, mid), crest)
  pitch(k, [c(hipAt, 0), c(far, 0), g(far), g(hipAt)], stoneTile, 0.32)
  pitch(k, [c(far, depth), c(hipAt, depth), g(hipAt), g(far)], stoneTile)
  ridge(k, g(hipAt), g(far), '#8a8378')
  const a = up(at(hipAt, depth), 3.9),
    b = up(at(hipAt, 0), 3.9)
  sheet(k, a, b, c(hipAt, 0), c(hipAt, depth), brown)
  k.tri(c(hipAt, depth), c(hipAt, 0), g(hipAt), brown)
  // A lean-to against the Old Library covers the back wing.
  pitch(k, [up(p[4], 4.75), up(at(hipAt, mid), 4.75), up(at(w, mid), 6.6), up(p[3], 6.6)], stoneTile)

  const turn = yawOf(p[1], p[2])
  plainStack(k, at(10.4, mid), turn, lodgeRidge - 0.8, 9.75, 0.72, 0.95, 1)
  plainStack(k, at(16.9, mid + 1.4), turn, lodge + 0.5, 9.9, 0.8, 1.2, 1)
  for (const [u, h, paint] of [
    [5.1, 0.62, '#9c5240'],
    [4.5, 0.36, '#6f655b'],
  ] as const) {
    const z = at(u, mid + 0.3)
    k.cyl(z[0], lodgeRidge + h / 2 - 0.2, z[1], 0.11, 0.14, h + 0.4, paint, 10)
  }
}
export default model
