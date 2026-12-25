import type { Vec2 } from '../../geo'
import {
  deck,
  bar,
  block,
  framed,
  onPlot,
  opening,
  painted,
  pipe,
  pitch,
  rect,
  slope,
  stack,
  wall,
  type Plot,
} from '../regional/millRoadWork'
import { coat } from '../regional/homeFinish'
import { alongEdge } from '../regional/homeRoof'
import { vineryHouse as edges } from '../regional/millVineryEdges'
import type { Kit } from '../kit'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// Vinery House, 299 Mill Road, on the corner of Vinery Road. Cream painted
// brick over a black plinth, with black scalloped bargeboards which run on
// level along the flat rear part, and a red horn on the ridge.
// Keith Edkins, 28 March 2010, https://www.geograph.org.uk/photo/1775216
// Hugh Venables, 29 November 2015, https://www.geograph.org.uk/photo/4805797
// John Sutton, 26 August 2021, https://www.geograph.org.uk/photo/6944679
// Window places were scaled from the 2021 view along both walls. Heights
// follow the 2022 surface.
const cream = painted('#e7dabb'),
  black = '#211f1e',
  white = '#efede4',
  red = '#74382b',
  slates = 'slate:#6f6c68',
  buff = '#c98f4e'
const wide = 5.92,
  deep = 10.9
const eaves = 6.1,
  ridge = 9.6,
  low = 6.28,
  top = 4.1,
  foot = 8.2
const rise = (ridge - eaves) / top,
  fall = (ridge - low) / (foot - top)

/** Board with a scalloped lower edge between two points of the plan. */
function scallops(k: Kit, p: Vec2, y0: number, q: Vec2, y1: number) {
  bar(k, [p, y0], [q, y1], 0.035, 0.24, black, -0.06, 0.13)
  alongEdge(k, p, q, (d) => {
    const length = Math.hypot(d, y1 - y0)
    const n = Math.round(length / 0.29)
    const [c, s] = [d / length, (y1 - y0) / length]
    const r = length / n / 2
    const at = (t: number, h: number): [number, number, number] => [
      t * c + (h - 0.175) * -s,
      y0 + t * s + (h - 0.175) * c,
      0.148,
    ]
    for (let i = 0; i < n; i++) {
      const mid = (i + 0.5) * 2 * r
      for (let j = 0; j < 6; j++) {
        const [a, b] = [Math.PI + (j * Math.PI) / 6, Math.PI + ((j + 1) * Math.PI) / 6]
        k.tri(
          at(mid, 0.004),
          at(mid + r * Math.cos(a), 0.92 * r * Math.sin(a)),
          at(mid + r * Math.cos(b), 0.92 * r * Math.sin(b)),
          black
        )
      }
    }
  })
}

/** Curved terracotta horn on the end of the ridge. */
function horn(k: Kit, v: number, y: number) {
  k.box(0.02, y + 0.03, -v, 0.34, 0.16, 0.2, red)
  const path: [number, number, number][] = [
    [-0.02, y + 0.08, 0.075],
    [-0.09, y + 0.22, 0.062],
    [-0.07, y + 0.37, 0.05],
    [0.03, y + 0.46, 0.036],
    [0.13, y + 0.45, 0.022],
  ]
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]]
    k.rod(a[0], a[1], -v, b[0], b[1], -v, (a[2] + b[2]) / 2, red, 7)
  }
  k.ball(-0.085, y + 0.27, -v, 0.07, 0.085, 0.06, red)
}

function balcony(k: Kit, x: number, y: number) {
  k.box(x, y - 0.06, 0.2, 1.22, 0.05, 0.42, black)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.4, y - 0.18, 0.11, 0.03, 0.22, 0.2, black)
    for (const h of [0.06, 0.95]) k.box(x + s * 0.6, y + h, 0.2, 0.026, 0.026, 0.42, black)
    for (let i = 0; i < 4; i++) k.box(x + s * 0.6, y + 0.5, 0.06 + i * 0.1, 0.014, 0.9, 0.014, black)
  }
  for (const h of [0.06, 0.95]) k.box(x, y + h, 0.41, 1.2, 0.028, 0.026, black)
  for (let i = -6; i <= 6; i++) k.box(x + i * 0.092, y + 0.5, 0.41, 0.014, 0.9, 0.014, black)
}

