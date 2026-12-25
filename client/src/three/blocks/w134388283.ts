import type { Kit } from '../kit'
import { fronted } from '../regional/trumpingtonRowParts'
import { even, like, part, ranks, type Side } from '../regional/unionRoadParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Chemistry of Health building, by the R H Partnership, 2016 to 2018.
// Seen from Union Road in https://www.cambridge2000.com/cambridge2000/html/2018/P70114731m.html
// of 11 July 2018 and from Bentinck Street in https://www.geograph.org.uk/photo/6524200 of 2 July 2020.
// Measured: heights of all parts from the Environment Agency 1 m height survey flown on 11 December
// 2019. It also shows that the east arm stands 6 m behind the mapped outline, beyond a small garden.
// Estimated: the end of the east arm, the north side and the widths of the windows.
const brick = like('brick:#a26a52'),
  bronze = 'metal:#6a5148',
  louvres = 'metal:#3c4044'
const look = { across: 3, frame: '#3a3f44', glass: 'glass:#5b6f7f' }
const rows: [number, number][] = [
  [2.5, 5],
  [6.6, 9.2],
]
const pairs =
  (n: number, w = 2, more?: () => void): Side =>
  (long) => ({ holes: ranks(even(0.8, long - 0.8, n), w, rows, 0.25), look, more })

/** Upper floors in dark metal which stand out over the pavement, with leaning edges beside each window. */
function box(k: Kit, l: number, r: number) {
  const [low, high] = [4.7, 15.5],
    x = (l + r) / 2
  k.box(x, (low + high) / 2, 0.35, r - l, high - low, 1.1, bronze)
  for (const y of [6.2, 10.9])
    for (const u of even(l + 0.3, r - 0.3, 5)) {
      panel(k, u, y + 1.4, 0.912, 1.3, 2.9, 'glass:#4a5a66', 0.85, 1)
      k.box(u - 0.78, y + 1.4, 1, 0.2, 3, 0.3, '#5b463f')
      panel(k, u, y + 1.4, 0.92, 0.06, 2.9, '#2f3336')
    }
  for (const y of [low + 0.7, 10, high - 1.1]) panel(k, x, y, 0.915, r - l, 0.03, '#4c3a34')
}

const model: BuildingDetail = {
  id: 'w134388283',
  name: 'Chemistry of Health Building',
  partOf: 'w127718988',
  view: [597.5, 727.5, 580, 719, 6],
  wall: brick,
  roof: 'matte:#6f7172',
  eaves: 11.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    fronted(k, site, 2, () => {
      const wall = { wall: brick, coping: 'metal:#54585b' }
      part(k, {
        ...wall,
        at: [0, 13, 0, 8.6],
        top: 15.7,
        front: () => ({
          holes: ranks([2.6, 6.2, 9.8], 0.5, [[0.9, 3.7]], 0.2),
          look: { ...look, across: 1 },
          more: () => box(k, 0.1, 12.6),
        }),
        right: () => ({}),
        left: (n) => ({ holes: ranks([n - 2.5], 1.6, [...rows, [11, 13.6]], 0.25), look }),
        back: false,
      })
      part(k, {
        ...wall,
        at: [13, 20.4, 0, 14],
        top: 11.3,
        left: false,
        front: () => ({
          holes: ranks([3.4], 0.6, [...rows], 0.25),
          look: { ...look, across: 1 },
        }),
        // Two wide windows and a narrow one on each floor look into the garden.
        right: () => ({
          holes: [
            ...ranks([2.6, 6.2], 2.3, rows, 0.25),
            ...ranks([9.4], 1.4, rows, 0.25),
            ...ranks([2.6, 6.2], 2, [[0.3, 1.3]], 0.2),
          ],
          look,
        }),
      })
      part(k, {
        ...wall,
        at: [20.4, 41, 12.3, 17.2],
        top: 11.3,
        left: false,
        front: () => ({
          holes: [
            ...ranks([1.5], 0.8, rows, 0.25),
            ...ranks([4.4, 8], 2.3, [[7, 9.4]], 0.25),
            ...ranks([4.6, 6], 0.45, [[1.2, 4.7]], 0.25),
            ...ranks([17.2], 3, rows, 0.25),
            { x: 8.4, w: 1.1, sill: 0, head: 5, depth: 0.3 },
          ],
          look: { ...look, across: 2 },
          more() {
            for (let i = 0; i < 9; i++) k.box(12.4, 3.4 + i * 0.36, 0.05, 2.9, 0.12, 0.1, brick)
          },
        }),
        right: pairs(1),
        back: (n) => ({ holes: ranks([n * 0.16], 2, rows, 0.25), look }),
      })
      part(k, { ...wall, at: [13, 34.4, 14, 20.7], top: 14.7, left: false, back: pairs(6), right: pairs(1) })
      part(k, {
        ...wall,
        at: [-3.8, 13, 13.3, 20.6],
        top: 18,
        front: false,
        right: false,
        back: pairs(5),
        left: pairs(2, 1.6),
      })
      part(k, { at: [0.6, 13, 8.6, 20.2], foot: 10, top: 20, wall: louvres, coping: louvres })
    })
    return true
  },
}
export default model
