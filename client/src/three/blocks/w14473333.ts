import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  block,
  concrete,
  coping,
  corners,
  flat,
  guard,
  heading,
  mass,
  origin,
  riser,
  silver,
  storey,
  tower,
  unit,
  wall,
  white,
  type Plot,
  type Storey,
} from '../regional/mottParts'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { panel } from '../wallPanel'
import type { BuildingDetail } from './types'

// The Mott Building of 1972 to 1974, as it stood in 2026 before demolition.
// Plan: OpenStreetMap way 14473333, December 2026 (ODbL). Tiers, towers, link
// and roof plant: Environment Agency 1 m lidar, flight date unknown, fitted to
// that outline to about 0.5 m. The east front, its 3.75 m window grid, doors
// and condensers are solved from the University's picture, put online in
// February 2026 without a date of its own.
// https://www.em.admin.cam.ac.uk/what-we-do/developing-our-estate/demolition-cavendish-ii
// South side and towers: geograph.org.uk/photo/7333236 (15 December 2017) and
// 1097940 (26 December 2008). North side: 7111091 (13 February 2020).
// The low windows on the other sides, the entrance below the link, the flue
// heights and most roof units are estimates.
const felt = 'matte:#7b766e',
  ivy = ['grass:#465f33', 'grass:#557340', 'grass:#66854a']
const low = 4.45,
  middle = 8.7,
  high = 11.7
/** The three tiers share one east wall, which leans 20 cm over its length. */
const east = (v: number) => 94.3 - 0.00357 * v
const second: Plot = [27.5, 9.5, east(9.5), 46.7],
  third: Plot = [35, 19.3, east(19.3), 37.3]

/** Every eighth light from a given start, for the sides seen only in part. */
const every = (from: number, count: number) => Array.from({ length: count }, (_, i) => from + i * 8)

/** Wall-mounted condenser with its fan, on the current wall. */
function condenser(k: Kit, x: number, y: number) {
  k.box(x, y, 0.24, 0.86, 0.62, 0.32, '#d9d7ce')
  k.cyl(x - 0.12, y, 0.41, 0.23, 0.23, 0.03, 'matte:#5b5d5c', 10, Math.PI / 2)
}

function eastSide(k: Kit, w: number, base: number, ground: (x: number) => number) {
  const deep = [0, 7, 18, 33, 41, 49, 56],
    doors: Vec2[] = [
      [4, 1],
      [10, 2],
      [23, 1],
    ]
  storey(k, w, {
    y: base,
    top: low,
    deep,
    doors,
    ground,
    cope: [
      [0, 9.6],
      [46.7, w],
    ],
  })
  const at = (v: number) => v - w / 2
  for (const v of [1.5, 5.6, 12.6, 20.4, 24.9, 34.6]) for (const y of [0.75, 1.5]) condenser(k, at(v), y)
  for (const v of [29.4, 37.4]) condenser(k, at(v), 1.3)
  // Two ventilation trunks and a brown pipe run up from the plant on the lawn.
  k.box(at(22.4), 3.55, 0.12, 5.4, 0.12, 0.2, 'metal:#4b443e')
  for (const [v, y] of [
    [2.7, 3.3],
    [7.4, 2.9],
    [28.3, 6.2],
  ])
    k.box(at(v), y / 2, 0.06, 0.1, y, 0.1, 'metal:#4b443e')
  // Ivy reached the second floor beside the plant, in a ragged strip with a blunt top.
  for (const [v, top, spread] of [
    [18, 5.9, 0.85],
    [26.1, 3.9, 0.55],
  ])
    for (const layer of [0, 1, 2]) {
      const n = 13,
        reach = top * (1 - layer * 0.09)
      const edge = (i: number, side: number): P3 => {
        const ragged = 0.62 + (((i * 11 + layer * 7 + (side > 0 ? 4 : 0)) % 7) / 7) * 0.7
        const half = spread * (1 - 0.6 * (i / n) ** 4) * ragged * (1 - layer * 0.2)
        const lean = Math.sin(i * 0.9 + layer * 2 + v) * 0.16
        return [at(v) + lean + side * half, base + (i / n) * (reach - base), 0.05 + layer * 0.045]
      }
      for (let i = 0; i < n; i++)
        sheet(k, [edge(i, -1), edge(i, 1), edge(i + 1, 1), edge(i + 1, -1)], ivy[layer])
    }
}

