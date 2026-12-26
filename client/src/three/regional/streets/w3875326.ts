import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Riverside from the Abbey Road footway to River Lane. The end plots turn
// their long sides to the cross streets but share roofs with the river row.
// Cambridge City Council, Riverside and Stourbridge Common Area, March 2012,
// pp. 16–17 and 28, describes the changes at Priory Road and Saxon Road.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf
// https://www.radcliffeandrust.co.uk/wp-content/uploads/2022/12/15-Riverside-Cambridge.pdf
// The December 2022 listing also shows the low walls, roof lights and pots.
// Local eaves and ridges averaged per run from the EA 1 m regional survey
// (2022 composite). Openings, render, rear returns, gates and posts estimated.
// The gate lines follow the houses while the pavement follows several
// bends. Extend individual tiled walks from the 4.28 m garden line by
// 10–17 cm, and by 32 cm at the pair straddling the bend near Priory.

const stone = {
  wall: 'gault:#b2a384',
  stackWall: 'gault:#a39273',
  lintel: 'render:#e0dbcd',
  panes: [1, 1],
  gardenWall: 'gault:#a59779',
  paving: 'tiles',
  bay: { roundels: true, wide: 2.4, out: 0.72, lights: 2, at: 0.69 },
  heads: [2.54, 5.26],
  tall: [1.78, 1.58],
  flatBacks: true,
} satisfies HomeChange

const red = {
  wall: 'gault:#bcae91',
  stackWall: 'gault:#aa9773',
  stackBand: 'brick:#944e3a',
  gardenWall: 'brick:#9c5a47',
  panes: [1, 1],
  paving: 'tiles',
  bay: { wide: 2.32, out: 0.66, at: 0.69, lights: 2 },
  flatBacks: true,
} satisfies HomeChange

// Slate continues over the entry between Priory and Saxon. The second
// red course picks up the brick heads of the first-floor sashes.
const underSlate = {
  ...red,
  hood: 'slate:#616669',
  band: 'brick:#9c563f',
  bandAt: [2.98, 5.14],
  bandHigh: 0.145,
  bandOn: 'front',
  lintel: 'brick:#9c563f',
  heads: [2.42, 5.12],
  doorStyle: 'tall',
} satisfies HomeChange

const rearRooms = [
  [3.1, [4.9, 6.15, 'shed']],
  [9, [2.4, 3.2, 'lean']],
] satisfies HomeChange['rear']

