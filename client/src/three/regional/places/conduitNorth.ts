import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { terrain, type Kit } from '../../kit'
import { nearest, yawOf } from '../../streetPlan'
import { raisedFootway } from '../footways'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { strip, thicket, tuft } from '../ruralParts'
import plan from './plans/conduitNorth'

// Conduit Head Road beyond Bradrushe Fields, and the drive to Conduit Head.
// Surfaces and soft verges: Conservation Area Appraisal, January 2024.
// https://www.greatercambridgeplanning.org/media/hrvfkgtz/conduit-head-road-conservation-area-appraisal.pdf
// End of the kerbs, 9 June 2016: https://www.geograph.org.uk/photo/4994698
// Bend, drive, plates and vent pipe, 6 December 2008: https://www.geograph.org.uk/photo/1071663
// Tree and hedge heights: Environment Agency 1 m lidar, about December 2019.
// Widths, the vent height, tints and the gaps for house drives are estimated.
const gravel = 'aggregate:#aa9b80',
  mown = 'grass:#7a9c50',
  ivy = 'grass:#64743f',
  mould = 'grass:#7d724c'
const half = 2,
  tarmacEnd = 10.9

type Ribbon = NonNullable<Place['ribbon']>
const lane: Ribbon = (k, f, i, s) => {
  // The adopted road ends in a straight joint past the wide corner with
  // Bradrushe Fields, whose painter supplies the kerb on the right.
  const start = i ? 0 : tarmacEnd / s.d
  if (!i) {
    strip(k, s, [-2.95, -2.35], 2.95, 'asphalt:#a19f9b', -0.0145, 0, start)
    const a = s.point(4.2 / s.d, -2.83, 0),
      b = s.point(start, -2.42, 0)
    k.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, yawOf([a[0], a[2]], [b[0], b[2]]), () =>
      k.box(0, 0, 0, 6.8, 0.18, 0.13, 'stone:#aaa498')
    )
  }
  strip(k, s, [i ? -half : -2.3, -half], [i ? half : 2.3, half], gravel, -0.012, start)
  for (const side of [-1, 1]) {
    strip(k, s, side * 0.6, side * 1.1, 'aggregate:#b3a489', -0.006, start)
    // The verge meets the walking height that this road keeps from its map tag.
    const a = s.point(0, side * s.half, 0),
      b = s.point(1, side * s.half, 0),
      run = Math.hypot(b[0] - a[0], b[2] - a[2])
    const part = (p: number[]) => Math.hypot(p[0] - a[0], p[2] - a[2]) / run
    const corner = !i && side > 0 ? start : 0
    const verge = (t: number, u: number, from: number, to: number) => {
      if (u - t < 1e-3) return
      if (t < corner) {
        const cut = Math.min(corner, u)
        return verge(cut, u, from + ((to - from) * (cut - t)) / (u - t), to)
      }
      const front: [number, number] = [-0.037 + 0.067 * from, -0.037 + 0.067 * to],
        back: [number, number] = [-0.037 + 0.103 * from, -0.037 + 0.103 * to]
      const mid: [number, number] = [(front[0] + back[0]) / 2, (front[1] + back[1]) / 2]
      strip(k, s, side * (half - 0.02), side * 2.95, mown, [-0.03, front], t, u)
      strip(k, s, side * 2.95, side * 3.69, mown, [front, mid], t, u)
      strip(k, s, side * 3.69, side * 4.43, ivy, [mid, back], t, u)
      strip(k, s, side * 4.43, side * 5.2, ivy, [back, -0.04], t, u)
      if (from || to) strip(k, s, side * half, side * (half + 0.05), 'matte:#54463a', [-0.004, -0.004], t, u)
    }
    let done = 0
    raisedFootway(f, i, side, s, undefined, (p, _q, _r, v) => {
      const t = part(p),
        u = part(v)
      verge(done, t, 0, 0)
      verge(t, u, (p[1] + 0.037) / 0.067, (v[1] + 0.037) / 0.067)
      done = u
    })
    verge(done, 1, 0, 0)
    // Leaf mould under the trees, except by the open front of Clement's End.
    if (i < 11) strip(k, s, side * 5.2, side * 8.4, mould, -0.04, corner)
  }
}

const drive: Ribbon = (k, _f, _i, s) => {
  const at = (metres: number) => metres / s.d
  // Gravel sweeps round both sides of the fork.
  strip(k, s, [-5, -2], [5, 2], gravel, -0.016, 0, at(7))
  strip(k, s, -1.95, 1.95, gravel, -0.018, at(7))
  strip(k, s, -1.5, 1.5, 'asphalt:#c4bba6', -0.012, at(6.4))
  for (const side of [-1, 1]) {
    strip(k, s, side * 1.9, side * 2.6, ivy, -0.032, at(9))
    strip(k, s, side * 2.6, side * 4.4, mould, -0.034, at(9))
  }
}

