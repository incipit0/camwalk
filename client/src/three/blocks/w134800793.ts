import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { Hole } from '../regional/downingEast'
import {
  boxedEaves,
  cream,
  deck,
  downpipe,
  dressing,
  foot,
  framed,
  hips,
  joinery,
  lead,
  light,
  quoins,
  shelf,
  slate,
  terry,
  tuscan,
  wall,
  wallLantern,
  white,
} from '../regional/howardParts'
import { loggia } from '../regional/places/plans/howardCourt'
import type { BuildingDetail } from './types'

// Howard Theatre, Downing College. Quinlan and Francis Terry, 2007 to 2009.
// Court front: https://www.cambridge2000.com/cambridge2000/html/pages/PB2218182.html and
//   https://commons.wikimedia.org/wiki/File:Howard_Theatre,_Downing_College_-_geograph.org.uk_-_6217367.jpg
//   (David Medcalf, 6 July 2019, CC BY-SA 2.0).
// Heights: Environment Agency 1 m lidar.
// Estimated: both ends and the side to the yard. The loggia is 0.45 m deeper than the
// real one, because the mapped path runs between its columns and the wall.
const eaves = 9.95,
  over = 0.6,
  ridge = 12.5
const bays = [3.3, 6.9, 10.7, 14.5, 18.3, 22.2, 26.1]
const pale = 'portland:#e6dfd0'

const windows = (k: Kit, holes: Hole[]) => {
  for (const o of holes) {
    light(k, o, { across: 2, up: 3, kind: 'casement', frame: white })
    shelf(k, o, dressing)
  }
}
const row = (at: number[], sill: number, h: number, w = 1.2) =>
  at.map((x): Hole => ({ x, w, sill, head: sill + h }))

function balustrade(k: Kit) {
  const { out, reach } = loggia,
    line = out + 0.05,
    [from, to] = reach,
    foot = 4.38
  // Rails, blocks over the columns and turned balusters between them
  for (const [y, h, d] of [
    [foot + 0.08, 0.16, 0.3],
    [5.43, 0.14, 0.32],
  ]) {
    k.box((from + to) / 2, y, line, to - from, h, d, pale)
    for (const x of [from + 0.15, to - 0.15]) k.box(x, y, line / 2 - 0.08, 0.3, h, line - 0.16, pale)
  }
  const baluster = (x: number, z: number) => {
    k.cyl(x, 4.68, z, 0.075, 0.045, 0.24, pale, 6)
    k.cyl(x, 5.0, z, 0.035, 0.075, 0.4, pale, 6)
    k.box(x, 5.28, z, 0.13, 0.16, 0.13, pale)
  }
  loggia.columns.forEach((x, i) => {
    const near = i ? x : from + 0.24,
      next = loggia.columns[i + 1]
    k.box(i === 5 ? to - 0.24 : near, 4.95, line, 0.48, 0.98, 0.36, pale)
    if (next === undefined) return
    for (let j = 1; j < 9; j++) baluster(x + ((next - x) * j) / 9, line)
  })
  for (const x of [from + 0.15, to - 0.15]) {
    k.box(x, 4.95, 0.12, 0.32, 0.98, 0.24, pale)
    for (let j = 1; j < 7; j++) baluster(x, (line * j) / 7)
  }
}

function court(k: Kit, a: Vec2, b: Vec2) {
  const glazed: Hole[] = [
      ...row([bays[0], bays[1], bays[5], bays[6]], 1.3, 1.4),
      ...row(
        bays.filter((_, i) => i !== 3),
        5.3,
        1.4
      ),
      ...row(bays, 8, 1.2, 1.1),
    ],
    doors: Hole[] = [
      ...bays.slice(2, 5).map((x): Hole => ({ x, w: 1.3, sill: 0.04, head: 2.5 })),
      { x: bays[3], w: 1.2, sill: 4.5, head: 6.7 },
    ]
  wall(k, a, b, [foot, eaves], terry, [...glazed, ...doors], (w) => {
    windows(k, glazed)
    for (const o of doors) {
      light(k, o, { across: 4, up: 4, kind: 'casement', frame: white })
      if (o.sill > 1) continue
      for (const s of [-1, 1]) k.box(o.x + s * 0.32, 0.28, -0.08, 0.5, 0.46, 0.04, white)
      k.box(o.x, 0.02, 0.05, 1.3, 0.06, 0.3, dressing)
    }
    k.box(w / 2, 4.1, 0.02, w, 0.15, 0.1, dressing)
    for (const x of [8.7, 20.4]) downpipe(k, x, [4.4, eaves], cream)

    // Loggia: round columns outside, flat ones against the wall
    const { out, reach, columns } = loggia,
      [from, to] = reach
    for (const x of columns) tuscan(k, x, out, 3.4, 0.27, dressing)
    for (const x of [columns[0], columns[5]]) {
      k.box(x, 1.65, 0.1, 0.5, 3.5, 0.2, dressing)
      k.box(x, 3.33, 0.12, 0.6, 0.12, 0.26, dressing)
    }
    k.box((from + to) / 2, 3.68, out, to - from - 0.12, 0.56, 0.5, dressing)
    for (const x of [from + 0.31, to - 0.31]) k.box(x, 3.68, out / 2 - 0.12, 0.5, 0.56, out - 0.25, dressing)
    for (const [y, h, more] of [
      [4.01, 0.1, 0],
      [4.15, 0.18, 0.18],
      [4.29, 0.1, 0.26],
    ]) {
      k.box((from + to) / 2, y, out / 2 + 0.13 + more / 2, to - from + 2 * more, h, out + 0.26 + more, dressing)
    }
    k.box((from + to) / 2, 3.93, out / 2 - 0.12, to - from - 1.1, 0.06, out - 0.26, white)
    deck(k, { x: [from - 0.2, to + 0.2], z: [0.02, out + 0.5] }, 4.352, lead)
    balustrade(k)
    for (const x of [bays[1] + 1.9, bays[2] + 1.9, bays[3] + 1.9, bays[4] + 1.9])
      wallLantern(k, x, 2.5, 0.18, joinery)
  })
}

