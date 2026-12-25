import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  apron,
  corbels,
  cornerRow,
  doorway,
  downpipe,
  elevation,
  fascia,
  glazing,
  gutter,
  limed,
  mainRange,
  masonry,
  opening,
  panel,
  pendant,
  room,
  run,
  sash,
  slate,
  strip,
  table,
  white,
  type Quad,
} from '../regional/millTenisonShops'
import type { BuildingDetail } from './types'

// 82 Mill Road. White-painted brick with stepped brackets and a shopfront
// between red brick piers. It was grey in December 2020 and pale green in the
// view of 28 July 2023, which gives the paint, the roundel on the door light
// and the square hanging board. The hygiene register names a later tenant in
// 2025 and no photograph shows that sign, so only the number is lettered.
// https://www.geograph.org.uk/photo/7873659
// https://www.geograph.org.uk/photo/6713646
// https://www.geograph.org.uk/photo/1632839
const green = '#7f9d8b',
  brick = 'brick:#e6e0cc',
  brown = '#4d2c20'
const { datum, eaves, ridge } = cornerRow

function shop(k: Kit, w: number) {
  const l = -w / 2,
    r = w / 2
  room(k, { l: l + 0.12, r: 1.24, depth: 2.7, head: 3.0, tint: '#575650', floor: '#8a6e50' })
  // Timber counter, hanging lamps and planting behind the window.
  k.box(-1.0, 0.95, -0.5, 2.1, 0.06, 0.45, '#a87443')
  k.box(-1.2, 0.5, -0.62, 1.4, 0.82, 0.05, '#8c5f38')
  for (const x of [-2.0, 0.0]) k.box(x, 0.48, -0.5, 0.05, 0.92, 0.4, '#d8d6cf')
  table(k, -1.2, -1.75)
  for (const x of [-1.5, 0.75]) pendant(k, x, -0.6, 3.0, 0.72, '#8a8d8c')
  for (const [x, y] of [
    [-1.98, 1.12],
    [-0.8, 1.1],
  ]) {
    k.cyl(x, y - 0.03, -0.45, 0.09, 0.07, 0.16, '#6c7f86', 9)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      k.rod(
        x,
        y,
        -0.45,
        x + 0.15 * Math.cos(a),
        y + 0.17 + 0.03 * (i % 4),
        -0.45 + 0.13 * Math.sin(a),
        0.014,
        'grass:#5c7a40',
        5
      )
    }
  }
  for (let i = 0; i < 6; i++)
    k.ball(-1.0 + 0.05 * Math.sin(i * 2), 2.85 - i * 0.16, -0.5, 0.09, 0.1, 0.08, 'grass:#5c7a40')
  const wallAt = (a: number, b: number, bottom: number, top: number) =>
    k.box((a + b) / 2, (bottom + top) / 2, -0.06, b - a, top - bottom, 0.16, brick)
  wallAt(l + 0.01, -2.2, 0, 3.0)
  wallAt(-2.2, 0.26, -0.05, 0.56)
  wallAt(1.24, 1.52, 0, 3.0)
  wallAt(1.52, 2.36, 2.22, 3.0)
  wallAt(2.36, r - 0.01, 0, 3.0)
  run(k, [-2.2, 0], [0.26, 0], (s) =>
    glazing(k, s, 0.54, 3.0, green, { mullions: [-0.05], stile: 0.06, rail: 0.07 })
  )
  doorway(k, 0.75, 0.98, 3.0, green, { transom: 2.2, kick: 0.36, hand: -1 })
  doorway(k, 1.94, 0.84, 2.22, '#3a2219', { leaf: brown, solid: true, transom: 2.2, z: -0.05, hand: 1 })
  fascia(k, l + 0.02, r - 0.02, 3.0, 3.6, green, { out: 0.1 })
  for (const x of [-1.2, 0, 1.2]) panel(k, x, 3.31, 0.152, 0.012, 0.5, '#6f8b7a')
  // The number in a ring, painted on the glass over the shop door.
  k.sign(0.75, 2.58, 0.004, 0.4, 0.26, '82', 'transparent', '#e4e8e2', 0, {
    font: 'Arial,sans-serif',
    weight: 400,
    height: 0.86,
    border: false,
    pixelsPerMetre: 420,
  })
  for (let i = 0; i < 24; i++) {
    const [u, v] = [i, i + 1].map((j) => (j * Math.PI) / 12)
    strip(
      k,
      0.75 + 0.27 * Math.cos(u),
      2.58 + 0.27 * Math.sin(u),
      0.75 + 0.27 * Math.cos(v),
      2.58 + 0.27 * Math.sin(v),
      0.003,
      0.02,
      '#e4e8e2'
    )
  }
  // Square black board on the pier. Its name has gone out of date.
  k.box(1.38, 2.86, 0.16, 0.03, 0.03, 0.42, '#26282a')
  k.box(1.38, 2.6, 0.24, 0.035, 0.46, 0.46, '#1f2122')
}

const model: BuildingDetail = {
  id: 'w135032813',
  name: '82 Mill Road',
  view: [1308.9, 411.45, 1304.85, 417.8, 3.5],
  wall: limed,
  roof: slate,
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    // Close the 15 cm survey gap to the corners of 84 and 80.
    const a: Vec2 = [1307, 419.2],
      b: Vec2 = [1302.7, 416.4]
    const main: Quad = [a, b, p[3], [1302.7, 426]]
    const up = datum - foundationLevel(site)
    mainRange(k, site, main, {
      eaves: eaves + up,
      ridge: ridge + up,
      wall: limed,
      rear: [
        opening(-1.1, 0.85, 4.3, 5.7, 0.1),
        opening(1.1, 0.85, 4.3, 5.7, 0.1),
        opening(-1.1, 0.95, 0.95, 2.3, 0.1),
      ],
    })
    elevation(k, site, a, b, (w) => {
      k.at(0, up, 0, 0, () => {
        const holes = [-0.93, 0.92].map((x) => opening(x, 0.88, 4.5, 6.06, 0.1))
        masonry(k, w, 2.95, eaves, limed, holes, '#b7b3a7')
        for (const o of holes) {
          sash(k, o, 2, { head: 0, curtain: 0.55 })
          k.box(o.x, 6.12, 0.0, 1.02, 0.12, 0.06, white)
          k.box(o.x, 6.2, 0.0, 0.16, 0.08, 0.055, white)
          strip(k, o.x, 6.19, o.x, 6.34, 0.012, 0.03, '#d8d3c6')
          strip(k, o.x - 0.06, 6.28, o.x + 0.06, 6.28, 0.012, 0.024, '#d8d3c6')
        }
        corbels(k, [-1.72, 0, 1.72], 6.56, limed, 0.4, 0.25)
        k.box(0, 6.62, 0.025, w, 0.14, 0.08, limed)
        gutter(k, w, eaves - 0.04)
        downpipe(k, w / 2 - 0.08, eaves - 0.04, 0.1)
      })
      shop(k, w)
    })
    apron(k, site, a, b, 'w1530338643')
    return true
  },
}
export default model
