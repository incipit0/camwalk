import { buff, doors } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// Benson Place: a short terrace, the flats at the corner of Westfield Lane, and the
// residence of Westfield House.
//
// Measured: eaves, ridges and the plan of the roofs, Environment Agency 1 m height
// survey of 11 December 2019.
//
// Described in the Castle and Victoria Road Conservation Area Appraisal of June
// 2012, pages 29 and 30: a pleasant twentieth-century terrace of two storeys; new
// flats by AC Architects in cream brick under a zinc roof, one and a half storeys to
// the road; and opposite the Lutheran chapel a new building of yellow brick with
// red brick details, which follows the older terraces.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// No photograph of these fronts was found. Windows, doors, colours and gardens are
// estimates, in line with the buff houses of about 1990 at the end of North Street.
export default {
  homes: [
    {
      type: 'lintelRow',
      wall: buff,
      lintel: 'gault:#bd9a6c',
      arch: 'gauged',
      eaves: 5.6,
      ridge: 7.5,
      depth: 7.7,
      panes: [2, 1],
      stack: 'none',
      outrigger: false,
      garden: 'picket',
      divider: 'picket',
      lower: [[0.7, 1, 1]],
      homes: [
        ['w1355669929', 'R', { edge: 0, paint: doors[2] }],
        ['w1355669928', 'L', { edge: 0, paint: doors[1] }],
        ['w161828228', 'R', { edge: 2, paint: doors[3], rear: [4.9, 5.7, 'gable'] }],
        ['w1355669927', 'L', { edge: 0, paint: doors[0], rear: 2.8 }],
      ],
    },
  ],
  blocks: [
    [
      'w166456176',
      'slopeFlats',
      {
        front: 2,
        floors: 2,
        eaves: 4.6,
        ridge: 6.3,
        wall: 'gault:#d6c8a6',
        base: 'gault:#d6c8a6',
        upper: 'gault:#d6c8a6',
        cover: 'zinc:#868d90',
        trim: '#5e6467',
        frame: '#4a5054',
        roof: 'gable',
        bars: [
          { at: [0, 20, 0, 7.2], roof: 'gable', ridges: 'along', eaves: 4.6, ridge: 6.3 },
          { at: [0, 20, 7.1, 9.9], roof: 'flat', eaves: 2.7 },
          { edge: 5, deep: 8.2, roof: 'gable', eaves: 6, ridge: 8.7 },
        ],
        walls: {
          0: ['.FF.FF.', '.FF.FF.'],
          1: ['.w.', '.W.'],
          2: ['FwF', 'wDw'],
          3: ['ww', 'Fw'],
          4: ['FF', 'WW'],
          5: ['FwFFwF', 'wwWWww'],
        },
        sizes: { F: [1, 1.8, 1], W: [1.8, 1.3, 2] },
      },
    ],
    // Named as Luther Hall in blocks/w166456171.ts.
    [
      'w166456171',
      'courtFlats',
      {
        front: 5,
        floors: 2,
        eaves: 6.1,
        ridge: 8.8,
        wall: 'gault:#b7a06c',
        cover: 'slate:#5c6064',
        lintel: 'brick:#9c5540',
        bands: [[3, 0.16, 'brick:#9c5540']],
        canopy: 'gable',
        bars: [
          { edge: 6, deep: 8.6, roof: 'gable', eaves: 6.1, ridge: 8.8 },
          { edge: 3, deep: 11.7, roof: 'gable', eaves: 5.4, ridge: 8.6 },
          { edge: 1, deep: 8, roof: 'gable', eaves: 3, ridge: 4.7 },
          { edge: 11, deep: 8.6, more: [0.3, 0.3], roof: 'gable', eaves: 3, ridge: 4.6 },
        ],
        walls: {
          6: ['wwwww', 'wwwww'],
          7: ['www.wwww..', 'www.wwww.w'],
          5: ['w.w', 'w.w'],
          3: ['w', 'D'],
          4: ['.', '.'],
          2: ['.', '.'],
          1: ['ww'],
          0: ['.'],
          11: ['w'],
          10: ['www'],
        },
        sizes: { w: [0.95, 1.5, 2] },
      },
    ],
  ],
} satisfies StreetStudy
