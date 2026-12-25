import type { Kit } from '../kit'
import { wallProfile, foundationLevel } from '../foundations'
import { block, face, rect } from '../regional/judgeParts'
import { coat, panel } from '../regional/homeFinish'
import { glazed, pitched, stack } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import { sashWindow } from './sashWindow'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// YHA Cambridge, 97 Tenison Road, on the corner of Devonshire Road: a red brick house with stone bays,
// and rendered blocks with flat roofs beside and behind it.
//
// Seen: photographs of 11 and 16 May 2020 of both streets on
// https://capturingcambridge.org/petersfield/tenison-road/97-tenison-road/
// Open under this name in 2026: https://en.planetofhotels.com/united-kingdom/cambridge/yha-cambridge
// Measured: the heights of all roofs and the extent of each block, from the Environment Agency 1 m
// height survey flown on 11 December 2019. Its walls stand up to two metres behind the mapped outline.
//
// Estimates: everything on the yard side, the windows of the rear wing one by one, and the depth of the
// bays. The board of the cafe is left without a name, because no photograph is newer than 2020.
const render = coat('render:#e3d8b8'),
  brick = coat('brick:#a05c46').tint,
  base = coat('brick:#854c3b').tint,
  course = coat('brick:#b98566').tint,
  stone = 'stone:#f4ecdf',
  slate = coat('slate:#6a6c70').tint,
  felt = 'matte:#6f706d',
  dark = 'metal:#34383b',
  band = 'matte:#8b8b92',
  white = '#efede5',
  glass = 'glass:#414c5a'
const down = -0.45
type Span = [number, number]

/** Paint a wall between two points of the plan, with X from its left end as seen from outdoors. */
function side(k: Kit, [u, v]: [number, number], [U, V]: [number, number], paint: (w: number) => void) {
  k.at(u, 0, -v, Math.atan2(V - v, U - u), () => paint(Math.hypot(U - u, V - v)))
}
/** Walls of a rendered block, from its corner by Tenison Road to the far one. */
function cream(k: Kit, [u, U]: Span, [y, Y]: Span, [v, V]: Span, sides: string) {
  const ends: Record<string, [Span, Span]> = {
    front: [
      [u, v],
      [U, v],
    ],
    right: [
      [U, v],
      [U, V],
    ],
    back: [
      [U, V],
      [u, V],
    ],
    left: [
      [u, V],
      [u, v],
    ],
  }
  for (const name of sides.split(' ')) side(k, ...ends[name], (w) => panel(k, 0, w, y, Y, 0, render))
}
/** Grey panels and dark windows in one strip, as on the rendered blocks. */
function strip(k: Kit, x: number, X: number, y: number, h: number, parts: number) {
  const w = (X - x) / parts
  rect(k, x, X, y, y + h, 0.02, band)
  for (let i = 0; i < parts; i++) glazed(k, x + (i + 0.36) * w, y, w * 0.68, h, { frame: '#3d4347', sill: '' })
}
/** Stone bay with splayed sides and a sash in each face. */
function bay(k: Kit, u: number, v: number, top: number, floors: [sill: number, high: number][]) {
  const plan: [number, number][] = [
    [u - 1.55, v],
    [u - 0.95, v - 0.85],
    [u + 0.95, v - 0.85],
    [u + 1.55, v],
  ]
  plan.slice(1).forEach((b, i) =>
    side(k, plan[i], b, (w) => {
      rect(k, 0, w, down, 0.55, 0, base)
      rect(k, 0, w, 0.55, top, 0, stone)
      for (const [y, h] of floors)
        if (i === 1) sashWindow(k, w / 2, y + h / 2, 0.02, w - 0.5, h, 2)
        else sashWindow(k, w / 2, y + h / 2, 0.02, w - 0.42, h, 1)
      for (const y of [0.55, top - 0.16]) k.box(w / 2, y, 0.03, w + 0.06, 0.14, 0.12, stone)
    })
  )
  const y = top + 0.02
  const eave = plan.map(([a, b], i): [number, number, number] => [
    a + (i < 2 ? -0.12 : 0.12),
    y,
    -(b + (i % 3 ? -0.12 : 0)),
  ])
  const peak = [-0.75, 0.75].map((d): [number, number, number] => [u + d, y + 0.75, -v])
  face(k, [eave[1], eave[2], peak[1], peak[0]], slate)
  face(k, [eave[0], eave[1], peak[0]], slate)
  face(k, [eave[2], eave[3], peak[1]], slate)
}
/** Brick dormer with a steep gable and white barge boards. */
function dormer(k: Kit, u: number, v: number) {
  k.at(u, 0, -v, 0, () => {
    face(
      k,
      [
        [-0.95, 6.7, 0],
        [0.95, 6.7, 0],
        [0.95, 8.75, 0],
        [0, 10.1, 0],
        [-0.95, 8.75, 0],
      ],
      brick
    )
    sashWindow(k, 0, 8.05, 0.02, 0.95, 1.35, 2)
    for (const s of [-1, 1]) {
      const cheek: [number, number, number][] = [
        [s * 0.95, 6.7, 0],
        [s * 0.95, 8.75, 0],
        [s * 0.95, 8.75, -1.9],
      ]
      face(k, s > 0 ? [cheek[0], cheek[2], cheek[1]] : cheek, slate)
      const slope: [number, number, number][] = [
        [s * 1.15, 8.47, 0.2],
        [0, 10.15, 0.2],
        [0, 10.15, -2.9],
        [s * 1.15, 8.47, -1.6],
      ]
      face(k, s > 0 ? [slope[0], slope[3], slope[2], slope[1]] : slope.reverse().reverse(), slate)
      k.box(s * 0.575, 9.24, 0.22, 2.05, 0.2, 0.05, white, 0, 0, -s * 0.97)
    }
    k.cyl(0, 10.4, 0.18, 0.02, 0.05, 0.5, '#6b3d31', 6)
  })
}

