import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { balcony, dining, lobby, parapet, slab, storey, type Opening } from '../regional/westHub'
import type { BuildingDetail } from './types'
import { forecourt } from './regionalDetails'

// West Hub, J J Thomson Avenue. Match the built plan to the dogleg in the
// survey. The entrance in the garden and the entrance on the campus side
// have different thresholds. Only the service court projects to the south.
// https://www.jesticowhiles.com/project/university-of-cambridge-west-hub/
// https://democracy.cambridge.gov.uk/documents/b11702/Drawing%20Pack%2028th-Mar-2018%2010.00%20Planning.pdf?T=9#page=22
// https://netmagmedia.s3.amazonaws.com/uploads/2023/01/ADF01_2023-lo.pdf#page=32
// https://www.concretecentre.com/Case-Studies/West-Hub%2C-Cambridge.aspx
// https://www.accessable.co.uk/university-of-cambridge/west-cambridge-site/access-guides/west-hub-shared-facilities-hub
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgID2q-zLbA&heading=7.59&pitch=12
// https://www.google.com/maps/@?api=1&map_action=pano&pano=W18wm4ME5Xp7fnUd8YWADg&heading=233.36&pitch=6.68
// https://www.google.com/maps/@?api=1&map_action=pano&pano=9wwMgD6l8bchwPC-40VJ-g&heading=227&pitch=10
// https://www.geograph.org.uk/photo/7300118
// https://www.westcambridgehub.uk/bookable-spaces/
// https://www.phy.cam.ac.uk/wp-content/uploads/2025/03/cavmag-27.pdf#page=12

// The first floor has larger study windows. The second floor has closely
// spaced opening lights. Distances are measured from each survey corner.
function bays(k: Kit, w: number, edge: number) {
  const slot = (x: number, width = 1.24): Opening => [x, x + width, 'v']
  const strip = (x: number, n: number, pitch: number) =>
    Array.from({ length: n }, (_, i) => slot(x + i * pitch, pitch * 0.49))
  const arrays: Record<number, [Opening[], Opening[], Opening[]]> = {
    1: [
      [
        [1.112, 3.229, 'd'],
        [9.47, 11.646, 'd'],
        [16.35, 18.44, 'd'],
      ],
      [],
      [],
    ],
    2: [[[1.681, 3.56, 'd']], [], []],
    3: [[[0, w]], [], []],
    4: [[], [], []],
    5: [
      [
        [4.367, 6.089, 'd'],
        [7.783, w],
      ],
      [[7.728, 9.301]],
      [
        [8.291, 9.795, 'v'],
        [11.146, w],
      ],
    ],
    6: [
      [],
      [
        [6.914, 8.45],
        [15.835, 18.877],
      ],
      [
        [0, 1.721],
        slot(1.732),
        slot(5.161),
        slot(8.621),
        slot(13.612),
        slot(16.948),
        // The plan and the ADF p.39 photograph show five zigzag
        // reading windows immediately above the bar.
        [w - 6.913, w - 0.472, 's'],
      ],
    ],
    7: [
      [
        [0, 2.858, 'c'],
        [5.732, 6.916],
        [9.102, 10.392],
        [12.149, w],
      ],
      [
        [2.918, 6.027],
        [11.713, 14.441],
      ],
      [...strip(0.85, 8, 1.666)],
    ],
    8: [[], [], [[0, 3.164], [5.043, 12.431], slot(14.612), [16.618, w]]],
    9: [
      [],
      [
        [0, 2.641],
        [5.157, 9.106],
        [13.283, 17.599],
        [21.551, 25.735],
        [29.51, 33.332],
        [35.885, w],
      ],
      [[0, 3.69], ...strip(4.1, 6, 1.957), [16.75, 22.567], ...strip(23.751, 7, 1.986)],
    ],
    10: [
      [
        [0, 7.115],
        [14.813, 16.651, 'd'],
      ],
      [
        [4.467, 6.287],
        [11.659, 13.372],
        [18.758, 20.611],
      ],
      [slot(0.47, 1.761), slot(5.451, 1.732)],
    ],
    11: [
      [
        [2.015, 3.612, 'd'],
        [5.07, 6.634, 'd'],
        [13.492, 15.169, 'd'],
      ],
      [
        [3.096, 4.598],
        [12.34, 13.617],
      ],
      [slot(11.441), slot(14.361), slot(16.677)],
    ],
  }
  const [ground, middle, upper] = arrays[edge]
  const atrium = edge === 4 || edge === 8
  if (atrium) lobby(k, w, edge === 4)
  else {
    if (edge === 9) dining(k, w, false)
    else if (edge === 6) {
      // The bar wraps the north-east corner beyond the service door.
      const split = 18.678
      k.at((split - w) / 2, 0, 0, 0, () =>
        storey(k, split, 0, [
          [0, 2.218],
          [7.14, 8.596, 'd'],
          [12.438, split, 'b'],
        ])
      )
      k.at(split / 2, 0, 0, 0, () => dining(k, w - split, true))
    } else storey(k, w, 0, ground)
    slab(k, w, 4.028, edge <= 2)
  }
  if (edge === 4) forecourt(k, -w / 2 - 4, w / 2 + 1, 12)
  if (edge === 1) {
    // The loading enclosure has a flat metal cap and louvred intakes.
    for (let j = 0; j < 14; j++)
      k.box(-3.671, 1.782 + j * 0.114, 0.102, 4.819, 0.073, 0.093, 'metal:#7c7b7d', 0.27)
    k.box(0, 3.939, -2.04, w, 0.278, 4.184, '#a7a6a1')
  }
  // The terrace has its own upper outline inside edges 1 to 4.
  if (edge <= 4) return
  if (!atrium) storey(k, w, 1, middle, edge === 11)
  slab(k, w, 8.379)
  storey(k, w, 2, upper, edge === 11)
  slab(k, w, 12.26)
  parapet(k, w, edge === 10 || edge === 11)
}

const model: BuildingDetail = {
  id: 'w1064052676',
  name: 'West Hub',
  view: [-1888, -675, -1886, -690, 1.68],
  eaves: 12.251,
  roofRise: 0,
  roof: '#908d89',
  wall: '#585756',
  // Only the dark backing is inset. The glass, veil and slab edges are
  // all drawn from the untouched perimeter supplied to extra().
  shell(b) {
    const yaw = yawOf(b.points[1], b.points[2])
    const inset = [
      [-25.735, -6.971],
      [-5.838, -11.513],
      [8.129, -11.679],
      [12.272, -15.789],
      [27.97, -17.287],
      [38.986, -13.519],
      [39.01, -33.236],
      [27.917, -29.495],
      [11.693, -20.613],
      [-25.843, -24.275],
    ]
    const points = inset.map(
      ([x, z]): Vec2 => [
        -1903.35 + Math.cos(yaw) * x + Math.sin(yaw) * z,
        -687.45 - Math.sin(yaw) * x + Math.cos(yaw) * z,
      ]
    )
    return { ...b, points }
  },
  facade: () => true,
  extra(k, b) {
    for (const [i, a] of b.points.entries()) {
      const v = b.points[(i + 1) % b.points.length],
        w = length(a, v)
      k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => {
        if (i === 0) {
          storey(k, w, 0, [])
          slab(k, w, 4.028)
        } else bays(k, w, i)
      })
    }
    const a = b.points[0],
      v = b.points[3]
    k.at(a[0], 0, a[1], yawOf(a, v), () => balcony(k))
  },
}

export default model