function groundFloor(k: Kit, site: Feature) {
  // The link crosses the cycle route, so the north wall continues below it.
  const ring = site.points.filter((_, i) => i !== 3 && i !== 4)
  walls(
    k,
    site,
    low,
    (face, base, i) => {
      const { w } = face
      const ground = (x: number) => threshold(k, site, face, x)
      const side: Storey = { y: base, top: low, ground }
      if (i === 0) return eastSide(k, w, base, ground)
      if (i === 1) return storey(k, w, { ...side, deep: [2, 10] })
      if (i === 2) return storey(k, w, { ...side, doors: [[1, 2]] })
      if (i === 3) return storey(k, w, { ...side, deep: every(1, 8) })
      if (i === 4) return storey(k, w, { ...side, runs: [[0, w - 8.4]], deep: every(4, 3) })
      if (i === 5) return storey(k, w, { ...side, runs: [] })
      if (i === 6) return storey(k, w, { ...side, runs: [[3.4, w - 1]], deep: [3] })
      storey(k, w, {
        ...side,
        runs: [[1, w]],
        deep: every(1, 12).filter((i) => i !== 57), // The south door takes this place.
        doors: [
          [12, 1],
          [58, 2],
        ],
      })
    },
    ring
  )
}

function upperFloors(k: Kit) {
  const around = ([u, v, U, V]: Plot, paint: ((w: number) => void)[]) => {
    const ring = corners([u, v, U, V])
    ring.forEach((a, i) => wall(k, a, ring[(i + 1) % 4], paint[i]))
  }
  // Tier 2: south, east, north, west. Towers interrupt the long sides.
  const y = low - 0.12,
    top = middle
  around(second, [
    (w) =>
      storey(k, w, {
        y,
        top,
        runs: [
          [0, 10.8],
          [19, 40.4],
          [52, w],
        ],
        deep: [3, 7, 14, 18],
      }),
    (w) =>
      storey(k, w, {
        y: low,
        top,
        deep: [3, 7, 11, 15, 23, 27, 35],
        cope: [
          [0, 9.9],
          [27.8, w],
        ],
      }),
    (w) =>
      storey(k, w, {
        y,
        top,
        runs: [
          [0, 15],
          [26.4, 47.9],
          [56, w],
        ],
        deep: [4, 12, 18],
      }),
    (w) => storey(k, w, { y, top, deep: [3, 11, 19, 27, 35] }),
  ])
  // Tier 3 stops at the two cross wings.
  const upper = { y: middle - 0.12, top: high }
  around(third, [
    (w) =>
      storey(k, w, {
        ...upper,
        runs: [
          [0, 3.5],
          [11.2, 32.8],
          [44.5, w],
        ],
      }),
    (w) => storey(k, w, { ...upper, y: middle }),
    (w) =>
      storey(k, w, {
        ...upper,
        runs: [
          [0, 18],
          [26.4, 48],
          [55.6, w],
        ],
      }),
    (w) => storey(k, w, upper),
  ])
  flat(k, corners(second), middle - 0.06, felt)
  flat(k, corners(third), high - 0.06, felt)
  for (const [plot, top] of [
    [[38.7, 9.6, 46, 46.6], high + 0.08],
    [[68.1, 9.6, 75.9, 46.6], 12.3],
  ] as [Plot, number][]) {
    block(k, plot, low - 0.1, top)
    mass(k, [plot[0] - 0.05, plot[1], plot[2] + 0.05, plot[3]], top, top + 0.1, coping)
    flat(k, corners([plot[0] + 0.25, plot[1] + 0.2, plot[2] - 0.25, plot[3] - 0.2]), top + 0.11, felt)
  }
}

