import type { Kit } from '../kit'
import { terrain } from '../kit'
import { hedge } from '../regional/newnhamPlanting'
import { paintHall, white, type Side } from '../regional/boardedHalls'
import { annexeHedge, bins, ramp } from '../regional/lichfieldPlan'
import type { BuildingDetail } from './types'

// The smaller building beside the Community Hall, in the same brick, boards
// and felt. One slope rises from 3 m at the entrance side to 4.2 m at the back
// in the 2019 surface. Its use is not known.
// https://www.geograph.org.uk/photo/3858537 (south end, door and ramp, February 2014)
// https://www.geograph.org.uk/photo/5005866 (window side, June 2016)
// https://www.geograph.org.uk/photo/8251200 (south and east walls, February 2026)
const steel = 'metal:#a4a8a8'
const slab = 'stone:#b5afa1'
const wide = 6.89,
  long = 14.54
// Distances from the left end of the entrance wall.
const door = 12.34,
  { floor } = ramp

// The landing at the door and the ramp down past the corner.
function paintRamp(k: Kit) {
  const { from, foot, far, out, rail: high } = ramp
  k.box((from + foot) / 2, floor / 2 - 0.05, out / 2, foot - from, floor + 0.1, out, slab)
  k.tri([foot, floor, out], [far, 0.01, out], [far, 0.01, 0.02], slab)
  k.tri([foot, floor, out], [far, 0.01, 0.02], [foot, floor, 0.02], slab)
  k.tri([foot, -0.1, out], [far, -0.1, out], [foot, floor, out], slab)
  k.tri([far, -0.1, out], [far, 0.01, out], [foot, floor, out], slab)
  // Kerb and rails on the open side.
  const slope = -Math.atan2(floor, far - foot)
  const run = Math.hypot(far - foot, floor)
  k.box((from + foot) / 2, floor + 0.05, out - 0.05, foot - from, 0.1, 0.1, slab)
  k.box((foot + far) / 2, floor / 2 + 0.05, out - 0.05, run, 0.1, 0.1, slab, 0, 0, slope)
  k.box(from + 0.05, floor + 0.05, out / 2, 0.1, 0.1, out, slab)
  const at = (x: number) => (x <= foot ? floor : floor * (1 - (x - foot) / (far - foot)))
  const post = (x: number, z: number) => k.rod(x, at(x), z, x, at(x) + high, z, 0.024, steel, 8)
  for (const x of [from + 0.06, from + 0.85, foot, far - 0.1]) post(x, out - 0.06)
  post(from + 0.06, 0.12)
  const rail = (x: number, z: number, u: number, v: number) =>
    k.rod(x, at(x) + high, z, u, at(u) + high, v, 0.024, steel, 8)
  rail(from + 0.06, 0.12, from + 0.06, out - 0.06)
  rail(from + 0.06, out - 0.06, foot, out - 0.06)
  rail(foot, out - 0.06, far - 0.1, out - 0.06)
  // A short rail starts at the corner of the building.
  for (const x of [long + 0.1, far - 0.1]) post(x, 0.06)
  rail(long + 0.1, 0.06, far - 0.1, 0.06)
}

function bin(k: Kit, x: number, z: number, body: string, lid: string) {
  k.box(x, 0.52, z, 0.5, 0.92, 0.56, body)
  k.box(x, 1.01, z, 0.57, 0.08, 0.66, lid)
  k.box(x, 0.98, z - 0.33, 0.44, 0.05, 0.05, lid)
  for (const s of [-1, 1])
    k.cyl(x + s * 0.2, 0.12, z - 0.27, 0.12, 0.12, 0.06, '#202224', 10, 0, 0, Math.PI / 2)
}

