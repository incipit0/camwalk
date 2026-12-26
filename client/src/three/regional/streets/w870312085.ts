import type { StreetStudy } from '../streetStudies'

// The shared drive off Bandon Road. Oxford Archaeology East, September
// 2016, places the development behind Nos. 17–19. Application S/3935/17/FL
// describes two floors, a garage and shared access. Dean and Dean list a
// large contemporary house on this road (pages checked 26 Dec 2026).
// https://eprints.oxfordarchaeology.com/3134/1/Report%201991_LR.pdf
// https://camcycle.m.cyclescape.org/issues/2983-s-3935-17-fl-4-bed-dwelling-rear-of-17-19-bandon-road-girton
// https://www.deananddean.org.uk/project-type/past/
// OSM outlines, EA 1 m ranges at 60b48e4c. The first house has a level
// return, the house at the head a shallow rise across an irregular plan.
// Matching design to plot, use of the small detached ranges as garages,
// the relation's height, finishes and glazing are estimates.
// Carry the gravel across the remaining lip at the head of the drive.
const pale = 'gault:#bca886'
const timber = 'plank:#8b7056'
const frame = '#414446'
const metal = 'zinc:#56595a'
export default {
  homes: [
    {
      type: 'cubeTown',
      edge: 0,
      floors: 2,
      eaves: 5.8,
      ridge: 5.8,
      parapet: 0.19,
      wall: pale,
      upper: timber,
      side: { eaves: 2.85, wall: timber },
      trim: frame,
      doorStyle: 'tall',
      lower: [
        [0.17, 2.1, 2],
        [0.75, 1.65, 2],
        [0.9, 0.65, 1],
      ],
      upperWindows: [
        [0.16, 1.5, 2],
        [0.42, 1.8, 2],
        [0.78, 2.2, 3],
      ],
      homes: [['w918489014', 'C', { door: 5, plot: 4.1, garden: 'open', drive: 'full', paving: 'block' }]],
    },
    {
      type: 'flushRow',
      edge: [9, 1],
      depth: 11.35,
      eaves: 6.5,
      ridge: 7.6,
      wall: 'brick:#846550',
      upper: 'render:#d7d5ca',
      cover: metal,
      porch: 'recess',
      doorStyle: 'tall',
      sill: frame,
      paint: frame,
      front: {
        eaves: 5.8,
        ridge: 6.65,
        roof: 'gable',
        wall: timber,
        walls: {
          front: {
            lower: [
              [0.26, 2.1, 3],
              [0.74, 2.1, 3],
            ],
            upper: [
              [0.26, 2.1, 3],
              [0.74, 2.1, 3],
            ],
          },
        },
      },
      rear: {
        eaves: 3.1,
        ridge: 4.4,
        roof: 'gable',
        wall: timber,
        walls: { rear: { lower: [[0.5, 3.1, 3, 2.55, 1.65]] } },
      },
      lower: [
        [0.64, 1.15, 1],
        [0.76, 2.1, 3],
        [0.91, 1.65, 2],
      ],
      upperWindows: [
        [0.52, 1.7, 2],
        [0.7, 2.6, 3],
        [0.89, 2, 2],
      ],
      homes: [
        [
          'w918489015',
          'C',
          { crossing: 1.88, door: 10.2, plot: 6.5, garden: 'open', drive: 'front', paving: 'gravel' },
        ],
      ],
    },
  ],
  // Keep both sides of the narrow bend open. No new boundary or posts.
  blocks: [
    [
      'r20420497',
      'store',
      {
        front: 1,
        eaves: 2.5,
        ridge: 3.75,
        roof: 'hip',
        cover: 'plain:#635049',
        wall: 'brick:#97614d',
        walls: { 1: ['GG'], 3: ['.s.'] },
        garageDoor: '#d8d4c9',
      },
    ],
    [
      'w918489016',
      'store',
      {
        front: 0,
        eaves: 3.3,
        ridge: 5.8,
        roof: 'gable',
        ridges: 'along',
        wall: pale,
        cover: metal,
        walls: { 0: ['GGL'], 1: ['s', '.'], 3: ['s', '.'] },
        garageDoor: frame,
        door: frame,
        frame,
      },
    ],
    [
      'w918489017',
      'store',
      {
        front: 2,
        eaves: 4.4,
        ridge: 5.8,
        roof: 'gable',
        ridges: 'along',
        wall: timber,
        cover: metal,
        walls: { 2: ['LGG'], 1: ['.s.'], 3: ['.s.'] },
        garageDoor: frame,
        door: frame,
        frame,
      },
    ],
  ],
} satisfies StreetStudy