function towers(k: Kit) {
  const foot = low - 0.1
  tower(k, {
    plot: [38.5, 9.3, 46.2, 15.3],
    foot,
    top: 14.4,
    louvre: true,
    flues: [
      [40.2, 11, 2.7],
      [41.4, 13.6, 3.1],
      [43.3, 13.4, 2.6],
      [44.4, 11.2, 3.2],
      [45, 13.2, 2.3],
    ],
  })
  tower(k, {
    plot: [68, 9.3, 75, 15.3],
    foot,
    top: 14.7,
    louvre: true,
    flues: [
      [69.3, 11, 3],
      [70.4, 13.6, 2.6],
      [71.9, 13.5, 3.2],
      [73, 11, 2.7],
      [73.9, 13.2, 2.9],
    ],
  })
  tower(k, {
    plot: [38.5, 40.9, 46, 46.95],
    foot,
    top: 14.4,
    flues: [
      [40, 42.4, 3],
      [41.6, 45, 2.7],
      [43.4, 45.2, 3.1],
      [44.6, 42.6, 2.6],
    ],
  })
  tower(k, {
    plot: [68, 40.5, 76, 46.95],
    foot,
    top: 14.7,
    flues: [
      [69.6, 44.8, 2.8],
      [71.8, 42.2, 3],
      [73, 45, 3.2],
      [74.6, 43, 2.9],
    ],
  })
  // Plain stair shaft beside the south-east tower.
  block(k, [75, 7.6, 79.3, 19.4], foot, 15.2)
  mass(k, [74.95, 7.5, 79.4, 19.5], 15.2, 15.32, coping)
  for (const x of [76.4, 77.9]) k.box(x, 9.8, -7.59, 0.035, 10.6, 0.02, 'matte:#5f554b')
  for (const z of [9.5, 11.5, 13.5, 15.5, 17.5]) k.box(79.31, 12, -z, 0.02, 6.2, 0.035, 'matte:#5f554b')
  // Extract ducts climb the outer faces, three to a tower.
  for (const v of [10.4, 11.9, 13.6]) riser(k, [38.05, v], [1, 0], middle - 0.1, 14.3, 0.24)
  for (const v of [10.2, 11.8]) riser(k, [67.5, v], [1, 0], middle - 0.1, 14.6, 0.24)
  riser(k, [74.4, 8.9], [0, 1], low - 0.1, 14.5, 0.2)
  for (const v of [41.6, 43, 44.6]) riser(k, [76.55, v], [-1, 0], middle - 0.1, 14.6, 0.36)
  for (const v of [42, 43.6]) riser(k, [46.5, v], [-1, 0], middle - 0.1, 14.3, 0.26)
}

/** Glazed corridor to the next laboratory, above the cycle route. */
function link(k: Kit) {
  const [u, U] = [74.45, 79],
    [v, V] = [46.7, 63.66],
    y = 4.25,
    top = 8.1
  const corridor: Storey = { y, top, sill: 5.45, high: 1.55, tint: 'glass:#5a8583' }
  wall(k, [U, v], [U, V], (w) => storey(k, w, corridor))
  wall(k, [u, V], [u, v], (w) => storey(k, w, corridor))
  flat(k, corners([u, v, U, V]), top - 0.06, felt)
  sheet(
    k,
    [
      [u, y, -V],
      [U, y, -V],
      [U, y, -55],
      [u, y, -55],
    ],
    concrete
  )
  for (const z of [57.6, 61.8]) k.box((u + U) / 2, y - 0.03, -z, 0.9, 0.08, 0.16, '#e9e7dc')
}

/** Sloping blue-green glass along the foot of the second tier. */
function northLights(k: Kit) {
  const foot = 4.75,
    head = 6,
    near = 46.7,
    far = 48.5
  for (const [u, U] of [
    [27.6, 38.3],
    [46.7, 67.4],
    [79.2, 93.6],
  ]) {
    sheet(
      k,
      [
        [U, foot, -far],
        [u, foot, -far],
        [u, head, -near],
        [U, head, -near],
      ],
      'glass:#5d8b8a'
    )
    mass(k, [u, far - 0.1, U, far + 0.05], low - 0.1, foot + 0.02, white)
    for (const x of [u, U]) {
      const ends: P3[] = [
        [x, foot, -far],
        [x, low - 0.1, -far],
        [x, low - 0.1, -near],
        [x, head, -near],
      ]
      sheet(k, x === u ? ends : ends.reverse(), concrete)
    }
    const n = Math.round((U - u) / 1.25)
    for (let i = 0; i <= n; i++) {
      const x = u + ((U - u) * i) / n
      k.rod(x, foot + 0.02, -far, x, head + 0.02, -near, 0.035, white, 4)
    }
  }
}