// Low flat part which closes the gap to 2A Vinery Road, white over the same
// black plinth, with a dark band at the top and one small light beside the
// house (Geograph 6923023, 3 October 2020, and 6944679). Its rear is an estimate.
function annexe(plot: Plot) {
  const { k } = plot
  const {
    u: [u0, u1],
    v: [v0, v1],
    high,
  } = edges.annexe
  const small = opening(v1 - v0 - 0.85, 0.34, 1.82, 2.28, 0.1)
  wall(plot, {
    p: [u0, v1],
    q: [u0, v0],
    tops: high,
    paint: cream,
    holes: [small],
    dress: (w) => {
      framed(k, small, { paint: '#8b8c88', bar: 0.04 })
      k.box(
        w / 2,
        (plot.foot([u0, v1], [u0, v0]) + 0.34) / 2,
        0.012,
        w,
        0.34 - plot.foot([u0, v1], [u0, v0]),
        0.04,
        black
      )
      k.box(w / 2, high - 0.1, 0.03, w, 0.22, 0.09, black)
    },
  })
  wall(plot, { p: [u1, v0], q: [u1, v1], tops: high, paint: cream })
  wall(plot, { p: [u1, v1], q: [u0, v1], tops: high, paint: cream })
  deck(k, u0, u1, v0, v1, high, 'metal:#77797a')
}

const westWindows: [x: number, w: number, sill: number, head: number][] = [
  [1.73, 0.76, 3.74, 5.52],
  [4.53, 0.78, 3.87, 5.68],
  [6.7, 0.44, 3.87, 5.2],
  [8.88, 0.86, 3.82, 5.72],
  [1.73, 0.73, 0.66, 2.42],
  [4.5, 0.77, 0.76, 2.78],
  [8.9, 0.9, 0.78, 2.84],
]
const frontWindows: [x: number, w: number, sill: number, head: number][] = [
  [1.55, 1.05, 3.86, 5.82],
  [4.04, 1.05, 3.86, 5.82],
]

