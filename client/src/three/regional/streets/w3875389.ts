import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Mercers Row. Model the existing industrial estate, leaving future
// redevelopment and current trade names out. Council pre-application
// briefing, 2024, and the cycling survey of the gyratory, Autumn 2026.
// https://democracy.cambridge.gov.uk/mgAi.aspx?ID=33524
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
// The merchant's listing (seen Dec 2026) puts the timber yard on this road.
// https://www.jewson.co.uk/branch-finder/cambridge-branch
// OpenStreetMap at 60b48e4c and EA composite 2022. Openings, cladding,
// rooftop plant and lamp sites estimated around the mapped service drives.
const works = {
  wall: 'zinc:#a6b1b2',
  cover: 'zinc:#737e82',
  gutter: '#485053',
  trim: '#42525b',
  frame: '#dcdcd8',
  door: '#40535c',
  garageDoor: '#56666e',
  sizes: { G: [4.01, 3.61, 0], s: [1.92, 0.87, 3] },
  bands: [[0.14, 1.08, 'brick:#a6694c']],
} satisfies BlockOptions

export default {
  tarmac: true,
  posts: [
    [2, 1, 16.6, 'lamp'],
    [4, -1, 23.1, 'lamp'],
    [5, 1, 12.05, 'lamp'],
  ],
  blocks: [
    // Single-storey corner shop with an inset rear yard. Glazing turns the
    // corner from the trade frontage towards the Garlic Row junction.
    [
      'w137344396',
      'store',
      {
        front: 4,
        eaves: 4,
        ridge: 4,
        parapet: 0.29,
        wall: 'brick:#9e634e',
        cover: 'felt:#63635e',
        bands: [[3.1, 0.63, 'zinc:#52706d']],
        frame: '#36484c',
        door: '#394d52',
        trim: '#484f52',
        canopy: 'slab',
        garageDoor: '#637574',
        sizes: { F: [2.74, 2.36, 3], G: [3.58, 3.07, 0] },
        head: 2.63,
        walls: { 4: ['FFFDFwW'], 5: ['wFF'], 0: ['L'], 1: ['.s.d'], 2: ['.wGW'], 3: ['s..s..'] },
        plant: [
          [7.93, 6.72, 2.52, 1.75, 0.91],
          [17.72, 7.61, 2.15, 1.52, 0.72],
        ],
      },
    ],
    // Two-storey office, low link and the taller workshop behind it. The
    // loading side is the long elevation looking onto w120447130.
    [
      'w146612221',
      'store',
      {
        front: 0,
        floors: 2,
        eaves: 6.2,
        ridge: 6.2,
        parapet: 0.24,
        wall: 'brick:#a97252',
        cover: 'felt:#5f6566',
        frame: '#e0e2df',
        door: '#3c5363',
        trim: '#48474a',
        canopy: 'slab',
        panel: 'board:#536867',
        bands: [[2.92, 0.27, 'render:#d3cbbc']],
        glazing: 'top',
        sizes: { W: [2.64, 1.54, 4] },
        walls: { 0: ['WWgWWW', 'WWDWPW'], 1: ['WwW', 'WwL'], 2: ['.'], 3: ['Wws'] },
        plant: [[13.71, 7.03, 2.64, 2.63, 1.08]],
      },
    ],
    [
      'w146612220',
      'store',
      {
        ...works,
        front: 1,
        eaves: 4.2,
        ridge: 5.7,
        roof: 'gable',
        wall: 'brick:#ab7757',
        walls: { 1: ['L'], 3: ['s'] },
      },
    ],
    [
      'w146612222',
      'store',
      {
        ...works,
        front: 2,
        roof: 'gable',
        eaves: 4.1,
        ridge: 6.4,
        piers: 0.12,
        roofLights: 7.03,
        walls: { 0: ['...Lw'], 2: ['wGds.GG.s'], 3: ['s..s'], 4: ['.s.s.s.s.'] },
        widths: { 2: [4.24, 5.41, 2.28, 4.32, 5.97, 5.4, 5.4, 4.82, 4.38] },
      },
    ],
    // Long rear loading face under a flat deck, with a separate glazed
    // counter at the Garlic Row end. The other side backs onto Mercers Row.
    [
      'w144429493',
      'store',
      {
        ...works,
        front: 4,
        eaves: 5.7,
        ridge: 5.7,
        overhang: 0.16,
        parapet: 0.32,
        wall: 'zinc:#c2c4bc',
        cover: 'felt:#777b77',
        trim: '#3c5457',
        garageDoor: '#526865',
        canopy: 'slab',
        glazing: 'top',
        sizes: { G: [4.43, 4.33, 0], W: [2.61, 1.69, 3], s: [2.03, 0.83, 3] },
        bands: [
          [0.06, 1.18, 'brick:#a57051'],
          [4.74, 0.71, 'zinc:#436061'],
        ],
        walls: {
          0: ['WWDW'],
          2: ['L'],
          3: ['w'],
          4: ['Gd.GG..G'],
          5: ['d'],
          6: ['.'],
          7: ['.s..'],
          8: ['.s.s...s.s...s.s.'],
          9: ['WWdL'],
        },
        widths: { 4: [5.29, 2.11, 4.67, 5.42, 5.41, 3.76, 3.74, 5.44] },
        plant: [
          [4.73, 8.84, 2.21, 2.19, 1.02],
          [30.83, 7.85, 3.24, 1.55, 1.15],
          [-9.14, 9.5, 2.8, 2.24, 0.94],
        ],
      },
    ],
  ],
} satisfies StreetStudy
