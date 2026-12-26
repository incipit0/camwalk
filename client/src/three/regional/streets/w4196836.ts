import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Boundary Court. The 16 December 2026 OSM addresses group these three
// blocks together, including the southern two opening off Rathmore Close.
// EA regional eaves and ridges. Brick, window pattern, canopies and entry
// placement estimated. The narrow north lane meets the first door directly.
const court = {
  floors: 2,
  wall: 'gault:#b8a177',
  cover: 'concrete:#65534b',
  bands: [[2.87, 0.15, 'brick:#945641']],
  glazing: 'top',
  canopy: 'slab',
  door: '#394b51',
  frame: '#e3e4dc',
  gutter: '#403b38',
  usual: ['wn'],
  pitch: 2.75,
} satisfies BlockOptions
export default {
  blocks: [
    [
      'w172152121',
      'courtFlats',
      {
        ...court,
        front: 2,
        eaves: 5.6,
        ridge: 7.5,
        walls: { 2: ['WwW', 'WDW'], 0: ['WwW'], 3: ['s'] },
        canopy: 'none',
        paths: false,
      },
    ],
    [
      'w172152136',
      'courtFlats',
      {
        ...court,
        front: 1,
        eaves: 5.8,
        ridge: 7.6,
        paths: [
          [
            [1.25, 0],
            [1.25, -6.35],
          ],
        ],
        walls: { 1: ['ws', 'Dw'], 2: ['wWw'], 5: ['W'], 4: ['wsw'] },
      },
    ],
    [
      'w172152138',
      'courtFlats',
      {
        ...court,
        front: 1,
        eaves: 5.5,
        ridge: 7.4,
        walls: { 1: ['sw', 'wD'], 2: ['WwwW.'], 7: ['W'], 6: ['wnWn'] },
      },
    ],
  ],
} satisfies StreetStudy