/** White plate on two posts, facing local +Z, with the no-through-road panel. */
function plate(k: Kit, x: number, z: number, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const u of [-0.42, 0.42]) k.box(u, 0.42, -0.04, 0.06, 1.05, 0.05, 'metal:#2f3231')
      k.box(0, 0.86, 0, 1.36, 0.23, 0.025, 'enamel:#eeece4')
      k.sign(-0.09, 0.86, 0.015, 1.12, 0.19, 'CONDUIT HEAD ROAD', '#f0eee6', '#22231f', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.58,
        border: false,
      })
      k.box(0.58, 0.86, 0.016, 0.16, 0.2, 0.012, 'matte:#2d5c9e')
      k.box(0.58, 0.84, 0.024, 0.03, 0.13, 0.008, 'matte:#f0eee6')
      k.box(0.58, 0.915, 0.024, 0.1, 0.035, 0.008, 'matte:#b8372f')
    })
  )
}

const ways = plan.ways.map((id) => region.roads.find((f) => f.id === id)!.points)
// Gravel to the houses, drawn in conduitHomes.ts. Keep the grass off it.
const drives: Vec2[][] = [
  [
    [-1902, -1292.2],
    [-1894.3, -1294.9],
    [-1892.6, -1300.6],
    [-1885.7, -1308.6],
  ],
  [
    [-1852.5, -1282.4],
    [-1857.6, -1286.5],
  ],
  [
    [-1867.5, -1246.2],
    [-1865.2, -1245.7],
    [-1861.1, -1243],
  ],
]
/** Open ground, away from every carriageway, drive and hedge. */
const clear = (x: number, z: number) => {
  const apart = (line: Vec2[], gap: number) =>
    line.slice(1).every((b, i) => nearest(x, z, line[i], b) > gap ** 2)
  return (
    ways.every((line) => apart(line, 2.4)) &&
    drives.every((line) => apart(line, 1.9)) &&
    plan.walls.every(([, line, depth]) => apart(line, depth / 2 + 0.2))
  )
}

const place: Place = {
  at: [-1884, -1245],
  reach: 125,
  ribbon: (k, f, i, s) => (f.id === 'w4195877' ? lane : drive)(k, f, i, s),
  *paint(k) {
    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'wild')
        thicket(k, line, depth, height, { core: ['#4a7038', '#426531', '#52783f'], size: 1.2 })
      else if (kind === 'beech')
        thicket(k, line, depth, height, {
          rough: 0.08,
          core: ['#66783a', '#5d6f35'],
          tints: ['#cbd29f', '#b5c28c', '#d9d8a2'],
          sprays: 6,
        })
      else
        thicket(k, line, depth, height, {
          rough: 0.05,
          core: ['#5f7e3f', '#58763b'],
          tints: ['#a4bb8b', '#b4c698'],
          sprays: 9,
          size: 0.5,
        })
      yield
    }
    // Gravel in front of Conduit Head, from the 2022 garden photograph.
    pave(
      k,
      [
        [-1834.7, -1298.6],
        [-1829.1, -1298],
        [-1822.9, -1305.4],
        [-1822.2, -1309.4],
        [-1826.7, -1313.2],
        [-1837.3, -1300.5],
      ],
      -0.026,
      gravel
    )
    yield
    // Ferns and long grass at the foot of the trees.
    for (const [x, z, height] of plan.trees)
      if (height > 12)
        for (let j = 0; j < 5; j++) {
          const a = x * 3 + z + j * 2.4,
            r = 0.7 + ((j * 5) % 6) * 0.32
          const u = x + Math.sin(a) * r,
            v = z + Math.cos(a) * r
          if (clear(u, v)) tuft(k, u, v, 0.34 + (j % 3) * 0.1, j % 2 ? 'matte:#5c7539' : 'matte:#6e7f43')
        }
    yield
    plate(k, -1864.9, -1145.4, 0.55)
    plate(k, -1874, -1261.6, -0.2)
    terrain(k, () => {
      // Sewer vent with its small crown.
      const iron = 'metal:#7a4a3c'
      k.cyl(-1875.6, 0.5, -1262.1, 0.085, 0.1, 1.2, iron, 10)
      k.cyl(-1875.6, 3.4, -1262.1, 0.06, 0.07, 5, iron, 10)
      k.cyl(-1875.6, 5.95, -1262.1, 0.13, 0.07, 0.16, iron, 10)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        k.box(-1875.6 + 0.11 * Math.sin(a), 6.12, -1262.1 + 0.11 * Math.cos(a), 0.03, 0.22, 0.03, iron)
      }
      // House boards at the mouth of the drive. Their wording is not legible.
      k.at(-1868.6, 0, -1263.2, -0.5, () => {
        k.box(0, 0.5, 0, 0.09, 1.3, 0.09, 'matte:#6d5a45')
        k.box(0.24, 1, 0.055, 0.62, 0.15, 0.02, 'enamel:#ebe8de')
        k.box(0.2, 0.81, 0.055, 0.54, 0.13, 0.02, 'enamel:#ebe8de')
      })
    })
  },
}
export default place