const sides: Side[] = [
  // South end
  {
    roof: [
      [0, 3],
      [wide, 4.2],
    ],
    windows: [{ x: 4.4, w: 2.2, low: 1.66, high: 2.27, lights: 2 }],
    more(k, _w, ground) {
      // Meter cupboards, a flue, and the rainwater pipe from the corner.
      for (const [x, y, w, h] of [
        [1.84, 0.98, 0.54, 0.84],
        [3.18, 0.9, 0.42, 0.66],
      ]) {
        k.box(x, y, 0.045, w, h, 0.09, '#d5d5cd')
        k.box(x, y, 0.094, w - 0.05, h - 0.05, 0.008, '#e0e0d9')
      }
      k.cyl(3.12, 0.3, 0.04, 0.02, 0.02, 0.54, '#d5d5cd', 6)
      k.rod(2.55, 2.12, 0.1, 2.55, 2.86, 0.1, 0.035, white, 8)
      k.rod(2.55, 2.86, 0.1, 2.68, 2.94, 0.16, 0.035, white, 8)
      k.rod(2.55, 2.12, 0.1, 2.47, 2.04, 0.14, 0.035, white, 8)
      k.box(1.1, 2.42, 0.11, 0.22, 0.2, 0.2, '#2f3233')
      k.cyl(1.1, 1.2, 0.09, 0.038, 0.038, 2.4, '#3a3e40', 7)
      k.cyl(2.72, 0.75, 0.05, 0.02, 0.02, 1.5, '#26282a', 6)
      if (k.scope === 'building') return
      const y = ground(1)
      k.at(0, y, 0, 0, () => {
        const colours = [
          ['#27292b', '#1f2123'],
          ['#3f5a45', '#36503c'],
          ['#2b4169', '#25395d'],
        ]
        for (const [i, [x, z]] of bins.entries()) bin(k, x, z, colours[i][0], colours[i][1])
      })
    },
  },
  // Back
  {
    raised: true,
    roof: [
      [0, 4.2],
      [14.54, 4.2],
    ],
    more(k) {
      // Vents near the south corner. The rest of this wall is not photographed.
      k.box(2.6, 2.32, 0.01, 0.34, 0.36, 0.03, '#1f2122')
      for (const x of [3.3, 4.2]) k.cyl(x, 0.6, 0.02, 0.08, 0.08, 0.05, '#bfc0ba', 10, Math.PI / 2)
    },
  },
  // North end, not photographed
  {
    roof: [
      [0, 4.2],
      [wide, 3],
    ],
  },
  // Entrance side
  {
    roof: [
      [0, 3],
      [long, 3],
    ],
    windows: [2.6, 5.24, 7.89].map((x) => ({ x, w: 2.25, low: 1, high: 2.3, lights: 3 })),
    doors: [{ x: door, w: 1.02, low: floor, kind: 'red' }],
    more(k) {
      // Painted panels under the windows.
      for (const x of [2.6, 5.24, 7.89]) k.box(x, 0.56, 0.006, 2.25, 0.76, 0.02, '#94564b')
      k.box(door - 1.15, 1.42, 0.03, 0.44, 0.56, 0.05, '#d9dcda')
      for (const x of [0.9, 4.2, 7.6]) {
        k.box(x, 2.72, 0.12, 0.3, 0.08, 0.12, '#e6e8e5')
        k.box(x, 2.72, 0.05, 0.08, 0.1, 0.08, '#5c5f5f')
      }
      k.box(9.4, 2.5, 0.05, 0.36, 0.22, 0.02, '#d3bb38')
      k.box(11.6, 2.78, 0.07, 0.16, 0.24, 0.1, '#e2d6a4')
      paintRamp(k)
    },
  },
]

const model: BuildingDetail = {
  id: 'w172660704',
  name: 'Small building beside Lichfield Road Community Hall',
  partOf: 'w172660675',
  view: [2376, 1628, 2376.9, 1615, 1.9],
  mass(k, site) {
    paintHall(k, site, sides, 0)
    // The clipped hedge under the windows in 2016.
    const { a, b, h, deep } = annexeHedge
    if (k.scope !== 'building') terrain(k, () => hedge(k, a, b, h, deep))
    return true
  },
}
export default model
