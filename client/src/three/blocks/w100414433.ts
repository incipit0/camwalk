import {
  boxDormer,
  flatArch,
  houseSash,
  iron,
  outline,
  paint,
  panelledDoor,
  pitch,
  pots,
  shaft,
} from '../regional/jesusLaneHouses'
import { collegeWalls } from '../regional/jesusLaneWork'
import { laneApron } from '../regional/wesleyCourt'
import type { Kit } from '../kit'
import { elevation, masonry, opening, panel, stroke, type Opening } from './botolphMasonry'
import type { BuildingDetail } from './types'

// 32 Jesus Lane. Mid-18th century, brown brick with red dressings, five close
// bays and a door off centre. Historic England 1331854.
// https://commons.wikimedia.org/wiki/File:32_Jesus_Lane,_Cambridge.jpg (14 August 2022)
// https://www.geograph.org.uk/photo/3901981 (7 December 2013)
// https://www.geograph.org.uk/photo/3803777 (6 October 2013, from the west)
// The parapet, dormers and stacks are fitted to the 2022 view, 3803777 and
// the views of No. 31 together. Heights keep the scale of this front, about
// 0.4 m above the Environment Agency surface at the ridge.
const brown = 'stock:#a18d87',
  red = 'brick:#a59791',
  sootyRed = 'brick:#8d8583',
  cream = '#cfc8b8',
  clay = '#9c523a'
const both = [-1, 1]
const coping = 11.2,
  kerb = 12.55,
  ridge = 14,
  flues = 14.6
export const bays = [-3.59, -1.55, 0.4, 2.38, 4.24]

// Red bricks tooth into the brown wall in blocks of three courses.
function jambs(k: Kit, o: Opening) {
  const block = 3 * (3 / 38)
  const n = Math.ceil((o.head - o.sill) / block)
  for (const s of both)
    for (let i = 0; i < n; i++) {
      const low = o.sill + i * block,
        high = Math.min(o.head, low + block),
        w = i % 2 ? 0.14 : 0.26
      panel(k, o.x + s * (o.w / 2 + w / 2), (low + high) / 2, 0.006, w, high - low, red)
    }
}

function doorcase(k: Kit, x: number, floor: number) {
  const low = floor + 0.04
  panelledDoor(k, x, low, 0.96, 2.46, -0.1, 'enamel:#15161a', [
    [0.05, 0.3],
    [0.42, 0.76],
    [0.81, 0.95],
  ])
  k.sign(x, floor + 1.98, -0.062, 0.16, 0.1, '32', 'transparent', '#c9c6bb', 0, {
    height: 0.8,
    border: false,
    pixelsPerMetre: 900,
  })
  // Rectangular fanlight: one ring crossed by arcs from each corner.
  panel(k, x, 2.79, -0.09, 0.96, 0.42, 'glass:#2b3034')
  const line = (points: [number, number][]) =>
    points
      .slice(1)
      .forEach(([u, v], i) => stroke(k, x + points[i][0], points[i][1], x + u, v, -0.075, 0.024, paint))
  for (const s of both) {
    line(
      [0, 1, 2, 3, 4, 5].map((i) => [
        s * 0.46 * Math.cos((i * Math.PI) / 10),
        2.6 + 0.4 * Math.sin((i * Math.PI) / 10),
      ])
    )
    line(
      [0, 1, 2, 3, 4, 5].map((i) => [
        s * (0.47 - 0.47 * Math.sin((i * Math.PI) / 10)),
        2.6 + 0.4 * Math.cos((i * Math.PI) / 10),
      ])
    )
    line([
      [0, 2.6],
      [s * 0.46, 2.98],
    ])
    k.box(x + s * 0.6, (3.12 + floor) / 2, 0.03, 0.24, 3.12 - floor, 0.12, cream)
    k.box(x + s * 0.5, (3.02 + floor) / 2, 0.02, 0.05, 3.02 - floor, 0.17, paint)
    k.box(x + s * 0.83, (3 + floor) / 2, 0.025, 0.17, 3 - floor, 0.1, cream)
    k.box(x + s * 0.74, floor + 0.16, 0.05, 0.46, 0.32, 0.16, cream)
    // Scrolled bracket on a small ear.
    k.box(x + s * 0.83, 3.25, 0.12, 0.14, 0.4, 0.2, cream)
    k.cyl(x + s * 0.83, 3.4, 0.2, 0.09, 0.09, 0.15, cream, 10, 0, 0, Math.PI / 2)
    k.cyl(x + s * 0.83, 3.1, 0.13, 0.06, 0.06, 0.15, cream, 8, 0, 0, Math.PI / 2)
  }
  k.box(x, 2.56, -0.06, 0.98, 0.06, 0.1, paint)
  k.box(x, 3.09, 0.03, 1.44, 0.18, 0.13, cream)
  k.box(x, 3.29, 0.02, 1.5, 0.24, 0.1, cream)
  k.box(x, 3.49, 0.16, 1.98, 0.08, 0.34, cream)
  k.box(x, 3.57, 0.19, 2.08, 0.09, 0.42, cream)
  k.box(x, 3.64, 0.19, 2.12, 0.05, 0.46, 'metal:#4c5054')
  k.box(x, floor + 0.01, 0.06, 1.1, 0.1, 0.34, 'stone:#d5cbb8')
}

