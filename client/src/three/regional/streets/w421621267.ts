import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, parkVilla, red, stone, white } from '../victoriaParkParts'

// Victoria Road, north side between Victoria Park and Green's Road, with the east
// side of Victoria Park from its corner up to the green.
//
// Seen: the three newer houses east of Kidman's Yard and the older one beside the
// stamp shop, on 24 September 2019 and 15 March 2015. The first have mottled
// brick, wedge-shaped pale lintels, a bay through both floors under its own slates
// and low walls with capped piers. The other has one low bay under a slate roof,
// two small casements above and no door towards the road.
// https://www.geograph.org.uk/photo/6666951
// https://www.geograph.org.uk/photo/4475247
// A pair of villas in Victoria Park, in an agent's photographs without a date
// (https://rah.co.uk/property/victoria-park-cambridge/).
//
// Read: the conservation area appraisal of June 2012 has pairs of villas in
// Victoria Park, larger villas at its corner with Victoria Road, and a former off
// licence at the corner of Primrose Street. It does not say which corner.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Measured: eaves, ridges, depths, rear wings, box dormers, the bays of the newer
// houses and the chimneys which give the party walls, from the Environment Agency
// 1 m height survey flown on 11 December 2019. The mapped outlines lie 2 m west of
// the roofs in the survey. The houses follow the map.
//
// Estimates: the fronts of both terraces beside Primrose Street and of the cottage
// at the yard, the shop windows of the off licence, which villas have which door
// colour, dormer and hedge, and the shape of the villa in the bend.
const park = 'w4678941'
/** Rooms behind a villa, one half of the gable which it shares with its neighbour. */
const half: Wing = [5.2, 6.8, 'shed']
/** The same where the outline runs on at full width: a low kitchen beside them. */
const behind = (side: 'left' | 'right', wide: number, deep: number): HomeChange => {
  const in_ = 3.1
  const [tall, low]: [number, number][] =
    side === 'left'
      ? [
          [0, in_],
          [in_, wide],
        ]
      : [
          [wide - in_, wide],
          [0, wide - in_],
        ]
  return {
    rear: false,
    add: [
      { at: [...tall, 7.3, deep], wing: half },
      { at: [...low, 7.3, deep - 1.5], wing: 2.8 },
    ],
  }
}
export default {
  homes: [
    // Victoria Park from the green down to the corner. The left house of each pair
    // comes first. The left half of the first pair is w176482964.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      road: park,
      eaves: 5.8,
      ridge: 8.4,
      depth: 7.3,
      rear: half,
      outrigger: false,
      homes: [
        ['w176482963', 'L', { paint: doors[2], loft: ['box'], garden: 'hedge' }],
        ['w176482968', 'R', { depth: 6.6, paint: doors[1], loft: ['light'] }],
        ['w176482961', 'L', { depth: 6.6, paint: doors[0], garden: 'privet' }],
        ['w176482962', 'R', { ...behind('right', 5.7, 16), ridge: 8.3, paint: doors[3], loft: ['box'] }],
        ['w176482958', 'L', { ridge: 8.3, paint: doors[1], garden: 'hedge' }],
        ['w176482954', 'R', { paint: doors[4], loft: ['light', 'box'] }],
        ['w176482953', 'L', { paint: doors[2], garden: 'privet' }],
        [
          'w176482967',
          'R',
          {
            ...behind('right', 5.2, 15),
            eaves: 5.6,
            ridge: 7.9,
            paint: doors[1],
            loft: ['light'],
            garden: 'hedge',
          },
        ],
        ['w176482960', 'L', { eaves: 5.6, ridge: 7.9, paint: doors[3] }],
        [
          'w166588940',
          'RLRL',
          {
            ridge: 8,
            at: [5.9, 10.7, 15.5],
            each: {
              0: { paint: doors[0], garden: 'privet' },
              1: { paint: doors[1] },
              2: { paint: doors[2], loft: ['light'] },
              3: { paint: doors[5], loft: ['light'], garden: 'hedge' },
            },
          },
        ],
        ['w176482037', 'R', { eaves: 5.7, ridge: 7.8, paint: doors[3] }],
        ['w176482041', 'L', { eaves: 5.7, ridge: 7.8, paint: doors[2], loft: ['light'], garden: 'hedge' }],
      ],
    },
    // The larger pair looks across the junction.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      road: park,
      eaves: 5.8,
      ridge: 8.2,
      rear: [5.2, 6.4, 'gable'],
      outrigger: false,
      upperWindows: [
        [0.14, 0.8, 1],
        [0.42, 0.8, 1],
        [0.76, 1.1, 1],
      ],
      homes: [
        [
          'w176482059',
          'R',
          {
            // The bow over two sides of the outline is one storey high here.
            edge: [9, 0],
            depth: 6,
            ridgeAt: 3,
            side: [5, 5.8, 'lean'],
            bay: false,
            paint: doors[1],
            garden: 'open',
            plot: 12,
          },
        ],
        [
          'w176482044',
          'L',
          {
            edge: 5,
            depth: 6,
            ridgeAt: 3,
            bay: { wide: 2.8 },
            paint: doors[0],
            garden: 'open',
            plot: 11,
            // Low wall round both gardens, cut across at the corner with a gate to each path.
            fences: [
              ['wall', [-17.34, -1.78], [-7.53, -11.58], 0.8],
              ['wall', [-7.53, -11.58], [-2.7, -11.17], 0.8],
              ['wall', [-1.2, -11.05], [0.19, -10.93], 0.8],
              ['wall', [1.74, -10.8], [4.7, -10.63], 0.8],
              ['wall', [4.7, -10.63], [15.6, -0.03], 0.8],
            ],
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...parkVilla,
      edge: 15,
      eaves: 5.6,
      ridge: 8.3,
      depth: 7.8,
      rear: half,
      outrigger: false,
      homes: [
        [
          'w166588946',
          'RLRL',
          {
            at: [5.6, 11.25, 16.9],
            each: {
              0: { paint: doors[3], stackIn: 0.75 },
              1: { paint: doors[1], loft: ['light'] },
              2: { paint: doors[2], loft: ['box'], garden: 'privet' },
              3: { paint: doors[0], loft: ['box'] },
            },
          },
        ],
      ],
    },
    // Lower terrace up to Primrose Street, the off licence at its end.
    {
      type: 'lintelRow',
      edge: 15,
      eaves: 5.1,
      ridge: 7,
      depth: 7.2,
      wall: gault,
      sides: gault,
      lintel: stone,
      heads: [2.4, 4.75],
      tall: [1.6, 1.45],
      panes: [2, 1],
      garden: 'wall',
      gardenWall: pale,
      divider: 'wall',
      outrigger: false,
      homes: [
        [
          'w166588823',
          'LRLRR',
          {
            at: [4.7, 9.5, 14.2, 18.9],
            each: {
              0: { paint: doors[1], rear: [4.5, 5.2, 'gable'] },
              1: { paint: doors[2], coat: cream, rear: [4.5, 5.2, 'gable'] },
              2: { paint: doors[3], rear: [4.7, 5.5, 'gable'] },
              3: { paint: doors[0], rear: [2.6, 3, 'lean'] },
              4: {
                rear: [5.4, 7, 'gable'],
                coat: white,
                paint: doors[1],
                garden: 'paved',
                lower: [],
                shop: { paint: '#3a3d40', door: 'middle', stall: 0.6 },
                walls: {
                  right: {
                    lower: [[0.72, 0.9, 1]],
                    upper: [
                      [0.28, 0.9, 1],
                      [0.72, 0.9, 1],
                    ],
                  },
                },
              },
            },
          },
        ],
      ],
    },
    // Narrow terrace between Primrose Street and the yard.
    {
      type: 'plainRow',
      edge: 9,
      eaves: 5.1,
      ridge: 7.2,
      depth: 7.8,
      wall: gault,
      lintel: pale,
      garden: 'wall',
      gardenWall: pale,
      divider: 'wall',
      outrigger: false,
      homes: [
        [
          'w162211014',
          'RLRLRL',
          {
            at: [4.4, 8.5, 12.5, 16.5, 20.1],
            each: {
              0: {
                paint: doors[3],
                rear: [5, 6, 'gable'],
                loft: ['box'],
                walls: { left: { lower: [[0.35, 0.9, 1]], upper: [[0.35, 0.9, 1]] } },
              },
              1: { paint: doors[1], rear: [5, 6, 'gable'], loft: ['box'] },
              2: { paint: doors[2], rear: 2.6, coat: white },
              3: { paint: doors[0], rear: 2.6 },
              4: { paint: doors[1], rear: 2.6 },
              5: { paint: doors[4], rear: 2.6, coat: cream },
            },
          },
        ],
      ],
    },
    {
      type: 'flatFront',
      thrift: true,
      flatBacks: true,
      edge: 5,
      eaves: 5,
      ridge: 7,
      depth: 6.4,
      wall: gault,
      lintel: stone,
      glazing: 'sash',
      heads: [2.35, 4.65],
      tall: [1.5, 1.35],
      lower: [
        [0.17, 0.95, 1],
        [0.83, 0.95, 1],
      ],
      upperWindows: [
        [0.17, 0.95, 1],
        [0.5, 0.75, 1],
        [0.83, 0.95, 1],
      ],
      rear: [3, 4.9, 'lean'],
      stack: 'both',
      stackWall: gault,
      stackRows: 1,
      pots: 3,
      garden: 'fence',
      footway: 5.5,
      paint: doors[2],
      homes: [['w162210998', 'C']],
    },
    // Built between March 2015 and September 2019, one house of each pair of bays
    // turned round at the east end.
    {
      type: 'tallBayRow',
      edge: 3,
      eaves: 5.6,
      ridge: 7.2,
      depth: 7.2,
      wall: pale,
      stack: 'none',
      band: undefined,
      lintel: stone,
      heads: [2.4, 4.95],
      tall: [1.55, 1.5],
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.7,
        out: 0.75,
        top: 'hip',
        lights: 1,
        brick: pale,
        base: pale,
        apron: pale,
        paint: '#e6e1d5',
      },
      upperWindows: [[0.17, 0.7, 1]],
      panes: [1, 1],
      doorStyle: 'half',
      paint: '#e8e5dc',
      gardenWall: pale,
      piers: 'cap',
      rear: [5.4, 7, 'gable'],
      outrigger: false,
      homes: [
        ['w770024964', 'L'],
        ['w770024963', 'L', { rear: [5.4, 7, 'shed'] }],
        ['w770024962', 'R'],
      ],
    },
    // The way in is down the passage on the right.
    {
      type: 'redBayRow',
      edge: 7,
      eaves: 5.7,
      ridge: 8.6,
      depth: 10.7,
      wall: gault,
      lintel: pale,
      arch: 'gauged',
      cogged: 'none',
      dentil: gault,
      band: gault,
      bay: { wide: 3, out: 0.8, at: 0.42, brick: undefined, base: gault, lights: 2 },
      lower: [],
      heads: [2.45, 4.95],
      tall: [1.6, 1.3],
      glazing: 'plain',
      upperWindows: [
        [0.28, 0.95, 2],
        [0.72, 0.95, 2],
      ],
      doorStyle: 'none',
      walls: { right: { door: 0.75 } },
      side: [5.6, 7, 'shed'],
      rear: [2.6, 3.2, 'lean'],
      outrigger: false,
      stack: 'both',
      stackRows: 1,
      pots: 3,
      gardenWall: gault,
      homes: [['w162211013', 'L', { loft: ['light'] }]],
    },
  ],
} satisfies StreetStudy
