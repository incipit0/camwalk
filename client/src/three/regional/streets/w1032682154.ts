import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Huntingdon Road. The narrow southern plots and the irregularly
// projecting fronts on the north side run across the cut in the OSM
// main road. Each side has its own pavement, clear of the gardens.
// Cambridge Suburbs & Approaches, March 2009, pp. 12, 23–24 records
// interwar development, garages to the western pair of five, high
// hedges, oak doors, casement windows, strong gables and tall stacks.
// The L-shaped house with the pantiled roof and copper porch is a
// local precedent. Individual house numbers are uncertain.
// https://democracy.cambridge.gov.uk/Data/Environment%20Scrutiny%20Committee/20090623/Agenda/Item%2018%20-%20SUBURBS%20AND%20APPROACHES%20STUDIES_1.pdf
// The southern plot divisions also appear on the appraisal map, 2018
// https://greatercambridgeplanning.org/media/1633/storeys-way-conservation-area-appraisal-2018.pdf
// Plans from OSM. EA 2022 regional composite where measured. Other
// heights, window and door locations, brick tones, gable details and
// garden treatments inferred from the local groups.
// The separate cycleway crosses this stretch, so leave its edges open.
const brick = 'brick:#955941'
const lime = 'render:#e8e2d1'
const rough = 'dash:#d3c6ad'
const timber = '#463830'
const pantile = 'pantile:#654735'
const house = {
  type: 'detached',
  wall: brick,
  cover: 'plain:#64483e',
  crest: '#844737',
  gutter: '#373534',
  stackWall: brick,
  stackHigh: 1.35,
  pots: 4,
  glazing: 'top',
  frame: '#eeece3',
  porch: 'arch',
  doorStyle: 'plank',
  paint: '#614334',
  garden: 'hedge',
  gardenWall: brick,
  divider: 'hedge',
  drive: 'front',
  paving: 'gravel',
  flatBacks: true,
} as const
const wing = {
  eaves: 5.9,
  ridge: 8.3,
  roof: 'gable',
  timber,
  walls: {
    front: {
      lower: [[0.5, 2.52, 4]],
      upper: [[0.5, 2.24, 3]],
      gable: [[0.5, 0.95, 2]],
    },
  },
} satisfies NonNullable<HomeChange['front']>
const angles = {
  ...house,
  footway: 10.05,
  porch: 'gable',
  stack: 'door',
} as const
const south = {
  ...house,
  upper: lime,
  footway: 8.65,
  // Cross the strip from the gardens to w141699667. It tapers as
  // the separate walk swings closer to the plots towards town.
  crossing: 7.4,
  drive: 'side',
  piers: 'cap',
} as const
const casements = {
  bay: { storeys: 2, wide: 2.9, at: 0.795, top: 'flat', apron: lime },
  lower: [[0.187, 2.38, 3]],
  upperWindows: [
    [0.187, 2.22, 3],
    [0.5, 1.3, 2],
  ],
  gables: [{ at: 0.795, out: 0.65, wide: 3.9, wall: lime, timber }],
} satisfies HomeChange
export default {
  tarmac: true,
  homes: [
    // The stepped fronts put the door in the angle of each L. The
    // projecting gables are parts of the mapped building, several
    // metres deep, with a separate ridge above each.
    {
      ...angles,
      road: 'w31476850',
      // The walk w1292714671 runs parallel to these gates. Beyond
      // the cut its offset changes twice before the next junction.
      crossing: 9.72,
      homes: [
        [
          'w161651465',
          'R',
          {
            edge: [7, 1],
            eaves: 6,
            ridge: 8.55,
            depth: 7.65,
            rear: [5.3, 7.65, 'gable'],
            cover: pantile,
            upper: rough,
            front: { ...wing, eaves: 6, ridge: 8.45, cover: pantile },
            porch: 'gable',
            hood: 'zinc:#63766a',
            door: 4.03,
            bay: { storeys: 2, wide: 2.28, at: 0.14, top: 'hip', apron: lime },
            upperWindows: [[0.355, 1.15, 2]],
          },
        ],
        [
          'w161651435',
          'L',
          {
            edge: [5, 1],
            eaves: 6.5,
            ridge: 8.4,
            depth: 9.5,
            rear: 2.95,
            front: { ...wing, eaves: 6.5, ridge: 8.3 },
            door: 6.12,
            paint: '#3c514b',
            bay: { wide: 3.05, at: 0.184, shape: 'square', top: 'hip', lights: 4 },
            upperWindows: [
              [0.184, 2.86, 4],
              [0.455, 1.36, 2],
            ],
            garden: 'privet',
          },
        ],
        [
          'w161651320',
          'R',
          {
            edge: [5, 1],
            eaves: 5.6,
            ridge: 7.4,
            upper: rough,
            depth: 8.75,
            rear: [2.55, 3.27, 'lean'],
            front: {
              eaves: 5.6,
              ridge: 7.28,
              roof: 'hip',
              walls: { front: { lower: [[0.5, 2.95, 4]], upper: [[0.5, 2.65, 4]] } },
            },
            porch: 'recess',
            door: 6.3,
            bay: false,
            lower: [[0.196, 2.6, 4]],
            upperWindows: [
              [0.196, 2.35, 3],
              [0.465, 1.25, 2],
            ],
          },
        ],
        [
          'w161651278',
          'R',
          {
            // The left room sits forward too. The entrance occupies
            // the deeper of the two recesses, on the right.
            edge: [1, 3],
            side: { eaves: 5.65, ridge: 7.6, roof: 'hip', wall: lime },
            eaves: 5.95,
            ridge: 8.3,
            wall: 'brick:#8c5544',
            upper: lime,
            front: wing,
            door: 2.54,
            stack: 'both',
            porch: 'arch',
            paint: '#634339',
            bay: false,
            paving: 'block',
            lower: [[0.095, 1.15, 2]],
            upperWindows: [[0.19, 1.8, 3]],
          },
        ],
      ],
    },
    {
      ...angles,
      homes: [
        [
          'w161651221',
          'C',
          {
            crossing: 9.72,
            edge: 5,
            eaves: 6,
            ridge: 8.35,
            depth: 9.75,
            rear: 2.92,
            side: { eaves: 2.62, ridge: 3.54, roof: 'hip', garage: true, paint: '#594134' },
            drive: 'side',
            ...casements,
            upper: rough,
            porch: 'arch',
            paint: '#50382d',
            stack: 'both',
          },
        ],
        // A lower ridge and shallower roof between the taller gables.
        [
          'w161651148',
          'C',
          {
            crossing: 9.91,
            edge: 3,
            eaves: 5.4,
            ridge: 6.5,
            wall: 'brick:#a7755f',
            cover: 'concrete:#554c44',
            porch: 'hood',
            bay: false,
            lower: [
              [0.21, 2.9, 4],
              [0.79, 2.9, 4],
            ],
            upperWindows: [
              [0.21, 2.55, 4],
              [0.5, 1.3, 2],
              [0.79, 2.55, 4],
            ],
            garden: 'beds',
            paving: 'block',
            paint: '#3c4e50',
            doorStyle: 'half',
            stack: 'none',
          },
        ],
        [
          'w161651073',
          'L',
          {
            edge: [5, 1],
            eaves: 5.7,
            ridge: 7.6,
            upper: lime,
            front: { ...wing, eaves: 5.7, ridge: 7.5 },
            door: 7.68,
            bay: { at: 0.175, wide: 2.9, top: 'hip' },
            lower: [[0.37, 1.25, 2]],
            upperWindows: [
              [0.175, 2.24, 3],
              [0.37, 1.25, 2],
              [0.57, 1.45, 2],
            ],
            paint: '#574033',
            garden: 'privet',
          },
        ],
        [
          'w161650949',
          'R',
          {
            crossing: 9.17,
            edge: [5, 1],
            eaves: 6,
            ridge: 8.5,
            depth: 8.65,
            front: wing,
            door: 6.57,
            upper: rough,
            porch: 'arch',
            paint: '#364b41',
            bay: { at: 0.187, wide: 2.86, top: 'hip', shape: 'square' },
            upperWindows: [
              [0.187, 2.35, 3],
              [0.465, 1.4, 2],
            ],
          },
        ],
      ],
    },
    // Across the road. The first two matching, narrow plots have long
    // returns behind the houses and garages facing the drives.
    {
      ...south,
      edge: 3,
      homes: [
        [
          'w161654483',
          'L',
          {
            road: 'w31476850',
            eaves: 5.95,
            ridge: 8.15,
            depth: 9.38,
            rear: [5.3, 7.2, 'gable'],
            door: 5.32,
            lower: [[0.155, 2.56]],
            upperWindows: [
              [0.155, 1.78, 3],
              [0.44, 1.25, 2],
            ],
            bay: { storeys: 2, at: 0.79, wide: 2.88, top: 'flat', apron: rough },
            gables: [{ wide: 4.1, out: 0.7, at: 0.79, top: 7.96, wall: lime, timber }],
            paint: '#614334',
          },
        ],
        [
          'w161654532',
          'L',
          {
            eaves: 5.9,
            ridge: 8.1,
            depth: 8.54,
            rear: [5.32, 7.15, 'gable'],
            door: 5.34,
            lower: [[0.155, 2.56]],
            upperWindows: [
              [0.155, 1.78, 3],
              [0.425, 1.25, 2],
            ],
            bay: { storeys: 2, at: 0.79, wide: 2.88, top: 'flat', apron: lime },
            gables: [{ wide: 4.1, out: 0.7, at: 0.79, top: 7.93, wall: lime, timber }],
            paint: '#344a4a',
            garden: 'privet',
          },
        ],
      ],
    },
    {
      ...south,
      edge: 1,
      homes: [
        [
          'w161654611',
          'C',
          { ...casements, eaves: 5.8, ridge: 7.9, porch: 'gable', wall: 'brick:#8e5846', paint: '#5e4435' },
        ],
        [
          'w161654744',
          'C',
          {
            crossing: 7.68,
            eaves: 6.3,
            ridge: 8,
            stack: 'both',
            upper: rough,
            wall: rough,
            quoins: brick,
            porch: 'round',
            paint: '#5a3d2c',
            bay: { shape: 'square', at: 0.2, twin: true, wide: 3.02, lights: 4, top: 'hip' },
            upperWindows: [
              [0.2, 2.55, 4],
              [0.5, 1.72, 2],
              [0.8, 2.55, 4],
            ],
          },
        ],
        [
          'w161654846',
          'C',
          {
            crossing: 8.02,
            eaves: 6.05,
            ridge: 8.45,
            porch: 'recess',
            garden: 'privet',
            paint: '#4f362b',
            paving: 'block',
            bay: { at: 0.205, wide: 3.1, storeys: 2, apron: lime, top: 'flat' },
            lower: [[0.795, 2.72, 4]],
            upperWindows: [
              [0.5, 1.75, 2],
              [0.795, 2.72, 4],
            ],
            gables: [{ wide: 4.6, at: 0.205, top: 8.38, wall: lime, timber, out: 0.65 }],
          },
        ],
        // The building line stays put as the plots widen.
        [
          'w161654941',
          'C',
          {
            crossing: 8.38,
            eaves: 6.2,
            ridge: 8.7,
            drive: 'front',
            stack: 'both',
            upper: 'dash:#d6c9b2',
            porch: 'gable',
            bay: { at: 0.842, wide: 3.15, twin: true, top: 'hip', lights: 4 },
            gables: [{ wide: 4.75, at: 0.5, wall: lime, timber, top: 8.4, window: [1.15, 2] }],
            lower: [
              [0.336, 2.1, 3],
              [0.664, 2.1, 3],
            ],
            upperWindows: [
              [0.158, 2.54, 4],
              [0.336, 2.1, 3],
              [0.5, 1.52, 2],
              [0.664, 2.1, 3],
              [0.842, 2.54, 4],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
