import {
  archRing,
  fanlight,
  flatArch,
  houseSash,
  iron,
  leadwork,
  outline,
  paint,
  panelledDoor,
  pitch,
  roundHead,
  tripartite,
} from '../regional/jesusLaneHouses'
import { laneApron } from '../regional/wesleyCourt'
import type { Kit } from '../kit'
import { elevation, masonry, opening, panel, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 31 Jesus Lane. Early 19th-century gault brick front with a wide three-part
// window in the west bay. Historic England 1099933.
// https://commons.wikimedia.org/wiki/File:31_Jesus_Lane.jpg (29 September 2016)
// https://www.geograph.org.uk/photo/7017913 (13 November 2021, the arcaded stack)
// https://www.geograph.org.uk/photo/4432547 (16 April 2015)
const gault = 'stock:#b9b5ab',
  pale = 'stock:#efe6c9',
  sooty = 'stock:#605e5b',
  white = 'paintedStock:#efebe0'
const both = [-1, 1]

// Four small arches, one taller arch, then four more. Sky shows through
// the row, above corbelled brick ribs.
export const arcade = [-1.59, -1.26, -0.93, -0.6, 0, 0.6, 0.93, 1.26, 1.59]
function arcadedStack(k: Kit, x: number, z: number) {
  const wide = 3.76,
    deep = 0.58,
    sill = 12.62,
    top = 13.34
  k.at(x, 0, z, 0, () => {
    k.box(0, 11.2, 0, wide - 0.16, 2.6, deep - 0.12, sooty)
    k.box(0, sill - 0.08, 0, wide, 0.16, deep, sooty)
    for (const y of [12.38, 12.27]) k.box(0, y, 0, wide - (12.45 - y) * 0.7, 0.055, deep - 0.04, sooty)
    let left = -wide / 2
    for (const u of [...arcade, wide / 2 + 0.12]) {
      const half = u === 0 ? 0.14 : 0.115
      const right = Math.min(wide / 2, u - half)
      k.box((left + right) / 2, (sill + 13.1) / 2, 0, right - left, 13.1 - sill, deep, sooty)
      left = u + half
      if (u > wide / 2) continue
      // Curved shoulders close the head of each opening on both faces.
      const spring = u === 0 ? 12.92 : 12.88
      for (const turn of [0, Math.PI])
        k.at(u, 0, 0, turn, () => roundHead(k, 0, spring, half, half, deep / 2, sooty, '#4d473f', deep / 2))
      const crown = spring + half
      k.box(u, (crown + 13.1) / 2, 0, 2 * half, 13.1 - crown, deep, sooty)
      for (const s of both) k.box(u - 0.165, 12.4, s * (deep / 2 - 0.03), 0.09, 0.3, 0.06, sooty)
    }
    k.box(0, 13.15, 0, wide, 0.1, deep, sooty)
    k.box(0, 13.25, 0, wide - 0.1, 0.12, deep - 0.08, sooty)
    k.box(0, top, 0, 0.42, 0.1, deep - 0.12, sooty)
  })
}

function doorcase(k: Kit, x: number, floor: number) {
  const spring = 2.28
  roundHead(k, x, spring, 0.56, 0.54, 0.2, gault, white)
  // Two flat orders around a plain fan, all painted.
  archRing(k, x, spring, 0.56, 0.54, 0.24, 0.014, white)
  archRing(k, x, spring, 0.78, 0.76, 0.4, 0.034, white)
  for (const [r, wide] of [
    [0.56, 0.05],
    [0.78, 0.022],
  ])
    archRing(k, x, spring, r, r - 0.02, wide, 0.036, '#c9c3b5')
  for (const s of both) {
    panel(k, x + s * 0.7, (spring + floor) / 2, 0.022, 0.28, spring - floor, white, 0.75, 1)
    k.box(x + s * 0.98, spring + 0.02, 0.03, 0.42, 0.09, 0.09, paint)
    k.box(x + s * 0.7, floor + 0.12, 0.03, 0.32, 0.26, 0.09, paint)
    k.box(x + s * 0.845, (spring + floor) / 2, 0.02, 0.014, spring - floor, 0.02, '#c9c3b5')
  }
  fanlight(k, x, spring + 0.03, 0.54, 0.5, -0.17, 0)
  k.box(x, spring - 0.005, -0.15, 1.12, 0.07, 0.1, paint)
  panelledDoor(k, x, floor + 0.05, 1.08, 2.18, -0.17, 'enamel:#20242b', [
    [0.05, 0.38],
    [0.48, 0.93],
  ])
  k.sign(x, floor + 1.72, -0.132, 0.16, 0.1, '31', 'transparent', '#a9a395', 0, {
    height: 0.8,
    border: false,
    pixelsPerMetre: 900,
  })
  k.box(x, floor + 0.02, -0.02, 1.2, 0.1, 0.36, 'stone:#d5cbb8')
}

const model: BuildingDetail = {
  id: 'w100414432',
  name: '31 Jesus Lane',
  view: [312, -506.3, 312.9, -516.5, 5.6],
  mass(k, site) {
    const p = site.points
    laneApron(k, p[5], p[0])
    elevation(k, site, p[5], p[0], (w, base, grade) => {
      const windows = [
        [opening(-2.75, 2.27, 1.04, 2.97, 0.11), opening(3.65, 1.18, 1.04, 2.97, 0.11)],
        [
          opening(-2.75, 2.27, 4.42, 6.72, 0.11),
          opening(0.67, 1.2, 4.42, 6.72, 0.11),
          opening(3.65, 1.2, 4.42, 6.72, 0.11),
        ],
        [
          opening(-2.75, 1.98, 8.22, 9.72, 0.11),
          opening(0.67, 1.04, 8.22, 9.72, 0.11),
          opening(3.65, 1.02, 8.22, 9.72, 0.11),
        ],
      ]
      const door = opening(0.67, 1.12, base, 2.82, 0.2)
      masonry(k, w, base, 10.2, gault, [...windows.flat(), door], paint)
      for (const o of windows.flat()) {
        if (o.w > 1.5) tripartite(k, o)
        else houseSash(k, o)
        flatArch(k, o, 0.34, 0.26, white, 0.02)
      }
      doorcase(k, door.x, grade(door.x))
      // Paler bricks at the west angle, a sooty foot and three air bricks.
      for (let i = 0; i < 31; i++)
        panel(k, -w / 2 + (i % 2 ? 0.12 : 0.18), 0.5 + i * 0.31, 0.004, i % 2 ? 0.24 : 0.36, 0.155, pale)
      panel(
        k,
        (-w / 2 - 0.05) / 2,
        (0.42 + base) / 2,
        0.005,
        w / 2 - 0.05,
        0.42 - base,
        'stock:#77746f',
        0.7,
        0.95
      )
      panel(
        k,
        (w / 2 + 1.4) / 2,
        (0.42 + base) / 2,
        0.005,
        w / 2 - 1.4,
        0.42 - base,
        'stock:#77746f',
        0.7,
        0.95
      )
      for (const x of [-3.1, -1.1, 2.4, 4.4]) k.box(x, 0.27, 0.008, 0.24, 0.13, 0.02, '#8b5a45')
      k.box(0, 3.505, 0.02, w, 0.31, 0.08, white)
      k.sign(-w / 2 + 0.95, 4.62, 0.02, 0.86, 0.16, 'JESUS LANE', '#ece7d6', '#24211d', 0, {
        font: 'Georgia,serif',
        height: 0.62,
        smallCaps: true,
        pixelsPerMetre: 380,
      })
      // Eaves cornice on small blocks, then a black gutter pipe at the west end.
      k.box(0, 10.32, 0.12, w, 0.09, 0.3, paint)
      k.box(0, 10.42, 0.17, w, 0.12, 0.42, paint)
      for (let i = 0; i < 26; i++) k.box(((i + 0.5) / 26 - 0.5) * w, 10.235, 0.12, 0.09, 0.09, 0.22, paint)
      k.box(-w / 2 + 0.06, 5.1, 0.07, 0.085, 10.1, 0.085, 'metal:#8d9092')
      const l = -w / 2,
        r = w / 2
      pitch(k, l - 0.05, r, [0.34, 10.46], [-2.9, 11.72])
      pitch(k, l, r, [-4.65, 10.3], [-2.9, 11.72])
      k.box(0, 11.74, -2.9, w, 0.09, 0.22, 'slate:#6f7072')
      k.box(l + 0.05, 11.88, -2.85, 0.3, 0.22, 0.4, 'stone:#b8ab90')
      // Behind the valley the roofs meet the taller court buildings.
      const inner = l + 6.84
      pitch(k, l, inner, [-4.65, 10.3], [-6.62, 10.95])
      pitch(k, inner, r, [-4.65, 10.3], [-7, 11.3], 'slate:#b98a70')
      pitch(k, inner, r, [-9.2, 9.7], [-7, 11.3], 'slate:#b98a70')
      sheet(k, [inner, 9, -6.6], [inner, 9, -9.2], [inner, 9.7, -9.2], [inner, 11.3, -7], '#d9d3c4')
      arcadedStack(k, -0.15, -4.95)
    })
    // West gable, exposed above the lane where the Gutteridge front steps back.
    elevation(k, site, p[4], p[5], (w, base) => {
      outline(
        k,
        w,
        base,
        [
          [0, 10.95],
          [1.97, 10.3],
          [3.72, 11.72],
          [w, 10.42],
        ],
        gault,
        leadwork
      )
      k.box(w / 2 - 0.12, 5.1, 0.07, 0.085, 10.1, 0.085, iron)
    })
    // The north wing is a 17th-century timber frame under plaster. Its
    // windows and exact height are an estimate.
    elevation(k, site, p[1], p[2], (w, base) => {
      const lights = [
        opening(-0.9, 1, 1.1, 2.6, 0.09),
        opening(0.95, 1, 1.1, 2.6, 0.09),
        opening(-0.9, 1, 4.3, 5.8, 0.09),
        opening(0.95, 1, 4.3, 5.8, 0.09),
      ]
      masonry(k, w, base, 9.7, 'plaster:#ded7c8', lights, paint)
      for (const o of lights) houseSash(k, o)
      k.box(0, 9.7, 0.08, w, 0.12, 0.22, iron)
    })
    for (const i of [2, 3])
      elevation(k, site, p[i], p[i + 1], (w, base) =>
        masonry(k, w, base, i === 2 ? 9.7 : 10.3, i === 2 ? 'plaster:#ded7c8' : gault)
      )
    elevation(k, site, p[0], p[1], (w, base) => {
      outline(
        k,
        w,
        base,
        [
          [0, 10.42],
          [2.9, 11.72],
          [4.65, 10.3],
          [7, 11.3],
          [w, 9.7],
        ],
        gault
      )
    })
    return true
  },
}
export default model