/** Square white lantern with louvres and a curved lead cap. */
function lantern(k: Kit, x: number, z: number) {
  k.box(x, 12.45, z, 1, 0.7, 1, 'metal:#77797a')
  k.box(x, 13.05, z, 0.82, 0.62, 0.82, white)
  for (const turn of [0, 1, 2, 3])
    k.at(x, 0, z, (turn * Math.PI) / 2, () => {
      for (let i = 0; i < 4; i++) k.box(0, 12.86 + i * 0.12, 0.415, 0.54, 0.03, 0.03, '#b9b8b2', 0.5)
    })
  k.box(x, 13.4, z, 1.04, 0.1, 1.04, white)
  for (const [y, h, low, high] of [
    [13.5, 0.12, 0.66, 0.42],
    [13.64, 0.16, 0.42, 0.25],
    [13.83, 0.22, 0.25, 0.05],
  ])
    k.cyl(x, y, z, high, low, h, 'metal:#a5a9aa', 4, 0, Math.PI / 4)
  k.ball(x, 13.98, z, 0.06, 0.06, 0.06, 'metal:#c9a558')
}

const model: BuildingDetail = {
  id: 'w134800793',
  name: 'Howard Theatre',
  aliases: ['Howard Theatre, Downing College'],
  view: [369, 412.5, 378, 435.4, 5],
  wall: terry,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    framed(k, site, 2, (ring) => {
      const [c, d, a, b] = ring
      court(k, a, b)
      const side = (p: Vec2, q: Vec2, at: number[], entry?: number) => {
        const small = [...row(at, 1.5, 1, 1), ...row(at, 5.3, 1.3, 1.1), ...row(at, 8, 1.2, 1.1)].filter(
            (o) => o.x !== entry || o.sill > 4
          ),
          door: Hole[] = entry === undefined ? [] : [{ x: entry, w: 1.5, sill: 0.08, head: 2.5, depth: 0.2 }]
        wall(k, p, q, [foot, eaves], terry, [...small, ...door], (w) => {
          windows(k, small)
          for (const o of door)
            for (const s of [-1, 1]) k.box(o.x + s * 0.37, 1.28, -0.17, 0.72, 2.4, 0.06, 'matte:#33383a')
          k.box(w / 2, 4.1, 0.02, w, 0.15, 0.1, dressing)
        })
      }
      side(b, c, [2.6, 6.3, 10])
      side(c, d, [2.4, 6.5, 10.6, 14.7, 18.8, 22.9, 27], 2.4)
      side(d, a, [2.6, 6.3, 10])
      const heights: Vec2 = [0, eaves - 0.02]
      quoins(k, a[0], 0, heights, false)
      quoins(k, b[0], 0, heights, true)
      for (const [p, turn] of [
        [c, 0],
        [d, 1],
      ] as [Vec2, number][])
        k.at(p[0], 0, p[1], Math.PI, () => quoins(k, 0, 0, heights, turn === 1))
      const plan = { x: [0, b[0]] as Vec2, z: [-12.64, 0] as Vec2 }
      boxedEaves(k, plan, eaves, over, 1.9)
      hips(k, { x: [-over, b[0] + over], z: [-12.64 - over, over] }, [eaves + 0.14, ridge], [8.3, 8.3])
      for (const x of [7.7, 21.7]) lantern(k, x, -6.32)
    })
    return true
  },
}
export default model
