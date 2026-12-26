import type { BlockOptions, Bar } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Elsworth Place. Shallow projecting garage pairs, six doors on the
// east range and four on the west. The driveways open on to the private
// forecourt where the mapped street runs out. Brick, tile and parking at
// no. 2 and the garage at no. 6 from undated sale particulars, checked
// 26 December 2026.
// https://homes.bidwells.co.uk/properties/elsworth-place-cambridge/rps_bid-CAM260124/
// https://www.onthemarket.com/details/20313864/
// 16 December 2026 OSM outlines and EA regional survey. House divisions
// through the projections, garage conversions, colours and lamps are
// estimates. Both ranges have a nearly identical eaves and ridge fit.
const terrace = {
  front: 2,
  floors: 2,
  eaves: 6.1,
  ridge: 8.4,
  roof: 'gable',
  ridges: 'along',
  wall: 'brick:#b48767',
  cover: 'concrete:#69554d',
  frame: '#e4e2da',
  trim: '#58473e',
  gutter: '#423f38',
  canopy: 'hood',
  door: '#354747',
  garageDoor: '#59544f',
  glazing: 'top',
  usual: ['.'],
  sizes: { W: [2.21, 1.33, 3], w: [1.48, 1.33, 2], G: [2.35, 2.23, 1] },
} satisfies BlockOptions
const garage = { roof: 'lean', eaves: 2.56, ridge: 3.46, more: [0.17, 0.17] } satisfies Omit<
  Extract<Bar, { edge: number }>,
  'edge' | 'deep'
>
export default {
  footway: 1.48,
  posts: [
    [3, -1, 4.2, 'lamp'],
    [5, -1, 9, 'lamp'],
  ],
  blocks: [
    [
      'w172139885',
      'councilFlats',
      {
        ...terrace,
        bars: [
          { edge: 0, deep: 9.48, more: [0.22, 0.22] },
          { ...garage, edge: 4, deep: 3.8 },
          { ...garage, edge: 8, deep: 3.72 },
          { ...garage, edge: 12, deep: 3.44 },
        ],
        walls: {
          0: ['wWwWwWwWwWwW'],
          1: ['.s.'],
          2: ['w', 'd'],
          4: ['GG'],
          6: ['ww', 'dd'],
          8: ['GG'],
          10: ['ww', 'dd'],
          12: ['GG'],
          14: ['W', 'd'],
          15: ['.s.'],
        },
        // Meet the shared forecourt beyond the end of w4196839. The
        // eastern drive narrows against the first garage pair.
        paths: [
          [
            [1.12, 0],
            [1.12, -4.63],
          ],
          [
            [9.91, -0.79],
            [9.91, -7],
          ],
          [
            [12.16, -0.79],
            [12.16, -7],
          ],
          [
            [20.67, 0.11],
            [20.67, -7],
          ],
          [
            [23.42, 0.15],
            [23.42, -7],
          ],
          [
            [31.79, -0.25],
            [31.79, -7],
          ],
        ],
      },
    ],
    [
      'w172139890',
      'councilFlats',
      {
        ...terrace,
        ridge: 8.3,
        door: '#654238',
        garageDoor: '#525853',
        bars: [
          { edge: 0, deep: 9.55, more: [0.22, 0.22] },
          { ...garage, edge: 4, deep: 2.6 },
          { ...garage, edge: 8, deep: 2.83 },
        ],
        walls: {
          0: ['wWwWwWwW'],
          1: ['.s.'],
          2: ['W', 'd'],
          4: ['GG'],
          6: ['ww', 'dd'],
          8: ['GG'],
          10: ['w', 'd'],
          11: ['.s.'],
        },
        // The four paths meet the footway at the bend.
        paths: [
          [
            [1.8, 0],
            [1.8, -7.35],
          ],
          [
            [10.27, 0.2],
            [10.27, -6.39],
          ],
          [
            [13.03, 0.22],
            [13.03, -6.06],
          ],
          [
            [22.06, 0.55],
            [22.06, -1.58],
          ],
        ],
      },
    ],
  ],
  homes: [
    // East pavement of Hills Road, either side of the entrance. Pair
    // alignment follows the party walls and the EA profiles. OSM gives two
    // full floors plus roof rooms north of the entrance. Sash proportions,
    // dormers and garden walls follow the nearby buildings in the city's
    // 2012 appraisal. Carry the paths over the estimated verge to the
    // modelled Hills Road pavement. No tenant is assumed.
    // https://www.greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf
    {
      type: 'battlementVilla',
      road: 'w566807933',
      footway: 8.36,
      crossing: 6.13,
      edge: 5,
      eaves: 6.06,
      ridge: 8.46,
      depth: 12.72,
      side: [5.86, 7.56, 'cross'],
      porch: 'hood',
      stack: 'door',
      pots: 3,
      heads: [2.68, 5.38],
      bay: { storeys: 1, wide: 2.32, out: 0.71, top: 'hip', lights: 2, pier: 0.13 },
      dormers: [{ at: 0.55, wide: 1.46, up: 0.43, high: 0.98, lights: 2, roof: 'hip' }],
      garden: 'wall',
      divider: 'hedge',
      drive: 'front',
      paving: 'gravel',
      homes: [
        ['w172139892', 'R', { paint: '#435044' }],
        ['w174448439', 'L', { paint: '#354254', garden: 'privet' }],
      ],
    },
    {
      type: 'tallTownRow',
      road: 'w566807933',
      footway: 8.35,
      crossing: 6.13,
      edge: 3,
      eaves: 9.85,
      ridge: 12.1,
      depth: 13.87,
      outrigger: false,
      wall: 'gault:#b6a281',
      heads: [3.03, 6.25],
      tall: [1.97, 1.83],
      lower: [[0.68, 1.82, 2]],
      upperWindows: [
        [0.226, 1.12, 1],
        [0.692, 1.85, 2],
      ],
      porch: 'round',
      doorStyle: 'fan',
      stack: 'both',
      band: 'brick:#905543',
      bandAt: [3.51, 6.76],
      garden: 'rail',
      gardenWall: 'gault:#b09d7a',
      piers: 'cap',
      homes: [
        ['w172139895', 'R', { paint: '#503633', garden: 'open' }],
        ['w174446929', 'L', { paint: '#2d4647', garden: 'privet' }],
      ],
    },
  ],
} satisfies StreetStudy
