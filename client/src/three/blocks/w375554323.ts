import { guardRail, lantern, plant, wing, type Side, type Wing } from '../regional/girtonGreen'
import type { BuildingDetail } from './types'

// Girton Green, the north-east range beside the public footpath. Built in 2012.
// https://housingcare.org/housing-care/facility-info-161217-girton-green-cambridge-england
// Outline: OpenStreetMap contributors. It takes in the balconies, so the main
// walls stand behind it there. Sources for the roof and elevations are in
// regional/girtonGreen.ts. The garden side and all roofs were seen. The field
// side and the end towards the car park are estimated from the bays in the
// aerial view. The survey ends the range about 4 m short of the mapped wall.
const sides: Side[] = [
  // Turning circle
  [0, 0, 'hip', ['strip', 2.6, 1.5]],
  [5.2, 0, 'plain', ['slim', 0.9]],
  [
    5.2,
    -1.7,
    'plain',
    ['stack', 0, 3.2, 1.7],
    ['pipe', 3.5],
    ['french', 4.9],
    ['strip', 6.9],
    ['french', 8.9],
    ['stack', 10.7, 13.9, 12.2],
  ],
  [19.1, -1.65, 'plain', ['slim', 0.8]],
  [19.1, 0, 'hip', ['strip', 2.4, 1.5]],
  [23.9, 0],
  [23.9, -1.3, 'plain', ['french', 1.4, 0.9], ['pipe', 2.7], ['stack', 3.2, 6.5, 4.6]],
  [30.4, -0.9, 'plain', ['slim', 0.9]],
  [30.4, 1, 'gable'],
  [38.2, 1],
  [38.2, -0.3, 'plain', ['stack', 0, 3.1, 1.6]],
  // The round lounge and its link stand here.
  [46.3, 0.95, 'plain', ['french', 3.4, 0.9], ['stack', 4.3, 7.3, 5.7]],
  [53.6, 0.1, 'plain', ['slim', 0.6]],
  [53.6, 1.3, 'gable'],
  // Garden
  [61.2, 0.3],
  [61.2, -1, 'plain', ['stack', 0, 3.1, 1.6], ['pipe', 3.7]],
  [65.5, -1.7, 'plain', ['slim', 0.5]],
  [65.5, -0.6, 'hip', ['strip', 2.45, 1.5]],
  [70.4, -1.3, 'plain', ['slim', 0.6]],
  [70.4, -2.5, 'plain', ['stack', 0, 2.8, 1.5], ['pipe', 3.1], ['strip', 4.9]],
  [76.5, -2.9],
  // Two storeys
  [76.5, -3.6, 'plain', ['french', 1.2], ['french', 2.9], ['stack', 4.4, 7.3, 5.9]],
  [83.8, -3.6, 'plain', ['slim', 0.7]],
  [83.8, -2.1, 'hip', ['strip', 3, 1.5]],
  [89.8, -2.3, 'plain', ['strip', 1.3, 1.1], ['pipe', 2.4], ['small', 6.2]],
  [89.8, -13],
  [87.4, -13, 'plain', ['small', 4.5], ['pipe', 8.6], ['strip', 9.5, 1.1]],
  [87.4, -23.6, 'hip', ['strip', 2.95, 1.5]],
  [81.5, -23.6, 'plain', ['slim', 0.7]],
  // Field
  [81.5, -22, 'plain', ['stack', 0, 2.9, 1.5], ['french', 4]],
  [76.5, -21.7, 'plain', ['stack', 0, 2.3, 1.2]],
  [74.2, -21.7, 'plain', ['slim', 0.9]],
  [74.2, -23.5, 'gable'],
  [66.2, -23.4],
  [66.2, -22.1, 'plain', ['stack', 0, 3.1, 1.6], ['pipe', 3.4], ['french', 4.6, 0.9]],
  [60.6, -22.1],
  [60.6, -23.7, 'hip', ['strip', 2.6, 1.5]],
  [55.4, -23.7, 'plain', ['slim', 0.5]],
  [55.4, -22.7, 'plain', ['stack', 0, 3.2, 1.7], ['pipe', 3.5], ['french', 5, 0.9]],
  // Recess
  [48.8, -22.7, 'plain', ['small', 3]],
  [48.8, -16.7, 'parapet', ['strip', 2.6]],
  [43.6, -16.7, 'plain', ['small', 3]],
  [43.6, -22.8, 'plain', ['french', 1.5, 0.9], ['pipe', 3.1], ['stack', 3.4, 6.6, 4.8]],
  [37, -22.8, 'plain', ['slim', 0.7]],
  [37, -24.2, 'hip', ['strip', 2.55, 1.5]],
  [31.9, -24.2],
  [31.9, -22.85, 'plain', ['french', 1.2, 0.9], ['pipe', 2.3], ['stack', 2.6, 5.7, 4]],
  [26.2, -22.85, 'plain', ['slim', 0.65]],
  [26.2, -24.2, 'gable'],
  [18.2, -24.2],
  [
    18.2,
    -22.9,
    'plain',
    ['stack', 0, 3.2, 1.7],
    ['pipe', 3.5],
    ['french', 5],
    ['strip', 7.1],
    ['stack', 9.1, 12.3, 10.6],
  ],
  [5.9, -22.9, 'plain', ['slim', 0.65]],
  [5.9, -24.25, 'hip', ['strip', 2.65, 1.5]],
  // End towards the car park
  [
    0.4,
    -24.25,
    'plain',
    ['strip', 2, 1.1],
    ['small', 6.3],
    ['strip', 11.9, 1.5],
    ['small', 17.6],
    ['strip', 22.2, 1.1],
  ],
]
const inner: [number, number][] = [
  [0, -7.4],
  [6, -7.2],
  [44.5, -3.7],
  [77, -8],
]
const plan: Wing = {
  at: [-1903.6, -2983.8],
  turn: 38.5,
  step: 76.5,
  sides,
  ranges: [
    {
      side: 1,
      ridge: inner,
      eaves: [
        [0.2, -1.7],
        [19.1, -1.65],
        [38.2, -0.3],
        [46.3, 0.95],
        [53.6, 0.1],
        [65.5, -1.7],
        [76.5, -2.9],
      ],
      flat: inner.map(([u, v]) => [u, v - 2.65]),
      from: { u: 0.2, meets: -12.4 },
      to: { u: 76.5 },
    },
    {
      side: -1,
      ridge: [
        [0, -17.6],
        [44, -17.6],
      ],
      eaves: [
        [0.2, -22.9],
        [43.6, -22.8],
      ],
      flat: [
        [0, -14.95],
        [44, -14.95],
      ],
      from: { u: 0.2, meets: -12.4 },
      to: { u: 43.6, meets: -16.7 },
    },
    {
      side: -1,
      ridge: [
        [48, -17.6],
        [77, -17.4],
      ],
      eaves: [
        [48.8, -22.7],
        [66.2, -22.1],
        [76.5, -21.7],
      ],
      flat: [
        [48, -14.95],
        [77, -14.75],
      ],
      from: { u: 48.8, meets: -16.7 },
      to: { u: 76.5 },
    },
    {
      side: 1,
      low: true,
      ridge: [
        [76, -8],
        [90, -8],
      ],
      eaves: [
        [76.5, -3.6],
        [89.8, -3.6],
      ],
      flat: [
        [76, -10.75],
        [90, -10.75],
      ],
      from: { u: 76.5 },
      to: { u: 89.8, meets: -13, corner: true },
    },
    {
      side: -1,
      low: true,
      ridge: [
        [76, -17.4],
        [88, -17.4],
      ],
      eaves: [
        [76.5, -22],
        [87.4, -22],
      ],
      flat: [
        [76, -14.65],
        [88, -14.65],
      ],
      from: { u: 76.5 },
      to: { u: 87.4, meets: -11.7 },
    },
  ],
  flats: [
    {
      y: 9.71,
      ring: [
        [2.2, -9.7],
        [6, -9.75],
        [44.5, -6.25],
        [76.5, -10.5],
        [76.5, -14.8],
        [52, -15],
        [48.8, -16.7],
        [43.6, -16.7],
        [41, -15],
        [2.2, -15],
      ],
    },
    {
      y: 6.49,
      ring: [
        [76.5, -10.7],
        [88.5, -10.7],
        [88.5, -11.7],
        [86.1, -11.7],
        [86.1, -14.7],
        [76.5, -14.7],
      ],
    },
  ],
  head: {
    low: [-22, -3.6],
    valley: [-14.75, -10.6],
    outline: [
      [-21.7, 8.4],
      [-17.4, 11.65],
      [-14.75, 9.72],
      [-10.6, 9.72],
      [-7.95, 11.65],
      [-2.9, 8.4],
    ],
  },
  extra(k) {
    for (const u of [34.5, 55.5]) lantern(k, u, 9.71, -11.3)
    plant(k, 46.2, 9.71, -14.6)
    guardRail(k, 46.2, 9.71, -13.5, 6)
    for (const [u, v, y] of [
      [3, -12.4, 9.71],
      [75.8, -12.7, 9.71],
      [85.7, -12.8, 6.49],
    ])
      k.at(u, 0, v, Math.PI / 2, () => guardRail(k, 0, y, 0, 3))
  },
}

const model: BuildingDetail = {
  id: 'w375554323',
  name: 'Girton Green, north-east range',
  partOf: 'w375554327',
  view: [-1858, -2985, -1859.6, -2977.9, 5],
  eaves: 8.4,
  roofRise: 0,
  mass(k, site) {
    // Built on its own setting-out. A new outline falls back to the default.
    if (site.points.length !== 52) return false
    wing(k, site, plan)
    return true
  },
}
export default model
