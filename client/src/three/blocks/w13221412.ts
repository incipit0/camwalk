import type { Kit } from '../kit'
import {
  ashlar,
  chimney,
  corners,
  course,
  doubleDoor,
  panes,
  pierced,
  plinth,
  range,
  slates,
  weathered,
} from '../regional/downingNorth'
import { sheet, walls, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// North-east corner of the quadrangle, Downing College, by Herbert Baker, 1929 to 1932.
// It shares the design of the ranges beside the chapel. See ../regional/downingNorth.ts.
// Heights, roof and stacks: Environment Agency 1 m lidar. Door: the mapped steps.
// The spacing of the bays, the east side and the low link to the north are estimated.
// The mapped path w134800841 enters the corner beside the link. No photograph shows
// how it passes through, so a plain door stands at each end.
const bays = [3.5, 7.1, 10.7, 14.3, 17.9, 21.5, 25.1]
const link = 4

/** Plain door at ground level where the path meets the corner. */
function passage(k: Kit, x: number, w: number) {
  const hole = { x, y: 0.02, w, h: 2.35 }
  k.box(x, 1.32, 0.05, w + 0.42, 2.6, 0.16, ashlar)
  k.at(0, 0, 0.42, 0, () => doubleDoor(k, hole, 'matte:#5d4636', [0.3, 0.7]))
  k.box(x, 2.68, 0.12, w + 0.7, 0.12, 0.32, weathered)
}

const model: BuildingDetail = {
  id: 'w13221412',
  name: 'North-East Range, Downing College',
  partOf: 'w134800768',
  view: [436.8, 316.8, 448, 303.6, 5],
  eaves: 10.04,
  roofRise: 0,
  mass(k, site) {
    const ring = site.points
    if (ring.length !== 8) return false
    walls(k, site, 10.04, ({ w }, base, i) => {
      const plain = { w, base, ends: corners(ring, i), seed: i + 31 }
      if (i === 1) {
        range(k, { ...plain, bays, door: 17.9, pipes: [5.3, 23.3] })
        passage(k, 1.05 - w / 2, 0.95)
      } else if (i === 2) range(k, { ...plain, bays: [2.8, 7, 11.2], blank: 7 })
      else if (i === 3) range(k, { ...plain, bays: bays.map((u) => w - u), pipes: [8.6, 19.4], rear: true })
      else if (i === 0 || i === 4) {
        range(k, { ...plain, rear: true })
        if (!i) passage(k, 0, 1.1)
      } else {
        const door = i === 6 ? [{ x: 0, y: 0.15, w: 1, h: 2.2 }] : [],
          lights = i === 6 ? [-3.3, 3.3].map((x) => ({ x, y: 1.4, w: 1, h: 1.5 })) : []
        pierced(k, [-w / 2, w / 2], [base, link + 0.3], ashlar, [...door, ...lights], { depth: 0.24, seed: i })
        for (const hole of door) {
          doubleDoor(k, hole, 'matte:#5d4636')
          k.box(hole.x, -0.09, 0.17, 1.4, 0.46, 0.34, weathered)
        }
        for (const hole of lights) {
          panes(k, hole, 3, 4)
          k.box(hole.x, hole.y - 0.05, 0.03, 1.2, 0.1, 0.2, weathered)
        }
        plinth(k, w, [base, 0.8], 0.06, ashlar, door.length ? [-0.5, 0.5] : [w / 2, w / 2], plain.ends)
        course(k, w, [3.7, 3.9], 0.16, ashlar, plain.ends)
        course(k, w, [link + 0.3, link + 0.38], 0.05, weathered, plain.ends, 0.3)
      }
    })
    // The main block closes above the link.
    const [a, b] = [ring[5], ring[0]]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, -2.62, () =>
      range(k, { w: 10.12, base: 0, above: link - 0.1, bays: [2.5, 7.6], rear: true, seed: 41 })
    )
    sheet(
      k,
      [5, 6, 7, 0].map((i): P3 => [ring[i][0], link, ring[i][1]]),
      'metal:#9ea2a4'
    )
    k.at(454.3, 0, 300.2, -1.045, () => {
      slates(k, [-13.8, 13.8], [-6.75, 6.75], [9.95, 11.45], [6.75, 6.75])
      for (const u of [8, 14.5, 20]) chimney(k, u - 14.05, 0, 10.9, 12.3)
    })
    return true
  },
}
export default model
