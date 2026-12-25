import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { sashWindow } from './sashWindow'
import {
  along,
  apron,
  bayBand,
  bayPlan,
  cantedBay,
  corbels,
  doorway,
  downpipe,
  elevation,
  fascia,
  glazing,
  gutter,
  iron,
  mainRange,
  masonry,
  mix,
  opening,
  panel,
  pendant,
  quad,
  room,
  run,
  sashPaint,
  slate,
  sooty,
  stack,
  strip,
  table,
  westRow,
  white,
  wing,
  type Bay,
  type Point,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 70 Mill Road, at the Mawson Road corner. A bakery in 1901–13. The two
// small-paned oriels rest on dished iron brackets, the best detail in the
// row. Keith Edkins' view of 25 December 2020 fixes the front. The apex of
// the right-hand verge in that view lines up with a plain gable, not a hip.
// The Mawson Road flank was not photographed square on.
// https://www.geograph.org.uk/photo/6713681
// https://www.geograph.org.uk/photo/1632846
const black = '#1a1b1d',
  scarlet = 'enamel:#c4222c',
  bracket = 'metal:#3b3936',
  rib = '#b9b1a3'
const { datum: rowDatum, eaves: rowEaves, ridge: rowRidge } = westRow
const bay: Bay = { width: 2.02, splay: 0.36, depth: 0.52, sill: 4.36, head: 6.02, cols: [2, 4], rows: 6 }

/** Bowl of sheet iron, from the rim below the sill to a short bracket on the wall. */
function ironDish(k: Kit, x: number) {
  const top = bay.sill - 0.09
  const foot: Vec2[] = [
    [x - 0.5, 0],
    [x - 0.42, 0.1],
    [x + 0.42, 0.1],
    [x + 0.5, 0],
  ]
  const rim = bayPlan(x, bay, 0.07)
  // How far each hoop has moved in towards the foot, and its drop in metres.
  const hoops = [
    [0, 0],
    [0.05, 0.13],
    [0.2, 0.27],
    [0.46, 0.39],
    [0.76, 0.46],
    [0.93, 0.52],
    [1, 0.62],
  ]
  const at = (i: number, t: number, drop: number): Point => {
    const [u, z] = mix(rim[i], foot[i], t)
    return [u, top - drop, z]
  }
  for (let j = 1; j < hoops.length; j++) {
    const [t, d] = hoops[j - 1],
      [u, e] = hoops[j]
    for (let i = 0; i < 3; i++) quad(k, at(i, u, e), at(i + 1, u, e), at(i + 1, t, d), at(i, t, d), bracket)
    const middle = (v: number, drop: number): Point => {
      const [a, b] = [at(1, v, drop), at(2, v, drop)]
      return [(a[0] + b[0]) / 2, a[1], a[2]]
    }
    // Five cast ribs, one at each corner and one down the middle.
    for (const p of [0, 1, 2, 3]) k.rod(...at(p, t, d), ...at(p, u, e), 0.02, rib, 6)
    k.rod(...middle(t, d), ...middle(u, e), 0.02, rib, 6)
  }
  k.box(x, top - 0.64, 0.05, 1.06, 0.045, 0.14, rib)
}

function smallOriel(k: Kit, x: number) {
  cantedBay(k, x, bay)
  bayBand(k, x, bay, bay.sill - 0.1, 0.1, 0.06, rib)
  bayBand(k, x, bay, bay.head, 0.09, 0.02, sashPaint)
  bayBand(k, x, bay, bay.head + 0.09, 0.09, 0.09, black)
  bayBand(k, x, bay, bay.head + 0.18, 0.05, 0.15, black)
  ironDish(k, x)
}

/** Red crescent and star in place of the first capital. */
function crescent(k: Kit, x: number, y: number, z: number, r: number, tint: string) {
  const n = 16
  const outer = (i: number): Point => {
    const a = 0.62 + (i / n) * (2 * Math.PI - 1.24)
    return [x + r * Math.cos(a), y + r * Math.sin(a), z]
  }
  const inner = (i: number): Point => {
    const a = 0.85 + (i / n) * (2 * Math.PI - 1.7)
    return [x + r * 0.26 + r * 0.76 * Math.cos(a), y + r * 0.76 * Math.sin(a), z]
  }
  for (let i = 0; i < n; i++) quad(k, outer(i), outer(i + 1), inner(i + 1), inner(i), tint)
  for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
    strip(
      k,
      x + r * 0.5,
      y,
      x + r * (0.5 + 0.34 * Math.cos(a)),
      y + r * 0.34 * Math.sin(a),
      z,
      0.028,
      '#e9e5dc'
    )
  }
}

