import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// North Abbey Road at the footway to Riverside. The through road belongs
// to a different batch. Local heights use the EA 1 m regional survey
// (2022 composite), taking common ridges across the original party walls.
// The west row, castellated pair and red end house are described on p.21
// of the Cambridge City Council appraisal (March 2012).
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf
// Conversion of the former lock-ups opposite the car park, approved
// 25 July 2013, describes a pair of low hips, roof lights and front beds.
// https://democracy.cambridge.gov.uk/documents/s20345/130102FUL%20-%20Report.pdf
// https://democracy.cambridge.gov.uk/ieDecisionDetails.aspx?Id=2377
// Door positions, individual sash sizes, back wings and colours estimated.
// The last two fronts beside the footpath are in the Riverside study.

const west = {
  road: 'w3875512',
  edge: 1,
  wall: 'gault:#ad9d7e',
  stackWall: 'gault:#998969',
  gardenWall: 'gault:#baa981',
  bay: { wide: 2.45, out: 0.7, at: 0.69, lights: 2, roundels: true },
  paving: 'tiles',
  panes: [1, 1],
  heads: [2.56, 5.2],
  tall: [1.75, 1.59],
  flatBacks: true,
  scraper: true,
  motif: true,
  outrigger: { two: 3.6, one: 2.75, wide: 3.1, eaves: 4.95, ridge: 6.37 },
} satisfies HomeChange

const east = {
  ...west,
  edge: 3,
  wall: 'gault:#b6a78b',
  stackWall: 'gault:#a59373',
  heads: [2.58, 5.48],
  outrigger: false,
  rear: [
    [3.2, [5.06, 6.46, 'shed']],
    [9, [2.45, 3.22, 'lean']],
  ],
} satisfies HomeChange

export default {
  homes: [
    // West side, walking south from the parking entrance.
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 6.33,
      ridge: 8.67,
      depth: 8.31,
      heads: [2.62, 5.51],
      dentil: 'gault:#a18b65',
      stackHigh: 1.48,
      homes: [
        [
          'w831397048',
          'L',
          {
            paint: '#30464c',
            wall: 'brick:#9b5d46',
            stackWall: 'brick:#814b39',
            gardenWall: 'brick:#995a44',
            piers: 'cap',
            walls: {
              right: {
                lower: [[0.73, 0.98, 1]],
                upper: [
                  [0.26, 0.8, 1],
                  [0.74, 0.93, 1],
                ],
                gable: [[0.5, 0.73, 1]],
              },
            },
          },
        ],
        ['w831397049', 'R', { paint: '#2a333b', loft: ['box', 'light'] }],
        ['w137124147', 'L', { paint: '#805042', garden: 'privet', bay: { roundels: false } }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 6,
      ridge: 7.88,
      depth: 8.46,
      roof: 'hip',
      bay: { ...west.bay, wide: 2.63, top: 'hip', roundels: false },
      homes: [
        [
          'w137124136',
          'L',
          {
            paint: '#2d4b43',
            piers: 'cap',
            garden: 'rail',
            walls: { right: { lower: [[0.66, 1.04, 1]], upper: [[0.52, 0.72, 1]] } },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 6.38,
      ridge: 8.77,
      depth: 7.73,
      bay: { ...west.bay, top: 'battlement', roundels: false, wide: 2.5, out: 0.78 },
      heads: [2.66, 5.53],
      piers: 'cap',
      stackHigh: 1.53,
      homes: [
        ['w137124132', 'L', { paint: '#3b4e61', loft: ['box', 'lights'] }],
        ['w194554680', 'R', { paint: '#78382d', panes: [2, 1] }],
      ],
    },
    // The repeated ground-floor bays and embossed lintels continue
    // beyond our last five plots. Keep one ridge running to the cut.
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 5.74,
      ridge: 8.1,
      depth: 7.9,
      dentil: 'gault:#a69777',
      homes: [
        ['w831397050', 'R', { paint: '#304d45', roofLights: [0.67] }],
        ['w831397051', 'L', { paint: '#702a31', loft: ['box', 'lights'], garden: 'rail' }],
        ['w831397052', 'R', { paint: '#303938', bay: { paint: '#e5dfd2' } }],
        ['w831397053', 'L', { paint: '#e4e1d2', garden: 'privet' }],
        ['w831397054', 'R', { paint: '#406477', loft: ['light'] }],
      ],
    },
    // One and a half storeys on the shallow garage strip. The short
    // survey profile includes roof returns, so use the lower wall of
    // the consent and keep the loft below the adjacent two-storey row.
    {
      type: 'lowBungalow',
      road: 'w3875512',
      edge: 3,
      depth: 4.05,
      roof: 'hip',
      eaves: 3.64,
      ridge: 5.1,
      wall: 'gault:#b9a586',
      cover: 'slate:#646769',
      porch: 'none',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      trim: '#373f42',
      gutter: '#3e4343',
      frame: '#4a5151',
      doorStyle: 'tall',
      lower: [
        [0.44, 0.96, 1],
        [0.73, 1.94, 3],
      ],
      tall: [1.8, 1.18],
      homes: [
        ['w831397047', 'R', { paint: '#405660', roofLights: [0.46, 0.72] }],
        ['w67558797', 'L', { paint: '#404a42', roofLights: [0.28, 0.54] }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...east,
      eaves: 6.36,
      ridge: 8.9,
      depth: 8.42,
      dentil: 'gault:#aa9976',
      cogged: 'eaves',
      stackHigh: 1.46,
      homes: [
        [
          'w67558814',
          'R',
          {
            paint: '#3d5053',
            flank: 'wall',
            walls: {
              left: {
                upper: [
                  [0.26, 0.82, 1],
                  [0.68, 0.96, 1],
                ],
                gable: [[0.5, 0.71, 1]],
              },
            },
          },
        ],
        ['w67558803', 'L', { paint: '#71564b', loft: ['box', 'light'] }],
        ['w67558820', 'R', { paint: '#28473f', garden: 'privet' }],
        ['w67558809', 'L', { paint: '#8c3636', piers: 'cap' }],
        ['w67558796', 'R', { paint: '#30323a', garden: 'rail', panes: [2, 1] }],
        ['w67558817', 'L', { paint: '#465f70', loft: ['box', 'lights'], stackHigh: 1.56 }],
      ],
    },
    // A narrower recessed pair of flat fronts, then a further bayed run.
    {
      type: 'lintelRow',
      ...east,
      eaves: 6.24,
      ridge: 8.59,
      depth: 8.3,
      bay: false,
      lower: [[0.67, 1.34, 1]],
      garden: 'wall',
      divider: 'wall',
      homes: [
        ['w67558816', 'R', { paint: '#284844', garden: 'privet' }],
        ['w67558806', 'L', { paint: '#384661', loft: ['box'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...east,
      eaves: 6.12,
      ridge: 8.28,
      depth: 8.25,
      bay: { ...east.bay, roundels: false },
      homes: [
        ['w67558821', 'R', { paint: '#3e5242', piers: 'cap' }],
        ['w67558811', 'L', { paint: '#91322c', loft: ['light'] }],
        ['w67558802', 'R', { paint: '#2d3444', garden: 'privet' }],
        ['w67558819', 'L', { paint: '#788983', doorStyle: 'long' }],
      ],
    },
  ],
} satisfies StreetStudy
