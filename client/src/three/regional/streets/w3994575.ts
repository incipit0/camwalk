import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// St Luke's Street between Magrath Avenue and Searle Street, with the corners of
// Alpha Road and Hertford Street, the top of Hertford Street, St Luke's Mews and
// Wessex Place.
//
// Seen:
// Corner of Hertford Street and St Luke's Street, and the pairs of doors beside it:
//   agent's view, looked up in December 2026. White canted bays on the west side of
//   St Luke's Street stand behind it. https://www.rightmove.co.uk/properties/164134880
// Hertford Street uphill: conservation area appraisal of June 2012, page 26. Gault
//   brick with some painted fronts, low bays, front gardens on both sides.
//   https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// St Luke's Mews: two agents' views, looked up in December 2026. Yellow brick, flat
//   roof, one window over the door side of each house. A listing dates it to the 1960s.
//   https://www.rightmove.co.uk/properties/148071245
//   https://www.rightmove.co.uk/properties/170054567
// Wessex Place: a care home of two storeys, student rooms for Trinity College since
//   2012. Brown brick, slates, grey frames and a low slate roof beside the pavement:
//   http://actionforswifts.blogspot.com/2012/08/wessex-place-cambridge.html (2012),
//   https://democracy.cambridge.gov.uk/documents/s9249/11-1539-FUL%20Wessex%20Place.pdf
//
// Measured: eaves, ridges, rear wings, loft boxes, the three tall dormers on St
// Luke's Street, the flat roof of number 2 and the stacks, which give the party
// lines, from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: number of houses west of St Luke's Street and in the mews, which house
// has which paint, bays on the south-west side of Hertford Street, the corner of
// Alpha Road, rear walls. The survey found no building at number 13A, only ground.
// It is drawn as a low garden house.
const grey = 'gault:#a8997a',
  yellow = 'gault:#b99f70',
  brown = 'brick:#8f7059'
const ink = '#26282a',
  navy = '#2c3b52',
  green = '#39513f',
  oxblood = '#6b2c27',
  sage = '#7e9180'
const box: HomeChange = { loft: ['box'] }
const white: HomeChange = { coat: 'painted:#e4ded0' }
/** A second floor built out to the front of the roof. */
const raised: HomeChange = { dormers: [[0.5, 3.4, 4]], loft: ['box'] }

