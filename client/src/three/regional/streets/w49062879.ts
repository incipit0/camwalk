import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Chesterton Road, the north side from the Arundel House Hotel to Croft Holme
// Lane: a red terrace of six, a long gault terrace and the villas beyond Albert
// Street.
//
// Measured: eaves, ridges, wings and the places of the tall bays, from the
// Environment Agency 1 m height survey flown on 11 December 2019. The ground at
// Carlyle Road lies about 1.2 m below the model there, so the heights of the
// red terrace are read from its own yard.
//
// Seen: bays, dormers, doors and colours on photographs.
// Nos. 63 to 71a: https://www.geograph.org.uk/photo/771189 (April 2008),
//   https://www.geograph.org.uk/photo/2810884 (February 2012),
//   https://www.geograph.org.uk/photo/7096619 (February 2022)
// Nos. 81 to 95: https://www.geograph.org.uk/photo/4368648 (February 2015),
//   https://www.geograph.org.uk/photo/7096617 (February 2022)
// Nos. 95 to 103: https://www.geograph.org.uk/photo/7096980 (February 2022)
// Nos. 103 to 107: https://www.geograph.org.uk/photo/5328190 and
//   https://www.geograph.org.uk/photo/5337009 (October 2016)
// No. 111: https://www.geograph.org.uk/photo/3813481 (January 2014)
// The conservation area appraisal of 2012 describes villas of gault brick with
// basements, front walls and steps.
//
// Estimates: party lines of the long terrace, the fronts of Nos. 109, 113 and
// 115, every rear wall, and garden edges which no photograph shows.
const red = 'brick:#85564a',
  gault = 'gault:#a08e6b',
  stone = 'render:#e6e0d0',
  slate = 'slate:#66686c',
  cream = '#e6e0d0'
/** Pair of white dormers on the eaves. */
const dormers = [0.3, 0.68].map((at) => ({
  at,
  wide: 1.05,
  lights: 1,
  high: 1.35,
  up: 0.1,
  roof: 'gable' as const,
  wall: 'board:#ebe9e1' as const,
}))
/** Brick gable over a whole front with a pair of attic windows. */
const gable = {
  gables: [{ at: 0.5, wide: 5.7, top: 12.7, low: 9.3, window: [2.4, 2, 1.5, 0.15] }],
  dormers: [],
} satisfies HomeChange
const tallBay = { shape: 'canted', storeys: 2, wide: 2.5, out: 0.7, lights: 1, paint: cream } as const

