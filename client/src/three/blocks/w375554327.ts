import { guardRail, lantern, pane, plane, plant, wing, type Side, type Wing } from '../regional/girtonGreen'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Girton Green, the south-west range along Wellbrook Way. Built in 2012.
// https://housingcare.org/housing-care/facility-info-161217-girton-green-cambridge-england
// Outline: OpenStreetMap contributors. It takes in the balconies, so the main
// walls stand behind it there. Sources for the roof and elevations are in
// regional/girtonGreen.ts. The street side and the south-east half of the
// garden side were seen. The far end, the recess and the side towards the
// turning circle repeat the same parts and are estimated.
const sides: Side[] = [
  // Street, from the entrance end
  [-2.3, 12.4, 'plain', ['strip', 1.9], ['french', 5.7], ['pipe', 6.8], ['stack', 7.2, 10.2, 8.5]],
  [7.9, 12.3, 'plain', ['slim', 0.65]],
  [7.9, 13.5, 'gable'],
  [15.5, 13.5, 'plain', ['slim', 0.55]],
  [15.5, 12.3, 'plain', ['stack', 0, 3.3, 2.35, 0.55], ['pipe', 1.5], ['french', 5]],
  // Recess
  [22.1, 12.1],
  [22.1, 5.1, 'parapet', ['strip', 3.5], ['small', 5.6]],
  [29.4, 5.1],
  [29.4, 12.1, 'plain', ['french', 1.4, 0.9], ['pipe', 3.2], ['stack', 3.6, 6.8, 4.9]],
  [36.2, 12.1, 'plain', ['slim', 0.7]],
  [36.2, 13.5, 'hip', ['strip', 2.35, 1.5]],
  [40.9, 13.5],
  [40.9, 12.2, 'plain', ['french', 1.1, 0.9], ['pipe', 2.2], ['stack', 2.5, 5.6, 3.8]],
  [46.5, 12.2, 'plain', ['slim', 0.6]],
  [46.5, 13.4, 'gable'],
  [54.5, 13.4],
  [54.5, 12.4, 'plain', ['stack', 0, 2.75, 1.3]],
  // Two storeys
  [57.3, 12.4, 'plain', ['french', 1.1], ['stack', 2.2, 5.3, 3.6]],
  [62.6, 12.4, 'plain', ['slim', 0.8]],
  [62.6, 13.9, 'hip', ['strip', 2.4, 1.5]],
  [67.4, 13.9, 'plain', ['strip', 1.2, 1.1], ['pipe', 2.1], ['small', 5.6]],
  [67.4, 3.95],
  [69.9, 3.95, 'plain', ['small', 4.7], ['pipe', 8.5], ['strip', 9.6, 1.1]],
  [69.9, -7.1, 'hip', ['strip', 2.8, 1.5]],
  [64.2, -7.1, 'plain', ['slim', 0.6]],
  // Garden
  [64.2, -5.9, 'plain', ['stack', 0, 2.9, 1.5], ['pipe', 3.2], ['french', 4.2], ['french', 5.9]],
  [57.3, -5.9],
  [57.3, -7.3, 'plain', ['strip', 1.2], ['pipe', 2], ['stack', 2.2, 4.9, 3.3]],
  [52.4, -7.3, 'plain', ['slim', 0.8]],
  [52.4, -8.9, 'hip', ['strip', 2.5, 1.5]],
  [47.4, -8.9],
  [47.4, -7.7, 'plain', ['french', 0.8, 0.8], ['pipe', 1.9], ['stack', 2.3, 5.6, 3.7]],
  [41.8, -8, 'plain', ['slim', 1.1]],
  [41.8, -10.4, 'gable'],
  [34.8, -10.6],
  [34.8, -9.6, 'plain', ['stack', 0, 3.1, 1.6]],
  // The round lounge and its link stand here.
  [25.8, -10.5, 'plain', ['french', 3.4, 0.9], ['stack', 4.4, 7.4, 5.7]],
  [18.3, -9.3, 'plain', ['slim', 0.7]],
  [18.3, -10.6, 'gable'],
  [10.7, -10.4],
  [10.7, -8.1, 'plain', ['stack', 0, 3.2, 1.7], ['pipe', 3.5], ['french', 5], ['strip', 9.2]],
  [-0.2, -7.9, 'plain', ['strip', 1.7], ['small', 5.4]],
  [-0.2, 0],
  [-2.3, 0, 'plain', ['small', 1.9], ['small', 3.2]],
]
const inner: [number, number][] = [
  [-0.2, -3],
  [4, -3],
  [26.5, -5.6],
  [57.3, -1.6],
]
const plan: Wing = {
  at: [-1904.5, -2951.9],
  turn: 40.5,
  step: 57.3,
  sides,
  ranges: [
    {
      side: 1,
      ridge: [
        [-3, 8],
        [23, 8],
      ],
      eaves: [
        [-2.3, 12.4],
        [15.5, 12.3],
        [22.1, 12.1],
      ],
      flat: [
        [-3, 5.35],
        [23, 5.35],
      ],
      from: { u: -2.3, meets: 0, corner: true },
      to: { u: 22.1, meets: 5.1 },
    },
    {
      side: 1,
      ridge: [
        [29, 8],
        [58, 8],
      ],
      eaves: [
        [29.4, 12.1],
        [40.9, 12.2],
        [57.3, 12.4],
      ],
      flat: [
        [29, 5.35],
        [58, 5.35],
      ],
      from: { u: 29.4, meets: 5.1 },
      to: { u: 57.3 },
    },
    {
      side: -1,
      ridge: inner,
      eaves: [
        [-0.2, -7.9],
        [10.7, -8.1],
        [18.3, -9.3],
        [25.8, -10.5],
        [34.8, -9.6],
        [41.8, -8],
        [47.4, -7.7],
        [57.3, -7.3],
      ],
      flat: inner.map(([u, v]) => [u, v + 2.65]),
      from: { u: -0.2, meets: 1.8 },
      to: { u: 57.3 },
    },
    {
      side: 1,
      low: true,
      ridge: [
        [57, 8],
        [68, 8],
      ],
      eaves: [
        [57.3, 12.4],
        [67.4, 12.4],
      ],
      flat: [
        [57, 5.3],
        [68, 5.3],
      ],
      from: { u: 57.3 },
      to: { u: 67.4, meets: 2.6 },
    },
    {
      side: -1,
      low: true,
      ridge: [
        [57, -1.6],
        [70, -1.6],
      ],
      eaves: [
        [57.3, -5.9],
        [69.9, -5.9],
      ],
      flat: [
        [57, 1.15],
        [70, 1.15],
      ],
      from: { u: 57.3 },
      to: { u: 69.9, meets: 3.95, corner: true },
    },
  ],
  flats: [
    {
      y: 9.71,
      ring: [
        [-0.6, 1.65],
        [1.4, 1.65],
        [1.4, -0.5],
        [4, -0.4],
        [26.5, -3],
        [57.3, 1],
        [57.3, 5.4],
        [-0.6, 5.4],
      ],
    },
    {
      y: 6.49,
      ring: [
        [57.3, 1.1],
        [68.6, 1.1],
        [68.6, 2.6],
        [66.1, 2.6],
        [66.1, 5.35],
        [57.3, 5.35],
      ],
    },
  ],
  head: {
    low: [-5.9, 12.4],
    valley: [1.05, 5.35],
    outline: [
      [-7.3, 8.4],
      [-1.6, 11.65],
      [1.05, 9.72],
      [5.35, 9.72],
      [8, 11.65],
      [12.4, 8.4],
    ],
  },
  extra(k) {
    for (const u of [16, 36]) lantern(k, u, 9.71, 1.2)
    plant(k, 25.9, 9.71, 3.9)
    guardRail(k, 25.8, 9.71, 2.9, 6)
    for (const [u, v, y] of [
      [56.6, 3.2, 9.71],
      [66, 3.6, 6.49],
    ])
      k.at(u, 0, v, Math.PI / 2, () => guardRail(k, 0, y, 0, 3))
    // The tall flue in the corner of the recess
    k.box(22.75, 5.75, 4.55, 1.5, 11.8, 1.7, 'plaster:#f0deb8')
    k.box(22.75, 11.7, 4.55, 1.66, 0.12, 1.86, 'stone:#e6e1d6')
    k.at(22.75, 0, 5.4, 0, () => pane(k, 0.05, 9.4, 0.012, 0.7, 0.55, 'matte:#6f7880'))
    // Solar panels on the valley side of the garden ridge
    for (const [from, to] of [
      [7.8, 13],
      [13.6, 25.6],
    ]) {
      const on = (u: number, t: number): P3 => [u, 11.72 - 1.93 * t, -3 - ((u - 4) * 2.6) / 22.5 + 2.65 * t]
      plane(k, [on(from, 0.72), on(to, 0.72), on(to, 0.12), on(from, 0.12)], 'glass:#2b3440')
    }
  },
}

const model: BuildingDetail = {
  id: 'w375554327',
  name: 'Girton Green',
  view: [-1893, -2903, -1890.2, -2923.6, 5],
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    // Built on its own setting-out. A new outline falls back to the default.
    if (site.points.length !== 39) return false
    wing(k, site, plan)
    return true
  },
}
export default model