// A long stack two bricks thick. Two courses oversail below three plain ones.
function flueWall(k: Kit, x: number, front: number, back: number, top: number, wide: number) {
  const z = (front + back) / 2,
    d = front - back
  k.box(x, (10.9 + top) / 2, z, wide, top - 10.9, d, sootyRed)
  k.box(x, top - 0.31, z, wide + 0.09, 0.15, d + 0.09, 'brick:#7a7373')
}

// Cream pot carrying a slatted metal cowl.
function cowl(k: Kit, x: number, z: number, base: number, tall: number) {
  const cream = '#c4a983'
  k.cyl(x, base + tall / 2, z, 0.12, 0.15, tall, cream, 8)
  k.cyl(x, base + tall + 0.02, z, 0.15, 0.15, 0.06, cream, 8)
  k.cyl(x, base + tall + 0.17, z, 0.09, 0.09, 0.26, '#3a3532', 8)
  for (let i = 0; i < 4; i++) k.cyl(x, base + tall + 0.08 + i * 0.07, z, 0.14, 0.14, 0.024, cream, 8)
}

const model: BuildingDetail = {
  id: 'w100414433',
  name: '32 Jesus Lane',
  view: [325, -503.3, 324.2, -515.05, 6],
  mass(k, site) {
    const p = site.points
    // Run the flags on behind the garden wall, which starts at this corner.
    const run = Math.hypot(p[0][0] - p[3][0], p[0][1] - p[3][1])
    const past = (i: 0 | 1) => p[0][i] + (1.6 / run) * (p[0][i] - p[3][i])
    laneApron(k, p[3], [past(0), past(1)])
    // The garden wall runs on from this corner to Jesus College.
    collegeWalls(k)
    elevation(k, site, p[3], p[0], (w, base, grade) => {
      const windows = [
        ...bays.filter((_, i) => i !== 3).map((x) => opening(x, 1.04, 1.22, 3.02, 0.1)),
        ...bays.map((x) => opening(x, 1.06, 4.52, 6.64, 0.1)),
        ...bays.map((x) => opening(x, 1.01, 7.98, 9.36, 0.1)),
      ]
      const door = opening(bays[3], 0.98, base, 3, 0.12)
      masonry(k, w, base, coping - 0.05, brown, [...windows, door], paint)
      // Every sash had its white blind down when the front was photographed.
      for (const o of windows) {
        houseSash(k, o, { glass: 'glass:#a7aeac', sill: cream })
        jambs(k, o)
        flatArch(k, o, 0.36, 0.1, red, 0.007)
      }
      doorcase(k, door.x, grade(door.x))
      for (const s of both)
        for (let i = 0; i < 42; i++) {
          const run = i % 2 ? 0.42 : 0.6
          panel(k, s * (w / 2 - run / 2), 0.32 + (i + 0.5) * 0.2368, 0.005, run, 0.2368, red)
        }
      // Black-painted foot above a red brick base.
      for (const [a, b] of [
        [-w / 2, door.x - 0.95],
        [door.x + 0.95, w / 2],
      ]) {
        panel(k, (a + b) / 2, 0.42, 0.012, b - a, 0.2, 'brick:#4d4a4c')
        k.box((a + b) / 2, (0.3 + base) / 2, 0.02, b - a, 0.3 - base, 0.09, 'brick:#9d857b')
      }
      for (const [a, b] of [
        [-w / 2, door.x - 1.02],
        [door.x + 1.02, w / 2],
      ])
        k.box((a + b) / 2, 3.575, 0.02, b - a, 0.29, 0.08, cream)
      for (const [y, h, d] of [
        [10.1, 0.12, 0.12],
        [10.24, 0.16, 0.22],
        [10.4, 0.14, 0.36],
        [10.49, 0.05, 0.44],
      ])
        k.box(0, y, d / 2 - 0.04, w + d * 0.5, h, d, paint)
      // Eight courses of plain red brick stand above the cornice.
      panel(k, 0, (10.5 + coping - 0.03) / 2, 0.008, w, coping - 10.53, red)
      k.box(0, coping, -0.12, w + 0.04, 0.08, 0.36, 'stone:#9b9184')
      const l = -w / 2,
        r = w / 2
      // Steep slates to a kerb, an easy pitch to the ridge, one long fall behind.
      pitch(k, l, r, [-0.3, coping - 0.1], [-1.3, kerb])
      pitch(k, l, r, [-1.3, kerb], [-4.4, ridge])
      pitch(k, l, r, [-9.36, 10.6], [-4.4, ridge])
      k.box(0, kerb + 0.02, -1.3, w, 0.1, 0.16, 'metal:#a9adaf')
      k.box(0, ridge + 0.02, -4.4, w, 0.09, 0.24, 'slate:#6f7072')
      for (const x of [-2.73, 0.4, 3.31]) boxDormer(k, x, -0.42, 1.26, coping, 12.24, 1.1, 1)
      // One level wall of flues runs back along the boundary with No. 31. It
      // steps out over that roof below a second row of pots.
      flueWall(k, l + 0.24, -1.6, -6.8, flues, 0.52)
      flueWall(k, l + 0.08, -5.3, -6.75, flues - 0.02, 0.5)
      pots(
        k,
        [-2.3, -3.15].map((z): [number, number] => [l + 0.24, z]),
        flues - 0.02,
        clay,
        0.66
      )
      pots(k, [[l + 0.24, -1.86]], flues - 0.02, clay, 0.95)
      cowl(k, l + 0.24, -2.72, flues - 0.02, 0.85)
      pots(
        k,
        [-5.55, -6, -6.45].map((z): [number, number] => [l + 0.1, z]),
        flues - 0.02,
        clay
      )
      // The east stack is shorter, with four cream pots and one tall cowl.
      flueWall(k, r - 0.33, -1.6, -4.2, 14.2, 0.56)
      cowl(k, r - 0.33, -1.88, 14.18, 1.5)
      pots(
        k,
        [-2.5, -3.15, -3.8].map((z): [number, number] => [r - 0.33, z]),
        14.18,
        '#c4a983',
        0.74
      )
      shaft(k, r - 0.36, -6.4, 0.66, 1.2, 10.9, 13.7, sootyRed)
      for (const s of both) k.box(s * (w / 2 - 0.2), 12.01, -0.68, 0.38, 1.86, 0.16, 'stone:#a39d90', -0.5)
    })
    const profile = (w: number, flip: boolean): [number, number][] => {
      const top: [number, number][] = [
        [0, coping],
        [0.3, coping + 0.01],
        [1.3, kerb + 0.14],
        [4.4, ridge + 0.15],
        [w, 10.72],
      ]
      return flip ? top.map(([a, b]): [number, number] => [w - a, b]).reverse() : top
    }
    elevation(k, site, p[0], p[1], (w, base, grade) => {
      // Brick closes the last few centimetres to the garden wall.
      const foot = grade(-w / 2)
      k.box(-w / 2 - 0.06, foot + 1.1, 0.036, 0.3, 3, 0.08, 'brick:#8f9791')
      outline(k, w, base, profile(w, false), brown, 'metal:#777b7c')
      k.box(-w / 2 + 0.16, 5.2, 0.06, 0.08, 10, 0.08, iron)
    })
    elevation(k, site, p[2], p[3], (w, base) => outline(k, w, base, profile(w, true), brown, 'metal:#777b7c'))
    // The garden front is not photographed. Its even sashes are an estimate.
    elevation(k, site, p[1], p[2], (w, base) => {
      const holes = [-3.8, -1.3, 1.3, 3.8].flatMap((x) => [
        opening(x, 1.04, 1.2, 3, 0.1),
        opening(x, 1.04, 4.5, 6.6, 0.1),
        opening(x, 1, 7.95, 9.35, 0.1),
      ])
      masonry(k, w, base, 10.62, brown, holes, paint)
      for (const o of holes) {
        houseSash(k, o, { sill: cream })
        flatArch(k, o, 0.33, 0.1, red, 0.007)
      }
      k.box(0, 10.58, 0.08, w, 0.14, 0.24, iron)
    })
    return true
  },
}
export default model
