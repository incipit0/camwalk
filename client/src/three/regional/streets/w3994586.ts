import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, parkVilla, red, stone, white } from '../victoriaParkParts'

// Primrose Street: the terrace and three older houses on the west side, two
// blocks of 2004 to 2008, the garages and Primrose Lodge on the east side.
//
// Read: the conservation area appraisal of June 2012 has a single terrace of two
// storey cottages in gault brick with slate roofs and half-round fanlights.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// The committee report C/04/0021 of March 2004 counts twelve terraced houses. For
// the site of the laundry it describes buff brick, slate roofs, ridges along the
// street, gable ends, soldier courses, a bay in front of the northern block and
// three houses beside the garages, with a floor more at the back.
// https://democracy.cambridge.gov.uk/Data/Planning/20040303/Agenda/C040021FP%2030%20Primrose%20Street.pdf
// The report 15/0140/FUL of June 2015 has Primrose Lodge with bays, single
// dormers, roof lights and solar panels, no timber, a lower south end which stands
// back, tall windows and railings. The auctioneers give 2016 for 30 student flats.
// https://democracy.cambridge.gov.uk/documents/s29453/150140FUL%20-%20Report.pdf
// https://www.cheffins.co.uk/property-auctions/lot-view,27-primrose-lodge_4807.htm
//
// Measured: every eaves and ridge, the three heights of the terrace, chimneys and
// rear wings, which agree with twelve houses, the gable of the northern block, the
// dormers of the lodge and the slope of the garages, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Estimates: no photograph of a front in this street was found. All windows,
// colours and bays are estimates, and so are the paired doors, the front gardens,
// the material of the lodge and the garage doors on the south side.
const low: HomeChange = { eaves: 5, ridge: 6.8 }
const tall: HomeChange = { eaves: 5.7, ridge: 8, heads: [2.5, 5.1], tall: [1.7, 1.55] }
const brick = 'gault:#b9a676'