export default {
  id: 'w134666183',
  name: 'YHA Cambridge',
  view: [1213.5, 797, 1225.5, 803, 4.5],
  wall: render.tint,
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[4], 1228.8, 792.5) || !near(p[5], 1222.5, 811.5)) return false
    const level = foundationLevel(site)
    const foot =
      k.scope === 'building'
        ? down
        : Math.min(...p.map((a, i) => wallProfile(a, p[(i + 1) % p.length], level, down).base))
    // X runs along Tenison Road from the north end and -Z into the plot.
    k.at(p[4][0], 0, p[4][1], yawOf(p[4], p[5]), () => {
      // Rendered block with the entrance, then the low rooms behind it.
      cream(k, [0.3, 10.4], [foot, 6], [0, 6.8], 'front left back')
      block(k, [0.3, 10.4], [5.98, 6.02], [-6.8, 0], felt, 't')
      cream(k, [0.1, 9.7], [foot, 3.2], [6.8, 23.6], 'left back')
      block(k, [0.1, 9.7], [3.18, 3.22], [-23.6, -6.8], felt, 't')
      side(k, [0.3, 6.8], [0.3, 0], (w) => {
        k.box(w / 2, 5.92, 0.03, w + 0.1, 0.24, 0.12, dark)
        glazed(k, 3.4, 3.7, 1.6, 1.3, { frame: '#3d4347', sill: '' })
      })
      side(k, [0.1, 23.6], [0.1, 6.8], (w) => {
        k.box(w / 2, 3.12, 0.03, w, 0.2, 0.1, dark)
        for (const x of [2.4, 6.2, 10, 13.8]) glazed(k, x, 1.1, 1.8, 1.1, { frame: '#3d4347', sill: '' })
      })
      k.box(5.35, 5.92, 0.03, 10.2, 0.24, 0.12, dark)
      for (const x of [2.55, 4.75, 7.9]) k.box(x, 3, 0.01, 0.05, 6, 0.03, '#7d7564')
      for (const [x, X] of [
        [2.65, 5.05],
        [7.95, 10.15],
      ]) {
        rect(k, x, X, 5.05, 5.78, 0.015, band)
        glazed(k, (x + X) / 2, 3.75, X - x, 1.3, { frame: '#3d4347', lights: 2, sill: '' })
      }
      // Entrance and cafe window under a flat canopy on steel posts.
      rect(k, 5, 7.4, 0, 2.35, 0.02, glass)
      rect(k, 5, 7.4, 2.35, 2.95, 0.03, '#a7bd3c')
      k.sign(6.2, 2.65, 0.045, 2.3, 0.44, 'YHA Cambridge', '#a7bd3c', '#25331f', 0, {
        border: false,
        weight: 600,
      })
      rect(k, 7.75, 10.1, 0.35, 2.35, 0.02, glass)
      rect(k, 7.75, 10.1, 2.35, 2.95, 0.03, dark)
      for (const x of [5, 5.8, 6.6, 7.4, 7.75, 8.95, 10.1]) k.box(x, 1.5, 0.045, 0.07, 2.95, 0.07, dark)
      for (const x of [6.12, 6.28]) k.box(x, 1.05, 0.08, 0.03, 0.5, 0.03, '#c9cccb')
      k.box(7.6, 3.1, 0.85, 6.4, 0.18, 1.75, dark)
      for (const x of [4.55, 7.55, 10.6]) k.box(x, 1.3, 1.6, 0.09, 3.5, 0.09, dark)
      // Railing round the roof terrace.
      const rail = (a: [number, number], b: [number, number]) =>
        side(k, a, b, (w) => {
          for (const y of [6.35, 6.95]) k.box(w / 2, y, -0.12, w, 0.05, 0.05, dark)
          const n = Math.round(w / 0.95)
          for (let i = 0; i <= n; i++) k.box((i * w) / n, 6.5, -0.12, 0.05, 0.95, 0.05, dark)
          for (let i = 0; i < n; i++)
            k.box(
              ((i + 0.5) * w) / n,
              6.65,
              -0.12,
              Math.hypot(w / n, 0.6),
              0.035,
              0.03,
              dark,
              0,
              0,
              (i % 2 ? -1 : 1) * 0.56
            )
        })
      rail([0.3, 0], [10.4, 0])
      rail([0.3, 6.8], [0.3, 0])

      // Red brick house. Its front range has a gable to Devonshire Road and the rear one a ridge across it.
      const front = 0.95,
        back = 11
      block(k, [10.4, 19.9], [foot, 7], [-back, -front], brick, 'lrfb')
      for (const y of [3.55, 6.75]) k.box(15.15, y, -front + 0.03, 9.5, 0.14, 0.1, course)
      k.at(15.15, 0, -front - 3.05, 0, () =>
        pitched(k, {
          w: 4.75,
          d: 3.05,
          eaves: 7,
          ridge: 10.3,
          finish: slate,
          wall: brick,
          over: 0.22,
          verge: 0.12,
          trim: '#5a4038',
        })
      )
      k.at(15.15, 0, -(front + 5 + back) / 2, Math.PI / 2, () =>
        pitched(k, {
          w: (back - front - 5) / 2,
          d: 4.75,
          eaves: 7,
          ridge: 10.5,
          finish: slate,
          wall: brick,
          over: 0.15,
          verge: 0.1,
          trim: '#5a4038',
        })
      )
      dormer(k, 12.6, front + 0.05)
      dormer(k, 17.4, front + 0.05)
      bay(k, 12.6, front, 3.1, [[0.85, 1.95]])
      bay(k, 17.7, front, 6.6, [
        [0.85, 1.95],
        [4.2, 1.8],
      ])
      side(k, [10.4, front], [19.9, front], () => {
        for (const x of [1.72, 2.68]) sashWindow(k, x, 5.2, 0.02, 0.85, 1.8, 1)
        k.box(2.2, 6.22, 0.02, 2.1, 0.24, 0.06, stone)
        rect(k, 0, 9.5, foot, 0.6, 0.02, base)
      })
      stack(k, 11.3, -front - 3.05, 9.3, 12, brick, 4)
      stack(k, 15.6, -8.2, 9.8, 12.2, brick, 3)

      // Devonshire Road end: a white doorcase, four sashes, and a glazed dormer on the slope.
      side(k, [19.9, front], [19.9, back], (w) => {
        rect(k, 0, w, foot, 0.75, 0.025, base)
        k.box(w / 2, 0.78, 0.03, w, 0.08, 0.09, base)
        for (const [x, y, h] of [
          [6.7, 5.25, 1.7],
          [9.1, 5.2, 1.6],
          [9.2, 2.05, 2.1],
        ]) {
          sashWindow(k, x, y, 0.02, 0.95, h, 1)
          k.box(x, y + h / 2 + 0.14, 0.02, 1.35, 0.26, 0.05, y < 3 ? white : stone)
          k.box(x, y - h / 2 - 0.06, 0.05, 1.2, 0.1, 0.14, y < 3 ? white : stone)
        }
        k.at(6.75, 0, 0.02, 0, () => {
          for (const s of [-1, 1]) {
            k.box(s * 0.82, 1.2, 0.09, 0.34, 2.5, 0.2, white)
            k.box(s * 0.82, 2.5, 0.12, 0.44, 0.14, 0.28, white)
          }
          for (let i = 0; i < 7; i++) {
            const a = ((i + 0.5) * Math.PI) / 7
            k.box(
              Math.cos(a) * 0.82,
              2.55 + Math.sin(a) * 0.82,
              0.09,
              0.38,
              0.32,
              0.2,
              white,
              0,
              0,
              a - Math.PI / 2
            )
          }
          k.box(0, 3.55, 0.12, 0.3, 0.42, 0.26, white)
          k.box(0, 1.15, 0.04, 1.3, 2.4, 0.06, '#6e4a30')
          for (const x of [-0.32, 0.32]) k.box(x, 1.1, 0.08, 0.5, 1.9, 0.03, '#5f3f29')
          k.cyl(0, 2.45, 0.04, 0.6, 0.6, 0.05, glass, 14, Math.PI / 2)
          k.box(0, 2.4, 0.08, 1.3, 0.1, 0.08, white)
        })
        k.box(1.15, 1.95, 0.03, 0.62, 0.44, 0.04, '#3d4a4c')
      })
      side(k, [19.5, 6.5], [19.5, 10.7], (w) => {
        block(k, [0, w], [7.25, 9], [-3, 0], dark, 'flr')
        block(k, [-0.1, w + 0.1], [9, 9.1], [-3, 0.12], felt, 'flrt')
        glazed(k, w / 2, 7.7, w - 0.3, 1.1, { frame: '#6f7f88', lights: 4, sill: '' })
      })

      // Three storeys behind, with a taller ground floor out to the pavement.
      cream(k, [10.9, 18.6], [3.2, 8.4], [back, 27.6], 'left right back')
      block(k, [10.9, 18.6], [8.38, 8.42], [-27.6, -back], felt, 't')
      cream(k, [9.75, 19.9], [foot, 3.3], [back, 29.9], 'left right back')
      block(k, [9.75, 19.9], [3.28, 3.32], [-29.9, -back], felt, 't')
      side(k, [19.9, back], [19.9, 29.9], (w) => {
        k.box(w / 2, 3.2, 0.03, w, 0.2, 0.12, dark)
        strip(k, 3.6, 17.6, 1.15, 1.2, 5)
        k.box(2.1, 1.05, 0.03, 1.1, 2.15, 0.06, '#54585b')
      })
      side(k, [18.6, back], [18.6, 27.6], (w) => {
        k.box(w / 2, 8.32, 0.03, w, 0.2, 0.12, dark)
        for (const y of [4.1, 6.55]) strip(k, 0.8, w - 0.8, y, 1.25, 6)
      })
      side(k, [10.9, 27.6], [10.9, back], (w) => {
        k.box(w / 2, 8.32, 0.03, w, 0.2, 0.12, dark)
        for (const y of [4.1, 6.55]) strip(k, 0.8, w - 0.8, y, 1.25, 5)
      })
      side(k, [18.6, 27.6], [10.9, 27.6], (w) => k.box(w / 2, 8.32, 0.03, w, 0.2, 0.12, dark))
    })
    return true
  },
} satisfies BuildingDetail