export default {
  homes: [
    // West side of St Luke's Street.
    {
      type: 'stoneBayRow',
      edge: 0,
      eaves: 5.5,
      ridge: 8.1,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      bay: { top: 'battlement' },
      outrigger: { two: 2.6, one: 1.6, eaves: 4.7, ridge: 5.8 },
      yard: { deep: 9, gate: 'none' },
      homes: [
        [
          'w144217610',
          'RLRLRLRLRLR',
          {
            each: {
              0: { ...box, paint: navy },
              1: { ...box, paint: ink },
              2: { paint: green },
              3: { ...raised, paint: oxblood },
              4: { ...raised, paint: ink },
              5: { ...raised, paint: sage },
              6: { ...box, paint: navy },
              7: { paint: ink },
              8: { ...box, paint: green },
              9: { paint: oxblood },
              10: { ...box, paint: ink },
            },
          },
        ],
      ],
    },
    {
      type: 'lintelRow',
      edge: 0,
      eaves: 5.1,
      ridge: 7.3,
      depth: 6.9,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      rear: [4.4, 5.2, 'shed'],
      homes: [['w144217599', 'RL', { each: { 0: { paint: green }, 1: { paint: navy } } }]],
    },
    // Number 2, a flat-roofed house of the late twentieth century with a low part beside it.
    {
      type: 'infill',
      thrift: true,
      edge: 0,
      // Clear of the row round the corner.
      stretch: [0, -0.45],
      main: [6.6, 13.35],
      eaves: 5.6,
      ridge: 5.6,
      parapet: 0.2,
      wall: grey,
      stack: 'none',
      garden: 'wall',
      gardenWall: grey,
      side: 2.4,
      paint: ink,
      lower: [[0.35, 2.2, 2]],
      upperWindows: [
        [0.1, 1.1, 1],
        [0.36, 2.1, 2],
      ],
      homes: [['w175573304', 'R']],
    },
    // East side, at Alpha Road.
    {
      type: 'lintelRow',
      edge: 2,
      eaves: 5.9,
      ridge: 8.4,
      wall: grey,
      stackWall: grey,
      homes: [['w136107235', 'RL', { each: { 0: { ...box, paint: oxblood }, 1: { paint: green } } }]],
    },
    {
      type: 'lintelRow',
      road: 'w3994576',
      edge: 2,
      eaves: 6.2,
      ridge: 8.6,
      depth: 4.6,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      outrigger: false,
      homes: [['w136107242', 'C', { paint: navy, lower: [[0.18, 1, 1], [0.82, 1, 1]], upperWindows: [[0.18, 0.95, 1], [0.5, 0.8, 1], [0.82, 0.95, 1]] }]], // prettier-ignore
    },
    {
      type: 'lintelRow',
      road: 'w3994576',
      edge: 2,
      main: [0, 5],
      eaves: 5.2,
      ridge: 7.2,
      depth: 6.4,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      side: [2.8, 3.8, 'lean'],
      stack: 'door',
      outrigger: false,
      lower: [[0.46, 1, 1]],
      upperWindows: [
        [0.14, 0.8, 1],
        [0.46, 0.98, 1],
      ],
      homes: [['w136107236', 'L', { paint: sage }]],
    },
    // House behind the gardens at the bend, number 13A.
    {
      type: 'shed',
      edge: 0,
      eaves: 2.5,
      ridge: 2.5,
      wall: 'plank:#6f6455',
      homes: [['w144217585', 'C']],
    },

    // Hertford Street, north-east side, up to the corner.
    {
      type: 'tallBayRow',
      road: 'w3994572',
      edge: 6,
      eaves: 5.8,
      ridge: 8,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'rail',
      roof: ['hip', 'gable'],
      finial: '#3a3b3d',
      porch: 'round',
      keystone: true,
      bay: { top: 'turret', rise: 1.5, wide: 2.7, out: 0.75 },
      walls: { left: { lower: [[0.3, 0.8, 1]], upper: [[0.3, 0.9, 1], [0.55, 0.9, 1]] } }, // prettier-ignore
      homes: [['w162153186', 'L', { paint: '#8a8f98' }]],
    },
    {
      type: 'lintelRow',
      road: 'w3994572',
      edge: 19,
      eaves: 5.2,
      ridge: 7.5,
      depth: 7.4,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      divider: 'wall',
      lower: [[0.68, 0.98, 1]],
      upperWindows: [[0.62, 0.95, 1]],
      rear: [4.6, 5.6, 'shed'],
      homes: [
        [
          'w162153185',
          'RLRLRLRL',
          {
            each: {
              0: { paint: ink },
              1: { paint: green },
              2: { paint: navy },
              3: { paint: ink },
              4: { ...white, paint: sage },
              5: { paint: oxblood },
              6: { paint: ink },
              7: { paint: navy },
            },
          },
        ],
      ],
    },
    {
      type: 'lintelRow',
      road: 'w3994572',
      edge: 5,
      eaves: 5.4,
      ridge: 8,
      depth: 8.4,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      loft: ['box'],
      rear: [4.6, 5.6, 'gable'],
      homes: [['w162153183', 'L', { paint: green }]],
    },

    // South-west side, from the bend downhill.
    {
      type: 'stoneBayRow',
      road: 'w3994572',
      setBack: 0.5,
      eaves: 5.7,
      ridge: 8,
      depth: 8,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      garden: 'wall',
      bay: { top: 'hip' },
      rear: [4.7, 5.7, 'shed'],
      outrigger: false,
      // Back gardens run down to Magrath Avenue.
      yard: { deep: 14, gate: 'left' },
      homes: [
        [
          'w175421676',
          'RLRLR',
          {
            edge: 11,
            motif: true,
            each: {
              0: { paint: navy },
              1: { ...box, paint: ink },
              2: { paint: oxblood },
              3: { ...box, paint: green },
              4: { paint: ink },
            },
          },
        ],
        [
          'w175421680',
          'LRL',
          { edge: 5, each: { 0: { ...white, paint: ink }, 1: { ...white, paint: navy }, 2: { paint: sage } } },
        ],
        [
          'w175421684',
          'RLRL',
          { edge: 7, each: { 0: { ...box, paint: ink }, 1: { ...box, paint: oxblood }, 2: { paint: navy }, 3: { paint: green } } }, // prettier-ignore
        ],
      ],
    },

    // St Luke's Mews on Searle Street, seven houses under one flat roof.
    {
      type: 'flatFront',
      thrift: true,
      road: 'w45075887',
      edge: 5,
      eaves: 5.4,
      ridge: 5.4,
      parapet: 0.12,
      wall: yellow,
      lintel: yellow,
      trim: '#6d6f70',
      stack: 'none',
      garden: 'beds',
      doorStyle: 'half',
      heads: [2.1, 4.75],
      tall: [1.05, 1.35],
      glazing: 'plain',
      lower: [[0.68, 1.15, 1]],
      upperWindows: [[0.68, 1.15, 1]],
      outrigger: false,
      rear: 2.5,
      homes: [
        [
          'w162154013',
          'LLLLLLL',
          {
            at: [5, 8.5, 12, 15.5, 19, 22.5],
            each: {
              0: { paint: '#c9bf6a' },
              1: { paint: ink },
              2: { paint: '#9fc4c0' },
              3: { paint: '#e4e4de' },
              4: { paint: '#9fc4c0' },
              5: { paint: ink },
              6: { paint: oxblood },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w1026490247',
      'store',
      { front: 3, eaves: 2.2, walls: { 3: ['GGGG'] }, garageDoor: '#d9d8d0', wall: grey },
    ],
    // Two storeys along Magrath Avenue, a wing behind them and a low slate roof
    // over the north-west end.
    [
      'w48439353',
      'courtFlats',
      {
        front: 3,
        floors: 2,
        eaves: 6.2,
        ridge: 8.7,
        bars: [
          { at: [0, 37, 0, 14.1] },
          { at: [33, 46.4, 4, 21.4], ridges: 'across' },
          { at: [36, 56.7, 0, 4.7], roof: 'mono', eaves: 2.6, ridge: 4.2 },
        ],
        wall: brown,
        lintel: brown,
        bands: [],
        overhang: 0.6,
        trim: '#565b61',
        frame: '#7d8287',
        gutter: '#3b3f43',
        canopy: 'slab',
        gablePosts: false,
        sizes: { w: [1.2, 1.35, 2], n: [0.6, 1.35, 1], X: [2.4, 2, 2] },
        walls: {
          3: ['wwn.wwww.nwww....', 'wwn.wDww.nwww...w'],
          2: ['w.w', 'w.w'],
        },
        usual: ['w'],
        pitch: 3.4,
      },
    ],
  ],
} satisfies StreetStudy
