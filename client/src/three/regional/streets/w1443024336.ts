import type { StreetStudy } from '../streetStudies'

// Blinco Grove from Rock Road towards the school. The City Council's
// 18 May 2006 report, sections 1.1–1.2, records five pairs between detached
// houses. Nos. 75–77 have a mirrored pair of pitched two-storey bays, buff
// brick, slates and gabled back wings. The 2021 trail calls out their
// Edwardian fronts. The next two pairs are in w1443024349.
// https://democracy.cambridge.gov.uk/Data/South%20Area%20Committee/20060518/Agenda/Item%207.4%20-%2075%2C%20Blinco%20Grove%2C%20CB1%207TX%2C%20Queen%20Edith%E2%80%99s.pdf
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=5
// EA 1 m survey ranges. The steep pair opposite the library garden have
// fitted ridges along the street. For w172167231 take its neighbour's
// roofline. Number-to-plot matches, materials on the south side, joinery,
// forecourts, garden screens, lamp locations and later additions are estimates.
const buff = 'gault:#beab83'
const red = 'brick:#9d6049'
export default {
  posts: [
    [0, -1, 28.4, 'lamp'],
    [0, 1, 49.7, 'pole'],
    [1, -1, 17.9, 'lamp'],
  ],
  homes: [
    // On the north side the track comes first, then the detached house
    // with one narrow extension, and the joined pairs.
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 8.9,
      eaves: 5.95,
      ridge: 8.03,
      wall: buff,
      lintel: red,
      band: red,
      flank: 'wall',
      rear: [
        [4.6, [5.09, 6.1, 'gable']],
        [3.4, [2.37, 2.96, 'lean']],
      ],
      homes: [['w172167231', 'R', { garden: 'privet', paint: '#4b3931', paving: 'tiles' }]],
    },
    {
      type: 'redBayRow',
      edge: 0,
      depth: 8.26,
      eaves: 6.02,
      ridge: 8.04,
      wall: buff,
      heads: [2.55, 5.26],
      bay: { wide: 2.47 },
      garden: 'rail',
      homes: [
        ['w176963037', 'R', { rear: [5.16, 6.11, 'gable'], paint: '#43586c', paving: 'tiles' }],
        ['w176963052', 'L', { rear: [4.91, 6.04, 'shed'], garden: 'wall', paint: '#7e3c31', loft: ['light'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 0,
      depth: 8.28,
      eaves: 6.05,
      ridge: 7.8,
      heads: [2.54, 5.32],
      wall: 'gault:#c7b58f',
      lintel: red,
      band: red,
      bay: { wide: 2.68, lights: 2 },
      rear: [
        [5.01, [5.14, 6.16, 'gable']],
        [4.33, [2.39, 3.09, 'lean']],
      ],
      garden: 'wall',
      homes: [
        ['w172167200', 'R', { paint: '#37554a', garden: 'privet' }],
        ['w176963053', 'L', { paint: '#263a4e', piers: 'cap', paving: 'tiles' }],
      ],
    },
    {
      type: 'roughcastVilla',
      edge: 0,
      eaves: 5.61,
      ridge: 7.68,
      depth: 7.73,
      wall: buff,
      upper: 'render:#ded8c4',
      cover: 'slate:#595f63',
      bay: { shape: 'square', top: 'hip', out: 0.66, wide: 2.39, lights: 3, base: buff },
      gables: [],
      porch: 'recess',
      rear: [
        [4.61, [5.06, 6.03, 'gable']],
        [6.1, [2.52, 3.01, 'lean']],
      ],
      drive: 'front',
      paving: 'block',
      garden: 'open',
      homes: [
        ['w176963042', 'L', { paint: '#3a474c' }],
        ['w176963049', 'R', { paint: '#5d3830', garden: 'privet' }],
      ],
    },

    // Opposite the corner. The southern plots have substantially deeper
    // outlines than the roof over the front rooms.
    {
      type: 'gaultBay',
      edge: 2,
      depth: 9.14,
      eaves: 5.7,
      ridge: 7.8,
      wall: buff,
      upperWindows: [[0.5, 0.91, 1]],
      bay: { twin: true, wide: 2.72 },
      homes: [
        ['w172167312', 'C', { rear: [2.55, 3.14, 'lean'], garden: 'hedge', paint: '#4d5954', drive: 'front' }],
      ],
    },
    {
      type: 'tallBayRow',
      edge: 2,
      eaves: 5.87,
      ridge: 7.83,
      depth: 8.52,
      wall: buff,
      band: red,
      lintel: red,
      arch: 'segment',
      bay: { wide: 2.39 },
      garden: 'wall',
      rear: [
        [3.67, [5.27, 6.02, 'gable']],
        [3.7, [2.39, 2.98, 'lean']],
      ],
      homes: [
        ['w172167213', 'L', { paint: '#28463a', garden: 'rail' }],
        ['w176973567', 'R', { paint: '#632e2c', paving: 'tiles' }],
      ],
    },
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 4.69,
      ridge: 8.92,
      depth: 12.4,
      roof: 'gable',
      cover: 'slate:#5b6267',
      heads: [2.31, 4.35],
      tall: [1.45, 1.17],
      porch: 'round',
      bay: { top: 'hip', wide: 2.36 },
      band: red,
      lintel: red,
      wall: buff,
      homes: [
        ['w172167307', 'L', { garden: 'wall', paint: '#273f4f', loft: ['light'] }],
        ['w176973577', 'R', { garden: 'privet', paint: '#654330', loft: ['lights'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 6.25,
      ridge: 8.18,
      depth: 8.45,
      wall: 'gault:#b6a578',
      heads: [2.58, 5.43],
      paving: 'flags',
      rear: [
        [4.35, [5.21, 6.27, 'gable']],
        [3.38, 2.62],
      ],
      homes: [
        ['w172167309', 'L', { paint: '#304950', garden: 'privet', bay: { lights: 2 }, loft: ['light'] }],
        ['w176973583', 'R', { paint: '#584038', garden: 'wall' }],
      ],
    },
    {
      type: 'stoneBayVilla',
      edge: 2,
      eaves: 6.5,
      ridge: 8.7,
      depth: 8.98,
      wall: buff,
      lintel: red,
      porch: 'round',
      homes: [
        ['w172167172', 'R', { paint: '#2b453c', garden: 'rail', rear: [5.21, 6.07, 'gable'], paving: 'tiles' }],
      ],
    },
    {
      type: 'flatFront',
      edge: 2,
      eaves: 6,
      ridge: 7.2,
      depth: 8.67,
      wall: 'gault:#beae90',
      band: red,
      lintel: red,
      arch: 'segment',
      rear: [
        [4.8, [5.07, 5.99, 'gable']],
        [4.71, 2.53],
      ],
      homes: [['w172167286', 'R', { garden: 'wall', paint: '#344f57' }]],
    },
    {
      type: 'detached',
      edge: 4,
      eaves: 5.6,
      ridge: 7.4,
      depth: 8.03,
      wall: 'brick:#a17358',
      upper: 'dash:#dad4c0',
      rear: [5.04, 6.13, 'hip'],
      homes: [['w172167272', 'R', { garden: 'hedge', paint: '#573b32', drive: 'front' }]],
    },
    {
      type: 'verandaVilla',
      edge: 2,
      eaves: 6.2,
      ridge: 8.3,
      depth: 9.57,
      wall: buff,
      bay: { twin: true },
      upperWindows: [
        [0.18, 1.36, 2],
        [0.5, 1.04, 1],
        [0.82, 1.36, 2],
      ],
      homes: [
        [
          'w172167242',
          'C',
          {
            garden: 'wall',
            piers: 'cap',
            drive: 'front',
            paving: 'gravel',
            paint: '#34434a',
            rear: [3.1, 3.68, 'lean'],
          },
        ],
      ],
    },
    // The party wall is just west of the join with w1443024349.
    {
      type: 'redBayRow',
      eaves: 6.3,
      ridge: 8.25,
      depth: 10.05,
      wall: 'gault:#b5a07a',
      heads: [2.6, 5.45],
      garden: 'wall',
      rear: [
        [4.51, [5.1, 6.27, 'gable']],
        [4.14, [2.55, 3.01, 'lean']],
      ],
      homes: [
        ['w176973564', 'R', { road: 'w1443024349', edge: 4, paint: '#4f6259', garden: 'hedge' }],
        ['w172167214', 'L', { edge: 2, paint: '#405668', loft: ['light'] }],
      ],
    },
  ],
} satisfies StreetStudy
