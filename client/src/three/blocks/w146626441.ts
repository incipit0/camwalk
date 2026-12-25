import type { Kit } from '../kit'
import {
  black,
  clerestory,
  glass,
  limewash,
  mauve,
  museumYard,
  pale,
  roofPlane,
  timber,
} from '../regional/museumWing'
import { surveyFrame, type Plan } from '../regional/surveyFrame'
import { masonry, opening, sheet, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Museum of Cambridge, the Northampton Street wing of 2003–05. Two unequal
// slopes meet in a valley over the pavement: a long one that falls from the
// west tip and a gable by the yard. Oak lights fill the space under them.
// Sources and finishes are listed in regional/museumWing.ts.
//
// Heights are planes in the plan of the street front (u along, d behind).
// They follow the 2019 laser survey to about half a metre.
const ridge = 7.3,
  gable = 7,
  valley = 11.2,
  apex = 15.3
const north = ({ 0: u, 1: d }: Plan) => 0.8972 * d - 0.4416 * (u - 0.28)
const main = (u: number, d: number) => {
  const behind = north([u, d])
  return ridge - (behind > 0 ? 0.95 : 0.498) * Math.abs(behind)
}
const cross = (u: number, d: number) => {
  const off = 0.85 * (u - apex) + 0.526 * d
  return gable - (off > 0 ? 0.5 : 0.603) * Math.abs(off)
}
const at = (u: number, d: number, h: number): Point => [u, h, -d]

function roof(k: Kit) {
  // West tip, valley foot, valley head, east eaves and the wall of the
  // rendered block behind, all with their real overhangs.
  const tip: Plan = [-0.635, -0.45],
    foot: Plan = [11.12, -0.45],
    head: Plan = [12.11, 5.15],
    over: Plan = [18, 3.45],
    end: Plan = [16.05, 6.6],
    wall: Plan = [17.3, 6.8],
    back: Plan = [16.6, 8.03]
  const m = (p: Plan) => at(p[0], p[1], main(...p)),
    c = (p: Plan) => at(p[0], p[1], cross(...p))
  roofPlane(
    k,
    [tip, foot, head, over, end, wall, back].map(m),
    [
      [0, 1, 2],
      [0, 2, 6],
      [2, 3, 4],
      [2, 4, 6],
      [4, 5, 6],
    ],
    [
      [0, 1],
      [3, 4],
    ]
  )
  const west: Plan = [-1, 1.02],
    party: Plan = [15.55, 9.87]
  roofPlane(
    k,
    [at(...tip, ridge), at(...back, ridge), m(party), m(west)],
    [
      [0, 1, 2],
      [0, 2, 3],
    ],
    [[3, 0]]
  )
  const top: Plan = [15.58, -0.45]
  roofPlane(k, [foot, top, head].map(c), [[0, 1, 2]], [[0, 1]])
  roofPlane(
    k,
    [top, [19.65, -0.45] as Plan, [19.72, 0.68] as Plan, over, head].map(c),
    [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
    ]
  )
  // Lead ridges and the gutter that empties into the pipe at the valley.
  const line = (a: Plan, b: Plan, y: number, z: number, r: number, tint: string) =>
    k.rod(a[0], y, -a[1], b[0], z, -b[1], r, tint, 6)
  line(tip, back, ridge + 0.02, ridge + 0.02, 0.07, '#5d656c')
  line(top, head, gable + 0.02, gable + 0.02, 0.07, '#5d656c')
  line(foot, head, main(...foot) + 0.03, gable + 0.02, 0.06, '#767d82')
  line([19.78, 0.72], [18.05, 3.5], 4.88, 4.88, 0.07, black)
}

const model: BuildingDetail = {
  id: 'w146626441',
  name: 'Museum of Cambridge, Northampton Street wing',
  partOf: 'w146626437',
  view: [-201.5, -729.5, -204.8, -742.7, 4.2],
  wall: mauve,
  roofRise: 0,
  mass(k, site) {
    surveyFrame(k, site, 0, (put) => {
      put([0, 0], [19.03, 0], (w, base) => {
        const x = (u: number) => u - w / 2
        // Clear of the roof plates by the depth of the rafters.
        const head = (v: number) => {
          const u = v + w / 2
          return (u < valley ? main(u, 0) : cross(u, 0)) - 0.16
        }
        const sill = 3.4,
          drop = 2.75
        // Brick rises between the windows on either side of the valley pipe.
        masonry(
          k,
          w,
          base,
          sill,
          mauve,
          [opening(x(0.62), 0.88, drop, sill, 0.05), opening(x(13.12), 1.66, drop, sill, 0.05)],
          timber
        )
        const pier = (a: number, b: number, top: number) => {
          k.box(x((a + b) / 2), (sill + top) / 2, -0.1, b - a, top - sill, 0.2, mauve)
          k.box(x((a + b) / 2), top + 0.04, 0.03, b - a, 0.09, 0.14, timber)
        }
        pier(10.75, 12.29, 4.05)
        pier(13.95, 15.22, 5.45)
        clerestory(k, x(1.08), x(10.75), sill, head, 15, [4.05, 5.75])
        clerestory(k, x(0.1), x(1.08), drop, head, 1, [sill, 4.05, 5.75])
        clerestory(k, x(10.75), x(valley), 4.1, head, 1, [])
        clerestory(k, x(valley), x(12.29), 4.1, head, 2, [])
        clerestory(k, x(12.29), x(13.95), drop, head, 3, [sill, 4.05])
        clerestory(k, x(13.95), x(15.22), 5.5, head, 3, [])
        clerestory(k, x(15.22), x(18.95), sill, head, 8, [4.05, 5.75])
        // One of the high panels beside the apex is boarded.
        k.box(x(14.6), 5.95, 0.04, 0.42, 0.8, 0.06, timber)
        // Rafter ends carry the overhanging verge.
        for (let u = 0.35; u < 19; u += 0.46) {
          if (Math.abs(u - valley) < 0.2) continue
          k.box(x(u), head(x(u)) + 0.005, 0.22, 0.075, 0.14, 0.44, pale)
        }
        const pipe = x(valley)
        k.box(pipe, 4.5, 0.2, 0.3, 0.26, 0.3, black)
        k.cyl(pipe, (4.4 + base) / 2, 0.12, 0.055, 0.055, 4.4 - base, black, 8)
        k.box(x(7), 2.98, 0.05, 0.98, 0.32, 0.12, '#3b4146')
        // Ventilation grille low in the brickwork.
        k.box(x(14.7), 0.45, 0.09, 0.8, 0.86, 0.18, '#4a5550')
        for (let i = 0; i < 6; i++) k.box(x(14.7), 0.12 + i * 0.13, 0.19, 0.76, 0.06, 0.03, '#66736c', 0.5)
      })
      put([-0.67, 1.19], [0, 0], (w, base) => {
        masonry(k, w, base, 3.3, mauve)
        const top = (v: number) => main(-0.67 * (0.5 - v / w), 1.19 * (0.5 - v / w)) - 0.16
        clerestory(k, -w / 2 + 0.04, w / 2 - 0.06, 3.3, top, 2, [4.05])
      })
      put([19.03, 0], [19.31, 0.67], (w, base) => {
        masonry(k, w, base, 3.4, mauve)
        clerestory(k, -w / 2, w / 2, 3.4, () => 4.98, 1, [4.05])
      })
      // Return to the yard. The roof turns up along its far end, where the
      // wall is rendered like the block behind it.
      put([19.31, 0.67], [15.75, 6.42], (w, base) => {
        masonry(k, w, base, 3.4, mauve)
        const split = -w / 2 + 4.1
        const top = (v: number) => {
          const f = (v + w / 2) / w,
            u = 19.31 - 3.56 * f,
            d = 0.67 + 5.75 * f
          return Math.max(cross(u, d), main(u, d)) - 0.15
        }
        clerestory(k, -w / 2, split, 3.4, top, 6, [4.05])
        sheet(k, [split, 3.4, 0], [w / 2, 3.4, 0], [w / 2, top(w / 2), 0], [split, top(split), 0], limewash)
        k.box((split + w / 2) / 2, 4.5, 0.02, 0.9, 1.3, 0.05, glass)
        for (const s of [-1, 0, 1])
          k.box((split + w / 2) / 2 + s * 0.45, 4.5, 0.05, 0.06, 1.36, 0.06, '#ece8dc')
        for (const s of [-1, 0, 1])
          k.box((split + w / 2) / 2, 4.5 + s * 0.65, 0.05, 0.96, 0.06, 0.06, '#ece8dc')
        // Low slated store against the brick, with a green fascia.
        k.box(-1.1, 2.62, 0.55, 3.3, 0.09, 1.3, 'slate:#777c80', 0.3)
        k.box(-1.1, 2.3, 1.14, 3.3, 0.26, 0.05, '#35543f')
        for (const s of [-1, 1]) k.box(-1.1 + s * 1.6, (base + 2.3) / 2, 1.1, 0.11, 2.3 - base, 0.11, timber)
      })
      put([15.75, 6.42], [17.12, 6.97], (w, base) => {
        masonry(k, w, base, 6.4, limewash)
      })
      // Party wall. Only the strip above the gallery roof can be seen.
      put([15.55, 9.87], [-0.67, 1.19], (w, base) => {
        const a = main(15.55, 9.87) - 0.1,
          b = main(-0.67, 1.19) - 0.1
        sheet(k, [-w / 2, base, 0], [w / 2, base, 0], [w / 2, b, 0], [-w / 2, a, 0], mauve)
      })
      roof(k)
    })
    if (k.scope !== 'building') museumYard(k)
    return true
  },
}
export default model