function roofs(k: Kit) {
  const y = low - 0.06
  flat(
    k,
    [
      [0.05, 0.05],
      [94.25, 0.05],
      [94.2, 17.2],
      [12.9, 17.2],
      [0.1, 17.55],
    ],
    y,
    felt
  )
  flat(
    k,
    [
      [12.9, 17.2],
      [94.2, 17.2],
      [94.1, 56],
      [12.5, 54.95],
    ],
    y,
    felt
  )
  // Cream-framed sheets screen the chillers at the west end.
  const screen: Plot = [3.6, 5, 10, 11.4]
  unit(k, [4.3, 5.7, 9.3, 10.6], y, 2.2, 'metal:#b9ad9c')
  corners(screen).forEach((a, i, ring) =>
    wall(k, a, ring[(i + 1) % 4], (w) => {
      k.box(0, 6.15, -0.01, w, 3.2, 0.02, 'matte:#c4b8a9')
      for (const v of [4.6, 6.15, 7.72]) k.box(0, v, 0.02, w, 0.09, 0.09, '#e7dcc6')
      for (let j = 0; j <= 5; j++) k.box((j / 5 - 0.5) * w, 6.1, 0.02, 0.1, 3.4, 0.1, '#e7dcc6')
    })
  )
  for (const plot of [
    [15.6, 17.2, 20.6, 19.1],
    [22.4, 17.2, 25.9, 18.8],
    [16.2, 38, 26, 39.6],
  ] as Plot[])
    unit(k, plot, y, 2.05)
  for (const plot of [
    [56, 12.3, 60, 14.2],
    [61, 12.2, 64.4, 14],
  ] as Plot[])
    unit(k, plot, middle, 2.4)
  for (const plot of [
    [52.6, 28, 54.4, 31],
    [84, 22, 86.2, 24],
  ] as Plot[])
    unit(k, plot, high, 1.1)
  // Rooflights over the top floor, and vent pipes near its east parapet.
  for (const v of [25.2, 32.8])
    for (const u of [49, 56.5, 80])
      mass(k, [u, v - 0.8, u + 6, v + 0.8], high - 0.1, high + 0.45, 'glass:#8b9a9c')
  for (const [u, v] of [
    [89.6, 27],
    [90.4, 28.6],
    [88.4, 30],
  ])
    k.cyl(u, high + 0.75, -v, 0.12, 0.14, 1.6, silver, 8)
  // Long duct and pipes across the low roof, ending in a tall capped stack.
  k.rod(13.5, y + 0.45, -6.9, 66, y + 0.45, -6.9, 0.27, silver, 8)
  for (let u = 15; u < 66; u += 5) k.box(u, y + 0.1, -6.9, 0.12, 0.3, 0.7, 'metal:#8b8f90')
  k.rod(13.5, y + 0.45, -6.9, 11.2, y + 0.45, -1.4, 0.27, silver, 8)
  k.rod(11.2, y + 0.5, -1.4, 11.2, 3, 0.35, 0.2, silver, 8)
  k.cyl(24, y + 2.4, -3.1, 0.15, 0.17, 4.9, silver, 10)
  k.cyl(24, y + 5, -3.1, 0.36, 0.2, 0.16, 'metal:#6d6f6e', 10)
  for (const [u, v] of [
    [18, 28],
    [21, 45],
    [36, 52],
    [58, 51.6],
    [84, 52],
    [84, 4.6],
    [50, 3.4],
    [33, 14],
  ])
    mass(
      k,
      [u, v, u + 1.5, v + 1.1],
      v === 14 ? middle - 0.1 : y,
      (v === 14 ? middle : low) + 0.75,
      'metal:#a9adac'
    )
  const rim = high + 0.05
  guard(
    k,
    [
      [46.2, 19.5],
      [67.9, 19.5],
    ],
    rim
  )
  guard(
    k,
    [
      [79.5, 19.5],
      [94, 19.5],
      [94, 37.1],
      [76.1, 37.1],
    ],
    rim
  )
  guard(
    k,
    [
      [67.9, 37.1],
      [46.2, 37.1],
    ],
    rim
  )
  guard(
    k,
    [
      [38.5, 37.1],
      [35.2, 37.1],
      [35.2, 19.5],
      [38.3, 19.5],
    ],
    rim
  )
  guard(
    k,
    [
      [27.7, 9.8],
      [38.2, 9.8],
    ],
    middle
  )
  guard(
    k,
    [
      [0.3, 13],
      [0.3, 0.3],
      [30, 0.3],
    ],
    low
  )
}

const model: BuildingDetail = {
  id: 'w14473333',
  name: 'Mott Building',
  view: [-1709.1, -533.6, -1734.4, -527.5, 6],
  wall: concrete,
  eaves: low,
  roofRise: 0,
  mass(k, site) {
    // A resurvey of the outline falls back to the ordinary building.
    if (site.points.length !== 10) return false
    groundFloor(k, site)
    k.at(origin[0], 0, origin[1], heading, () => {
      upperFloors(k)
      towers(k)
      link(k)
      northLights(k)
      roofs(k)
    })
    return true
  },
}
export default model