const model: BuildingDetail = {
  id: 'w132854414',
  name: 'Vinery House',
  aliases: ['299 Mill Road'],
  view: [2304.3, 790.6, 2311.6, 783.1, 4.2],
  wall: '#ece3cb',
  roof: 'slate:#6f6c68',
  eaves,
  mass(k, site) {
    onPlot(k, site, ...edges.front(site.points), (plot) => {
      const sill = (x: number, y: number, w: number) => k.box(x, y - 0.055, 0.05, w + 0.3, 0.1, 0.2, black)
      const plinth = (w: number, base: number, gap?: [number, number]) => {
        const parts = gap
          ? [
              [0, gap[0]],
              [gap[1], w],
            ]
          : [[0, w]]
        for (const [l, r] of parts)
          k.box((l + r) / 2, (base + 0.36) / 2, 0.012, r - l + 0.02, 0.36 - base, 0.04, black)
      }
      // Mill Road front with the broad window under its black keystone.
      const broad = opening(3.64, 1.96, 0.8, 2.82, 0.09)
      wall(plot, {
        p: [0, 0],
        q: [wide, 0],
        tops: eaves,
        paint: cream,
        holes: [...frontWindows.map(([x, w, y, h]) => opening(x, w, y, h)), broad],
        dress: (w) => {
          for (const [x, wd, y, h] of frontWindows) {
            sashWindow(k, x, (y + h) / 2, -0.1, wd, h - y, 3, white)
            sill(x, y, wd)
          }
          framed(k, broad, { paint: white, bar: 0.085, seed: 4 })
          const { x, low: y, top: h } = broad
          for (const i of [-1, 0, 1]) k.box(x + i * 0.45, (y + h) / 2, -0.055, 0.026, h - y - 0.12, 0.05, white)
          for (const t of [0.26, 0.76]) k.box(x, y + (h - y) * t, -0.055, 1.8, 0.024, 0.05, white)
          k.box(x, (y + h) / 2, -0.04, 1.8, 0.07, 0.07, white)
          k.box(x, h + 0.035, 0.012, 2.1, 0.09, 0.05, white)
          sill(x, y, 1.96)
          k.tri([x - 0.09, h + 0.06, 0.055], [x + 0.09, h + 0.06, 0.055], [x + 0.14, h + 0.45, 0.055], black)
          k.tri([x - 0.09, h + 0.06, 0.055], [x + 0.14, h + 0.45, 0.055], [x - 0.14, h + 0.45, 0.055], black)
          // Blocked cellar light under the window.
          k.box(x - 0.2, 0.55, 0.006, 0.52, 0.24, 0.02, '#ddd3ba')
          plinth(w, plot.foot([0, 0], [wide, 0]))
          pipe(k, 0.09, plot.floor(0.09), eaves - 0.12, black, 0.045)
          k.sign(0.62, 3.66, 0.012, 0.86, 0.17, 'MILL ROAD', '#efede4', '#24211f', 0, {
            font: 'Georgia,serif',
            weight: 700,
            height: 0.78,
            border: true,
            pixelsPerMetre: 420,
          })
          k.box(w / 2, eaves - 0.03, 0.13, w + 0.1, 0.1, 0.12, black)
          k.box(w / 2, eaves - 0.12, 0.03, w, 0.14, 0.07, black)
        },
      })
      const [ground, head] = [plot.floor(0, 4.3), 2.4]
      const door = opening(6.62, 0.98, Math.max(0, ground), head, 0.32)
      const attic = opening(6.72, 0.74, 6.46, 8.6, 0.12)
      // Vinery Road side: gable at the front, level parapet at the back.
      wall(plot, {
        p: [0, deep],
        q: [0, 0],
        tops: [
          [0, low],
          [deep - foot, low],
          [deep - top, ridge],
          [deep, eaves],
        ],
        paint: cream,
        holes: [...westWindows.map(([x, w, y, h]) => opening(x, w, y, h)), door],
        dress: (w) => {
          for (const [x, wd, y, h] of westWindows) {
            sashWindow(k, x, (y + h) / 2, -0.1, wd, h - y, wd > 0.8 ? 3 : 2, white)
            sill(x, y, wd - 0.05)
          }
          // Black door deep in its white reveal.
          const { x, low: y } = door
          k.box(x, (y + head) / 2, -0.29, 0.98, head - y, 0.05, black)
          for (const s of [-1, 1])
            for (const [b, t] of [
              [0.2, 0.86],
              [1.02, 1.98],
            ])
              k.box(x + s * 0.21, y + (b + t) / 2, -0.262, 0.3, t - b, 0.018, '#2f2c2a')
          k.box(x + 0.33, y + 1.04, -0.24, 0.05, 0.1, 0.05, 'metal:#c7b27a')
          k.box(x, y + 1.24, -0.25, 0.26, 0.05, 0.02, 'metal:#c7b27a')
          for (const s of [-1, 1]) k.box(x + s * 0.47, (y + head) / 2, -0.15, 0.05, head - y, 0.31, white)
          k.box(x, head - 0.03, -0.15, 0.98, 0.06, 0.31, white)
          k.box(x, y + 0.01, 0.05, 1.12, 0.1, 0.5, 'stone:#b9b2a4')
          k.sign(x, head + 0.14, 0.012, 0.66, 0.085, 'VINERY HOUSE', 'transparent', '#4c4740', 0, {
            font: 'Georgia,serif',
            height: 0.8,
            border: false,
            pixelsPerMetre: 400,
          })
          // Pair of narrow glazed doors behind the attic balcony.
          const h = attic.top - attic.low
          k.box(attic.x, attic.low + h / 2, 0.006, attic.w + 0.12, h + 0.08, 0.05, white)
          for (const s of [-1, 1])
            k.box(
              attic.x + (s * attic.w) / 4,
              attic.low + h / 2 + 0.04,
              0.03,
              attic.w / 2 - 0.09,
              h - 0.3,
              0.014,
              'glass:#4a5866'
            )
          balcony(k, attic.x, attic.low)
          plinth(w, plot.foot([0, deep], [0, 0]), [x - 0.49, x + 0.49])
          k.sign(w - 0.72, 3.78, 0.012, 1.02, 0.17, 'VINERY ROAD', '#efede4', '#24211f', 0, {
            font: 'Georgia,serif',
            weight: 700,
            height: 0.78,
            border: true,
            pixelsPerMetre: 420,
          })
          // Bench mark low on the corner.
          k.box(w - 0.34, 0.62, 0.008, 0.11, 0.012, 0.012, '#a89d84')
          for (const s of [-1, 0, 1])
            k.box(w - 0.34 + s * 0.026, 0.565, 0.008, 0.012, 0.1, 0.012, '#a89d84', 0, 0, s * 0.45)
        },
      })
      // Party side above the shop, and the rear.
      wall(plot, {
        p: [wide, 0],
        q: [wide, deep],
        tops: [
          [0, eaves],
          [top, ridge],
          [foot, low],
          [deep, low],
        ],
        paint: cream,
      })
      wall(plot, {
        p: [wide, deep],
        q: [0, deep],
        tops: low,
        paint: cream,
        holes: [opening(3.6, 0.9, 3.9, 5.4)],
        dress: () => sashWindow(k, 3.6, 4.65, -0.1, 0.9, 1.5, 2, white),
      })
      annexe(plot)
      slope(plot, rect(-0.13, wide, -0.17, top), pitch(0, eaves, rise), slates)
      slope(plot, rect(-0.13, wide, top, foot + 0.05), pitch(top, ridge, -fall), slates)
      deck(k, -0.1, wide, foot, deep + 0.05, low, 'metal:#77797a')
      k.box(wide / 2, low - 0.04, -deep - 0.05, wide + 0.1, 0.16, 0.08, black)
      scallops(k, [0, deep + 0.04], low, [0, foot], low)
      scallops(k, [0, foot], low, [0, top], ridge)
      scallops(k, [0, top], ridge, [0, -0.14], eaves - 0.12)
      // Red ridge with a low crest.
      k.rod(-0.12, ridge + 0.03, -top, wide - 0.05, ridge + 0.03, -top, 0.085, red, 6)
      for (let u = 0.2; u < wide - 0.1; u += 0.22) k.box(u, ridge + 0.13, -top, 0.12, 0.09, 0.035, red)
      horn(k, top, ridge + 0.06)
      // Two roof lights high on the Mill Road slope.
      const lean = Math.atan(rise) - Math.PI / 2
      for (const u of [1.72, 3.68]) {
        const v = top * 0.6
        k.at(u, eaves + rise * v, -v, 0, () => {
          k.box(0, 0.045, 0, 0.8, 1.02, 0.09, '#4b4a49', lean)
          k.box(0, 0.062, 0.012, 0.64, 0.84, 0.09, 'glass:#9fb0bb', lean)
        })
      }
      stack(k, wide - 0.38, 2.85, 0.74, 1.2, 6.9, 10.75, coat('gault:#9b8d6d'), {
        count: 3,
        tint: buff,
        high: 0.5,
      })
      block(k, [wide - 0.8, wide + 0.04, 2.12, 2.2], 7.7, 8.05, { tint: 'metal:#8c9296', gain: 1, scale: 1 })
    })
    return true
  },
}
export default model
