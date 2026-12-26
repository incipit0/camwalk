import type { StreetStudy } from '../streetStudies'

// Western Blinco Grove, to Rock Road. Stop at the batch lines. The long
// north terrace between these groups belongs to the Marshall Road study.
// The south side near Hills Road has tall stone bays, red brick bands, round
// arches and low garden walls (2020 sales particulars, pp. 1–2).
// https://media.onthemarket.com/properties/8371814/1289971333/document-0.pdf
// St John's and Stoneleigh terrace lengths informed by the street directory.
// https://capturingcambridge.org/projects/queen-ediths/blinco-grove/
// The 2021 local trail records later infill among the Rock Estate houses.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf
// Heights use EA survey ranges shared at party walls. Divisions within each
// outline follow gaps in the rear wings. Door sides, which bays reach upper
// windows, garden finishes, lamps, chimneys and dormers are estimates.
const red = 'brick:#a9644f'
const buff = 'gault:#c6b081'
export default {
  posts: [
    [0, -1, 66.2, 'lamp'],
    [0, 1, 96.2, 'lamp'],
    [1, -1, 22.5, 'lamp'],
    [1, 1, 56.2, 'pole'],
    [1, 1, 92, 'lamp'],
    [1, -1, 117.4, 'lamp'],
    [1, 1, 136.4, 'lamp'],
  ],
  homes: [
    // North side, reaching the curve from Hills Road.
    {
      type: 'redBayRow',
      edge: 1,
      eaves: 6,
      ridge: 8.3,
      depth: 8.53,
      heads: [2.53, 5.28],
      garden: 'wall',
      wall: 'gault:#b59e75',
      paving: 'tiles',
      rear: [
        [3.16, [5.09, 6.14, 'gable']],
        [2, 2.57],
      ],
      homes: [
        [
          'w172167323',
          'LRLRLRL',
          {
            each: {
              0: { garden: 'rail', paint: '#334342' },
              1: { paint: '#813c32', bay: { top: 'parapet' } },
              2: { garden: 'privet', paint: '#363e46' },
              3: { coat: 'painted:#efe7d3', paint: '#3e6369' },
              4: { paint: '#264839' },
              5: { loft: ['light'], garden: 'rail' },
              6: { garden: 'wall', piers: 'cap', paint: '#2b454f', flank: 'wall' },
            },
          },
        ],
      ],
    },
    {
      type: 'detached',
      edge: 0,
      eaves: 5.3,
      ridge: 7.9,
      depth: 7.98,
      wall: 'brick:#ae765c',
      upper: 'dash:#e1d5bc',
      garden: 'hedge',
      drive: 'none',
      rear: [4.8, 5.73, 'gable'],
      homes: [['w172167297', 'L', { paint: '#64372d', flank: 'hedge' }]],
    },
    {
      type: 'stoneBayVilla',
      edge: 0,
      eaves: 6.3,
      ridge: 8.3,
      depth: 9.8,
      wall: buff,
      garden: 'wall',
      gardenWall: buff,
      lintel: red,
      homes: [
        ['w172167295', 'R', { flank: 'hedge', paint: '#2d4144' }],
        ['w176973562', 'L', { garden: 'privet', paint: '#763d2e', loft: ['lights'] }],
      ],
    },

    // The three continuous ranges across the street have successively
    // shorter rear extensions. Work from the east end of each elevation.
    {
      type: 'detached',
      edge: 2,
      eaves: 5,
      ridge: 7.8,
      depth: 10.84,
      roof: 'gable',
      upper: 'render:#e6e1d8',
      cover: 'plain:#695247',
      homes: [
        [
          'w172167354',
          'R',
          { wall: 'brick:#a16e58', garden: 'hedge', drive: 'front', paint: '#4a5545', loft: ['light'] },
        ],
      ],
    },
    {
      type: 'tallBayRow',
      edge: 16,
      eaves: 6.2,
      ridge: 8.9,
      depth: 8.4,
      wall: buff,
      lintel: red,
      porch: 'round',
      keystone: true,
      heads: [2.6, 5.38],
      bay: { wide: 2.93, lights: 2 },
      band: red,
      bandAt: [3.14, 3.62],
      dentil: red,
      garden: 'wall',
      paving: 'tiles',
      rear: [
        [5.9, [5.26, 6.28, 'gable']],
        [4.9, [2.44, 3.08, 'lean']],
      ],
      homes: [
        [
          'w172167268',
          'RLRLRL',
          {
            each: {
              0: { paint: '#28434c', drive: 'front', paving: 'gravel' },
              1: { garden: 'privet', paint: '#753a32' },
              2: { paint: '#355145', loft: ['light'] },
              // Only the fourth gate falls short where the footway changes direction.
              3: { garden: 'rail', paint: '#2e3940', crossing: 4.53 },
              4: { paint: '#e6e6dc', garden: 'wall' },
              5: { drive: 'front', paving: 'block', paint: '#eeeae1' },
            },
          },
        ],
      ],
    },
    {
      type: 'tallBayRow',
      edge: 14,
      eaves: 6.3,
      ridge: 9,
      depth: 9,
      wall: 'gault:#bba77e',
      bay: { wide: 2.71, lights: 2 },
      heads: [2.61, 5.54],
      arch: 'segment',
      lintel: red,
      band: red,
      bandAt: [3.16],
      garden: 'privet',
      paving: 'flags',
      rear: [
        [4.55, [5.34, 6.25, 'gable']],
        [5.8, [2.42, 3.13, 'lean']],
      ],
      homes: [
        [
          'w172167198',
          'RLRLRLR',
          {
            each: {
              0: { paint: '#264049', garden: 'rail' },
              1: { paint: '#6c3834', garden: 'wall' },
              2: { garden: 'open', drive: 'front', paving: 'block' },
              3: { paint: '#34595f', loft: ['lights'] },
              4: { paint: '#274334', garden: 'wall' },
              5: { paint: '#643b33', garden: 'hedge' },
              6: { garden: 'rail', paint: '#426563' },
            },
          },
        ],
      ],
    },
    {
      type: 'redBayRow',
      edge: 14,
      eaves: 6.3,
      ridge: 8.5,
      depth: 8.81,
      wall: 'gault:#b8a57f',
      heads: [2.65, 5.55],
      bay: { wide: 2.78, lights: 2 },
      garden: 'wall',
      porch: 'round',
      bandAt: [3.18],
      rear: [
        [4.06, [5.19, 6.19, 'gable']],
        [1.91, 2.55],
      ],
      homes: [
        [
          'w172167182',
          'RLRLRLR',
          {
            each: {
              0: { paint: '#465969', garden: 'rail', loft: ['light'] },
              1: { paint: '#2d5046', garden: 'hedge' },
              2: { paint: '#683633', paving: 'tiles' },
              3: { drive: 'front', paving: 'block' },
              4: { paint: '#465456', garden: 'privet' },
              5: { paint: '#773a2e', piers: 'cap' },
              6: { paint: '#35584b', garden: 'rail' },
            },
          },
        ],
      ],
    },

    // Individual plots opposite the grass path through to Marshall Road.
    {
      type: 'stoneBayVilla',
      edge: 2,
      eaves: 6.76,
      ridge: 8.4,
      wall: 'brick:#a76951',
      sides: buff,
      bay: { twin: true, wide: 2.71 },
      upperWindows: [[0.5, 1.08, 1]],
      drive: 'front',
      homes: [
        ['w172167314', 'C', { paint: '#303e4e', garden: 'wall', depth: 9.5, rear: [5.5, 6.37, 'gable'] }],
      ],
    },
    {
      type: 'verandaVilla',
      edge: 2,
      eaves: 6.7,
      ridge: 8.5,
      wall: buff,
      depth: 9.9,
      upperWindows: [
        [0.16, 0.96, 1],
        [0.46, 1.18, 1],
        [0.79, 1.62, 2],
      ],
      homes: [['w172167249', 'L', { paint: '#52352c', garden: 'privet', drive: 'front', piers: 'cap' }]],
    },
    {
      type: 'lowSemi',
      edge: 4,
      eaves: 5.8,
      ridge: 7.1,
      depth: 8.84,
      wall: 'gault:#bea581',
      panels: 'board:#756350',
      drive: 'front',
      garden: 'beds',
      rear: 2.86,
      lower: [
        [0.11, 1.64, 2],
        [0.79, 2.47, 3],
      ],
      upperWindows: [
        [0.17, 1.73, 2],
        [0.5, 1.28, 2],
        [0.8, 2.15, 3],
      ],
      homes: [['w172167288', 'C', { paint: '#424d54' }]],
    },
    {
      type: 'stoneBayVilla',
      edge: 4,
      eaves: 6.7,
      ridge: 8.8,
      depth: 10.3,
      wall: buff,
      bay: { twin: true, wide: 2.86 },
      upperWindows: [[0.5, 1.29, 2]],
      drive: 'front',
      homes: [
        [
          'w172167251',
          'C',
          { paint: '#303f46', piers: 'cap', garden: 'privet', paving: 'gravel', rear: [5.36, 6.34, 'gable'] },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      eaves: 6.26,
      ridge: 8.56,
      depth: 9.65,
      heads: [2.6, 5.36],
      garden: 'rail',
      wall: 'gault:#b7a278',
      band: red,
      homes: [
        [
          'w176973580',
          'R',
          {
            edge: 3,
            paint: '#394b43',
            rear: [
              [3.14, [5.24, 6.01, 'gable']],
              [2.23, 2.54],
            ],
          },
        ],
        ['w172167188', 'L', { edge: 2, paint: '#793f35', garden: 'wall', bay: { wide: 2.7, lights: 2 } }],
      ],
    },
    {
      type: 'cottage',
      edge: 2,
      eaves: 5.2,
      ridge: 7.1,
      depth: 8.23,
      wall: buff,
      lintel: red,
      garden: 'hedge',
      rear: [2.5, 3.09, 'lean'],
      homes: [['w172167270', 'R', { paint: '#23504d' }]],
    },
  ],
} satisfies StreetStudy
