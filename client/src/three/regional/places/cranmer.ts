import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { deck, face, grid, rect } from '../cranmerParts'
import { bench } from '../girtonGarden'
import { panel } from '../hughesHall'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'
import { hall, house, seat, tubs } from './plans/cranmer'

// Terraces of Leckhampton House and the two small footprints behind it.
// Terrace, seat, half-barrels and the shrubs at the foot of the wings: Cambridge 2000,
// photograph of 20 July 2000. Paving before the dining hall: 22 April 2017.
// http://www.cambridge2000.com/cambridge2000/html/0007/P7201772.html
// http://www.cambridge2000.com/cambridge2000/html/2017/P4229010m.html
// Laundry and recycling store: the college map of 2024 names it and draws a brown roof of
// narrow strips, with a grey annexe and its roof lights. The lidar of December 2019 has
// flat roofs at 2.45 m and 2.7 m. No photograph of the walls was found, so the upright
// slats, the doors and the pale annexe are estimates.
// https://www.corpus.cam.ac.uk/sites/default/files/downloads/leckhampton_map2024.pdf
// The footprint w148617058 has no building any more. A low brick store with dark openings
// still shows there behind the Kho Building in July 2012, but both the lidar of 2019 and
// the map of 2024 leave it out. The mapped outline stays closed to walkers, so a border
// of shrubs fills it. The border is an estimate.
// http://www.cambridge2000.com/cambridge2000/html/2012/P72257219e.html
const york = 'flags:#bdb5a3',
  pale = 'flags:#cbc1ab',
  soil = 'matte:#5b4a3b',
  timber = 'matte:#8d7a62',
  dark = 'metal:#3b4046',
  felt = 'matte:#6c6e6d',
  leaves = ['#55733d', '#6f8a4c', '#465f35', '#8a8f5c']

const area = (k: Kit, at: typeof house, y: number, finish: string, ...ring: Vec2[]) =>
  pave(
    k,
    ring.map(([u, v]) => at(u, v)),
    y,
    finish
  )

/** Long store behind vertical slats, with a plain annexe to the north. */
function store(k: Kit) {
  grid(k, [-1163, 246.6], 10.2, () => {
    const [w, near, far] = [28.62, 5.92, -0.05]
    const slats = (a: Vec2, b: Vec2, gaps: Vec2[] = []) =>
      face(k, a, b, (wide) => {
        panel(k, 0, wide, -0.4, 2.45, -0.05, 'matte:#4f463b')
        const n = Math.round(wide / 0.26)
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) * wide) / n
          if (!gaps.some(([l, r]) => x > l && x < r)) k.box(x, 1.16, 0, 0.15, 2.4, 0.05, timber)
        }
        for (const [l, r] of gaps) {
          k.box((l + r) / 2, 1.05, -0.01, r - l - 0.06, 2.1, 0.05, dark)
          k.box((l + r) / 2, 1.05, 0.03, 0.03, 2.1, 0.03, timber)
          k.box((l + r) / 2 + 0.16, 1.05, 0.05, 0.03, 0.3, 0.04, 'metal:#c3c5c4')
        }
        k.box(wide / 2, 2.44, 0.03, wide + 0.16, 0.2, 0.14, dark)
      })
    slats(
      [0, near],
      [w, near],
      [
        [4.2, 6.1],
        [13.1, 15],
        [21.9, 23.8],
      ]
    )
    slats([w, near], [w, far])
    slats([0, far], [0, near])
    deck(k, rect(0, w, far, near), 2.46, 'matte:#7a6249')
    const annexe = (a: Vec2, b: Vec2, doors = false) =>
      face(k, a, b, (wide) => {
        panel(k, 0, wide, -0.4, 2.7, 0, 'render:#b9b8b1')
        k.box(wide / 2, 2.68, 0.02, wide + 0.1, 0.14, 0.08, dark)
        if (doors) for (const x of [2.5, 7.9, 13.2]) k.box(x, 1.05, 0.02, 1.8, 2.1, 0.05, dark)
      })
    annexe([26.88, far], [26.88, -4.3])
    annexe([26.88, -4.3], [10.94, -4.3], true)
    annexe([10.94, -4.3], [10.94, far])
    annexe([w, far], [26.88, far])
    annexe([10.94, far], [0, far])
    annexe([10.94, far], [26.88, far])
    deck(k, rect(10.94, 26.88, -4.3, far), 2.7, felt)
    for (const x of [13, 16.8, 20.6, 24.4]) k.box(x, 2.78, -2.2, 1, 0.16, 1.2, 'glass:#5b666c')
  })
}

/** Border of shrubs and tall perennials with a timber edge. */
function border(k: Kit, site: Feature) {
  terrain(k, () => {
    const [a, b, c, d] = site.points
    pave(k, [a, b, c, d], 0.05, soil)
    const n = 21
    for (let i = 0; i < n; i++)
      for (let row = 0; row < 2; row++) {
        const t = (i + (row ? 0.72 : 0.38)) / (n + 0.1),
          s = row ? 0.72 : 0.28
        const at = (j: 0 | 1) => (a[j] + (b[j] - a[j]) * t) * (1 - s) + (d[j] + (c[j] - d[j]) * t) * s
        shrub(k, at(0), at(1), 0.65 + ((i * 7 + row * 3) % 5) * 0.16, leaves[(i * 5 + row * 2) % 4])
      }
  })
}

function* terrace(k: Kit) {
  // The paving takes in the mapped loop. It lies just below the paths which reach it.
  area(
    k,
    house,
    -0.012,
    york,
    [4.9, 12.2],
    [6.05, 12.2],
    [6.05, 10.05],
    [18.03, 10.05],
    [18.03, 12.2],
    [19.2, 12.2],
    [19.2, 20.2],
    [4.9, 20.2]
  )
  yield
  area(k, house, -0.012, york, [-0.6, 12.2], [4.9, 12.2], [4.9, 13.9], [-0.6, 13.9])
  area(k, house, -0.012, york, [19.2, 12.2], [24.2, 12.2], [24.2, 13.9], [19.2, 13.9])
  yield
  area(k, hall, -0.012, pale, [11.6, 4.62], [29.4, 4.62], [29.2, 7.3], [11.6, 7.3])
  yield
  terrain(k, () => {
    for (const [i, [x, z]] of tubs.entries()) {
      k.cyl(x, 0.24, z, 0.34, 0.28, 0.5, 'matte:#6b4c33', 12)
      for (const y of [0.12, 0.4]) k.cyl(x, y, z, 0.29 + y * 0.1, 0.28 + y * 0.1, 0.05, dark, 12)
      shrub(k, x, z, 0.92 - (i % 2) * 0.08, leaves[i % 2])
    }
    k.at(seat[0], 0, seat[1], (-11 * Math.PI) / 180, () => bench(k, 'matte:#a39c8c'))
  })
  yield
  // Shrubs at the foot of the wings
  for (const [i, [u, size]] of [
    [0.6, 1.6],
    [1.9, 1],
    [19, 1.1],
    [20.2, 0.8],
    [21.7, 0.7],
    [23, 1.2],
  ].entries())
    shrub(k, ...house(u, 12.75), size, leaves[(i * 3) % 4])
}

const place: Place = {
  paint: terrace,
  homes: { w148617057: store, w148617058: border },
}
export default place