function shop(k: Kit, w: number) {
  const l = -w / 2,
    r = w / 2
  room(k, { l: l + 0.2, r: r - 0.2, depth: 2.6, head: 2.95, tint: '#5e564b', floor: '#77695a', skew: 0.14 })
  // Counter, menu boards and pot plants on the sill.
  k.box(-1.3, 0.55, -1.9, 2.5, 1.05, 0.6, '#33302e')
  k.box(-1.3, 1.1, -1.9, 2.6, 0.05, 0.66, '#9b8a73')
  for (const x of [-2.1, -1.2, -0.3]) {
    k.box(x, 2.2, -2.5, 0.8, 0.5, 0.05, '#1c1b1b')
    k.box(x, 2.2, -2.47, 0.72, 0.42, 0.01, 'light:#c98a4e')
  }
  table(k, 1.75, -1.5)
  for (const [i, x] of [0.95, 1.4, 1.85, 2.3].entries()) {
    k.cyl(x, 0.86, -0.24, 0.1, 0.075, 0.19, '#a9583c', 9)
    k.ball(x, 1.13 + (i % 2) * 0.07, -0.24, 0.18, 0.24, 0.16, 'grass:#57743d')
  }
  for (const x of [-1.8, -0.3, 1.5]) pendant(k, x, -1.0, 2.95, 0.5)
  const light = (span: number) => {
    k.box(0, 0.35, 0.0, span, 0.72, 0.14, scarlet)
    glazing(k, span, 0.72, 2.95, black, { mullions: [0], transom: 2.32 })
  }
  run(k, [l + 0.24, 0.02], [-0.42, 0.02], light)
  run(k, [0.48, 0.02], [r - 0.32, 0.02], light)
  doorway(k, 0.03, 0.9, 2.95, black, { transom: 2.32, kick: 0.72 })
  for (const s of [-1, 1]) k.box(0.03 + s * 0.16, 0.42, 0.03, 0.2, 0.55, 0.03, scarlet)
  k.box(r - 0.17, 1.47, 0.02, 0.33, 2.96, 0.17, scarlet)
  k.box(l + 0.12, 1.75, 0.04, 0.23, 3.5, 0.18, black)
  k.box(l + 0.12, 1.6, 0.135, 0.09, 1.9, 0.02, scarlet)
  k.tri([l + 0.05, 3.32, 0.14], [l + 0.19, 3.32, 0.14], [l + 0.12, 3.52, 0.14], '#c4222c')
  fascia(k, l + 0.24, r + 0.14, 2.95, 3.5, black, { out: 0.17 })
  crescent(k, -2.45, 3.22, 0.235, 0.21, '#c8202b')
  k.sign(-1.37, 3.2, 0.235, 1.86, 0.48, 'ARLOS', 'transparent', '#e8e6e0', 0, {
    font: 'Georgia,serif',
    weight: 700,
    height: 0.86,
    tracking: 0.05,
    border: false,
    pixelsPerMetre: 320,
  })
  k.sign(0.2, 3.2, 0.235, 1.25, 0.48, 'BBQ', 'transparent', '#cf2834', 0, {
    font: 'Georgia,serif',
    weight: 700,
    height: 0.86,
    tracking: 0.05,
    border: false,
    pixelsPerMetre: 320,
  })
  k.sign(2.0, 3.25, 0.235, 1.75, 0.2, 'TAKEAWAY & EAT IN', 'transparent', '#dcdad4', 0, {
    font: 'Arial,sans-serif',
    weight: 400,
    height: 0.74,
    border: false,
    pixelsPerMetre: 380,
  })
  for (const x of [1.55, 2.0, 2.45]) panel(k, x, 3.06, 0.236, 0.28, 0.022, x === 2 ? '#c4222c' : '#dcdad4')
  for (const [x, text] of [
    [-1.62, 'KEBABS & BURGERS'],
    [1.62, 'PIZZA & CHICKEN'],
  ] as const)
    k.sign(x, 2.12, 0.04, 1.9, 0.2, text, 'transparent', '#f2f0ea', 0, {
      font: '"Arial Black",Arial,sans-serif',
      weight: 700,
      height: 0.72,
      border: false,
      pixelsPerMetre: 340,
    })
}

