import type { StreetStudy } from '../streetStudies'
import { gault, pale } from '../victoriaParkParts'

// Westbrook Drive and what lies round it: the bungalows of the Cambridge
// Victoria Homes and three buildings behind Gilbert Road.
//
// The Victoria Homes were founded in 1837 and are sixteen bungalows today. Two
// rows are of pale brick under grey roofs, with two front doors behind each
// round arch, white bays and tall stacks. The long row is of red brick under
// brown tiles with white gabled porches on posts. Its pictures:
// https://cambridgevictoriahomes.chessck.co.uk (panorama and terrace, undated)
// https://www.geograph.org.uk/photo/5116117 (April 2016, the pair of 1927 at the
// gate, which has the same arch and bays in red)
// The charity dates the newer bungalows to the 1970s.
//
// Measured: ridges and the roofs behind Gilbert Road, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: how the sixteen homes divide between the rows, the low parts at
// the back, and all openings and finishes of the houses behind Gilbert Road and
// of the long flat building beside the hotel drive. No picture of those was
// found.
const redBrick = 'brick:#965f4c'
export default {
  homes: [
    {
      type: 'bungalow',
      eaves: 2.85,
      ridge: 5.4,
      depth: 8,
      roof: 'gable',
      wall: pale,
      cover: 'slate:#66686c',
      crest: '#55585c',
      stack: 'far',
      stackWall: gault,
      pots: 2,
      porch: 'arch',
      lintel: pale,
      bay: { shape: 'canted', storeys: 1, wide: 2, out: 0.45, top: 'flat', lights: 2, at: 0.66 },
      lower: [],
      paint: '#eceae2',
      rear: 2.5,
      garden: 'none',
      drive: 'none',
      road: 'w3994588',
      flatBacks: true,
      homes: [
        ['w162250132', 'RLRL', { edge: 0 }],
        ['w162273304', 'RLRL', { edge: 2 }],
      ],
    },
    {
      type: 'lowBungalow',
      eaves: 2.6,
      ridge: 4.5,
      wall: redBrick,
      cover: 'plain:#5f4a40',
      crest: '#574840',
      porch: 'gable',
      hood: '#ecebe4',
      paint: '#eceae2',
      lower: [[0.68, 1.9, 3]],
      garden: 'none',
      road: 'w3994588',
      flatBacks: true,
      homes: [['w162273305', 'RLRLRL', { edge: 2 }]],
    },
    {
      type: 'detached',
      road: 'w3994632',
      wall: redBrick,
      upper: 'render:#e4dfd0',
      split: 2.75,
      garden: 'none',
      drive: 'none',
      flatBacks: true,
      homes: [
        ['w165739814', 'R', { edge: 4, eaves: 5.6, ridge: 8.3 }],
        ['w165739833', 'L', { edge: 0, eaves: 5.4, ridge: 7.6 }],
      ],
    },
  ],
  blocks: [
    // Pavilion of the Victoria Homes: the older part, and the hall under brighter
    // tiles beyond the recessed entrance. blocks/w162250127.ts adds the lantern.
    [
      'w162250127',
      'courtFlats',
      {
        front: 9,
        floors: 1,
        eaves: 2.75,
        ridge: 4.5,
        roof: 'hip',
        overhang: 0.35,
        wall: redBrick,
        lintel: 'render:#e9e7de',
        bands: [],
        glazing: 'bars',
        gutter: '#e9e7de',
        canopy: 'none',
        bars: [
          { at: [0, 10.2, 0, 12.5], cover: 'pantile:#7c5344' },
          { at: [10, 17.9, 2.8, 10.6], cover: 'pantile:#a2674e' },
          { at: [12.8, 17.7, 0, 8], cover: 'pantile:#a2674e' },
        ],
        walls: {
          9: ['FFFFF'],
          1: ['D'],
          3: ['FF'],
          4: ['.w.w.'],
          5: ['w.w'],
          7: ['.w.'],
          8: ['w.w.w'],
        },
        usual: ['.'],
        sizes: { F: [1.7, 2.2, 3] },
      },
    ],
    [
      'w860343221',
      'boxFlats',
      {
        front: 0,
        floors: 1,
        eaves: 4.4,
        parapet: 0.3,
        wall: pale,
        base: pale,
        walls: { 0: ['WWWDWWWW'], 1: ['.'], 2: ['w.w.w.w'], 3: ['L'] },
        sizes: { W: [2.6, 2.3, 3] },
      },
    ],
  ],
} satisfies StreetStudy
