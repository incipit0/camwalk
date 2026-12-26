import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Swann's Road workshops and hire yards. The 2016 report on the dealership
// opposite places motor uses to the north and west. Camcycle's Autumn 2026
// survey identifies garages, car hire and equipment hire on the gyratory.
// https://democracy.cambridge.gov.uk/documents/s36919/160851FUL%20-%20Report.pdf#page=1
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=21
// https://cambridge.gov.uk/media/wptjq1k2/schedule-2569-cambridge-city-council.pdf#page=188
// EA 2022 composite. Estimate glazing, shutters, cladding and internal
// divisions. Keep the courtyards clear and the business names off the models.
const workshop = {
  front: 2,
  wall: 'brick:#9d674e',
  cover: 'felt:#666965',
  frame: '#e3e4df',
  door: '#49606a',
  trim: '#3e484e',
  garageDoor: '#6c8692',
  sizes: { G: [3.62, 3.66, 0], s: [1.72, 0.86, 3] },
  piers: 0.12,
} satisfies BlockOptions

export default {
  blocks: [
    // Large hire shed set back at the end of the service loop, with the
    // glazed office facing the road and the fleet doors facing the yards.
    [
      'w144965329',
      'store',
      {
        front: 1,
        wall: 'zinc:#b0b7b8',
        cover: 'zinc:#7b878b',
        roof: 'gable',
        roofLights: 6.18,
        eaves: 5.6,
        ridge: 8.1,
        frame: '#3c4f54',
        gutter: '#474a4b',
        trim: '#384548',
        door: '#345552',
        canopy: 'slab',
        garageDoor: '#6d8486',
        glazing: 'top',
        sizes: { W: [2.7, 1.73, 4], G: [4.01, 4.29, 0] },
        bands: [
          [0.14, 1.52, 'brick:#ac785a'],
          [4.43, 0.8, 'zinc:#395a58'],
        ],
        walls: { 0: ['G.GGdww'], 1: ['WWDWWL'], 2: ['.s..s..'], 3: ['.sL.'] },
        widths: { 0: [5.48, 4.82, 5.4, 5.43, 2.27, 3.96, 3.87] },
      },
    ],
    // The garages follow one building line but step down from a tall double
    // workshop to a small pitched shed. Different entries open to both yards.
    [
      'w144965327',
      'store',
      {
        ...workshop,
        eaves: 5.3,
        ridge: 5.3,
        parapet: 0.22,
        bands: [[4.08, 0.86, 'zinc:#4d6470']],
        walls: { 0: ['wds'], 2: ['GGd'], 3: ['s.s'] },
        widths: { 2: [4.84, 4.74, 2.21] },
      },
    ],
    [
      'w144965326',
      'store',
      {
        ...workshop,
        eaves: 4.8,
        ridge: 4.8,
        wall: 'painted:#c5c4b5',
        garageDoor: '#4b6662',
        bands: [
          [0.07, 0.74, 'brick:#925442'],
          [4.12, 0.51, 'board:#516764'],
        ],
        walls: { 0: ['s.L'], 2: ['dGG'] },
        widths: { 2: [1.67, 3.76, 3.75] },
      },
    ],
    [
      'w144965324',
      'store',
      {
        ...workshop,
        eaves: 3.4,
        ridge: 4.3,
        roof: 'gable',
        cover: 'zinc:#717371',
        garageDoor: '#5d686d',
        walls: { 0: ['sw'], 2: ['Gwd'] },
        widths: { 2: [3.98, 2.11, 1.71] },
        sizes: { G: [3.59, 3.07, 0] },
      },
    ],
    [
      'w144965323',
      'store',
      {
        ...workshop,
        eaves: 4.1,
        ridge: 4.1,
        wall: 'zinc:#aaa69b',
        garageDoor: '#646769',
        bands: [[0.09, 1.12, 'brick:#985d46']],
        walls: { 0: ['L.s'], 1: ['wWd'], 2: ['GGL'] },
        widths: { 2: [4.1, 4.1, 2.32] },
      },
    ],
  ],
} satisfies StreetStudy
