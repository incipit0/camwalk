import type { Kit } from '../kit'
import { terrain } from '../kit'
import type { BuildingDetail } from './types'

// Changing pavilion by Robin Lee Architecture, completed in September 2018.
// Plan, heights and doors follow the drawings published on 4 July 2019, which
// agree with 1 m lidar. The map clips the far corners of the two stores.
// Finishes follow the photographs of the sister cricket pavilion and a view
// across the field on 2 March 2026. The apron is an estimate.
// https://www.architectsjournal.co.uk/buildings/robin-lee-architecture-designs-10-utility-buildings-for-north-west-cambridge
// https://www.robinleearchitecture.com/projects/eddington
// https://www.geograph.org.uk/photo/8268530
const brick = 'paintedStock:#f0e4cb',
  concrete = 'matte:#efede5',
  joint = 'matte:#a9a69e',
  bronze = 'matte:#2f2c2a',
  glass = 'glass:#3f4c52',
  steel = 'metal:#a9adad'
const long = 29.92,
  deep = 9.93,
  head = 2.65,
  top = 3.31

/** A block between two distances along the field front and two depths behind it. */
function block(k: Kit, a: number, b: number, front: number, back: number, y: number, Y: number, tint: string) {
  k.box((a + b) / 2, (y + Y) / 2, -(front + back) / 2, b - a, Y - y, back - front, tint)
}

/** Double doors facing local +Z. */
function doors(k: Kit, x: number, z: number, w: number, glazed: boolean) {
  k.box(x, head / 2, z, w, head, 0.06, bronze)
  for (const side of [-1, 1]) {
    const mid = x + (side * w) / 4
    if (glazed) k.box(mid, 1.3, z + 0.035, w / 2 - 0.26, 2.2, 0.02, glass)
    else k.box(mid, 1.3, z + 0.035, w / 2 - 0.05, 2.5, 0.02, 'matte:#383431')
    k.rod(x + side * 0.13, 0.75, z + 0.11, x + side * 0.13, 1.45, z + 0.11, 0.016, steel, 6)
  }
}

const model: BuildingDetail = {
  id: 'w501347152',
  name: 'Huntingdon Road Sports Pavilion',
  view: [-1814.5, -1984, -1833, -1961, 1.8],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    const [x, z] = site.points[2]
    // X follows the field front from its south end. Depth runs away from the field.
    k.at(x, 0, z, 0.925, () => {
      for (const side of [0, 1]) {
        const part = (a: number, b: number, front: number, back: number) =>
          side
            ? block(k, long - b, long - a, front, back, -0.4, head, brick)
            : block(k, a, b, front, back, -0.4, head, brick)
        part(0, 2.16, 3.52, 8.93)
        part(2.16, 9.6, 1.03, 8.93)
        part(9.6, 11.2, 1.03, 8.65)
        part(11.2, 12.9, 1.24, 8.65)
        doors(k, side ? long - 1.08 : 1.08, -3.5, 1.76, false)
      }
      // The middle is dark on both sides, with the field doors set back.
      block(k, 12.9, long - 12.9, 1.9, 8.55, -0.4, head, bronze)
      for (const [a, b] of [
        [12.9, 14],
        [15.92, 17.02],
      ])
        block(k, a, b, 1.3, 1.9, -0.1, head, bronze)
      doors(k, long / 2, -1.88, 1.9, true)
      for (const [a, b] of [
        [11.9, 13.9],
        [16.02, 18.02],
      ]) {
        block(k, a, b, 8.6, 8.68, -0.1, head, bronze)
        block(k, (a + b) / 2 - 0.012, (a + b) / 2 + 0.012, 8.68, 8.69, 0, head, 'matte:#55504c')
      }
      k.at(long / 2, 0, -8.6, Math.PI, () => doors(k, 0, 0, 2.1, true))

      // Precast lid in seven panels.
      block(k, 0, long, 0, deep, head, top, concrete)
      for (let i = 1; i < 7; i++)
        for (const d of [-0.004, deep + 0.004])
          k.box((i * long) / 7, (head + top) / 2, -d, 0.022, top - head, 0.012, joint)
      for (const s of [-0.004, long + 0.004])
        k.box(s, (head + top) / 2, -deep / 2, 0.012, top - head, 0.022, joint)
      block(k, 0.35, long - 0.35, 0.35, deep - 0.35, top, top + 0.008, 'matte:#aaa9a3')
      for (const [s, d] of [
        [7.55, 3.05],
        [7.55, 6.8],
        [11.85, 4.97],
        [18.07, 4.97],
        [22.37, 3.05],
        [22.37, 6.8],
      ]) {
        block(k, s - 0.75, s + 0.75, d - 0.5, d + 0.5, top, top + 0.2, steel)
        block(k, s - 0.65, s + 0.65, d - 0.4, d + 0.4, top + 0.2, top + 0.24, 'glass:#7f929a')
      }
      // Slim lights under the overhang and three floodlights on the lid.
      for (const s of [5, 9, 13.4, 16.5, 21, 25]) k.box(s, head - 0.015, -0.72, 0.5, 0.03, 0.1, bronze)
      for (const s of [4.6, long / 2, 25.3]) k.box(s, 3.02, 0.08, 0.26, 0.16, 0.16, bronze)
      if (k.scope !== 'district') return
      terrain(k, () => {
        const pave = (a: number, b: number, front: number, back: number, y: number) =>
          k.convexGround(
            [
              [a, -back],
              [a, -front],
              [b, -front],
              [b, -back],
            ],
            y,
            'setts:#b3b5b6'
          )
        pave(-0.7, long + 0.7, -0.8, deep + 0.7, -0.034)
        pave(13.2, 16.7, -3, -0.8, -0.034)
        pave(12.2, 17.7, deep + 0.7, 13.8, -0.034)
      })
    })
    return true
  },
}
export default model