export default {
  // The bank is kept clear. The columns are on the house side.
  posts: [
    [2, 1, 9, 'lamp'],
    [3, 1, 21.1, 'lamp'],
    [6, 1, 8, 'lamp'],
    [8, 1, 10, 'lamp'],
    [10, 1, 16.5, 'lamp'],
    [11, 1, 17, 'lamp'],
  ],
  homes: [
    // At the footbridge end the short front pair looks onto the path
    // from Abbey Road. The river-facing bay rises through both storeys.
    // The hydraulic structures register of 26 July 2010 (929–931)
    // records a door to 12 Riverside on this side of the house.
    // https://democracy.cambridge.gov.uk/documents/s6758/Appendix%20C%20-%20C1.11%20-%20Hydraulic%20Structures%20and%20Defences.pdf#page=10
    // Here the separate path leaves 28 cm of grass in front of the first
    // gate. At the second only one corner of the paving falls short.
    {
      type: 'stoneBayRow',
      ...stone,
      road: 'w882979294',
      eaves: 6.25,
      ridge: 8.4,
      depth: 5,
      outrigger: false,
      homes: [
        [
          'w67559231',
          'L',
          {
            edge: 3,
            crossing: 0.77,
            paint: '#223741',
            bay: false,
            lower: [[0.68, 1.24, 1]],
            walls: { left: { bay: { storeys: 2, at: 0.49, wide: 2.42, out: 0.74, top: 'flat' } } },
          },
        ],
        [
          'w67559228',
          'L',
          {
            edge: 5,
            crossing: 1.02,
            main: [0, 5.15],
            side: [4.95, 6.3, 'shed'],
            paint: '#547471',
            door: 1.08,
            stack: 'door',
            bay: { at: 0.34 },
            upperWindows: [
              [0.1, 0.82, 1],
              [0.34, 0.98, 1],
            ],
          },
        ],
      ],
    },
    // The next pair has an especially long pair of rear wings on the map.
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 4,
      eaves: 5.95,
      ridge: 8.18,
      depth: 7.8,
      rear: [
        [5.6, [4.9, 6.3, 'shed']],
        [9, [2.4, 3.1, 'lean']],
      ],
      homes: [
        ['w67559235', 'L', { paint: '#234942', scraper: true, crossing: 4.11 }],
        ['w67559227', 'R', { paint: '#702e2c', loft: ['light'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 1,
      eaves: 6.18,
      ridge: 8.28,
      depth: 8.15,
      rear: rearRooms,
      homes: [
        ['w67559236', 'L', { garden: 'privet', paint: '#3e5f6a' }],
        ['w67559229', 'R', { paint: '#25373d', loft: ['box'], crossing: 4.18 }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 1,
      eaves: 6.12,
      ridge: 8.2,
      depth: 8.22,
      rear: rearRooms,
      homes: [
        ['w67559230', 'L', { paint: '#435143', loft: ['lights'] }],
        ['w67559233', 'R', { paint: '#793f38', garden: 'rail', scraper: true }],
      ],
    },
    {
      type: 'redBayRow',
      ...red,
      edge: 1,
      eaves: 6.02,
      ridge: 8.31,
      depth: 8.05,
      rear: [2.5, 3.22, 'lean'],
      homes: [
        ['w67559234', 'R', { paint: '#f0ece5', garden: 'privet', roofLights: [0.25], crossing: 4.18 }],
        ['w67559226', 'L', { paint: '#432e30', scraper: true }],
        ['w67559225', 'R', { paint: '#517372', loft: ['box', 'light'] }],
      ],
    },
    // The last three are angled back from the road. The stepped gable
    // facing the river at the Priory end is drawn in places/saxonTerrace.
    {
      type: 'redBayRow',
      ...red,
      edge: 2,
      eaves: 5.76,
      ridge: 7.84,
      depth: 7.95,
      rear: [4.8, 5.9, 'shed'],
      homes: [
        ['w67559224', 'R', { paint: '#3e505e', garden: 'open' }],
        ['w67559232', 'L', { paint: '#732e29', scraper: true }],
        [
          'w67559237',
          'R',
          {
            paint: '#253a3d',
            flank: 'wall',
            stack: 'door',
            walls: {
              left: {
                lower: [[0.33, 0.84, 1]],
                upper: [
                  [0.37, 0.9, 1],
                  [0.77, 0.68, 1],
                ],
                gable: [[0.5, 0.65, 1]],
              },
            },
          },
        ],
      ],
    },
    // Priory Road to the two short breaks in the frontage.
    {
      type: 'roofedBayRow',
      ...underSlate,
      edge: 1,
      eaves: 6.12,
      ridge: 8.12,
      depth: 8.25,
      rear: rearRooms,
      homes: [
        [
          'w61492834',
          'L',
          {
            edge: 2,
            flank: 'wall',
            paint: '#24343f',
            walls: {
              right: {
                lower: [
                  [0.24, 0.93, 1],
                  [0.77, 0.87, 1],
                ],
                upper: [
                  [0.26, 0.86, 1],
                  [0.77, 0.86, 1],
                ],
              },
            },
          },
        ],
        ['w61492831', 'R', { paint: '#812b27', loft: ['box'] }],
        ['w61492842', 'L', { paint: '#334f45', garden: 'privet', crossing: 4.11 }],
        ['w61492836', 'R', { paint: '#29343c', scraper: true, roofLights: [0.68], crossing: 4.11 }],
      ],
    },
    {
      type: 'roofedBayRow',
      ...underSlate,
      edge: 2,
      eaves: 6.24,
      ridge: 8.04,
      depth: 8.4,
      rear: [5, 6.12, 'shed'],
      homes: [
        ['w61492816', 'L', { paint: '#3c4d5f', garden: 'rail', crossing: 3.96 }],
        ['w61492837', 'R', { paint: '#416458', loft: ['box', 'lights'], crossing: 3.96 }],
        ['w61492821', 'L', { paint: '#892d2c', scraper: true, crossing: 4.14 }],
        ['w61492826', 'R', { paint: '#34393e', garden: 'open' }],
      ],
    },
    // Seven narrower fronts up to Saxon Road. Keep the return to the
    // south of the open junction, clear of the pavement.
    {
      type: 'roofedBayRow',
      ...underSlate,
      edge: 2,
      eaves: 5.78,
      ridge: 7.48,
      depth: 8.16,
      rear: rearRooms,
      bay: { wide: 2.19, out: 0.63, at: 0.68, lights: 1 },
      homes: [
        ['w61492830', 'R', { paint: '#643931', scraper: true }],
        ['w61492841', 'L', { paint: '#2b4a43', loft: ['light'] }],
        ['w61492835', 'R', { paint: '#41657c', garden: 'privet' }],
        ['w61492819', 'L', { paint: '#dedacf' }],
        ['w61492815', 'R', { paint: '#273442', roofLights: [0.3, 0.68] }],
        ['w61492825', 'L', { paint: '#802d2c' }],
        [
          'w61492820',
          'R',
          {
            paint: '#416158',
            flank: 'wall',
            walls: {
              left: {
                lower: [[0.3, 0.95, 1]],
                upper: [
                  [0.31, 0.92, 1],
                  [0.73, 0.7, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // Back to stone parapets beyond Saxon Road. These plots stand deep
    // enough for a hedge and a tiled walk behind the wall.
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 2,
      eaves: 6.03,
      ridge: 8.32,
      depth: 8.48,
      rear: rearRooms,
      bay: { wide: 2.46, out: 0.73, at: 0.69, lights: 2 },
      homes: [
        [
          'w61492817',
          'L',
          {
            paint: '#294342',
            flank: 'wall',
            walls: {
              right: {
                lower: [[0.72, 0.9, 1]],
                upper: [
                  [0.25, 0.84, 1],
                  [0.72, 0.84, 1],
                ],
                gable: [[0.5, 0.76, 1]],
              },
            },
          },
        ],
        ['w61492839', 'R', { paint: '#32383d', roofLights: [0.38] }],
        ['w61492823', 'L', { paint: '#712d33', garden: 'privet', piers: 'cap' }],
        ['w61492829', 'R', { paint: '#d5d6c9', loft: ['box', 'light'], crossing: 4.18 }],
        ['w61492840', 'L', { paint: '#365565', scraper: true, garden: 'rail', crossing: 4.11 }],
        ['w61492833', 'R', { paint: '#294538', garden: 'privet', crossing: 4.11 }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...stone,
      edge: 2,
      eaves: 5.78,
      ridge: 8.02,
      depth: 8.14,
      rear: rearRooms,
      heads: [2.46, 5.1],
      bay: { wide: 2.22, out: 0.62, at: 0.68, lights: 1 },
      homes: [
        ['w61492822', 'R', { paint: '#5c707e', garden: 'privet' }],
        ['w61492832', 'L', { paint: '#2f3b37', scraper: true }],
        ['w61492827', 'R', { paint: '#903c2f', loft: ['lights'] }],
        ['w61492838', 'L', { paint: '#262f3c', garden: 'rail' }],
        ['w61492818', 'R', { paint: '#63857f', loft: ['box'] }],
        ['w61492828', 'L', { paint: '#deded2', scraper: true, crossing: 4.18 }],
        [
          'w61492824',
          'R',
          {
            paint: '#344257',
            flank: 'wall',
            garden: 'privet',
            walls: {
              left: {
                lower: [[0.32, 0.95, 1]],
                upper: [
                  [0.32, 0.91, 1],
                  [0.72, 0.79, 1],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