export default {
  tarmac: true,
  homes: [
    // Twelve houses in three heights, from the south.
    {
      type: 'roundDoorRow',
      edge: 2,
      depth: 7.4,
      wall: gault,
      sides: gault,
      lintel: pale,
      panes: [1, 1],
      garden: 'paved',
      rear: [4.4, 5.3, 'lean'],
      outrigger: false,
      homes: [
        [
          'w176488463',
          'RLRLRLRLRLRL',
          {
            at: [4.55, 9.1, 13.65, 18.2, 22.75, 27.3, 33.9, 40.5, 45.1, 49.7, 54.3],
            each: {
              0: { ...low, paint: doors[0] },
              1: { ...low, paint: doors[1] },
              2: { ...low, paint: doors[3], loft: ['light'] },
              3: { ...low, paint: doors[2] },
              4: { ...low, paint: doors[4], coat: cream },
              5: { ...low, paint: doors[1] },
              6: {
                ...tall,
                paint: doors[2],
                lower: [[0.68, 1.5, 2]],
                upperWindows: [
                  [0.2, 0.8, 1],
                  [0.7, 1.1, 1],
                ],
              },
              7: {
                ...tall,
                paint: doors[0],
                lower: [[0.68, 1.5, 2]],
                upperWindows: [
                  [0.2, 0.8, 1],
                  [0.7, 1.1, 1],
                ],
              },
              8: { eaves: 5.4, ridge: 7.7, paint: doors[1], loft: ['box'] },
              9: { eaves: 5.4, ridge: 7.7, paint: doors[3], loft: ['box'] },
              10: { eaves: 5.4, ridge: 7.7, paint: doors[5], loft: ['box'] },
              11: {
                eaves: 5.4,
                ridge: 7.7,
                paint: doors[2],
                loft: ['light'],
                // End and back of the gardens behind the terrace.
                fences: [
                  ['wall', [4.45, 6.4], [4.7, 17]],
                  ['fence', [4.7, 17], [-50, 17]],
                ],
                gardenWall: pale,
              },
            },
          },
        ],
      ],
    },
    // Behind long front gardens. The first turns its gable to the street.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      edge: 4,
      ridges: 'each',
      eaves: 5.4,
      ridge: 7.1,
      depth: 9.4,
      rear: [5, 6.6, 'gable'],
      side: [5.2, 5.6, 'lean'],
      outrigger: false,
      // The hedge of the neighbour in front ends beside this door.
      homes: [['w176488464', 'L', { door: 1.6, paint: doors[3], garden: 'hedge' }]],
    },
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 5.5,
      ridge: 7.9,
      depth: 10,
      wall: gault,
      lintel: stone,
      panes: [2, 1],
      garden: 'hedge',
      outrigger: false,
      homes: [
        ['w176488468', 'R', { paint: doors[1] }],
        [
          'w176488469',
          'L',
          {
            paint: doors[2],
            coat: white,
            // The house on the right stands in front of this end.
            lower: [[0.54, 0.95, 1]],
            upperWindows: [
              [0.17, 0.75, 1],
              [0.54, 0.95, 1],
            ],
          },
        ],
      ],
    },
  ],
  blocks: [
    // Three storeys under one long roof. The south end stands back and is lower.
    [
      'w176488462',
      'courtFlats',
      {
        front: 4,
        eaves: 8.7,
        ridge: 12,
        wall: brick,
        lintel: brick,
        bands: [],
        cover: 'slate:#66686c',
        frame: '#3a3d40',
        gutter: '#2f3132',
        trim: '#3a3d40',
        bars: [
          { edge: 4, deep: 13.6 },
          { edge: 1, deep: 10, roof: 'gable', ridges: 'across', eaves: 7.9, ridge: 10.4 },
        ],
        walls: {
          4: ['FwFFwFwF', 'FwFFwFwF', 'FwFDwFwF'],
          0: ['F', 'F', 'w'],
          1: ['w.w', 'w.w', '.D.'],
          2: ['wFwFwFwFw', 'wFwFwFwFw', 'wFwFDFwFw'],
          3: ['.w.w.'],
        },
        dormers: [5.6, 1, 1.2],
        dormerWall: 'zinc:#5f6468',
        gablePosts: false,
        sizes: { F: [1.15, 2, 2], w: [0.7, 1.3, 1] },
        canopy: 'slab',
        door: '#3a3d40',
        solar: 12,
      },
    ],
    // The northern block of 2004 with its gabled bay. Homes, so it has no name here.
    [
      'w162210994',
      'courtFlats',
      {
        front: 2,
        eaves: 8.5,
        ridge: 11.8,
        wall: brick,
        lintel: red,
        bands: [[5.6, 0.15, red]],
        cover: 'slate:#66686c',
        gablets: [[2, 0.82, 4.4, 2.5]],
        gablePosts: false,
        gutter: '#2f3132',
        walls: { 2: ['wwwWw', 'wwwWw', 'wDwWw'], 0: ['.w.w.w.', '.w.w.w.', '.W.W.W.'], 3: ['.w.'], 1: ['.w.'] },
        sizes: { w: [0.95, 1.35, 1], W: [1.7, 1.35, 3] },
        canopy: 'slab',
        door: doors[3],
      },
    ],
    // Its entrance and laundry, one storey behind the block.
    [
      'w162211007',
      'store',
      {
        front: 3,
        eaves: 3,
        ridge: 4.1,
        roof: 'gable',
        wall: brick,
        cover: 'slate:#66686c',
        walls: { 3: ['w.D.w'], 1: ['w..w'], 0: ['.'], 2: ['.'] },
        sizes: { w: [0.9, 1, 1] },
        door: doors[3],
      },
    ],
    [
      'w162210997',
      'courtFlats',
      {
        front: 2,
        eaves: 8.4,
        ridge: 11.2,
        wall: brick,
        lintel: red,
        bands: [[5.6, 0.15, red]],
        cover: 'slate:#66686c',
        gablePosts: false,
        gutter: '#2f3132',
        walls: {
          2: ['wwwwww', 'wwwwww', 'dwdwdw'],
          0: ['WWW', 'WWW', 'WWW'],
          1: ['.w.'],
          3: ['.w.', '.w.', '...'],
        },
        sizes: { w: [0.95, 1.35, 1], W: [1.7, 1.35, 3] },
        door: doors[0],
      },
    ],
    // Garages let one by one, under one slope which falls to their doors.
    [
      'w162211004',
      'store',
      {
        front: 3,
        eaves: 2.4,
        ridge: 3.9,
        roof: 'mono',
        wall: gault,
        cover: 'felt:#6d706f',
        street: ['G'],
        pitch: 2.75,
        garageDoor: '#5d7a72',
      },
    ],
  ],
} satisfies StreetStudy