export default {
  homes: [
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 11.3,
      eaves: 9.2,
      ridge: 12.9,
      wall: red,
      sides: red,
      lintel: stone,
      band: stone,
      bandAt: [5.35, 7.75],
      bandHigh: 0.2,
      bandOn: 'front',
      crest: '#8f4c3a',
      raise: 1,
      cellar: [[0.68, 1]],
      heads: [3.95, 7.4],
      tall: [2, 1.8],
      porch: 'none',
      doorStyle: 'half',
      paint: '#eceae3',
      bay: { wide: 2.5, out: 0.75, paint: '#d6cbb2' },
      upperWindows: [
        [0.24, 0.95, 1],
        [0.62, 1.7, 2],
      ],
      stackWall: red,
      stackHigh: 2,
      gardenWall: red,
      outrigger: false,
      dormers,
      homes: [
        [
          'w136607952',
          'LRRLRR',
          {
            each: {
              0: gable,
              2: { ...gable, dormers: [] },
              3: { paint: '#b9cbb8', bay: { shape: 'square', lights: 2, paint: '#efede6', base: red } },
              // Rendered grey between the red fronts.
              4: { coat: 'render:#a7a29b', bay: { shape: 'square', lights: 2, paint: '#efede6', base: red } },
              // Its front door is round the corner in Carlyle Road.
              5: {
                ...gable,
                doorStyle: 'none',
                bay: false,
                raise: 0,
                cellar: [],
                plinth: 'render:#e9e6dd',
                lower: [
                  [0.36, 1.2, 1],
                  [0.7, 1.2, 1],
                ],
                upperWindows: [
                  [0.36, 1.1, 1],
                  [0.7, 1.1, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // Two small houses, then pairs of tall stone bays with their doors side by side.
    {
      type: 'tallBayRow',
      edge: 2,
      depth: 8.5,
      eaves: 6.1,
      ridge: 7.7,
      wall: gault,
      lintel: stone,
      porch: 'round',
      heads: [2.75, 5.55],
      tall: [1.75, 1.6],
      bay: { ...tallBay, top: 'hip' },
      rear: [4.7, 5.4, 'gable'],
      garden: 'hedge',
      homes: [
        [
          'w166456157',
          'RLRLRLR',
          {
            at: [6.5, 13, 17.8, 22.8, 29, 34.2],
            each: {
              0: { bay: false, lower: [[0.72, 0.95, 1]], panes: [2, 2], paint: '#e9e7de' },
              1: { bay: { storeys: 1, shape: 'square', top: 'parapet', lights: 2 }, paint: '#e9e7de' },
              2: { paint: '#33453a' },
              3: { bay: { top: 'flat', shape: 'square', lights: 2 }, paint: '#24513c' },
              4: { bay: { lights: 2 } },
              // Dark timber oriel over a plain ground floor.
              5: {
                bay: false,
                lower: [[0.7, 1.7, 2]],
                upperWindows: [
                  [0.2, 0.85, 1],
                  [0.7, 2.3, 5],
                ],
              },
              // Paler, higher and deeper than the rest.
              6: { ridge: 8.6, depth: 9.2, coat: 'painted:#e2dccd', bay: { top: 'flat' }, paint: '#3a3d40' },
            },
          },
        ],
      ],
    },
    // Red house, then the tall one and two with slated bays up to Albert Street.
    {
      type: 'lintelRow',
      edge: 0,
      depth: 9.2,
      eaves: 7.1,
      ridge: 9.1,
      wall: red,
      sides: red,
      lintel: stone,
      porch: 'round',
      heads: [2.95, 6.1],
      tall: [1.8, 1.65],
      raise: 0.4,
      band: stone,
      bandAt: [3.55],
      bandOn: 'front',
      paint: '#e9e7de',
      lower: [
        [0.46, 1.1, 1],
        [0.8, 1.1, 1],
      ],
      upperWindows: [
        [0.14, 0.95, 1],
        [0.46, 1.05, 1],
        [0.8, 1.05, 1],
      ],
      stackWall: red,
      garden: 'hedge',
      homes: [['w166456153', 'L']],
    },
    {
      type: 'tallBayRow',
      edge: 1,
      depth: 8.2,
      eaves: 6.3,
      ridge: 8.2,
      wall: gault,
      lintel: stone,
      porch: 'round',
      heads: [2.95, 5.7],
      tall: [1.75, 1.6],
      raise: 0.5,
      paint: '#2b3f63',
      bay: { ...tallBay, top: 'hip' },
      rear: 5.1,
      garden: 'hedge',
      homes: [
        [
          'w176477928',
          'LLL',
          {
            at: [6, 11.4],
            each: {
              0: {
                floors: 3,
                eaves: 9.2,
                ridge: 11,
                rear: [7.9, 8.5, 'shed'],
                heads: [2.95, 5.8],
                bay: false,
                lower: [
                  [0.5, 0.95, 1],
                  [0.82, 0.95, 1],
                ],
                upperWindows: [
                  [0.18, 0.85, 1],
                  [0.5, 0.95, 1],
                  [0.82, 0.95, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // One gault pair above Albert Street, the right half with a pale bay.
    {
      type: 'lintelRow',
      edge: 0,
      depth: 7.7,
      eaves: 6.8,
      ridge: 8.9,
      wall: gault,
      lintel: 'render:#e9e6dc',
      trim: '#e9e6dc',
      porch: 'round',
      heads: [2.95, 6],
      tall: [1.8, 1.6],
      raise: 0.5,
      panes: [2, 2],
      stackWall: 'gault:#a58058',
      stackHigh: 1.9,
      garden: 'wall',
      gardenWall: gault,
      homes: [
        [
          'w176477923',
          'L',
          {
            paint: '#2f6aa0',
            lower: [[0.72, 1.05, 1]],
            upperWindows: [
              [0.2, 1.05, 1],
              [0.72, 1.05, 1],
            ],
            dormers: [[0.72, 1.3, 2]],
          },
        ],
        [
          'w176477926',
          'R',
          {
            lower: [],
            bay: {
              ...tallBay,
              shape: 'square',
              wide: 2.3,
              out: 0.45,
              top: 'flat',
              lights: 3,
              paint: '#dfe3d6',
            },
            upperWindows: [[0.2, 0.8, 1]],
            stack: 'door',
            rear: [
              [3.4, [4.6, 5.3, 'lean']],
              [9, 3],
            ],
          },
        ],
      ],
    },
    // Red double-fronted villa with stone bays and three attic windows.
    // The road runs askew to these villas, so the garden walls are placed by hand.
    // Each one ends where the garden of the next house begins, clear of its gate.
    {
      type: 'stoneBayVilla',
      edge: 0,
      depth: 10.3,
      eaves: 7.3,
      ridge: 9.7,
      wall: red,
      sides: gault,
      lintel: 'render:#d8ccae',
      band: undefined,
      dentil: red,
      raise: 0.4,
      thrift: true,
      heads: [3.2, 6.2],
      tall: [2, 1.9],
      doorStyle: 'half',
      paint: '#27477c',
      crested: true,
      stack: 'both',
      stackWall: red,
      bay: { storeys: 1, top: 'parapet', twin: true, at: 0.79, wide: 2.8, lights: 1, paint: '#d8ccae' },
      upperWindows: [
        [0.21, 1.8, 3],
        [0.5, 0.85, 1],
        [0.79, 1.8, 3],
      ],
      dormers: [0.2, 0.5, 0.8].map((at) => ({
        at,
        wide: 1.3,
        lights: 2,
        high: 1.1,
        up: 0.35,
        roof: 'gable' as const,
        wall: 'zinc:#8b9196' as const,
      })),
      rear: [5.9, 6.9, 'gable'],
      gardenWall: red,
      garden: 'open',
      fences: [
        ['wall', [-0.85, -9.87], [4.66, -12.51], 0.9],
        ['wall', [5.72, -13.02], [10.05, -15.09], 0.9],
        ['hedge', [-0.64, -9.7], [-0.64, -0.9], 1.2],
      ],
      homes: [['w166456173', 'C']],
    },
    // Two tall villas and the narrow pair at the corner.
    {
      type: 'gabledVilla',
      edge: 2,
      depth: 11,
      floors: 3,
      eaves: 9.1,
      ridge: 12.1,
      wall: red,
      lintel: stone,
      thrift: true,
      raise: 0.5,
      heads: [3.1, 6.1],
      tall: [1.88, 1.7],
      band: stone,
      bandAt: [3.6],
      crest: '#8f4c3a',
      bay: { storeys: 2, wide: 2.9, out: 0.8, lights: 1, paint: '#d8ccae' },
      gables: [{ wide: 4.2, top: 11.8, low: 9.1, wall: 'render:#e6e0d0', timber: '#4a3c33' }],
      lower: [[0.38, 1.1, 1]],
      upperWindows: [
        [0.14, 0.95, 1],
        [0.4, 0.95, 1],
      ],
      paint: '#2f4a3a',
      stack: 'both',
      stackWall: red,
      gardenWall: red,
      garden: 'open',
      fences: [
        ['wall', [0, -6.49], [0.42, -6.7], 0.85],
        ['wall', [1.48, -7.23], [10.05, -11.51], 0.85],
      ],
      homes: [['w166456159', 'L']],
    },
    {
      type: 'tallBayRow',
      floors: 3,
      eaves: 8.8,
      ridge: 10.6,
      wall: gault,
      lintel: stone,
      porch: 'round',
      raise: 0.6,
      heads: [3.1, 5.95],
      tall: [1.85, 1.6],
      paint: '#7d2c2b',
      bay: { ...tallBay, wide: 2.7, top: 'hip' },
      gardenWall: gault,
      homes: [
        [
          'w166456164',
          'L',
          {
            edge: 4,
            depth: 7,
            garden: 'open',
            bins: false,
            fences: [
              ['wall', [0, -7.02], [0.42, -7.21], 0.85],
              ['wall', [1.48, -7.68], [5.8, -9.61], 0.85],
              ['wall', [0.09, -6.93], [0.09, -0.9], 0.8],
            ],
            upperWindows: [
              [0.16, 0.9, 1],
              [0.42, 0.9, 1],
            ],
            rear: [
              [3.5, [7.4, 8.3, 'gable']],
              [12, [4.7, 5.4, 'gable']],
            ],
          },
        ],
        [
          'w176477927',
          'L',
          {
            edge: 1,
            depth: 9.7,
            eaves: 10.1,
            ridge: 12.8,
            heads: [3.2, 6.4],
            rear: [4.8, 5.5, 'gable'],
            paint: '#26313d',
          },
        ],
        [
          'w176477922',
          'R',
          {
            edge: 0,
            depth: 10.2,
            floors: 2,
            eaves: 7.3,
            ridge: 9.7,
            raise: 0.3,
            heads: [2.95, 6],
            paint: '#2b3f63',
          },
        ],
      ],
    },
  ],
  // Cars line both kerbs in the photographs of 2015 and 2022.
  parking: [
    [0, 12, 2.9, 2],
    [1, 5, 2.9, 0],
    [1, 11, 2.9, 5],
  ],
} satisfies StreetStudy