const model: BuildingDetail = {
  id: 'w135032815',
  name: 'Carlos BBQ',
  aliases: ['70 Mill Road', 'Carlos Mill Road'],
  view: [1278.85, 391.95, 1274.75, 398.2, 3.5],
  wall: sooty,
  roof: slate,
  eaves: rowEaves,
  roofRise: rowRidge - rowEaves,
  mass(k, site) {
    const p = site.points
    const main: Quad = [p[2], p[3], along(p[3], p[4], 7.69), p[1]]
    const up = rowDatum - foundationLevel(site)
    // One upper sash and a blocked opening on the flank are estimates.
    const side = opening(1.5, 0.82, 4.3, 5.75, 0.1)
    const { left } = mainRange(k, site, main, {
      eaves: rowEaves + up,
      ridge: rowRidge + up,
      wall: sooty,
      right: {
        holes: [side],
        paint: (w) => {
          sashWindow(k, side.x, 5.02, -0.1, 0.82, 1.45, 2, sashPaint)
          k.box(side.x, 5.86, 0.005, 1.06, 0.22, 0.09, white)
          k.box(side.x, 4.25, 0.02, 1.06, 0.1, 0.2, white)
          k.box(-0.9, 5.02, -0.02, 0.82, 1.45, 0.03, 'stock:#a5b0ab')
          k.box(-0.9, 5.85, 0, 1.0, 0.2, 0.05, 'stock:#9aa39d')
          // The shop's red pier and signboard turn the corner for a short way.
          k.box(-w / 2 + 0.16, 1.47, 0.03, 0.33, 2.96, 0.14, scarlet)
          k.box(-w / 2 + 0.42, 3.23, 0.06, 0.86, 0.55, 0.16, black)
          k.box(-w / 2 + 0.42, 3.56, 0.08, 0.92, 0.1, 0.24, black)
          downpipe(k, w / 2 - 0.2, rowEaves, 0)
          for (const x of [0.6, 2.6]) k.box(x, 0.32, 0.005, 0.23, 0.15, 0.02, '#66645f')
        },
      },
    })
    stack(k, left, yawOf(p[2], p[3]), {
      w: 1.0,
      d: 0.82,
      foot: rowRidge - 0.75,
      top: rowRidge + 1.85,
      brick: sooty,
      pots: 4,
      rows: 2,
      pot: '#a9694c',
    })
    wing(k, site, [p[1], main[2], p[4], p[0]], {
      eaves: 4.1,
      ridge: 5.75,
      brick: sooty,
      form: 'gable',
      lights: [
        [
          [-3.6, 1.35, 0.8, 1.1],
          [0.4, 1.35, 0.8, 1.1],
        ],
        [[0.9, 1.0, 0.8, 1.25]],
        [[1.2, 1.0, 0.9, 1.25]],
      ],
      doors: [-0.7],
    })
    elevation(k, site, p[2], p[3], (w) => {
      k.at(0, up, 0, 0, () => {
        const holes = [-1.4, 1.5].map((x) => opening(x, 1.7, bay.sill - 0.05, bay.head + 0.1, 0.3))
        masonry(k, w, 2.9, rowEaves, sooty, holes, '#565049')
        for (const o of holes) smallOriel(k, o.x)
        corbels(k, [0.05], 6.36, sooty, 0.34)
        k.box(0, 6.42, 0.03, w, 0.1, 0.08, sooty)
        k.box(0, 6.18, 0.035, w - 0.02, 0.045, 0.06, black)
        gutter(k, w, rowEaves - 0.04)
      })
      shop(k, w)
      // Projecting box sign at the corner.
      const x = w / 2 - 0.12
      k.box(x, 4.35, 0.42, 0.13, 1.3, 0.6, iron)
      for (const s of [-1, 1])
        k.at(x + s * 0.07, 0, 0.42, (s * Math.PI) / 2, () => {
          panel(k, 0, 4.58, 0, 0.52, 0.76, '#d8352f')
          k.sign(0, 4.72, 0.004, 0.5, 0.2, 'CARLOS', 'transparent', '#2a1512', 0, {
            weight: 700,
            border: false,
            height: 0.6,
            pixelsPerMetre: 420,
          })
          k.sign(0, 4.5, 0.004, 0.5, 0.2, 'BBQ', 'transparent', '#2a1512', 0, {
            weight: 700,
            border: false,
            height: 0.6,
            pixelsPerMetre: 420,
          })
          k.sign(0, 3.95, 0.004, 0.5, 0.22, 'OPEN', 'transparent', '#d9a53c', 0, {
            weight: 700,
            border: false,
            height: 0.7,
            pixelsPerMetre: 420,
          })
        })
    })
    apron(k, site, p[2], p[3], 'w1530338643', [0, 0.9])
    apron(k, site, p[3], p[4], 'w143954795')
    return true
  },
}
export default model
